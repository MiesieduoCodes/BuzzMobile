import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, FlatList, Modal, TextInput } from 'react-native';
import { useNavigation, NavigationProp, useRoute, RouteProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import Ionicons from '@expo/vector-icons/Ionicons';

type UserProfileRouteProp = RouteProp<StackParamList, 'UserProfile'>;

const UserProfileScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const route = useRoute<UserProfileRouteProp>();
  const { colors } = useTheme();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  const [user, setUser] = useState({
    id: route.params?.userId || 'user123',
    name: 'Sarah Chen',
    username: '@sarahchen',
    bio: 'Digital artist | Photography enthusiast | Nature lover 🌿',
    avatar: 'https://i.pravatar.cc/150?img=sarah',
    beeLevel: 12,
    honeyCount: 3850,
    posts: 234,
    followers: 5420,
    following: 312,
    isPrivate: false,
    isFollowing: false,
    isBlocked: false,
  });

  const [userMoments, setUserMoments] = useState([
    {
      id: '1',
      content: 'Golden hour at mountains! Nature never fails to inspire creativity 🏔️',
      time: '3 hours ago',
      likes: 89,
      comments: 12,
      image: 'https://picsum.photos/400/300?random=101',
      isLiked: false,
    },
    {
      id: '2',
      content: 'New art piece completed! This one took me 20 hours but worth every minute 🎨',
      time: '6 hours ago',
      likes: 156,
      comments: 28,
      image: 'https://picsum.photos/400/300?random=102',
      isLiked: true,
    },
    {
      id: '3',
      content: 'Coffee shop vibes and creative flow ☕✨',
      time: '12 hours ago',
      likes: 67,
      comments: 8,
      image: 'https://picsum.photos/400/300?random=103',
      isLiked: false,
    },
    {
      id: '4',
      content: 'Weekend hiking adventure! The view from the top was absolutely breathtaking 🥾',
      time: '1 day ago',
      likes: 234,
      comments: 45,
      image: 'https://picsum.photos/400/300?random=104',
      isLiked: true,
    },
    {
      id: '5',
      content: 'Studio setup tour! Where the magic happens 🎧💻',
      time: '2 days ago',
      likes: 128,
      comments: 19,
      image: 'https://picsum.photos/400/300?random=105',
      isLiked: false,
    },
  ]);

  const [commentsDrawerVisible, setCommentsDrawerVisible] = useState(false);
  const [selectedMoment, setSelectedMoment] = useState<any>(null);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState([
    { id: '1', momentId: '1', author: 'Mike Davis', content: 'Absolutely stunning! Where is this?', time: '2 hours ago', likes: 3, isLiked: false },
    { id: '2', momentId: '1', author: 'Emma Wilson', content: 'The colors are incredible!', time: '2.5 hours ago', likes: 5, isLiked: true },
    { id: '3', momentId: '2', author: 'John Smith', content: 'This is amazing work! 🎨', time: '5 hours ago', likes: 8, isLiked: false },
    { id: '4', momentId: '4', author: 'Lisa Brown', content: 'I need to hike there!', time: '20 hours ago', likes: 12, isLiked: true },
  ]);

  const handleFollow = () => {
    if (user.isFollowing) {
      setUser(prev => ({ ...prev, isFollowing: false, followers: prev.followers - 1 }));
      Alert.alert('Unfollowed', `You are no longer following ${user.name}`);
    } else {
      setUser(prev => ({ ...prev, isFollowing: true, followers: prev.followers + 1 }));
      Alert.alert('Following', `You are now following ${user.name}`);
    }
  };

  const handleMessage = () => {
    Alert.alert('Message', `Opening chat with ${user.name}...`);
  };

  const handleBlock = () => {
    Alert.alert(
      'Block User',
      `Are you sure you want to block ${user.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Block', 
          style: 'destructive',
          onPress: () => {
            setUser(prev => ({ ...prev, isBlocked: true }));
            Alert.alert('Blocked', `${user.name} has been blocked`);
          }
        },
      ]
    );
  };

  const handleReport = () => {
    Alert.alert(
      'Report User',
      `Report ${user.name} for inappropriate content or behavior?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Report', 
          style: 'destructive',
          onPress: () => Alert.alert('Reported', 'User has been reported to our moderation team')
        },
      ]
    );
  };

  const handleLikeMoment = (momentId: string) => {
    setUserMoments(prevMoments => 
      prevMoments.map(moment => 
        moment.id === momentId 
          ? { ...moment, isLiked: !moment.isLiked, likes: moment.isLiked ? moment.likes - 1 : moment.likes + 1 }
          : moment
      )
    );
  };

  const handleOpenComments = (moment: any) => {
    setSelectedMoment(moment);
    setCommentsDrawerVisible(true);
  };

  const handleCloseComments = () => {
    setCommentsDrawerVisible(false);
    setSelectedMoment(null);
    setNewComment('');
  };

  const handleAddComment = () => {
    if (newComment.trim() && selectedMoment) {
      const comment = {
        id: Date.now().toString(),
        momentId: selectedMoment.id,
        author: 'You',
        content: newComment.trim(),
        time: 'Just now',
        likes: 0,
        isLiked: false
      };
      setComments(prev => [...prev, comment]);
      setUserMoments(prevMoments => 
        prevMoments.map(moment => 
          moment.id === selectedMoment.id 
            ? { ...moment, comments: moment.comments + 1 }
            : moment
        )
      );
      setNewComment('');
    }
  };

  const renderUserMoment = ({ item }: { item: any }) => (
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

  if (user.isPrivate && !user.isFollowing) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>{user.name}</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={[styles.privateProfileContainer, { backgroundColor: colors.surface }]}>
          <View style={[styles.privateAvatarContainer, { backgroundColor: colors.background }]}>
            <Image source={{ uri: user.avatar }} style={styles.privateAvatar} />
            <View style={[styles.lockOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
              <Ionicons name="lock-closed" size={32} color={colors.text} />
            </View>
          </View>
          
          <Text style={[styles.privateName, { color: colors.text }]}>{user.name}</Text>
          <Text style={[styles.privateUsername, { color: colors.textSecondary }]}>{user.username}</Text>
          <Text style={[styles.privateBio, { color: colors.textSecondary }]}>
            This account is private
          </Text>
          
          <View style={styles.privateStats}>
            <View style={styles.privateStat}>
              <Text style={[styles.privateStatNumber, { color: colors.primary }]}>{user.posts}</Text>
              <Text style={[styles.privateStatLabel, { color: colors.textSecondary }]}>Posts</Text>
            </View>
            <View style={styles.privateStat}>
              <Text style={[styles.privateStatNumber, { color: colors.primary }]}>{user.followers}</Text>
              <Text style={[styles.privateStatLabel, { color: colors.textSecondary }]}>Followers</Text>
            </View>
            <View style={styles.privateStat}>
              <Text style={[styles.privateStatNumber, { color: colors.primary }]}>{user.following}</Text>
              <Text style={[styles.privateStatLabel, { color: colors.textSecondary }]}>Following</Text>
            </View>
          </View>
          
          <TouchableOpacity 
            style={[styles.followButton, { backgroundColor: colors.primary }]} 
            onPress={handleFollow}
          >
            <Text style={[styles.followButtonText, { color: colors.text }]}>
              {user.isFollowing ? 'Following' : 'Follow'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>{user.name}</Text>
        
        <TouchableOpacity onPress={() => Alert.alert(
          'Options',
          `What would you like to do with ${user.name}?`,
          [
            { text: 'Share Profile', onPress: () => Alert.alert('Share', 'Profile link copied!') },
            { text: 'Block User', onPress: handleBlock, style: 'destructive' },
            { text: 'Report User', onPress: handleReport, style: 'destructive' },
            { text: 'Cancel', style: 'cancel' },
          ]
        )}>
          <Ionicons name="ellipsis-vertical" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <FlatList
        style={styles.content}
        data={[
          { type: 'profile' },
          ...userMoments.map(moment => ({ type: 'moment', data: moment }))
        ]}
        renderItem={({ item }) => {
          if (item.type === 'profile') {
            return (
              <View style={[styles.profileSection, { backgroundColor: colors.surface }]}>
                <View style={styles.avatarContainer}>
                  <Image source={{ uri: user.avatar }} style={styles.avatar} />
                  <View style={[styles.levelBadge, { backgroundColor: colors.primary }]}>
                    <Text style={[styles.levelText, { color: colors.text }]}>Lv.{user.beeLevel}</Text>
                  </View>
                </View>
                
                <View style={styles.userInfo}>
                  <Text style={[styles.userName, { color: colors.text }]}>{user.name}</Text>
                  <Text style={[styles.userHandle, { color: colors.textSecondary }]}>{user.username}</Text>
                  <Text style={[styles.bio, { color: colors.textSecondary }]}>{user.bio}</Text>
                </View>
                
                <View style={styles.statsSection}>
                  <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: colors.primary }]}>{user.posts}</Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Posts</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: colors.primary }]}>{user.followers}</Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Followers</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: colors.primary }]}>{user.following}</Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Following</Text>
                  </View>
                </View>
                
                <View style={styles.actionButtons}>
                  <TouchableOpacity 
                    style={[styles.actionButton, user.isFollowing ? styles.followingButton : { backgroundColor: colors.primary }]} 
                    onPress={handleFollow}
                  >
                    <Text style={[styles.actionButtonText, user.isFollowing ? styles.followingButtonText : { color: colors.text }]}>
                      {user.isFollowing ? 'Following' : 'Follow'}
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.actionButton, { backgroundColor: colors.background, borderColor: colors.border }]} 
                    onPress={handleMessage}
                  >
                    <Ionicons name="mail-outline" size={18} color={colors.primary} />
                    <Text style={[styles.actionButtonText, { color: colors.primary }]}>Message</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          } else {
            return renderUserMoment({ item: (item as any).data });
          }
        }}
        keyExtractor={(item, index) => item.type === 'profile' ? 'profile' : (item as any).data.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
        ListHeaderComponent={<View style={{ height: 16 }} />}
        ListFooterComponent={<View style={{ height: 20 }} />}
      />

      <Modal
        visible={commentsDrawerVisible}
        animationType="slide"
        presentationStyle="overFullScreen"
        transparent={true}
        onRequestClose={handleCloseComments}
      >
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
                          onPress={() => {}}
                        >
                          <Ionicons 
                            name={comment.isLiked ? "heart" : "heart-outline"} 
                            size={16} 
                            color={comment.isLiked ? colors.error : colors.textSecondary} 
                          />
                          <Text style={[styles.commentActionText, { color: colors.textSecondary }]}>{comment.likes}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
            </View>
          </ScrollView>
          
          <View style={[styles.commentInputContainer, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
            <TextInput
              style={[styles.commentInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
              placeholder="Add a comment..."
              placeholderTextColor={colors.textSecondary}
              value={newComment}
              onChangeText={setNewComment}
              multiline
              maxLength={200}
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
  content: {
    flex: 1,
  },
  contentContainer: {
    gap: 16,
  },
  profileSection: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  levelBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelText: {
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  userInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Quicksand_700Bold',
    marginBottom: 4,
  },
  userHandle: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    marginBottom: 8,
  },
  bio: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'Quicksand_700Bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  followingButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  followingButtonText: {
    color: '#666',
  },
  momentCard: {
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 8,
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
    fontFamily: 'Quicksand_400Regular',
    marginBottom: 12,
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
  commentsBlurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  commentsDrawer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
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
  commentContainer: {
    marginBottom: 8,
  },
  commentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  commentMain: {
    flex: 1,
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
  commentActions: {
    marginLeft: 12,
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
  privateProfileContainer: {
    margin: 16,
    padding: 40,
    borderRadius: 12,
    alignItems: 'center',
  },
  privateAvatarContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  privateAvatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  privateName: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Quicksand_700Bold',
    marginBottom: 4,
  },
  privateUsername: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    marginBottom: 12,
  },
  privateBio: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    textAlign: 'center',
    marginBottom: 20,
  },
  privateStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  privateStat: {
    alignItems: 'center',
  },
  privateStatNumber: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'Quicksand_700Bold',
    marginBottom: 4,
  },
  privateStatLabel: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
  },
  followButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  followButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
});

export default UserProfileScreen;
