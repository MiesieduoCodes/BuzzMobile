import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, TextInput, Modal, ScrollView, Alert, Share } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import Ionicons from '@expo/vector-icons/Ionicons';

interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  time: string;
}

interface Moment {
  id: string;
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
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  // Mock moment data
  const [moments, setMoments] = useState<Moment[]>([
    {
      id: '1',
      author: 'Sarah Johnson',
      avatar: 'https://i.pravatar.cc/150?img=1',
      content: 'Beautiful sunset at the beach today! Nature never fails to amaze me 🌅',
      time: '2 hours ago',
      likes: 24,
      comments: 5,
      isLiked: false,
      isOwn: false,
      commentsList: [
        { id: 'c1', author: 'Mike Chen', avatar: 'https://i.pravatar.cc/150?img=3', content: 'Absolutely stunning! 🌅', time: '1 hour ago' },
        { id: 'c2', author: 'Emma Davis', avatar: 'https://i.pravatar.cc/150?img=4', content: 'Where was this taken?', time: '45 min ago' },
      ],
    },
    {
      id: '2',
      author: 'You',
      avatar: 'https://i.pravatar.cc/150?img=currentuser',
      content: 'Finally finished my project! Hard work pays off 🎯',
      time: '4 hours ago',
      likes: 18,
      comments: 3,
      isLiked: true,
      isOwn: true,
      commentsList: [
        { id: 'c3', author: 'Alex Kim', avatar: 'https://i.pravatar.cc/150?img=5', content: 'Congratulations! 🎉', time: '3 hours ago' },
      ],
    },
    {
      id: '3',
      author: 'Mike Chen',
      avatar: 'https://i.pravatar.cc/150?img=3',
      content: 'Coffee and code - perfect Sunday morning ☕💻',
      time: '6 hours ago',
      likes: 32,
      comments: 8,
      isLiked: false,
      isOwn: false,
      commentsList: [
        { id: 'c4', author: 'Sarah Johnson', avatar: 'https://i.pravatar.cc/150?img=1', content: 'Sunday vibes! ☕', time: '5 hours ago' },
        { id: 'c5', author: 'Emma Davis', avatar: 'https://i.pravatar.cc/150?img=4', content: 'What are you working on?', time: '4 hours ago' },
      ],
    },
    {
      id: '4',
      author: 'Emma Davis',
      avatar: 'https://i.pravatar.cc/150?img=4',
      content: 'Family dinner was amazing! So grateful for these moments 🍽❤️',
      time: '8 hours ago',
      likes: 45,
      comments: 12,
      isLiked: true,
      isOwn: false,
      commentsList: [
        { id: 'c6', author: 'Alex Kim', avatar: 'https://i.pravatar.cc/150?img=5', content: 'Family time is the best! ❤️', time: '7 hours ago' },
      ],
    },
    {
      id: '5',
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
    <View style={styles.momentItem}>
      <View style={styles.momentHeader}>
        <Image source={{ uri: item.avatar }} style={styles.authorAvatar} />
        <View style={styles.momentMeta}>
          <Text style={styles.authorName}>{item.author}</Text>
          <Text style={styles.momentTime}>{item.time}</Text>
        </View>
        {item.isOwn && (
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-horizontal" size={20} color="#999" />
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.momentContent}>{item.content}</Text>
      <View style={styles.momentFooter}>
        <TouchableOpacity 
          style={[styles.interactionButton, item.isLiked && styles.likedButton]}
          onPress={() => handleLike(item.id)}
        >
          <Ionicons 
            name={item.isLiked ? "heart" : "heart-outline"} 
            size={20} 
            color={item.isLiked ? '#ff4444' : '#666'} 
          />
          <Text style={[styles.interactionText, item.isLiked && styles.likedText]}>
            {item.likes}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.interactionButton}
          onPress={() => handleComment(item)}
        >
          <Ionicons name="chatbubble-outline" size={20} color="#666" />
          <Text style={styles.interactionText}>{item.comments}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.interactionButton}
          onPress={() => handleShare(item)}
        >
          <Ionicons name="share-outline" size={20} color="#666" />
          <Text style={styles.interactionText}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Moments</Text>
      </View>

      {/* Create Moment Input */}
      <View style={styles.createMomentContainer}>
        <TextInput
          style={styles.createMomentInput}
          placeholder="Share a moment..."
          placeholderTextColor="#999"
          value={newMoment}
          onChangeText={setNewMoment}
          multiline
          maxLength={280}
        />
        <TouchableOpacity style={[styles.postButton, newMoment.length > 0 && styles.postButtonActive]} onPress={handleCreateMoment}>
          <Text style={[styles.postButtonText, newMoment.length > 0 && styles.postButtonTextActive]}>Post</Text>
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

      {/* Comments Modal */}
      <Modal
        visible={showCommentsModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowCommentsModal(false)}
      >
        <View style={styles.commentsOverlay}>
          <TouchableOpacity 
            style={styles.commentsBackdrop} 
            activeOpacity={1} 
            onPress={() => setShowCommentsModal(false)}
          />
          <View style={styles.commentsDrawer}>
            <View style={styles.commentsHeader}>
              <TouchableOpacity onPress={() => setShowCommentsModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
              <Text style={styles.commentsTitle}>Comments</Text>
              <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.commentsList}>
              {selectedMoment?.commentsList.map((comment) => (
                <View key={comment.id} style={styles.commentItem}>
                  <Image source={{ uri: comment.avatar }} style={styles.commentAvatar} />
                  <View style={styles.commentContent}>
                    <Text style={styles.commentAuthor}>{comment.author}</Text>
                    <Text style={styles.commentText}>{comment.content}</Text>
                    <Text style={styles.commentTime}>{comment.time}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>

            <View style={styles.commentInputContainer}>
              <TextInput
                style={styles.commentInput}
                placeholder="Add a comment..."
                placeholderTextColor="#999"
                value={newComment}
                onChangeText={setNewComment}
                multiline
              />
              <TouchableOpacity 
                style={[styles.commentSendButton, newComment.trim() && styles.commentSendButtonActive]}
                onPress={handlePostComment}
                disabled={!newComment.trim()}
              >
                <Ionicons name="send" size={20} color={newComment.trim() ? '#fff' : '#999'} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingTop: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1B1B1B',
    fontFamily: 'Quicksand_700Bold',
  },
  createMomentContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  createMomentInput: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    textAlignVertical: 'top',
    minHeight: 80,
    marginBottom: 12,
  },
  postButton: {
    backgroundColor: '#e0e0e0',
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
    backgroundColor: '#FFC044',
    shadowColor: '#FFC044',
    shadowOpacity: 0.3,
  },
  postButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
    fontFamily: 'Quicksand_600SemiBold',
  },
  postButtonTextActive: {
    color: '#fff',
  },
  momentList: {
    flex: 1,
  },
  momentItem: {
    backgroundColor: '#fff',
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
  momentMeta: {
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1B1B1B',
    fontFamily: 'Quicksand_600SemiBold',
  },
  momentTime: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'Quicksand_400Regular',
  },
  moreButton: {
    padding: 4,
  },
  moreText: {
    fontSize: 16,
    color: '#999',
  },
  momentContent: {
    fontSize: 16,
    color: '#1B1B1B',
    lineHeight: 22,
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
    color: '#666',
    fontFamily: 'Quicksand_400Regular',
  },
  likedButton: {
    backgroundColor: '#ffe8e8',
  },
  likedText: {
    color: '#ff4444',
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
    backgroundColor: '#fff',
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
    borderBottomColor: '#e0e0e0',
  },
  commentsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1B1B1B',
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
    color: '#1B1B1B',
    marginBottom: 4,
    fontFamily: 'Quicksand_600SemiBold',
  },
  commentText: {
    fontSize: 14,
    color: '#1B1B1B',
    lineHeight: 20,
    marginBottom: 4,
    fontFamily: 'Quicksand_400Regular',
  },
  commentTime: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'Quicksand_400Regular',
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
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
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentSendButtonActive: {
    backgroundColor: '#FFC044',
  },
});

export default MomentsScreen;
