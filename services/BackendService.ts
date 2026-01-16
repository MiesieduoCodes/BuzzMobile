import { db } from '../firebase';
import { collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc, query, where, orderBy, limit, onSnapshot, serverTimestamp } from 'firebase/firestore';

// Types for backend data
export interface User {
  id: string;
  name: string;
  email?: string;
  phoneNumber?: string;
  avatar?: string;
  bio?: string;
  isOnline: boolean;
  lastSeen: Date;
  createdAt: Date;
}

export interface Hive {
  id: string;
  name: string;
  description?: string;
  avatar?: string;
  createdBy: string;
  members: string[];
  energy: number;
  maxEnergy: number;
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  receiverId: string;
  timestamp: Date;
  isRead: boolean;
  isVoiceMessage?: boolean;
  voiceDuration?: number;
  translatedText?: string;
  isTranslating?: boolean;
}

export interface Moment {
  id: string;
  authorId: string;
  author: string;
  authorAvatar: string;
  content: string;
  timestamp: Date;
  likes: number;
  comments: number;
  isLiked: boolean;
  isOwn: boolean;
  imageUrl?: string;
}

export interface Comment {
  id: string;
  authorId: string;
  author: string;
  authorAvatar: string;
  content: string;
  timestamp: Date;
  momentId: string;
}

export interface Call {
  id: string;
  callerId: string;
  receiverId: string;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  isVideoCall: boolean;
  isMissed: boolean;
  isIncoming: boolean;
}

// Backend service class
class BackendService {
  private static instance: BackendService;
  
  public static getInstance(): BackendService {
    if (!BackendService.instance) {
      BackendService.instance = new BackendService();
    }
    return BackendService.instance;
  }

  // User operations
  async getCurrentUser(): Promise<User | null> {
    // This will be implemented with Firebase Auth
    return null;
  }

  async updateUser(userId: string, data: Partial<User>): Promise<void> {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
  }

  async getUserById(userId: string): Promise<User | null> {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() } as User;
    }
    return null;
  }

  // Hive operations
  async getHives(userId?: string): Promise<Hive[]> {
    const hivesQuery = userId 
      ? query(collection(db, 'hives'), where('members', 'array-contains', userId))
      : collection(db, 'hives');
    
    const querySnapshot = await getDocs(hivesQuery);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Hive));
  }

  async createHive(hive: Omit<Hive, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const hiveRef = await addDoc(collection(db, 'hives'), {
      ...hive,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return hiveRef.id;
  }

  async joinHive(hiveId: string, userId: string): Promise<void> {
    const hive = await this.getHiveById(hiveId);
    if (hive) {
      const updatedMembers = hive.members.filter((member: string) => member !== userId);
      const hiveRef = doc(db, 'hives', hiveId);
      await updateDoc(hiveRef, { members: [...updatedMembers, userId] });
    }
  }

  async leaveHive(hiveId: string, userId: string): Promise<void> {
    const hive = await this.getHiveById(hiveId);
    if (hive) {
      const updatedMembers = hive.members.filter((member: string) => member !== userId);
      const hiveRef = doc(db, 'hives', hiveId);
      await updateDoc(hiveRef, { members: updatedMembers });
    }
  }

  private async getHiveById(hiveId: string): Promise<Hive | null> {
    const hiveDoc = await getDoc(doc(db, 'hives', hiveId));
    if (hiveDoc.exists()) {
      return { id: hiveDoc.id, ...hiveDoc.data() } as Hive;
    }
    return null;
  }

  // Message operations
  async getUser(userId: string): Promise<any> {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      return { uid: userDoc.id, ...userDoc.data() };
    }
    return null;
  }

  async getMessages(userId?: string): Promise<Message[]> {
    const messagesQuery = userId
      ? query(collection(db, 'messages'), where('receiverId', '==', userId), orderBy('timestamp', 'desc'))
      : query(collection(db, 'messages'), orderBy('timestamp', 'desc'), limit(50));
    
    const querySnapshot = await getDocs(messagesQuery);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Message));
  }

  async createMessage(message: Omit<Message, 'id'>): Promise<string> {
    const messageRef = await addDoc(collection(db, 'messages'), {
      ...message,
      timestamp: serverTimestamp()
    });
    return messageRef.id;
  }

  async sendMessage(message: Omit<Message, 'id' | 'timestamp'>): Promise<string> {
    const messageRef = await addDoc(collection(db, 'messages'), {
      ...message,
      timestamp: serverTimestamp(),
      isRead: false
    });
    return messageRef.id;
  }

  async markMessageAsRead(messageId: string): Promise<void> {
    const messageRef = doc(db, 'messages', messageId);
    await updateDoc(messageRef, { isRead: true });
  }

  // Moment operations
  async getMoments(limitCount: number = 20): Promise<Moment[]> {
    const momentsQuery = query(
      collection(db, 'moments'),
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(momentsQuery);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Moment));
  }

  async getUserMoments(userId: string): Promise<Moment[]> {
    const momentsQuery = query(
      collection(db, 'moments'),
      where('authorId', '==', userId),
      orderBy('timestamp', 'desc')
    );

    const querySnapshot = await getDocs(momentsQuery);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Moment));
  }

  async createMoment(moment: Omit<Moment, 'id' | 'timestamp' | 'likes' | 'comments'>): Promise<string> {
    const momentRef = await addDoc(collection(db, 'moments'), {
      ...moment,
      timestamp: serverTimestamp(),
      likes: 0,
      comments: 0
    });
    return momentRef.id;
  }

  async likeMoment(momentId: string, userId: string): Promise<void> {
    const momentRef = doc(db, 'moments', momentId);
    const moment = await this.getMomentById(momentId);
    if (moment) {
      const updatedLikes = moment.isLiked 
        ? Math.max(0, moment.likes - 1)
        : moment.likes + 1;
      
      await updateDoc(momentRef, { 
        likes: updatedLikes,
        isLiked: !moment.isLiked 
      });
    }
  }

  async unlikeMoment(momentId: string, userId: string): Promise<void> {
    const momentRef = doc(db, 'moments', momentId);
    const moment = await this.getMomentById(momentId);
    if (moment) {
      const updatedLikes = Math.max(0, moment.likes - 1);
      await updateDoc(momentRef, { 
        likes: updatedLikes,
        isLiked: false 
      });
    }
  }

  async addComment(momentId: string, comment: Omit<Comment, 'id' | 'timestamp'>): Promise<string> {
    const commentRef = await addDoc(collection(db, 'comments'), {
      ...comment,
      timestamp: serverTimestamp()
    });
    return commentRef.id;
  }

  private async getMomentById(momentId: string): Promise<Moment | null> {
    const momentDoc = await getDoc(doc(db, 'moments', momentId));
    if (momentDoc.exists()) {
      return { id: momentDoc.id, ...momentDoc.data() } as Moment;
    }
    return null;
  }

  // Call operations
  async initiateCall(call: Omit<Call, 'id' | 'startTime'>): Promise<string> {
    const callRef = await addDoc(collection(db, 'calls'), {
      ...call,
      startTime: serverTimestamp()
    });
    return callRef.id;
  }

  async endCall(callId: string, endTime: Date): Promise<void> {
    const callRef = doc(db, 'calls', callId);
    await updateDoc(callRef, { endTime, duration: endTime.getTime() });
  }

  // Real-time listeners
  subscribeToMessages(hiveId: string | undefined, userId: string | undefined, callback: (messages: Message[]) => void) {
    const messagesQuery = hiveId
      ? query(collection(db, 'messages'), where('hiveId', '==', hiveId), orderBy('timestamp', 'desc'))
      : userId
      ? query(collection(db, 'messages'), where('receiverId', '==', userId), orderBy('timestamp', 'desc'))
      : query(collection(db, 'messages'), orderBy('timestamp', 'desc'), limit(50));

    return onSnapshot(messagesQuery, (querySnapshot) => {
      const messages = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Message));
      callback(messages);
    });
  }

  subscribeToMoments(callback: (moments: Moment[]) => void) {
    const momentsQuery = query(
      collection(db, 'moments'),
      orderBy('timestamp', 'desc'),
      limit(20)
    );

    return onSnapshot(momentsQuery, (querySnapshot) => {
      const moments = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Moment));
      callback(moments);
    });
  }

  subscribeToHives(userId: string, callback: (hives: Hive[]) => void) {
    const hivesQuery = query(
      collection(db, 'hives'),
      where('members', 'array-contains', userId)
    );

    return onSnapshot(hivesQuery, (querySnapshot) => {
      const hives = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Hive));
      callback(hives);
    });
  }
}

export default BackendService;
