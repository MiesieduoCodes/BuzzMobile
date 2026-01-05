import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Image, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { useNavigation, NavigationProp, useRoute, RouteProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from '../contexts/TranslationContext';
import { useAuth } from '../contexts/AuthContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import BackendService, { Message as BackendMessage } from '../services/BackendService';
import EmptyState from '../components/EmptyState';

interface Message {
  id: string;
  text: string;
  sender: 'me' | 'other';
  time: string;
  avatar?: string;
  isVoiceMessage?: boolean;
  voiceDuration?: number;
  translatedText?: string;
  isTranslating?: boolean;
}

type ChatScreenRouteProp = RouteProp<StackParamList, 'PrivateBuzz'>;

const ChatScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const route = useRoute<ChatScreenRouteProp>();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  const { selectedLanguage, autoTranslate, translateText, isTranslating } = useTranslation();
  const { userId } = route.params || { userId: '' };

  // State for real data
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatUser, setChatUser] = useState<any>(null);
  const [messageText, setMessageText] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Load messages from backend
  useEffect(() => {
    if (user && userId) {
      loadMessages();
      loadChatUser();
    }
  }, [user, userId]);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const backendMessages = await BackendService.getInstance().getMessages(userId);
      
      // Convert BackendMessage to Message format
      const displayMessages = backendMessages.map(msg => ({
        id: msg.id,
        text: msg.text,
        sender: msg.senderId === user?.uid ? 'me' as const : 'other' as const,
        time: new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        avatar: msg.senderAvatar,
        isVoiceMessage: msg.isVoiceMessage,
        voiceDuration: msg.voiceDuration,
      }));
      
      setMessages(displayMessages.reverse()); // Reverse to show newest at bottom
    } catch (error) {
      console.error('Error loading messages:', error);
      Alert.alert('Error', 'Failed to load messages. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadChatUser = async () => {
    try {
      const userData = await BackendService.getInstance().getUser(userId);
      if (userData) {
        setChatUser({
          id: userData.uid,
          name: userData.displayName || 'Unknown User',
          avatar: userData.photoURL || 'https://i.pravatar.cc/150?img=1',
          status: userData.isOnline ? 'buzzing' : 'offline',
        });
      }
    } catch (error) {
      console.error('Error loading chat user:', error);
      // Set default user data
      setChatUser({
        id: userId,
        name: 'Unknown User',
        avatar: 'https://i.pravatar.cc/150?img=1',
        status: 'offline',
      });
    }
  };

  const sendMessage = async () => {
    if (!messageText.trim() || !user || !userId) return;

    try {
      setIsSending(true);
      const messageData = {
        text: messageText.trim(),
        senderId: user.uid,
        senderName: user.displayName || 'Unknown',
        senderAvatar: user.photoURL || 'https://i.pravatar.cc/150?img=1',
        receiverId: userId,
        timestamp: new Date(),
        isRead: false,
        isVoiceMessage: false,
      };

      await BackendService.getInstance().createMessage(messageData);
      setMessageText('');
      
      // Reload messages to show the new one
      loadMessages();
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  if (!fontsLoaded) {
    return null;
  }

  useEffect(() => {
    // Auto-scroll to bottom when new messages are added
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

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
    sendMessage();
  };

  const handleVoiceMessage = () => {
    if (!isRecording) {
      setIsRecording(true);
      setRecordingDuration(0);
      // Start recording logic here
      console.log('Starting voice recording...');
    } else {
      setIsRecording(false);
      // Stop recording and send voice message
      console.log('Stopping voice recording...');
      // Mock voice message
      const voiceMsg: Message = {
        id: Date.now().toString(),
        text: 'Voice message',
        sender: 'me',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isVoiceMessage: true,
        voiceDuration: recordingDuration,
      };
      setMessages([...messages, voiceMsg]);
    }
  };

  const handlePlayVoice = (messageId: string) => {
    if (isPlaying === messageId) {
      setIsPlaying(null); // Stop playing
    } else {
      setIsPlaying(messageId); // Start playing
      // Mock playback - in real app would play actual audio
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

  const toggleTranslation = (messageId: string) => {
    setMessages(prevMessages => 
      prevMessages.map(msg => {
        if (msg.id === messageId) {
          return { ...msg, translatedText: undefined };
        }
        return msg;
      })
    );
  };

  const translateMessage = async (messageId: string) => {
    const message = messages.find(msg => msg.id === messageId);
    if (!message || message.sender === 'me') return;

    // Set translating state
    setMessages(prevMessages => 
      prevMessages.map(msg => 
        msg.id === messageId ? { ...msg, isTranslating: true } : msg
      )
    );

    try {
      const translated = await translateText(message.text);
      setMessages(prevMessages => 
        prevMessages.map(msg => 
          msg.id === messageId ? { ...msg, translatedText: translated, isTranslating: false } : msg
        )
      );
    } catch (error) {
      console.error('Translation error:', error);
      setMessages(prevMessages => 
        prevMessages.map(msg => 
          msg.id === messageId ? { ...msg, isTranslating: false } : msg
        )
      );
    }
  };

  // Auto-translate messages when autoTranslate is enabled or language changes
  useEffect(() => {
    if (autoTranslate && selectedLanguage.code !== 'en') {
      messages.forEach(message => {
        if (message.sender === 'other' && !message.translatedText && !message.isTranslating) {
          translateMessage(message.id);
        }
      });
    }
  }, [autoTranslate, selectedLanguage]);

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.messageContainer, item.sender === 'me' ? styles.myMessage : styles.otherMessage]}>
      {item.sender === 'other' && (
        <Image source={{ uri: item.avatar }} style={styles.messageAvatar} />
      )}
      <View style={[styles.messageBubble, item.sender === 'me' ? { backgroundColor: colors.primary } : { backgroundColor: colors.surface }, item.sender === 'me' ? styles.myBubble : styles.otherBubble]}>
        {item.isVoiceMessage ? (
          <TouchableOpacity 
            style={styles.voiceMessageContainer}
            onPress={() => handlePlayVoice(item.id)}
          >
            <View style={styles.voiceMessageContent}>
              <Ionicons 
                name={isPlaying === item.id ? "pause" : "play"} 
                size={20} 
                color={item.sender === 'me' ? '#fff' : colors.primary} 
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
                        backgroundColor: item.sender === 'me' 
                          ? 'rgba(255, 255, 255, 0.7)' 
                          : colors.primary
                      }
                    ]}
                  />
                ))}
              </View>
              <Text style={[
                styles.voiceDuration,
                item.sender === 'me' ? styles.myVoiceDuration : styles.otherVoiceDuration
              ]}>
                {formatDuration(item.voiceDuration || 3)}
              </Text>
            </View>
          </TouchableOpacity>
        ) : (
          <>
            <View style={styles.messageTextContainer}>
              <Text style={[styles.messageText, { color: item.sender === 'me' ? '#fff' : colors.text }]}>
                {item.isTranslating ? (
                  <ActivityIndicator size="small" color={item.sender === 'me' ? '#fff' : colors.primary} />
                ) : (
                  (item.translatedText && autoTranslate && item.sender === 'other') ? item.translatedText : item.text
                )}
              </Text>
              {item.sender === 'other' && autoTranslate && item.translatedText && (
                <TouchableOpacity 
                  style={styles.originalTextButton}
                  onPress={() => toggleTranslation(item.id)}
                >
                  <Text style={[styles.originalTextText, { color: colors.textSecondary }]}>
                    Show original
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            <Text style={[styles.messageTime, { color: item.sender === 'me' ? 'rgba(255,255,255,0.7)' : colors.textSecondary }]}>
              {item.time}
            </Text>
          </>
        )}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerUserInfo}>
          <TouchableOpacity onPress={() => {
            console.log('Viewing profile:', chatUser.name);
            navigation.navigate('UserProfile' as any, { userId: chatUser.id });
          }}>
            <Image source={{ uri: chatUser.avatar }} style={styles.headerAvatar} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={[styles.headerName, { color: colors.text }]}>{chatUser.name}</Text>
            <Text style={[styles.headerStatus, { color: colors.textSecondary }]}>{chatUser.status}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.headerButton} onPress={() => navigation.navigate('Call', { userId: chatUser.id })}>
          <Ionicons name="call" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView 
        style={styles.messagesContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          style={styles.messagesList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.messagesContent}
          ListEmptyComponent={
            loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading messages...</Text>
              </View>
            ) : (
              <EmptyState
                title="No Messages Yet"
                subtitle="Start the conversation with a friendly buzz!"
                icon="chatbubble-outline"
              />
            )
          }
        />
      </KeyboardAvoidingView>

      {/* Input Area */}
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        style={styles.keyboardAvoidingView}
      >
        <View style={[styles.inputContainer, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
          <TouchableOpacity style={styles.attachButton}>
            <Ionicons name="attach" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
          <TextInput
            style={[styles.textInput, { color: colors.text, borderColor: colors.border }]}
            placeholder="Type a message..."
            placeholderTextColor={colors.textSecondary}
            value={messageText}
            onChangeText={setMessageText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity style={styles.vibeButton}>
            <Ionicons name="happy" size={24} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[
              styles.sendButton, 
              { backgroundColor: messageText.trim() ? colors.primary : colors.border },
              messageText.trim() ? styles.sendButtonActive : styles.sendButtonInactive,
              isRecording && styles.recordingButton
            ]}
            onPress={messageText.trim() ? handleSendMessage : handleVoiceMessage}
          >
            <Ionicons 
              name={messageText.trim() ? "send" : isRecording ? "stop" : "mic"} 
              size={20} 
              color={
                messageText.trim() 
                  ? '#fff' 
                  : isRecording 
                    ? '#ff4444' 
                    : colors.textSecondary
              } 
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    borderBottomWidth: 1,
    paddingTop: 44, // Status bar height
  },
  headerUserInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  headerText: {
    marginLeft: 12,
  },
  headerName: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  headerStatus: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  headerButton: {
    padding: 8,
  },
  messagesContainer: {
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
  keyboardAvoidingView: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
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
    maxWidth: '100%',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
    fontFamily: 'Quicksand_400Regular',
  },
  myMessageText: {
  },
  otherMessageText: {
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    fontFamily: 'Quicksand_400Regular',
  },
  voiceMessageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    minWidth: 120,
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
    backgroundColor: '#FFB800',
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
    color: '#FFB800',
  },
  // Translation styles
  messageTextContainer: {
    gap: 4,
  },
  originalTextButton: {
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  originalTextText: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
    fontStyle: 'italic',
  },
});

export default ChatScreen;
