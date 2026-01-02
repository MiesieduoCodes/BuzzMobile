import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, TextInput, Modal, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation, NavigationProp, useRoute, RouteProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import Ionicons from '@expo/vector-icons/Ionicons';

interface HiveMember {
  id: string;
  name: string;
  avatar: string;
  role: 'admin' | 'member';
  joinedDate: string;
}

interface HiveMessage {
  id: string;
  text: string;
  sender: string;
  senderAvatar: string;
  time: string;
  isVibe?: boolean;
  vibeType?: string;
  isVoiceMessage?: boolean;
  voiceDuration?: number;
}

interface Hive {
  id: string;
  name: string;
  description: string;
  avatar: string;
  isPrivate: boolean;
  memberCount: number;
  energy: number;
  maxEnergy: number;
  createdBy: string;
  createdDate: string;
}

type HiveScreenRouteProp = RouteProp<StackParamList, 'HiveDetail'>;

const HiveScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const route = useRoute<HiveScreenRouteProp>();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  // Mock hive data - in real app this would come from route params or API
  const [hive] = useState<Hive>({
    id: '1',
    name: 'Design Bees',
    description: 'A community for creative minds and design enthusiasts',
    avatar: 'https://i.pravatar.cc/150?img=design',
    isPrivate: false,
    memberCount: 24,
    energy: 75,
    maxEnergy: 100,
    createdBy: 'Alex Chen',
    createdDate: 'March 2024',
  });

  const [members] = useState<HiveMember[]>([
    { id: '1', name: 'Alex Chen', avatar: 'https://i.pravatar.cc/150?img=1', role: 'admin', joinedDate: 'March 2024' },
    { id: '2', name: 'Sarah Johnson', avatar: 'https://i.pravatar.cc/150?img=2', role: 'member', joinedDate: 'March 2024' },
    { id: '3', name: 'Mike Davis', avatar: 'https://i.pravatar.cc/150?img=3', role: 'member', joinedDate: 'April 2024' },
    { id: '4', name: 'Emma Wilson', avatar: 'https://i.pravatar.cc/150?img=4', role: 'member', joinedDate: 'April 2024' },
    { id: '5', name: 'James Lee', avatar: 'https://i.pravatar.cc/150?img=5', role: 'member', joinedDate: 'May 2024' },
  ]);

  const [messages, setMessages] = useState<HiveMessage[]>([
    { id: '1', text: 'Welcome to Design Bees! 🎨', sender: 'Alex Chen', senderAvatar: 'https://i.pravatar.cc/150?img=1', time: '2:30 PM' },
    { id: '2', text: 'Excited to be here!', sender: 'Sarah Johnson', senderAvatar: 'https://i.pravatar.cc/150?img=2', time: '2:32 PM' },
    { id: '3', text: 'Love the creative energy in this hive!', sender: 'Mike Davis', senderAvatar: 'https://i.pravatar.cc/150?img=3', time: '2:35 PM', isVibe: true, vibeType: 'excited' },
    { id: '4', text: 'Anyone working on interesting projects?', sender: 'Emma Wilson', senderAvatar: 'https://i.pravatar.cc/150?img=4', time: '2:38 PM' },
  ]);

  const [newMessage, setNewMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);

  const [showMenuModal, setShowMenuModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'messages' | 'members' | 'info'>('messages');

  if (!fontsLoaded) {
    return null;
  }

  useEffect(() => {
    // Recording timer
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingDuration(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const newMsg: HiveMessage = {
        id: Date.now().toString(),
        text: newMessage.trim(),
        sender: 'You', // Current user
        senderAvatar: 'https://i.pravatar.cc/150?img=current',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages([...messages, newMsg]);
      setNewMessage('');
    }
  };

  const handleVoiceMessage = () => {
    if (!isRecording) {
      setIsRecording(true);
      setRecordingDuration(0);
      console.log('Starting voice recording...');
    } else {
      setIsRecording(false);
      console.log('Stopping voice recording...');
      const voiceMsg: HiveMessage = {
        id: Date.now().toString(),
        text: 'Voice message',
        sender: 'You',
        senderAvatar: 'https://i.pravatar.cc/150?img=current',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isVoiceMessage: true,
        voiceDuration: recordingDuration,
      };
      setMessages([...messages, voiceMsg]);
    }
  };

  const handlePlayVoice = (messageId: string) => {
    if (isPlaying === messageId) {
      setIsPlaying(null);
    } else {
      setIsPlaying(messageId);
      setTimeout(() => {
        setIsPlaying(null);
      }, 3000);
    }
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) {
      return `0:${seconds.toString().padStart(2, '0')}`;
    }
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLeaveHive = () => {
    Alert.alert(
      'Leave Hive',
      'Are you sure you want to leave this hive? You will need an invitation to rejoin.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Leave', 
          style: 'destructive',
          onPress: () => {
            console.log('Leaving hive...');
            navigation.goBack();
          }
        },
      ]
    );
    setShowMenuModal(false);
  };

  const handleClearConversation = () => {
    Alert.alert(
      'Clear Conversation',
      'Are you sure you want to clear all messages in this hive? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear', 
          style: 'destructive',
          onPress: () => {
            setMessages([]);
            console.log('Conversation cleared');
          }
        },
      ]
    );
    setShowMenuModal(false);
  };

  const handleMuteNotifications = () => {
    Alert.alert(
      'Mute Notifications',
      'Notifications muted for this hive',
      [{ text: 'OK', onPress: () => setShowMenuModal(false) }]
    );
  };

  const renderMessage = ({ item }: { item: HiveMessage }) => (
    <View style={[
      styles.messageContainer, 
      item.sender === 'You' ? styles.myMessage : styles.otherMessage
    ]}>
      {item.sender !== 'You' && (
        <Image source={{ uri: item.senderAvatar }} style={styles.messageAvatar} />
      )}
      <View style={[
        styles.messageBubble,
        item.sender === 'You' ? styles.myBubble : styles.otherBubble
      ]}>
        {item.sender !== 'You' && (
          <Text style={styles.senderName}>{item.sender}</Text>
        )}
        {item.isVoiceMessage ? (
          <TouchableOpacity 
            style={styles.voiceMessageContainer}
            onPress={() => handlePlayVoice(item.id)}
          >
            <View style={styles.voiceMessageContent}>
              <Ionicons 
                name={isPlaying === item.id ? "pause" : "play"} 
                size={16} 
                color={item.sender === 'You' ? '#fff' : '#FF8C00'} 
              />
              <View style={styles.voiceWave}>
                {[1, 2, 3, 4, 5].map((index) => (
                  <View
                    key={index}
                    style={[
                      styles.voiceBar,
                      { 
                        height: isPlaying === item.id 
                          ? Math.random() * 12 + 4 
                          : 6,
                        backgroundColor: item.sender === 'You' 
                          ? 'rgba(255, 255, 255, 0.7)' 
                          : '#FF8C00'
                      }
                    ]}
                  />
                ))}
              </View>
              <Text style={[
                styles.voiceDuration,
                item.sender === 'You' ? styles.myVoiceDuration : styles.otherVoiceDuration
              ]}>
                {formatDuration(item.voiceDuration || 3)}
              </Text>
            </View>
          </TouchableOpacity>
        ) : item.isVibe ? (
          <View style={styles.vibeMessage}>
            <Text style={styles.vibeText}>{item.text}</Text>
            <View style={styles.vibeIndicator} />
          </View>
        ) : (
          <Text style={[
            styles.messageText,
            item.sender === 'You' ? styles.myMessageText : styles.otherMessageText
          ]}>
            {item.text}
          </Text>
        )}
        <Text style={[
          styles.messageTime,
          item.sender === 'You' ? styles.myMessageTime : styles.otherMessageTime
        ]}>
          {item.time}
        </Text>
      </View>
      {item.sender === 'You' && (
        <Image source={{ uri: item.senderAvatar }} style={styles.messageAvatar} />
      )}
    </View>
  );

  const renderMember = ({ item }: { item: HiveMember }) => (
    <View style={styles.memberContainer}>
      <Image source={{ uri: item.avatar }} style={styles.memberAvatar} />
      <View style={styles.memberInfo}>
        <Text style={styles.memberName}>{item.name}</Text>
        <Text style={styles.memberRole}>{item.role === 'admin' ? '👑 Admin' : '🐝 Member'}</Text>
        <Text style={styles.memberJoined}>Joined {item.joinedDate}</Text>
      </View>
      {item.role === 'admin' && (
        <View style={styles.adminBadge}>
          <Text style={styles.adminBadgeText}>Admin</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FF8C00" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <View style={styles.hiveAvatarContainer}>
            <Image source={{ uri: hive.avatar }} style={styles.headerAvatar} />
            <View style={styles.energyRing} />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerName}>{hive.name}</Text>
            <View style={styles.headerStats}>
              <Text style={styles.headerMembers}>{hive.memberCount} 🐝</Text>
              <Text style={styles.headerEnergy}>⚡ {hive.energy}</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.menuButton} onPress={() => setShowMenuModal(true)}>
          <Ionicons name="ellipsis-vertical" size={24} color="#FF8C00" />
        </TouchableOpacity>
      </View>

      {/* Hive Banner */}
      <View style={styles.hiveBanner}>
        <View style={styles.bannerContent}>
          <Text style={styles.bannerTitle}>Community Energy</Text>
          <View style={styles.energyContainer}>
            <View style={styles.energyBar}>
              <View style={[styles.energyFill, { width: `${(hive.energy / hive.maxEnergy) * 100}%` }]} />
              <View style={styles.energyGlow} />
            </View>
            <Text style={styles.energyPercentage}>{Math.round((hive.energy / hive.maxEnergy) * 100)}%</Text>
          </View>
        </View>
        <View style={styles.privacyBadge}>
          <Ionicons 
            name={hive.isPrivate ? "lock-closed" : "globe"} 
            size={20} 
            color={hive.isPrivate ? "#FF6B35" : "#4CAF50"} 
          />
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabNavigation}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'messages' && styles.activeTab]}
          onPress={() => setActiveTab('messages')}
        >
          <Ionicons 
            name="chatbubble-ellipses" 
            size={20} 
            color={activeTab === 'messages' ? '#FF8C00' : '#999'} 
          />
          <Text style={[styles.tabButtonText, activeTab === 'messages' && styles.activeTabText]}>Buzz</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'members' && styles.activeTab]}
          onPress={() => setActiveTab('members')}
        >
          <Ionicons 
            name="people" 
            size={20} 
            color={activeTab === 'members' ? '#FF8C00' : '#999'} 
          />
          <Text style={[styles.tabButtonText, activeTab === 'members' && styles.activeTabText]}>Swarm</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'info' && styles.activeTab]}
          onPress={() => setActiveTab('info')}
        >
          <Ionicons 
            name="information-circle" 
            size={20} 
            color={activeTab === 'info' ? '#FF8C00' : '#999'} 
          />
          <Text style={[styles.tabButtonText, activeTab === 'info' && styles.activeTabText]}>Hive</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={styles.tabContent}>
        {activeTab === 'messages' && (
          <View style={styles.messagesWrapper}>
            <FlatList
              data={messages}
              renderItem={renderMessage}
              keyExtractor={(item) => item.id}
              style={styles.messagesList}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.messagesContent}
              keyboardShouldPersistTaps="handled"
            />
            <KeyboardAvoidingView 
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
              <View style={styles.inputArea}>
                <TouchableOpacity style={styles.attachButton}>
                  <Ionicons name="attach" size={24} color="#999" />
                </TouchableOpacity>
                <TextInput
                  style={styles.textInput}
                  placeholder="Buzz the hive..."
                  placeholderTextColor="#999"
                  value={newMessage}
                  onChangeText={setNewMessage}
                  multiline
                  maxLength={500}
                />
                <TouchableOpacity style={styles.vibeButton}>
                  <Ionicons name="happy" size={24} color="#FF8C00" />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[
                    styles.sendButton, 
                    newMessage.trim() ? styles.sendButtonActive : styles.sendButtonInactive,
                    isRecording && styles.recordingButton
                  ]}
                  onPress={newMessage.trim() ? handleSendMessage : handleVoiceMessage}
                >
                  <Ionicons 
                    name={newMessage.trim() ? "send" : isRecording ? "stop" : "mic"} 
                    size={20} 
                    color={
                      newMessage.trim() 
                        ? '#fff' 
                        : isRecording 
                          ? '#ff4444' 
                          : '#999'
                    } 
                  />
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          </View>
        )}

        {activeTab === 'members' && (
          <FlatList
            data={members}
            renderItem={renderMember}
            keyExtractor={(item) => item.id}
            style={styles.membersList}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.membersContent}
          />
        )}

        {activeTab === 'info' && (
          <ScrollView style={styles.infoContainer}>
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>🐝 About {hive.name}</Text>
              <Text style={styles.infoDescription}>{hive.description}</Text>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>👑 Hive Keeper</Text>
              <Text style={styles.infoText}>{hive.createdBy}</Text>
              <Text style={styles.infoSubtext}>Since {hive.createdDate}</Text>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>📜 Hive Rules</Text>
              <Text style={styles.infoText}>• Spread positive vibes</Text>
              <Text style={styles.infoText}>• Support fellow bees</Text>
              <Text style={styles.infoText}>• Share creative honey</Text>
              <Text style={styles.infoText}>• Keep the hive buzzing</Text>
            </View>
          </ScrollView>
        )}
      </View>

      {/* Hive Menu Modal */}
      <Modal
        visible={showMenuModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowMenuModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowMenuModal(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Hive Options</Text>
            <View style={{ width: 60 }} />
          </View>

          <ScrollView style={styles.modalContent}>
            <TouchableOpacity style={styles.menuOption} onPress={handleMuteNotifications}>
              <Ionicons name="notifications-off" size={24} color="#666" />
              <View style={styles.menuOptionText}>
                <Text style={styles.menuOptionTitle}>Mute Notifications</Text>
                <Text style={styles.menuOptionSubtext}>Stop receiving notifications</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuOption} onPress={handleClearConversation}>
              <Ionicons name="trash" size={24} color="#ff4444" />
              <View style={styles.menuOptionText}>
                <Text style={[styles.menuOptionTitle, styles.dangerText]}>Clear Conversation</Text>
                <Text style={styles.menuOptionSubtext}>Delete all messages permanently</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuOption} onPress={handleLeaveHive}>
              <Ionicons name="exit" size={24} color="#ff4444" />
              <View style={styles.menuOptionText}>
                <Text style={[styles.menuOptionTitle, styles.dangerText]}>Leave Hive</Text>
                <Text style={styles.menuOptionSubtext}>Leave this community permanently</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>

            <View style={styles.menuSection}>
              <Text style={styles.menuSectionTitle}>Hive Information</Text>
            </View>

            <View style={styles.menuInfo}>
              <Text style={styles.menuInfoLabel}>Created</Text>
              <Text style={styles.menuInfoValue}>{hive.createdDate}</Text>
            </View>

            <View style={styles.menuInfo}>
              <Text style={styles.menuInfoLabel}>Privacy</Text>
              <Text style={styles.menuInfoValue}>{hive.isPrivate ? 'Private' : 'Public'}</Text>
            </View>

            <View style={styles.menuInfo}>
              <Text style={styles.menuInfoLabel}>Members</Text>
              <Text style={styles.menuInfoValue}>{hive.memberCount} bees</Text>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff9f0', // Light orange background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 2,
    borderBottomColor: '#FF8C00',
    paddingTop: 44,
  },
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
  },
  hiveAvatarContainer: {
    position: 'relative',
  },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  energyRing: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF8C00',
    borderWidth: 2,
    borderColor: '#fff',
  },
  headerText: {
    marginLeft: 12,
  },
  headerName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1B1B1B',
    fontFamily: 'Quicksand_700Bold',
  },
  headerStats: {
    flexDirection: 'row',
    gap: 12,
  },
  headerMembers: {
    fontSize: 12,
    color: '#FF8C00',
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  headerEnergy: {
    fontSize: 12,
    color: '#FF6B35',
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  menuButton: {
    padding: 8,
  },
  hiveBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FF8C00',
  },
  bannerContent: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 8,
    fontFamily: 'Quicksand_600SemiBold',
  },
  energyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  energyBar: {
    width: 120,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 4,
    marginRight: 12,
    position: 'relative',
  },
  energyFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 4,
  },
  energyGlow: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 6,
  },
  energyPercentage: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    fontFamily: 'Quicksand_700Bold',
  },
  privacyBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 4,
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: '#FF8C00',
  },
  tabButtonText: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  activeTabText: {
    color: '#FF8C00',
  },
  tabContent: {
    flex: 1,
  },
  messageContainer: {
    flexDirection: 'row',
    marginVertical: 4,
    maxWidth: '80%',
  },
  myMessage: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  otherMessage: {
    alignSelf: 'flex-start',
  },
  messageAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginHorizontal: 8,
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    maxWidth: '100%',
  },
  myBubble: {
    backgroundColor: '#FF8C00',
  },
  otherBubble: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
    fontFamily: 'Quicksand_400Regular',
  },
  myMessageText: {
    color: '#fff',
  },
  otherMessageText: {
    color: '#1B1B1B',
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4,
    fontFamily: 'Quicksand_400Regular',
  },
  myMessageTime: {
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'right',
  },
  otherMessageTime: {
    color: '#999',
  },
  voiceMessageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  voiceMessageContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  voiceWave: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    height: 16,
  },
  voiceBar: {
    width: 2,
    backgroundColor: '#FF8C00',
    borderRadius: 1,
    marginHorizontal: 0.5,
  },
  voiceDuration: {
    fontSize: 12,
    fontFamily: 'Quicksand_600SemiBold',
  },
  myVoiceDuration: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  otherVoiceDuration: {
    color: '#FF8C00',
  },
  messagesWrapper: {
    flex: 1,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexGrow: 1,
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  attachButton: {
    padding: 8,
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    maxHeight: 100,
    backgroundColor: '#f8f9fa',
  },
  vibeButton: {
    padding: 8,
    marginHorizontal: 8,
  },
  sendButton: {
    padding: 8,
    borderRadius: 20,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonActive: {
    backgroundColor: '#FF8C00',
  },
  sendButtonInactive: {
    backgroundColor: '#f0f0f0',
  },
  recordingButton: {
    backgroundColor: '#ff4444',
  },
  messageContent: {
    flex: 1,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
    fontFamily: 'Quicksand_600SemiBold',
  },
  vibeMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3e0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  vibeText: {
    fontSize: 14,
    color: '#FF8C00',
    fontWeight: '600',
    marginRight: 8,
    fontFamily: 'Quicksand_600SemiBold',
  },
  vibeIndicator: {
    width: 8,
    height: 8,
    backgroundColor: '#FF6B35',
    borderRadius: 4,
  },
  membersList: {
    flex: 1,
  },
  membersContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  memberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    marginBottom: 2,
    fontFamily: 'Quicksand_600SemiBold',
  },
  memberRole: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
    fontFamily: 'Quicksand_400Regular',
  },
  memberJoined: {
    fontSize: 11,
    color: '#999',
    fontFamily: 'Quicksand_400Regular',
  },
  adminBadge: {
    backgroundColor: '#FF8C00',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  adminBadgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  infoContainer: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff9f0',
  },
  infoCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FF8C00',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1B1B1B',
    marginBottom: 8,
    fontFamily: 'Quicksand_600SemiBold',
  },
  infoDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    fontFamily: 'Quicksand_400Regular',
  },
  infoText: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingTop: 44,
  },
  modalCancel: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'Quicksand_400Regular',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1B1B1B',
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalCreate: {
    fontSize: 16,
    color: '#FF8C00',
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    marginBottom: 8,
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalTextInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  privacyOptions: {
    gap: 12,
  },
  privacyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
  },
  selectedPrivacy: {
    borderColor: '#FF8C00',
    backgroundColor: '#fff9f0',
  },
  privacyOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    marginLeft: 12,
    fontFamily: 'Quicksand_600SemiBold',
  },
  privacyOptionSubtext: {
    fontSize: 12,
    color: '#666',
    marginLeft: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  infoSubtext: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'Quicksand_400Regular',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuOptionText: {
    flex: 1,
    marginLeft: 16,
  },
  menuOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    fontFamily: 'Quicksand_600SemiBold',
  },
  menuOptionSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    fontFamily: 'Quicksand_400Regular',
  },
  dangerText: {
    color: '#ff4444',
  },
  menuSection: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#f8f9fa',
    marginTop: 8,
  },
  menuSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    fontFamily: 'Quicksand_600SemiBold',
  },
  menuInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuInfoLabel: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'Quicksand_400Regular',
  },
  menuInfoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    fontFamily: 'Quicksand_600SemiBold',
  },
});

export default HiveScreen;
