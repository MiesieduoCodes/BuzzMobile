import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, TextInput, Modal, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation, NavigationProp, useRoute, RouteProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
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
  const { colors } = useTheme();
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
        <TouchableOpacity 
          style={styles.messageContainer}
          onPress={() => navigation.navigate('UserProfile', { userId: item.sender })}
        >
          <Image source={{ uri: item.senderAvatar }} style={styles.messageAvatar} />
        </TouchableOpacity>
      )}
      <View style={[
        styles.messageBubble,
        item.sender === 'You' ? [styles.myBubble, { backgroundColor: colors.primary }] : [styles.otherBubble, { backgroundColor: colors.surface, borderColor: colors.border }]
      ]}>
        {item.sender !== 'You' && (
          <Text style={[styles.senderName, { color: colors.textSecondary }]}>{item.sender}</Text>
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
                color={item.sender === 'You' ? '#fff' : colors.primary} 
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
                          : colors.primary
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
          <View style={[styles.vibeMessage, { backgroundColor: colors.surface + '20', borderColor: colors.primary }]}>
            <Text style={[styles.vibeText, { color: colors.text }]}>{item.text}</Text>
            <View style={[styles.vibeIndicator, { backgroundColor: colors.primary }]} />
          </View>
        ) : (
          <Text style={[
            styles.messageText,
            item.sender === 'You' ? [styles.myMessageText, { color: '#fff' }] : [styles.otherMessageText, { color: colors.text }]
          ]}>
            {item.text}
          </Text>
        )}
        <Text style={[
          styles.messageTime,
          item.sender === 'You' ? [styles.myMessageTime, { color: 'rgba(255, 255, 255, 0.7)' }] : [styles.otherMessageTime, { color: colors.textSecondary }]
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
    <View style={[styles.memberContainer, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
      <TouchableOpacity 
        style={styles.memberAvatarContainer}
        onPress={() => navigation.navigate('UserProfile', { userId: item.id })}
      >
        <Image source={{ uri: item.avatar }} style={styles.memberAvatar} />
      </TouchableOpacity>
      <View style={styles.memberInfo}>
        <Text style={[styles.memberName, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.memberRole, { color: colors.textSecondary }]}>{item.role === 'admin' ? '👑 Admin' : '🐝 Member'}</Text>
        <Text style={[styles.memberJoined, { color: colors.textSecondary }]}>Joined {item.joinedDate}</Text>
      </View>
      {item.role === 'admin' && (
        <View style={[styles.adminBadge, { backgroundColor: colors.primary }]}>
          <Text style={[styles.adminBadgeText, { color: colors.text }]}>Admin</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <View style={styles.hiveAvatarContainer}>
            <Image source={{ uri: hive.avatar }} style={styles.headerAvatar} />
            <View style={styles.energyRing} />
          </View>
          <View style={styles.headerText}>
            <Text style={[styles.headerName, { color: colors.text }]}>{hive.name}</Text>
            <View style={styles.headerStats}>
              <Text style={[styles.headerMembers, { color: colors.textSecondary }]}>{hive.memberCount} 🐝</Text>
              <Text style={[styles.headerEnergy, { color: colors.textSecondary }]}>⚡ {hive.energy}</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.menuButton} onPress={() => setShowMenuModal(true)}>
          <Ionicons name="ellipsis-vertical" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Hive Banner */}
      <View style={[styles.hiveBanner, { backgroundColor: colors.surface }]}>
        <View style={styles.bannerContent}>
          <Text style={[styles.bannerTitle, { color: colors.text }]}>Community Energy</Text>
          <View style={styles.energyContainer}>
            <View style={[styles.energyBar, { backgroundColor: colors.border }]}>
              <View style={[styles.energyFill, { width: `${(hive.energy / hive.maxEnergy) * 100}%`, backgroundColor: colors.primary }]} />
              <View style={styles.energyGlow} />
            </View>
            <Text style={[styles.energyPercentage, { color: colors.textSecondary }]}>{Math.round((hive.energy / hive.maxEnergy) * 100)}%</Text>
          </View>
        </View>
        <View style={styles.privacyBadge}>
          <Ionicons 
            name={hive.isPrivate ? "lock-closed" : "globe"} 
            size={20} 
            color={hive.isPrivate ? colors.warning : colors.success} 
          />
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={[styles.tabNavigation, { borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'messages' && [styles.activeTab, { borderBottomColor: colors.primary }]]}
          onPress={() => setActiveTab('messages')}
        >
          <Ionicons 
            name="chatbubble-ellipses" 
            size={20} 
            color={activeTab === 'messages' ? colors.primary : colors.text} 
          />
          <Text style={[styles.tabButtonText, activeTab === 'messages' ? { color: colors.primary } : { color: colors.text }]}>Buzz</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'members' && [styles.activeTab, { borderBottomColor: colors.primary }]]}
          onPress={() => setActiveTab('members')}
        >
          <Ionicons 
            name="people" 
            size={20} 
            color={activeTab === 'members' ? colors.primary : colors.text} 
          />
          <Text style={[styles.tabButtonText, activeTab === 'members' ? { color: colors.primary } : { color: colors.text }]}>Swarm</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'info' && [styles.activeTab, { borderBottomColor: colors.primary }]]}
          onPress={() => setActiveTab('info')}
        >
          <Ionicons 
            name="information-circle" 
            size={20} 
            color={activeTab === 'info' ? colors.primary : colors.text} 
          />
          <Text style={[styles.tabButtonText, activeTab === 'info' ? { color: colors.primary } : { color: colors.text }]}>Hive</Text>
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
                  <Ionicons name="attach" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
                <TextInput
                  style={styles.textInput}
                  placeholder="Buzz the hive..."
                  placeholderTextColor={colors.textSecondary}
                  value={newMessage}
                  onChangeText={setNewMessage}
                  multiline
                  maxLength={500}
                />
                <TouchableOpacity style={styles.vibeButton}>
                  <Ionicons name="happy" size={24} color={colors.primary} />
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
                        ? colors.text 
                        : isRecording 
                          ? colors.error 
                          : colors.textSecondary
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
            style={[styles.membersList, { backgroundColor: colors.background }]}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.membersContent}
          />
        )}

        {activeTab === 'info' && (
          <ScrollView style={[styles.infoContainer, { backgroundColor: colors.background }]}>
            <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
              <Text style={[styles.infoTitle, { color: colors.text }]}>🐝 About {hive.name}</Text>
              <Text style={[styles.infoDescription, { color: colors.textSecondary }]}>{hive.description}</Text>
            </View>
            <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
              <Text style={[styles.infoTitle, { color: colors.text }]}>👑 Hive Keeper</Text>
              <Text style={[styles.infoText, { color: colors.text }]}>{hive.createdBy}</Text>
              <Text style={[styles.infoSubtext, { color: colors.textSecondary }]}>Since {hive.createdDate}</Text>
            </View>
            <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
              <Text style={[styles.infoTitle, { color: colors.text }]}>📜 Hive Rules</Text>
              <Text style={[styles.infoText, { color: colors.text }]}>• Spread positive vibes</Text>
              <Text style={[styles.infoText, { color: colors.text }]}>• Support fellow bees</Text>
              <Text style={[styles.infoText, { color: colors.text }]}>• Share creative honey</Text>
              <Text style={[styles.infoText, { color: colors.text }]}>• Keep the hive buzzing</Text>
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
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowMenuModal(false)}>
              <Text style={[styles.modalCancel, { color: colors.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Hive Options</Text>
            <View style={{ width: 60 }} />
          </View>

          <ScrollView style={styles.modalContent}>
            <TouchableOpacity style={styles.menuOption} onPress={handleMuteNotifications}>
              <Ionicons name="notifications-off" size={24} color={colors.textSecondary} />
              <View style={styles.menuOptionText}>
                <Text style={[styles.menuOptionTitle, { color: colors.text }]}>Mute Notifications</Text>
                <Text style={[styles.menuOptionSubtext, { color: colors.textSecondary }]}>Stop receiving notifications</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuOption} onPress={handleClearConversation}>
              <Ionicons name="trash" size={24} color={colors.error} />
              <View style={styles.menuOptionText}>
                <Text style={[styles.menuOptionTitle, styles.dangerText, { color: colors.error }]}>Clear Conversation</Text>
                <Text style={[styles.menuOptionSubtext, { color: colors.textSecondary }]}>Delete all messages permanently</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuOption} onPress={handleLeaveHive}>
              <Ionicons name="exit" size={24} color={colors.error} />
              <View style={styles.menuOptionText}>
                <Text style={[styles.menuOptionTitle, styles.dangerText, { color: colors.error }]}>Leave Hive</Text>
                <Text style={[styles.menuOptionSubtext, { color: colors.textSecondary }]}>Leave this community permanently</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </TouchableOpacity>

            <View style={styles.menuSection}>
              <Text style={[styles.menuSectionTitle, { color: colors.text }]}>Hive Information</Text>
            </View>

            <View style={styles.menuInfo}>
              <Text style={[styles.menuInfoLabel, { color: colors.textSecondary }]}>Created</Text>
              <Text style={[styles.menuInfoValue, { color: colors.text }]}>{hive.createdDate}</Text>
            </View>

            <View style={styles.menuInfo}>
              <Text style={[styles.menuInfoLabel, { color: colors.textSecondary }]}>Privacy</Text>
              <Text style={[styles.menuInfoValue, { color: colors.text }]}>{hive.isPrivate ? 'Private' : 'Public'}</Text>
            </View>

            <View style={styles.menuInfo}>
              <Text style={[styles.menuInfoLabel, { color: colors.textSecondary }]}>Members</Text>
              <Text style={[styles.menuInfoValue, { color: colors.text }]}>{hive.memberCount} bees</Text>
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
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
    borderWidth: 2,
  },
  headerText: {
    marginLeft: 12,
  },
  headerName: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'Quicksand_700Bold',
  },
  headerStats: {
    flexDirection: 'row',
    gap: 12,
  },
  headerMembers: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  headerEnergy: {
    fontSize: 12,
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
  },
  bannerContent: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 14,
    marginBottom: 8,
    fontFamily: 'Quicksand_600SemiBold',
  },
  energyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  energyBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  energyFill: {
    height: '100%',
    borderRadius: 4,
  },
  energyGlow: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: 6,
  },
  energyPercentage: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Quicksand_700Bold',
  },
  privacyBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabNavigation: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 4,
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
    marginBottom: 8,
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalTextInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    maxHeight: 100,
  },
  activeTab: {
    borderBottomWidth: 3,
  },
  tabButtonText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  activeTabText: {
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
    marginRight: 8,
  },
  messageAvatarContainer: {
    // No additional styles needed - uses messageAvatar styles
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    maxWidth: '100%',
  },
  myBubble: {
    marginLeft: 8,
  },
  otherBubble: {
    borderWidth: 1,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
    fontFamily: 'Quicksand_600SemiBold',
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
  },
  vibeMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  vibeText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  vibeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 8,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Quicksand_400Regular',
  },
  myMessageText: {
  },
  otherMessageText: {
  },
  memberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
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
  membersList: {
    flex: 1,
  },
  membersContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexGrow: 1,
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  attachButton: {
    padding: 8,
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    maxHeight: 100,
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
  },
  sendButtonInactive: {
  },
  recordingButton: {
  },
  messageContent: {
    flex: 1,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  memberAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  memberAvatarContainer: {
    // No additional styles needed - uses memberAvatar styles
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
    fontFamily: 'Quicksand_600SemiBold',
  },
  memberRole: {
    fontSize: 12,
    marginBottom: 2,
    fontFamily: 'Quicksand_400Regular',
  },
  memberJoined: {
    fontSize: 11,
    fontFamily: 'Quicksand_400Regular',
  },
  adminBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  adminBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  infoContainer: {
    flex: 1,
    padding: 16,
  },
  infoCard: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    fontFamily: 'Quicksand_600SemiBold',
  },
  infoDescription: {
    fontSize: 14,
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
    paddingTop: 44,
  },
  modalCancel: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalCreate: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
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
    borderRadius: 8,
  },
  selectedPrivacy: {
    borderWidth: 1,
    borderRadius: 8,
  },
  privacyOptionText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
    fontFamily: 'Quicksand_600SemiBold',
  },
  privacyOptionSubtext: {
    fontSize: 12,
    marginLeft: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  infoSubtext: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  modalContainer: {
    flex: 1,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  menuOptionText: {
    flex: 1,
    marginLeft: 16,
  },
  menuOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  menuOptionSubtext: {
    fontSize: 12,
    marginTop: 2,
    fontFamily: 'Quicksand_400Regular',
  },
  dangerText: {
  },
  menuSection: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: 8,
  },
  menuSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  menuInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  menuInfoLabel: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
  },
  menuInfoValue: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
});

export default HiveScreen;
