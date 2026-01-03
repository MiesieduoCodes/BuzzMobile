import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useTheme } from '../contexts/ThemeContext';
import Ionicons from '@expo/vector-icons/Ionicons';

interface Chirp {
  id: string;
  buzzId: string;
  authorId: string;
  author: string;
  content: string;
  time: string;
  honey: number;
  isLiked: boolean;
  replies: {
    id: string;
    authorId: string;
    author: string;
    content: string;
    time: string;
    honey: number;
    isLiked: boolean;
  }[];
}

interface Buzz {
  id: string;
  content: string;
  time: string;
  image?: string;
  honey: number;
  chirps: number;
  isLiked: boolean;
}

interface ChirpsDrawerProps {
  visible: boolean;
  onClose: () => void;
  selectedBuzz: Buzz | null;
  chirps: Chirp[];
  newChirp: string;
  setNewChirp: (text: string) => void;
  onAddChirp: () => void;
  onLikeChirp: (chirpId: string) => void;
  onLikeReply: (chirpId: string, replyId: string) => void;
  onToggleReplies: (chirpId: string) => void;
  collapsedReplies: Set<string>;
}

const ChirpsDrawer: React.FC<ChirpsDrawerProps> = ({
  visible,
  onClose,
  selectedBuzz,
  chirps,
  newChirp,
  setNewChirp,
  onAddChirp,
  onLikeChirp,
  onLikeReply,
  onToggleReplies,
  collapsedReplies,
}) => {
  const { colors } = useTheme();
  const navigation = useNavigation<NavigationProp<StackParamList>>();

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.commentsOverlay}>
        <TouchableOpacity 
          style={styles.commentsBackdrop} 
          activeOpacity={1} 
          onPress={onClose}
        />
        <View style={[styles.commentsDrawer, { backgroundColor: colors.surface }]}>
        <View style={[styles.commentsHeader, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
          <Text style={[styles.commentsTitle, { color: colors.text }]}>Chirps</Text>
          <View style={{ width: 24 }} />
        </View>
        
        <ScrollView style={styles.commentsContent} showsVerticalScrollIndicator={false}>
          {selectedBuzz && (
            <View style={[styles.selectedMoment, { backgroundColor: colors.background }]}>
              <Text style={[styles.selectedMomentText, { color: colors.text }]}>{selectedBuzz.content}</Text>
              <Text style={[styles.selectedMomentTime, { color: colors.textSecondary }]}>{selectedBuzz.time}</Text>
            </View>
          )}
          
          <View style={styles.chirpsList}>
            {chirps
              .filter(chirp => chirp.buzzId === selectedBuzz?.id)
              .map(chirp => (
                <View key={chirp.id} style={styles.chirpContainer}>
                  <View style={[styles.chirpItem, { borderBottomColor: colors.border }]}>
                    <View style={styles.chirpMain}>
                      <TouchableOpacity 
                        style={styles.chirpAuthorContainer}
                        onPress={() => navigation.navigate('UserProfile', { userId: chirp.authorId })}
                      >
                        <Text style={[styles.chirpAuthor, { color: colors.text }]}>{chirp.author}</Text>
                      </TouchableOpacity>
                      <Text style={[styles.chirpText, { color: colors.text }]}>{chirp.content}</Text>
                      <Text style={[styles.chirpTime, { color: colors.textSecondary }]}>{chirp.time}</Text>
                    </View>
                    
                    <View style={styles.chirpActions}>
                      <TouchableOpacity 
                        style={styles.chirpActionButton}
                        onPress={() => onLikeChirp(chirp.id)}
                      >
                        <Ionicons 
                          name={chirp.isLiked ? "heart" : "heart-outline"} 
                          size={16} 
                          color={chirp.isLiked ? colors.error : colors.textSecondary} 
                        />
                        <Text style={[styles.chirpActionText, { color: colors.textSecondary }]}>{chirp.honey}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  
                  {chirp.replies.length > 0 && (
                    <View style={styles.repliesSection}>
                      <TouchableOpacity 
                        style={styles.replyToggleButton}
                        onPress={() => onToggleReplies(chirp.id)}
                      >
                        <Ionicons 
                          name={collapsedReplies.has(chirp.id) ? "chevron-down" : "chevron-up"} 
                          size={16} 
                          color={colors.textSecondary} 
                        />
                        <Text style={[styles.replyToggleText, { color: colors.textSecondary }]}>
                          {collapsedReplies.has(chirp.id) ? `Show ${chirp.replies.length} replies` : `Hide ${chirp.replies.length} replies`}
                        </Text>
                      </TouchableOpacity>
                      
                      {!collapsedReplies.has(chirp.id) && chirp.replies.map((reply) => (
                        <View key={reply.id} style={styles.replyContainer}>
                          <View style={[styles.replyItem, { borderBottomColor: colors.border }]}>
                            <Text style={[styles.replyAuthor, { color: colors.textSecondary }]}>{reply.author}</Text>
                            <Text style={[styles.replyText, { color: colors.text }]}>{reply.content}</Text>
                            <Text style={[styles.replyTime, { color: colors.textSecondary }]}>{reply.time}</Text>
                          </View>
                          
                          <View style={styles.replyActions}>
                            <TouchableOpacity 
                              style={styles.replyActionButton}
                              onPress={() => onLikeReply(chirp.id, reply.id)}
                            >
                              <Ionicons 
                                name={reply.isLiked ? "heart" : "heart-outline"} 
                                size={14} 
                                color={reply.isLiked ? colors.error : colors.textSecondary} 
                              />
                              <Text style={[styles.replyActionText, { color: colors.textSecondary }]}>{reply.honey}</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ))}
          </View>
        </ScrollView>
        
        <View style={[styles.chirpInputContainer, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
          <TextInput
            style={[styles.chirpInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
            placeholder="Add a chirp..."
            placeholderTextColor={colors.textSecondary}
            value={newChirp}
            onChangeText={setNewChirp}
            multiline
            maxLength={200}
          />
          <TouchableOpacity 
            style={[styles.chirpSendButton, newChirp.trim() ? { backgroundColor: colors.primary } : { backgroundColor: colors.border }]}
            onPress={onAddChirp}
            disabled={!newChirp.trim()}
          >
            <Ionicons 
              name="send" 
              size={20} 
              color={newChirp.trim() ? colors.text : colors.textSecondary} 
            />
          </TouchableOpacity>
        </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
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
    height: '70%',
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
    paddingHorizontal: 20,
  },
  selectedMoment: {
    padding: 16,
    borderRadius: 12,
    marginVertical: 12,
  },
  selectedMomentText: {
    fontSize: 16,
    fontFamily: 'Quicksand_600SemiBold',
    marginBottom: 4,
  },
  selectedMomentTime: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
  },
  chirpsList: {
    flex: 1,
  },
  chirpContainer: {
    marginBottom: 16,
  },
  chirpItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  chirpMain: {
    flex: 1,
    marginRight: 12,
  },
  chirpAuthor: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
    marginBottom: 2,
  },
  chirpAuthorContainer: {
    // No additional styles needed - uses chirpAuthor styles
  },
  chirpText: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
    marginBottom: 2,
  },
  chirpTime: {
    fontSize: 11,
    fontFamily: 'Quicksand_400Regular',
  },
  chirpActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  chirpActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  chirpActionText: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  repliesSection: {
    marginTop: 8,
    paddingLeft: 20,
  },
  replyToggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  replyToggleText: {
    fontSize: 14,
    fontFamily: 'Quicksand_600SemiBold',
  },
  replyContainer: {
    paddingLeft: 20,
  },
  replyActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  replyActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  replyActionText: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  chirpInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    gap: 12,
  },
  chirpInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
    maxHeight: 80,
  },
  replyItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  replyAuthor: {
    fontSize: 13,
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
  chirpSendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ChirpsDrawer;
