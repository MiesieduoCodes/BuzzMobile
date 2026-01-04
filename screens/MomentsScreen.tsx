import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, TextInput, ScrollView, Alert, Share, StatusBar } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import ChirpsDrawer from '../components/ChirpsDrawer';

interface Comment {
  id: string;
  authorId: string;
  author: string;
  avatar: string;
  content: string;
  time: string;
}

interface Moment {
  id: string;
  authorId: string;
  author: string;
  avatar: string;
  content: string;
  time: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  isOwn: boolean;
  commentsList: Comment[];
}

const MomentsScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { colors } = useTheme();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  // Mock moment data
  const [moments, setMoments] = useState<Moment[]>([
    {
      id: '1',
      authorId: 'sarah',
      author: 'Sarah Johnson',
      avatar: 'https://i.pravatar.cc/150?img=1',
      content: 'Beautiful sunset at the beach today! Nature never fails to amaze me 🌅',
      time: '2 hours ago',
      likes: 24,
      comments: 2,
      isLiked: false,
      isOwn: false,
      commentsList: [
        { id: 'c1', authorId: 'mike', author: 'Mike Chen', avatar: 'https://i.pravatar.cc/150?img=3', content: 'Absolutely stunning! 🌅', time: '1 hour ago' },
        { id: 'c2', authorId: 'emma', author: 'Emma Davis', avatar: 'https://i.pravatar.cc/150?img=4', content: 'Where was this taken?', time: '45 min ago' },
      ],
    },
    {
      id: '2',
      authorId: 'you',
      author: 'You',
      avatar: 'https://i.pravatar.cc/150?img=currentuser',
      content: 'Finally finished my project! Hard work pays off 🎯',
      time: '4 hours ago',
      likes: 18,
      comments: 3,
      isLiked: true,
      isOwn: true,
      commentsList: [
        { id: 'c3', authorId: 'alex', author: 'Alex Kim', avatar: 'https://i.pravatar.cc/150?img=5', content: 'Congratulations! 🎉', time: '3 hours ago' },
        { id: 'c4', authorId: 'sarah', author: 'Sarah Johnson', avatar: 'https://i.pravatar.cc/150?img=1', content: 'Sunday vibes! ☕', time: '2 hours ago' },
      ],
    },
    {
      id: '3',
      authorId: 'mike',
      author: 'Mike Chen',
      avatar: 'https://i.pravatar.cc/150?img=3',
      content: 'Coffee and code - perfect Sunday morning ☕💻',
      time: '6 hours ago',
      likes: 32,
      comments: 8,
      isLiked: false,
      isOwn: false,
      commentsList: [
        { id: 'c4', authorId: 'sarah', author: 'Sarah Johnson', avatar: 'https://i.pravatar.cc/150?img=1', content: 'Sunday vibes! ☕', time: '5 hours ago' },
        { id: 'c5', authorId: 'emma', author: 'Emma Davis', avatar: 'https://i.pravatar.cc/150?img=4', content: 'What are you working on?', time: '4 hours ago' },
      ],
    },
    {
      id: '4',
      authorId: 'emma',
      author: 'Emma Davis',
      avatar: 'https://i.pravatar.cc/150?img=4',
      content: 'Family dinner was amazing! So grateful for these moments 🍽❤️',
      time: '8 hours ago',
      likes: 45,
      comments: 5,
      isLiked: true,
      isOwn: false,
      commentsList: [
        { id: 'c6', authorId: 'alex', author: 'Alex Kim', avatar: 'https://i.pravatar.cc/150?img=5', content: 'Family time is the best! ❤️', time: '7 hours ago' },
        { id: 'c7', authorId: 'mike', author: 'Mike Chen', avatar: 'https://i.pravatar.cc/150?img=3', content: 'So true! Family goals achieved 🎯', time: '6 hours ago' },
      ],
    },
    {
      id: '5',
      authorId: 'alex',
      author: 'Alex Kim',
      avatar: 'https://i.pravatar.cc/150?img=5',
      content: 'Morning run complete! 5K personal best 🏃‍♂️💨',
      time: '12 hours ago',
      likes: 15,
      comments: 2,
      isLiked: false,
      isOwn: false,
      commentsList: [],
    },
  ]);

  const [newMoment, setNewMoment] = useState('');
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [selectedMoment, setSelectedMoment] = useState<Moment | null>(null);
  const [newComment, setNewComment] = useState('');

  const handleLike = (momentId: string) => {
    setMoments(prevMoments => 
      prevMoments.map(moment => {
        if (moment.id === momentId) {
          return {
            ...moment,
            isLiked: !moment.isLiked,
            likes: moment.isLiked ? moment.likes - 1 : moment.likes + 1
          };
        }
        return moment;
      })
    );
  };

  const handleComment = (moment: Moment) => {
    setSelectedMoment(moment);
    setShowCommentsModal(true);
  };

  const handleShare = async (moment: Moment) => {
    try {
      await Share.share({
        message: `${moment.content} - by ${moment.author}`,
        title: 'Moment from BuzzChat',
      });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const handlePostComment = () => {
    if (!newComment.trim() || !selectedMoment) return;

    const comment: Comment = {
      id: `c${Date.now()}`,
      authorId: 'you',
      author: 'You',
      avatar: 'https://i.pravatar.cc/150?img=currentuser',
      content: newComment,
      time: 'Just now',
    };

    setMoments(prevMoments => 
      prevMoments.map(moment => {
        if (moment.id === selectedMoment.id) {
          return {
            ...moment,
            comments: moment.comments + 1,
            commentsList: [...moment.commentsList, comment]
          };
        }
        return moment;
      })
    );

    setNewComment('');
  };

  const handleCreateMoment = () => {
    if (!newMoment.trim()) return;

    const newMomentItem: Moment = {
      id: `m${Date.now()}`,
      authorId: 'you',
      author: 'You',
      avatar: 'https://i.pravatar.cc/150?img=currentuser',
      content: newMoment,
      time: 'Just now',
      likes: 0,
      comments: 0,
      isLiked: false,
      isOwn: true,
      commentsList: [],
    };

    setMoments(prevMoments => [newMomentItem, ...prevMoments]);
    setNewMoment('');
  };

  if (!fontsLoaded) {
    return null;
  }

  const renderMomentItem = ({ item }: { item: Moment }) => (
    <View style={[styles.momentItem, { backgroundColor: colors.surface }]}>
      <View style={styles.momentHeader}>
        <TouchableOpacity 
          style={styles.authorAvatarContainer}
          onPress={() => navigation.navigate('UserProfile', { userId: item.authorId || 'unknown' })}
        >
          <Image source={{ uri: item.avatar }} style={styles.authorAvatar} />
        </TouchableOpacity>
        <View style={styles.momentMeta}>
          <Text style={[styles.authorName, { color: colors.text }]}>{item.author}</Text>
          <Text style={[styles.momentTime, { color: colors.textSecondary }]}>{item.time}</Text>
        </View>
        {item.isOwn && (
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-horizontal" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      <Text style={[styles.momentContent, { color: colors.text }]}>{item.content}</Text>
      <View style={styles.momentFooter}>
        <TouchableOpacity 
          style={[styles.interactionButton, item.isLiked && styles.likedButton, { backgroundColor: item.isLiked ? colors.error + '20' : 'transparent' }]}
          onPress={() => handleLike(item.id)}
        >
          <Ionicons 
            name={item.isLiked ? "heart" : "heart-outline"} 
            size={20} 
            color={item.isLiked ? colors.error : colors.textSecondary} 
          />
          <Text style={[styles.interactionText, item.isLiked && styles.likedText, { color: item.isLiked ? colors.error : colors.textSecondary }]}>
            {item.likes}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.interactionButton}
          onPress={() => handleComment(item)}
        >
          <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.interactionText, { color: colors.textSecondary }]}>{item.comments}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.interactionButton}
          onPress={() => handleShare(item)}
        >
          <Ionicons name="share-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.interactionText, { color: colors.textSecondary }]}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar 
        barStyle={colors.background === '#f8f9fa' ? 'dark-content' : 'light-content'}
        backgroundColor={colors.background}
        translucent={false}
      />
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Moments</Text>
      </View>

      {/* Create Moment Input */}
      <View style={[styles.createMomentContainer, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <TextInput
          style={[styles.createMomentInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
          placeholder="Share a moment..."
          placeholderTextColor={colors.textSecondary}
          value={newMoment}
          onChangeText={setNewMoment}
          multiline
          maxLength={280}
        />
        <TouchableOpacity style={[styles.postButton, newMoment.length > 0 && styles.postButtonActive, { backgroundColor: newMoment.length > 0 ? colors.primary : colors.border }]} onPress={handleCreateMoment}>
          <Text style={[styles.postButtonText, newMoment.length > 0 && styles.postButtonTextActive, { color: newMoment.length > 0 ? colors.text : colors.textSecondary }]}>Post</Text>
        </TouchableOpacity>
      </View>

      {/* Moments List */}
      <FlatList
        data={moments}
        renderItem={renderMomentItem}
        keyExtractor={(item) => item.id}
        style={styles.momentList}
        showsVerticalScrollIndicator={false}
      />

      {/* Chirps Drawer */}
      <ChirpsDrawer
        visible={showCommentsModal}
        onClose={() => setShowCommentsModal(false)}
        selectedBuzz={selectedMoment ? {
          id: selectedMoment.id,
          content: selectedMoment.content,
          time: selectedMoment.time,
          honey: selectedMoment.likes,
          chirps: selectedMoment.comments,
          isLiked: selectedMoment.isLiked
        } : null}
        chirps={selectedMoment?.commentsList.map(comment => ({
          id: comment.id,
          buzzId: selectedMoment.id,
          authorId: comment.authorId || 'unknown',
          author: comment.author,
          content: comment.content,
          time: comment.time,
          honey: 0,
          isLiked: false,
          replies: []
        })) || []}
        newChirp={newComment}
        setNewChirp={setNewComment}
        onAddChirp={handlePostComment}
        onLikeChirp={() => {}}
        onLikeReply={() => {}}
        onToggleReplies={() => {}}
        collapsedReplies={new Set()}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 25,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Quicksand_700Bold',
  },
  createMomentContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  createMomentInput: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    borderWidth: 1,
    textAlignVertical: 'top',
    minHeight: 80,
    marginBottom: 12,
  },
  postButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    alignSelf: 'flex-end',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  postButtonActive: {
    shadowColor: '#000',
    shadowOpacity: 0.3,
  },
  postButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  postButtonTextActive: {
  },
  momentList: {
    flex: 1,
  },
  momentItem: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  momentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  authorAvatarContainer: {
    // No additional styles needed - uses authorAvatar styles
  },
  momentMeta: {
    flex: 1,
    marginBottom: 4,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  momentTime: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  moreButton: {
    padding: 4,
  },
  moreText: {
    fontSize: 16,
  },
  momentContent: {
    fontSize: 16,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  momentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  interactionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  interactionText: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  likedButton: {
  },
  likedText: {
  },
  commentsOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  commentsBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  commentsDrawer: {
    height: '50%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  commentsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  commentsTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  commentsList: {
    flex: 1,
    padding: 20,
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    fontFamily: 'Quicksand_600SemiBold',
  },
  commentText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
    fontFamily: 'Quicksand_400Regular',
  },
  commentTime: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
    maxHeight: 80,
  },
  commentSendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentSendButtonActive: {
  },
});

export default MomentsScreen;
