import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ScrollView, StatusBar, Animated, Alert, ActivityIndicator } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import BackendService from '../services/BackendService';
import EmptyState from '../components/EmptyState';
import Ionicons from '@expo/vector-icons/Ionicons';
import ChirpsDrawer from '../components/ChirpsDrawer';
import * as Haptics from 'expo-haptics';

const ProfileScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  // State for real data
  const [myBuzzes, setMyBuzzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load user's buzzes from backend
  useEffect(() => {
    if (user) {
      loadMyBuzzes();
    }
  }, [user]);

  const loadMyBuzzes = async () => {
    try {
      setLoading(true);
      // Get moments where current user is the author
      const backendMoments = await BackendService.getInstance().getMoments();
      const userMoments = backendMoments.filter(moment => moment.authorId === user?.uid);
      
      // Convert to display format
      const displayBuzzes = userMoments.map(moment => ({
        id: moment.id,
        content: moment.content,
        time: new Date(moment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        honey: moment.likes || 0,
        chirps: moment.comments || 0,
        image: moment.imageUrl,
        isLiked: moment.isLiked || false,
      }));
      
      setMyBuzzes(displayBuzzes);
    } catch (error) {
      console.error('Error loading my buzzes:', error);
    } finally {
      setLoading(false);
    }
  };

  // Chirps drawer state
  const [showChirpsDrawer, setShowChirpsDrawer] = useState(false);
  const [selectedBuzz, setSelectedBuzz] = useState<any>(null);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [collapsedReplies, setCollapsedReplies] = useState<Set<string>>(new Set());
  const [chirps, setChirps] = useState<any[]>([]);

  // Mock user data - replace with real user from auth
  const mockUser = {
    name: user?.displayName || 'Buzz User',
    username: user?.email?.split('@')[0] || '@buzzuser',
    bio: 'Digital creator | Bee enthusiast | Coffee lover ☕',
    beeLevel: 7,
    honeyCount: 2450,
    joinedDate: 'January 2024',
    avatar: user?.photoURL || 'https://i.pravatar.cc/150?img=1',
  };

  // Modal handlers
  const handleEditProfile = () => {
    Alert.alert('Edit Profile', 'Navigate to edit profile screen');
  };

  const handleHelpSupport = () => {
    Alert.alert('Help & Support', 'Contact us at support@buzz.app 🐝');
  };

  // Buzz interaction handlers
  const handleLikeBuzz = (buzzId: string) => {
    setMyBuzzes(prevBuzzes => 
      prevBuzzes.map(buzz => 
        buzz.id === buzzId 
          ? { ...buzz, isLiked: !buzz.isLiked, honey: buzz.isLiked ? buzz.honey - 1 : buzz.honey + 1 }
          : buzz
      )
    );
  };

  const handleOpenChirps = (buzz: any) => {
    setSelectedBuzz(buzz);
    setShowChirpsDrawer(true);
  };

  const handleCloseChirps = () => {
    setShowChirpsDrawer(false);
    setSelectedBuzz(null);
    setNewComment('');
  };

  const handleAddChirp = () => {
    if (newComment.trim() && selectedBuzz) {
      if (replyingTo) {
        // Add as reply
        const reply = {
          id: Date.now().toString(),
          authorId: 'you',
          author: mockUser.name,
          content: newComment.trim(),
          time: 'Just now',
          honey: 0,
          isLiked: false
        };
        setChirps(prev => 
          prev.map(chirp => 
            chirp.id === replyingTo 
              ? { ...chirp, replies: [...chirp.replies, { ...reply, id: Date.now().toString() }] }
              : chirp
          )
        );
      } else {
        // Add as new chirp
        const chirp = {
          id: Date.now().toString(),
          buzzId: selectedBuzz.id,
          authorId: 'you',
          author: mockUser.name,
          content: newComment.trim(),
          time: 'Just now',
          honey: 0,
          isLiked: false,
          replies: []
        };
        setChirps(prev => [...prev, chirp]);
        setMyBuzzes(prevBuzzes => 
          prevBuzzes.map(buzz => 
            buzz.id === selectedBuzz.id 
              ? { ...buzz, chirps: buzz.chirps + 1 }
              : buzz
          )
        );
      }
      setNewComment('');
      setReplyingTo(null);
    }
  };

  const handleLikeChirp = (chirpId: string) => {
    setChirps(prev => 
      prev.map(chirp => 
        chirp.id === chirpId 
          ? { ...chirp, isLiked: !chirp.isLiked, honey: chirp.isLiked ? chirp.honey - 1 : chirp.honey + 1 }
          : chirp
      )
    );
  };

  const handleLikeReply = (chirpId: string, replyId: string) => {
    setChirps(prev => 
      prev.map(chirp => 
        chirp.id === chirpId 
          ? {
              ...chirp,
              replies: chirp.replies.map((reply: any) => 
                reply.id === replyId 
                  ? { ...reply, isLiked: !reply.isLiked, honey: reply.isLiked ? reply.honey - 1 : reply.honey + 1 }
                  : reply
              )
            }
          : chirp
      )
    );
  };

  const handleReplyToChirp = (chirpId: string) => {
    setReplyingTo(chirpId);
  };

  const handleToggleReplies = (chirpId: string) => {
    setCollapsedReplies(prev => {
      const newSet = new Set(prev);
      if (newSet.has(chirpId)) {
        newSet.delete(chirpId);
      } else {
        newSet.add(chirpId);
      }
      return newSet;
    });
  };

  const renderMyBuzz = ({ item }: { item: any }) => (
    <View style={[styles.momentCard, { backgroundColor: colors.surface }]}>
      <Image source={{ uri: item.image }} style={styles.momentImage} />
      <View style={styles.momentContent}>
        <Text style={[styles.momentText, { color: colors.text }]}>{item.content}</Text>
        <View style={styles.momentFooter}>
          <View style={styles.momentStats}>
            <TouchableOpacity 
              style={styles.momentStat} 
              onPress={() => handleLikeBuzz(item.id)}
            >
              <Ionicons 
                name={item.isLiked ? "heart" : "heart-outline"} 
                size={16} 
                color={item.isLiked ? colors.error : colors.textSecondary} 
              />
              <Text style={[styles.momentStatText, { color: colors.textSecondary }]}>{item.honey}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.momentStat}
              onPress={() => handleOpenChirps(item)}
            >
              <Ionicons name="chatbubble-outline" size={16} color={colors.textSecondary} />
              <Text style={[styles.momentStatText, { color: colors.textSecondary }]}>{item.chirps}</Text>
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
      <StatusBar 
        barStyle={colors.background === '#f8f9fa' ? 'dark-content' : 'light-content'}
        backgroundColor={colors.background}
        translucent={false}
      />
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
            <Image source={{ uri: mockUser.avatar }} style={styles.avatar} />
            <TouchableOpacity style={[styles.changeAvatarButton, { backgroundColor: colors.primary }]}>
              <Text style={[styles.changeAvatarText, { color: colors.text }]}>Change</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: colors.text }]}>{mockUser.name}</Text>
            <Text style={[styles.userHandle, { color: colors.textSecondary }]}>{mockUser.username}</Text>
            <Text style={[styles.bio, { color: colors.textSecondary }]}>{mockUser.bio}</Text>
          </View>
        </View>

        {/* Stats Section */}
        <View style={[styles.statsSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Bee Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.primary }]}>{mockUser.beeLevel}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Bee Level</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.primary }]}>{mockUser.honeyCount}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Honey</Text>
            </View>
          </View>
        </View>

        {/* My Buzzes Section */}
        <View style={[styles.momentsSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>My Buzzes</Text>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading buzzes...</Text>
            </View>
          ) : myBuzzes.length === 0 ? (
            <EmptyState
              title="No Buzzes Yet"
              subtitle="Create your first buzz to share with the community!"
              icon="create-outline"
            />
          ) : (
            myBuzzes.map((buzz) => (
              <View key={buzz.id}>
                {renderMyBuzz({ item: buzz })}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Chirps Drawer */}
      <ChirpsDrawer
        visible={showChirpsDrawer}
        onClose={handleCloseChirps}
        selectedBuzz={selectedBuzz}
        chirps={chirps}
        newChirp={newComment}
        setNewChirp={setNewComment}
        onAddChirp={handleAddChirp}
        onLikeChirp={handleLikeChirp}
        onLikeReply={handleLikeReply}
        onToggleReplies={handleToggleReplies}
        collapsedReplies={collapsedReplies}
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
});

export default ProfileScreen;
