import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Modal, Alert, FlatList, TextInput } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useThemeStore, allThemes } from '../stores/themeStore';
import { Theme } from '../constants/themes';
import { useTheme } from '../contexts/ThemeContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';

const ProfileScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { colors } = useTheme();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  // Mock my moments data
  const [myMoments, setMyMoments] = useState([
    {
      id: '1',
      content: 'Beautiful sunset at the beach today! Nature never fails to amaze me 🌅',
      time: '2 hours ago',
      likes: 24,
      comments: 5,
      image: 'https://picsum.photos/400/300?random=1',
      isLiked: false,
    },
    {
      id: '2',
      content: 'Finally finished my project! Hard work pays off 🎯',
      time: '4 hours ago',
      likes: 18,
      comments: 3,
      image: 'https://picsum.photos/400/300?random=2',
      isLiked: false,
    },
    {
      id: '3',
      content: 'Coffee and code - perfect Sunday morning ☕💻',
      time: '6 hours ago',
      likes: 32,
      comments: 8,
      image: 'https://picsum.photos/400/300?random=3',
      isLiked: true,
    },
    {
      id: '4',
      content: 'Family dinner was amazing! So grateful for these moments 🍽❤️',
      time: '8 hours ago',
      likes: 45,
      comments: 12,
      image: 'https://picsum.photos/400/300?random=4',
      isLiked: true,
    },
    {
      id: '5',
      content: 'Morning run complete! 5K personal best 🏃‍♂️💨',
      time: '12 hours ago',
      likes: 15,
      comments: 2,
      image: 'https://picsum.photos/400/300?random=5',
      isLiked: false,
    },
  ]);

  // Comments drawer state
  const [showCommentsDrawer, setShowCommentsDrawer] = useState(false);
  const [selectedMoment, setSelectedMoment] = useState<any>(null);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [collapsedReplies, setCollapsedReplies] = useState<Set<string>>(new Set());
  const [comments, setComments] = useState([
    { 
      id: '1', 
      momentId: '1', 
      author: 'Sarah Chen', 
      content: 'Absolutely gorgeous! Where was this?', 
      time: '1 hour ago',
      likes: 3,
      isLiked: false,
      replies: [
        { id: '1-1', author: 'Alex Johnson', content: 'Thanks! It was at Santa Monica beach', time: '45 mins ago', likes: 1, isLiked: false }
      ]
    },
    { 
      id: '2', 
      momentId: '1', 
      author: 'Mike Davis', 
      content: 'Wow, amazing colors!', 
      time: '1.5 hours ago',
      likes: 2,
      isLiked: false,
      replies: []
    },
    { 
      id: '3', 
      momentId: '2', 
      author: 'Emma Wilson', 
      content: 'Congratulations! 🎉', 
      time: '3 hours ago',
      likes: 5,
      isLiked: true,
      replies: [
        { id: '3-1', author: 'Alex Johnson', content: 'Thank you so much! 😊', time: '2.5 hours ago', likes: 2, isLiked: false },
        { id: '3-2', author: 'Tom Brown', content: 'Well deserved!', time: '2 hours ago', likes: 1, isLiked: false }
      ]
    },
    { 
      id: '4', 
      momentId: '3', 
      author: 'John Smith', 
      content: 'My kind of Sunday!', 
      time: '5 hours ago',
      likes: 1,
      isLiked: false,
      replies: []
    },
    { 
      id: '5', 
      momentId: '4', 
      author: 'Lisa Brown', 
      content: 'Looks so warm and lovely!', 
      time: '7 hours ago',
      likes: 4,
      isLiked: false,
      replies: []
    },
  ]);
  const { currentTheme, isPremiumUser, setTheme, setPremiumUser, getAvailableThemes, isThemePremium } = useThemeStore();

  // Mock user data
  const [user, setUser] = useState({
    name: 'Alex Thompson',
    username: '@alexthompson',
    bio: 'Digital creator | Bee enthusiast | Coffee lover ☕',
    beeLevel: 7,
    honeyCount: 2450,
    joinedDate: 'January 2024',
    avatar: 'https://i.pravatar.cc/150?img=currentuser',
  });

  // Modal handlers
  const handleEditProfile = () => {
    Alert.alert('Edit Profile', 'Navigate to edit profile screen');
  };

  const handleHelpSupport = () => {
    Alert.alert('Help & Support', 'Contact us at support@buzz.app 🐝');
  };

  // Moment interaction handlers
  const handleLikeMoment = (momentId: string) => {
    setMyMoments(prevMoments => 
      prevMoments.map(moment => 
        moment.id === momentId 
          ? { ...moment, isLiked: !moment.isLiked, likes: moment.isLiked ? moment.likes - 1 : moment.likes + 1 }
          : moment
      )
    );
  };

  const handleOpenComments = (moment: any) => {
    setSelectedMoment(moment);
    setShowCommentsDrawer(true);
  };

  const handleCloseComments = () => {
    setShowCommentsDrawer(false);
    setSelectedMoment(null);
    setNewComment('');
  };

  const handleAddComment = () => {
    if (newComment.trim() && selectedMoment) {
      if (replyingTo) {
        // Add as reply
        const reply = {
          id: Date.now().toString(),
          author: user.name,
          content: newComment.trim(),
          time: 'Just now',
          likes: 0,
          isLiked: false
        };
        setComments(prev => 
          prev.map(comment => 
            comment.id === replyingTo 
              ? { ...comment, replies: [...comment.replies, reply] }
              : comment
          )
        );
        setReplyingTo(null);
      } else {
        // Add as main comment
        const comment = {
          id: Date.now().toString(),
          momentId: selectedMoment.id,
          author: user.name,
          content: newComment.trim(),
          time: 'Just now',
          likes: 0,
          isLiked: false,
          replies: []
        };
        setComments(prev => [...prev, comment]);
        setMyMoments(prevMoments => 
          prevMoments.map(moment => 
            moment.id === selectedMoment.id 
              ? { ...moment, comments: moment.comments + 1 }
              : moment
          )
        );
      }
      setNewComment('');
    }
  };

  const handleLikeComment = (commentId: string) => {
    setComments(prev => 
      prev.map(comment => 
        comment.id === commentId 
          ? { ...comment, isLiked: !comment.isLiked, likes: comment.isLiked ? comment.likes - 1 : comment.likes + 1 }
          : comment
      )
    );
  };

  const handleLikeReply = (commentId: string, replyId: string) => {
    setComments(prev => 
      prev.map(comment => 
        comment.id === commentId 
          ? {
              ...comment,
              replies: comment.replies.map(reply => 
                reply.id === replyId 
                  ? { ...reply, isLiked: !reply.isLiked, likes: reply.isLiked ? reply.likes - 1 : reply.likes + 1 }
                  : reply
              )
            }
          : comment
      )
    );
  };

  const handleReplyToComment = (commentId: string) => {
    setReplyingTo(commentId);
  };

  const handleToggleReplies = (commentId: string) => {
    setCollapsedReplies(prev => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
      }
      return newSet;
    });
  };

  const renderMyMoment = ({ item }: { item: any }) => (
    <View style={[styles.momentCard, { backgroundColor: colors.surface }]}>
      <Image source={{ uri: item.image }} style={styles.momentImage} />
      <View style={styles.momentContent}>
        <Text style={[styles.momentText, { color: colors.text }]}>{item.content}</Text>
        <View style={styles.momentFooter}>
          <View style={styles.momentStats}>
            <TouchableOpacity 
              style={styles.momentStat} 
              onPress={() => handleLikeMoment(item.id)}
            >
              <Ionicons 
                name={item.isLiked ? "heart" : "heart-outline"} 
                size={16} 
                color={item.isLiked ? colors.error : colors.textSecondary} 
              />
              <Text style={[styles.momentStatText, { color: colors.textSecondary }]}>{item.likes}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.momentStat}
              onPress={() => handleOpenComments(item)}
            >
              <Ionicons name="chatbubble-outline" size={16} color={colors.textSecondary} />
              <Text style={[styles.momentStatText, { color: colors.textSecondary }]}>{item.comments}</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.momentTime, { color: colors.textSecondary }]}>{item.time}</Text>
        </View>
      </View>
    </View>
  );

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
        <TouchableOpacity style={[styles.settingsButton, { backgroundColor: colors.surface }]} onPress={() => navigation.navigate('Settings' as never)}>
          <Text style={[styles.settingsText, { color: colors.text }]}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Info */}
        <View style={[styles.profileSection, { backgroundColor: colors.surface }]}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
            <TouchableOpacity style={[styles.changeAvatarButton, { backgroundColor: colors.primary }]}>
              <Text style={[styles.changeAvatarText, { color: colors.text }]}>Change</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: colors.text }]}>{user.name}</Text>
            <Text style={[styles.userHandle, { color: colors.textSecondary }]}>{user.username}</Text>
            <Text style={[styles.bio, { color: colors.textSecondary }]}>{user.bio}</Text>
          </View>
        </View>

        {/* Stats Section */}
        <View style={[styles.statsSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Bee Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.primary }]}>{user.beeLevel}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Bee Level</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.primary }]}>{user.honeyCount}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Honey</Text>
            </View>
          </View>
        </View>

        {/* My Moments Section */}
        <View style={[styles.momentsSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>My Moments</Text>
          {myMoments.map((moment) => (
            <View key={moment.id}>
              {renderMyMoment({ item: moment })}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Comments Drawer Modal */}
      <Modal
        visible={showCommentsDrawer}
        animationType="slide"
        presentationStyle="overFullScreen"
        transparent={true}
        onRequestClose={handleCloseComments}
      >
        {/* Blur Background */}
        <View style={styles.commentsBlurOverlay} />
        
        <View style={[styles.commentsDrawer, { backgroundColor: colors.surface }]}>
          <View style={[styles.commentsHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={handleCloseComments}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
            <Text style={[styles.commentsTitle, { color: colors.text }]}>Comments</Text>
            <View style={{ width: 24 }} />
          </View>
          
          <ScrollView style={styles.commentsContent} showsVerticalScrollIndicator={false}>
            {selectedMoment && (
              <View style={[styles.selectedMoment, { backgroundColor: colors.background }]}>
                <Text style={[styles.selectedMomentText, { color: colors.text }]}>{selectedMoment.content}</Text>
                <Text style={[styles.selectedMomentTime, { color: colors.textSecondary }]}>{selectedMoment.time}</Text>
              </View>
            )}
            
            <View style={styles.commentsList}>
              {comments
                .filter(comment => comment.momentId === selectedMoment?.id)
                .map(comment => (
                  <View key={comment.id} style={styles.commentContainer}>
                    <View style={[styles.commentItem, { borderBottomColor: colors.border }]}>
                      <View style={styles.commentMain}>
                        <Text style={[styles.commentAuthor, { color: colors.text }]}>{comment.author}</Text>
                        <Text style={[styles.commentText, { color: colors.text }]}>{comment.content}</Text>
                        <Text style={[styles.commentTime, { color: colors.textSecondary }]}>{comment.time}</Text>
                      </View>
                      
                      <View style={styles.commentActions}>
                        <TouchableOpacity 
                          style={styles.commentActionButton}
                          onPress={() => handleLikeComment(comment.id)}
                        >
                          <Ionicons 
                            name={comment.isLiked ? "heart" : "heart-outline"} 
                            size={16} 
                            color={comment.isLiked ? colors.error : colors.textSecondary} 
                          />
                          <Text style={[styles.commentActionText, { color: colors.textSecondary }]}>{comment.likes}</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                          style={styles.commentActionButton}
                          onPress={() => handleReplyToComment(comment.id)}
                        >
                          <Text style={[styles.commentActionText, { color: colors.primary }]}>Reply</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                    
                    {/* Replies */}
                    {comment.replies.length > 0 && (
                      <View style={styles.repliesSection}>
                        <TouchableOpacity 
                          style={styles.repliesToggle}
                          onPress={() => handleToggleReplies(comment.id)}
                        >
                          <Text style={[styles.repliesToggleText, { color: colors.primary }]}>
                            {collapsedReplies.has(comment.id) ? `View ${comment.replies.length} ${comment.replies.length === 1 ? 'reply' : 'replies'}` : `Hide ${comment.replies.length} ${comment.replies.length === 1 ? 'reply' : 'replies'}`}
                          </Text>
                        </TouchableOpacity>
                        
                        {!collapsedReplies.has(comment.id) && (
                          <View style={styles.repliesList}>
                            {comment.replies.map(reply => (
                              <View key={reply.id} style={[styles.replyItem, { borderBottomColor: colors.border }]}>
                                <View style={styles.replyMain}>
                                  <Text style={[styles.replyAuthor, { color: colors.text }]}>{reply.author}</Text>
                                  <Text style={[styles.replyText, { color: colors.text }]}>{reply.content}</Text>
                                  <Text style={[styles.replyTime, { color: colors.textSecondary }]}>{reply.time}</Text>
                                </View>
                                
                                <TouchableOpacity 
                                  style={styles.replyLikeButton}
                                  onPress={() => handleLikeReply(comment.id, reply.id)}
                                >
                                  <Ionicons 
                                    name={reply.isLiked ? "heart" : "heart-outline"} 
                                    size={14} 
                                    color={reply.isLiked ? colors.error : colors.textSecondary} 
                                  />
                                  <Text style={[styles.replyLikeText, { color: colors.textSecondary }]}>{reply.likes}</Text>
                                </TouchableOpacity>
                              </View>
                            ))}
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                ))}
            </View>
          </ScrollView>
          
          <View style={[styles.commentInputContainer, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
            <TextInput
              style={[styles.commentInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
              placeholder={replyingTo ? `Reply to ${comments.find(c => c.id === replyingTo)?.author}...` : "Add a comment..."}
              placeholderTextColor={colors.textSecondary}
              value={newComment}
              onChangeText={setNewComment}
              multiline
              maxLength={200}
              onFocus={() => replyingTo && setReplyingTo(null)} // Clear reply when focusing
            />
            <TouchableOpacity 
              style={[styles.commentSendButton, newComment.trim() ? { backgroundColor: colors.primary } : { backgroundColor: colors.border }]}
              onPress={handleAddComment}
              disabled={!newComment.trim()}
            >
              <Ionicons 
                name="send" 
                size={20} 
                color={newComment.trim() ? colors.text : colors.textSecondary} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Quicksand_700Bold',
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsText: {
    fontSize: 18,
  },
  content: {
    flex: 1,
  },
  profileSection: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
  },
  changeAvatarButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  changeAvatarText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  userInfo: {
    alignItems: 'center',
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
    fontFamily: 'Quicksand_700Bold',
  },
  userHandle: {
    fontSize: 16,
    marginBottom: 8,
    fontFamily: 'Quicksand_400Regular',
  },
  bio: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    fontFamily: 'Quicksand_400Regular',
  },
  statsSection: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    fontFamily: 'Quicksand_600SemiBold',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
    fontFamily: 'Quicksand_700Bold',
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  accountSection: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  menuItemText: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
  },
  menuArrow: {
    fontSize: 18,
    fontFamily: 'Quicksand_400Regular',
  },
  signOutText: {
    color: '#FF4444',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalCancelText: {
    fontSize: 16,
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalSaveText: {
    fontSize: 16,
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalMenuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalMenuItemText: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
  },
  modalMenuItemValue: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
  },
  // Theme styles
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderWidth: 2,
    borderRadius: 8,
    marginBottom: 8,
  },
  themeOptionActive: {
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  themePreview: {
    width: 60,
    height: 40,
    borderRadius: 6,
    padding: 6,
    marginRight: 12,
  },
  previewHeader: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  previewDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginRight: 2,
  },
  previewContent: {
    flex: 1,
  },
  previewLine: {
    height: 1,
    borderRadius: 0.5,
    marginBottom: 2,
  },
  themeInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  themeName: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  themeBadges: {
    flexDirection: 'row',
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 4,
  },
  premiumBadge: {
  },
  activeBadge: {
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  // My Moments styles
  momentsSection: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
    flex: 1,
  },
  momentsFlatList: {
    flex: 1,
  },
  momentsList: {
    gap: 32, // Further increased spacing between moments
    paddingBottom: 20,
  },
  momentCard: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 8, // Additional margin for better separation
  },
  momentImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  momentContent: {
    padding: 16,
  },
  momentText: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  momentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  momentStats: {
    flexDirection: 'row',
    gap: 16,
  },
  momentStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  momentStatText: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
  },
  momentTime: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  // Comments drawer styles
  commentsDrawer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%', // Exactly half the screen
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  commentsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  commentsTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  commentsContent: {
    flex: 1,
  },
  selectedMoment: {
    padding: 16,
    margin: 16,
    borderRadius: 12,
  },
  selectedMomentText: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    marginBottom: 8,
  },
  selectedMomentTime: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  commentsList: {
    paddingHorizontal: 16,
  },
  commentItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
    marginBottom: 4,
  },
  commentText: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    marginBottom: 4,
  },
  commentTime: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    gap: 12,
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    maxHeight: 80,
  },
  commentSendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Blur background and enhanced comment styles
  commentsBlurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  commentContainer: {
    marginBottom: 8,
  },
  commentMain: {
    flex: 1,
  },
  commentActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  commentActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  commentActionText: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
  },
  // Replies styles
  repliesSection: {
    marginLeft: 16,
    marginTop: 8,
  },
  repliesToggle: {
    paddingVertical: 4,
  },
  repliesToggleText: {
    fontSize: 14,
    fontFamily: 'Quicksand_600SemiBold',
  },
  repliesList: {
    marginTop: 8,
  },
  replyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    marginBottom: 4,
  },
  replyMain: {
    flex: 1,
    marginRight: 12,
  },
  replyAuthor: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
    marginBottom: 2,
  },
  replyText: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
    marginBottom: 2,
  },
  replyTime: {
    fontSize: 11,
    fontFamily: 'Quicksand_400Regular',
  },
  replyLikeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  replyLikeText: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
});

export default ProfileScreen;
