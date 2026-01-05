import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPhoneNumber, PhoneAuthProvider } from 'firebase/auth';
import { doc, setDoc, getFirestore } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDYE4P2thnP1LWtjIPBd1446U8IxOkicTs",
  authDomain: "buzz-61684.firebaseapp.com",
  projectId: "buzz-61684",
  storageBucket: "buzz-61684.firebasestorage.app",
  messagingSenderId: "330463296573",
  appId: "1:330463296573:web:63798e52397f13a055fe54",
  measurementId: "G-KHCJ88G5QQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Test users data
const testUsers = [
  {
    uid: 'mock-2349060462206',
    phoneNumber: '+2349060462206',
    displayName: 'Test User',
    email: 'test-2349060462206@example.com',
    photoURL: 'https://i.pravatar.cc/150?img=1',
    bio: 'Test user for BuzzChat development',
    isOnline: true,
    lastSeen: new Date(),
    createdAt: new Date()
  },
  {
    uid: 'mock-1234567890',
    phoneNumber: '+1234567890',
    displayName: 'John Doe',
    email: 'john@example.com',
    photoURL: 'https://i.pravatar.cc/150?img=2',
    bio: 'Another test user',
    isOnline: true,
    lastSeen: new Date(),
    createdAt: new Date()
  },
  {
    uid: 'mock-9876543210',
    phoneNumber: '+9876543210',
    displayName: 'Jane Smith',
    email: 'jane@example.com',
    photoURL: 'https://i.pravatar.cc/150?img=3',
    bio: 'Test user for chats',
    isOnline: false,
    lastSeen: new Date(),
    createdAt: new Date()
  }
];

// Test hives data
const testHives = [
  {
    id: 'test-hive-1',
    name: 'Development Team',
    description: 'Main development hive for testing',
    avatar: 'https://i.pravatar.cc/150?img=10',
    createdBy: 'mock-2349060462206',
    members: ['mock-2349060462206', 'mock-1234567890', 'mock-9876543210'],
    energy: 75,
    maxEnergy: 100,
    isPrivate: false,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'test-hive-2',
    name: 'Test Chat Group',
    description: 'Group for testing chat functionality',
    avatar: 'https://i.pravatar.cc/150?img=11',
    createdBy: 'mock-1234567890',
    members: ['mock-1234567890', 'mock-9876543210'],
    energy: 50,
    maxEnergy: 100,
    isPrivate: false,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Test messages data
const testMessages = [
  {
    id: 'message-1',
    text: 'Hello everyone! Welcome to the development hive! 🐝',
    senderId: 'mock-2349060462206',
    senderName: 'Test User',
    senderAvatar: 'https://i.pravatar.cc/150?img=1',
    receiverId: 'test-hive-1',
    timestamp: new Date(),
    isRead: false,
    isVoiceMessage: false
  },
  {
    id: 'message-2',
    text: 'Thanks! Excited to be here! 👋',
    senderId: 'mock-1234567890',
    senderName: 'John Doe',
    senderAvatar: 'https://i.pravatar.cc/150?img=2',
    receiverId: 'test-hive-1',
    timestamp: new Date(),
    isRead: false,
    isVoiceMessage: false
  },
  {
    id: 'message-3',
    text: 'Hey! How is everyone doing today?',
    senderId: 'mock-9876543210',
    senderName: 'Jane Smith',
    senderAvatar: 'https://i.pravatar.cc/150?img=3',
    receiverId: 'mock-1234567890',
    timestamp: new Date(),
    isRead: false,
    isVoiceMessage: false
  }
];

// Test moments data
const testMoments = [
  {
    id: 'moment-1',
    authorId: 'mock-2349060462206',
    author: 'Test User',
    authorAvatar: 'https://i.pravatar.cc/150?img=1',
    content: 'Just set up the BuzzChat development environment! 🚀',
    timestamp: new Date(),
    likes: 5,
    comments: 2,
    isLiked: false,
    isOwn: true
  },
  {
    id: 'moment-2',
    authorId: 'mock-1234567890',
    author: 'John Doe',
    authorAvatar: 'https://i.pravatar.cc/150?img=2',
    content: 'Working on some amazing features for BuzzChat! 💻',
    timestamp: new Date(),
    likes: 8,
    comments: 3,
    isLiked: false,
    isOwn: false
  },
  {
    id: 'moment-3',
    authorId: 'mock-9876543210',
    author: 'Jane Smith',
    authorAvatar: 'https://i.pravatar.cc/150?img=3',
    content: 'Beautiful day for coding! ☀️',
    timestamp: new Date(),
    likes: 12,
    comments: 4,
    isLiked: true,
    isOwn: false
  }
];

// Function to create test data
async function createTestData() {
  console.log('🚀 Creating test data for BuzzChat...');
  
  try {
    // Create test users
    console.log('📱 Creating test users...');
    for (const user of testUsers) {
      await setDoc(doc(db, 'users', user.uid), user);
      console.log(`✅ Created user: ${user.displayName}`);
    }
    
    // Create test hives
    console.log('🐝 Creating test hives...');
    for (const hive of testHives) {
      await setDoc(doc(db, 'hives', hive.id), hive);
      console.log(`✅ Created hive: ${hive.name}`);
    }
    
    // Create test messages
    console.log('💬 Creating test messages...');
    for (const message of testMessages) {
      await setDoc(doc(db, 'messages', message.id), message);
      console.log(`✅ Created message: ${message.text.substring(0, 30)}...`);
    }
    
    // Create test moments
    console.log('📸 Creating test moments...');
    for (const moment of testMoments) {
      await setDoc(doc(db, 'moments', moment.id), moment);
      console.log(`✅ Created moment: ${moment.content.substring(0, 30)}...`);
    }
    
    console.log('🎉 Test data created successfully!');
    console.log('\n📋 Test Users:');
    testUsers.forEach(user => {
      console.log(`  📱 ${user.phoneNumber} - ${user.displayName}`);
    });
    console.log('\n🔑 Login with any phone number and use code: 123456');
    
  } catch (error) {
    console.error('❌ Error creating test data:', error);
  }
}

// Function to clear all test data
async function clearTestData() {
  console.log('🧹 Clearing test data...');
  
  try {
    // Note: This would require batched deletes or individual deletes
    // For now, just log what would be deleted
    console.log('⚠️  Manual cleanup required - use Firebase Console to delete collections');
    console.log('Collections to clear: users, hives, messages, moments');
  } catch (error) {
    console.error('❌ Error clearing test data:', error);
  }
}

// Run the script
if (process.argv[2] === 'create') {
  createTestData();
} else if (process.argv[2] === 'clear') {
  clearTestData();
} else {
  console.log('📖 Usage:');
  console.log('  node setupTestData.js create  - Create test data');
  console.log('  node setupTestData.js clear   - Clear test data (manual)');
}

export { createTestData, clearTestData, testUsers, testHives, testMessages, testMoments };
