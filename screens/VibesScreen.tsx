import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Alert, Image, ScrollView } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';

interface Friend {
  id: string;
  name: string;
  avatar: string;
  isOnline: boolean;
}

interface VibeType {
  id: string;
  type: 'happy' | 'excited' | 'calm' | 'energetic' | 'love' | 'creative' | 'grateful';
  emoji: string;
  label: string;
  color: string;
  gradient: string[];
}

const VibesScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { colors } = useTheme();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  const [selectedVibe, setSelectedVibe] = useState<string | null>(null);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [animatedValues] = useState<{ [key: string]: Animated.Value }>({});

  // Mock friends data
  const friends: Friend[] = [
    { id: '1', name: 'Sarah Johnson', avatar: 'https://i.pravatar.cc/150?img=1', isOnline: true },
    { id: '2', name: 'Mike Chen', avatar: 'https://i.pravatar.cc/150?img=3', isOnline: true },
    { id: '3', name: 'Emma Davis', avatar: 'https://i.pravatar.cc/150?img=4', isOnline: false },
    { id: '4', name: 'Alex Kim', avatar: 'https://i.pravatar.cc/150?img=5', isOnline: true },
    { id: '5', name: 'Lisa Wong', avatar: 'https://i.pravatar.cc/150?img=6', isOnline: false },
  ];

  // Vibe types with emojis and colors
  const vibeTypes: VibeType[] = [
    { id: '1', type: 'happy', emoji: '😊', label: 'Happy', color: '#FFD700', gradient: ['#FFD700', '#FFA500'] },
    { id: '2', type: 'excited', emoji: '🎉', label: 'Excited', color: '#FF6B35', gradient: ['#FF6B35', '#FF8E53'] },
    { id: '3', type: 'calm', emoji: '🧘', label: 'Calm', color: '#4CAF50', gradient: ['#4CAF50', '#8BC34A'] },
    { id: '4', type: 'energetic', emoji: '⚡', label: 'Energetic', color: '#FF5722', gradient: ['#FF5722', '#FF9800'] },
    { id: '5', type: 'love', emoji: '❤️', label: 'Love', color: '#E91E63', gradient: ['#E91E63', '#FF6090'] },
    { id: '6', type: 'creative', emoji: '🎨', label: 'Creative', color: '#9C27B0', gradient: ['#9C27B0', '#BA68C8'] },
    { id: '7', type: 'grateful', emoji: '🙏', label: 'Grateful', color: '#00BCD4', gradient: ['#00BCD4', '#4DD0E1'] },
  ];

  // Initialize animated values
  React.useEffect(() => {
    vibeTypes.forEach(vibe => {
      animatedValues[vibe.id] = new Animated.Value(1);
    });
  }, []);

  // Handle friend selection (multiple)
  const handleFriendSelect = (friendId: string) => {
    setSelectedFriends(prev => {
      if (prev.includes(friendId)) {
        // Remove friend if already selected
        return prev.filter(id => id !== friendId);
      } else {
        // Add friend if not selected
        return [...prev, friendId];
      }
    });
  };

  const handleVibePress = (vibe: VibeType) => {
    if (selectedFriends.length === 0) {
      Alert.alert('Select Friends', 'Please choose at least one friend to send this vibe to! 🐝');
      return;
    }

    setSelectedVibe(vibe.id);
    
    // Haptic feedback
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    // Animation
    Animated.sequence([
      Animated.timing(animatedValues[vibe.id], {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValues[vibe.id], {
        toValue: 1.2,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValues[vibe.id], {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Get selected friends' names
    const selectedFriendsNames = selectedFriends.map(friendId => {
      const friend = friends.find(f => f.id === friendId);
      return friend ? friend.name : 'Unknown';
    }).join(', ');

    // Show confirmation
    Alert.alert(
      'Vibe Sent! 🐝', 
      `You sent a ${vibe.emoji} ${vibe.label} vibe to ${selectedFriendsNames}!`,
      [{ text: 'OK', onPress: () => {
        setSelectedVibe(null);
        setSelectedFriends([]);
      }}]
    );
  };

  if (!fontsLoaded) {
    return null;
  }

  const renderVibeButton = (vibe: VibeType) => {
    const animatedScale = animatedValues[vibe.id] || new Animated.Value(1);
    
    return (
      <Animated.View style={{ transform: [{ scale: animatedScale }] }}>
        <TouchableOpacity
          style={[
            styles.vibeButton,
            { backgroundColor: vibe.color },
            selectedVibe === vibe.id && styles.vibeButtonSelected
          ]}
          onPress={() => handleVibePress(vibe)}
          activeOpacity={0.8}
        >
          <Text style={styles.vibeEmoji}>{vibe.emoji}</Text>
          <Text style={[styles.vibeLabel, { color: colors.text }]}>{vibe.label}</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Send a Vibe</Text>
          <TouchableOpacity style={[styles.createVibeButton, { backgroundColor: colors.primary }]}>
            <Ionicons name="pulse" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Friend Selection */}
        <View style={[styles.friendSection, { backgroundColor: colors.background }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Choose Friends ({selectedFriends.length} selected)
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.friendList}>
            {friends.map(friend => (
              <TouchableOpacity
                key={friend.id}
                style={[
                  styles.friendCard,
                  selectedFriends.includes(friend.id) && { borderColor: colors.primary },
                  { backgroundColor: colors.surface, borderColor: colors.border }
                ]}
                onPress={() => handleFriendSelect(friend.id)}
              >
                <Image source={{ uri: friend.avatar }} style={styles.friendAvatar} />
                <Text style={[styles.friendName, { color: colors.text }]}>{friend.name}</Text>
                <View style={[styles.onlineDot, friend.isOnline && styles.onlineDotActive]} />
                {selectedFriends.includes(friend.id) && (
                  <View style={styles.selectedCheck}>
                    <Text style={styles.selectedCheckText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Instructions */}
        <View style={[styles.instructionsContainer, { backgroundColor: colors.surface }]}>
          <Text style={[styles.instructionsTitle, { color: colors.text }]}>
            {selectedFriends.length > 0 ? 'How are you feeling?' : 'Select friends first!'}
          </Text>
          <Text style={[styles.instructionsText, { color: colors.textSecondary }]}>
            {selectedFriends.length > 0 
              ? `Tap a vibe to send it to ${selectedFriends.length} friend${selectedFriends.length > 1 ? 's' : ''} with haptic feedback` 
              : 'Choose who you want to send vibes to'
            }
          </Text>
        </View>

        {/* Vibe Grid */}
        <View style={[styles.vibeGrid, { backgroundColor: colors.background }]}>
          {vibeTypes.map(vibe => (
            <View key={vibe.id} style={styles.vibeGridItem}>
              {renderVibeButton(vibe)}
            </View>
          ))}
        </View>

        {/* Recent Activity */}
        <View style={[styles.recentActivity, { backgroundColor: colors.surface }]}>
          <Text style={[styles.recentTitle, { color: colors.text }]}>Recent Vibes Sent</Text>
          <View style={styles.recentItem}>
            <View style={styles.recentVibe}>
              <Text style={styles.recentEmoji}>😊</Text>
              <Text style={[styles.recentLabel, { color: colors.textSecondary }]}>Happy</Text>
            </View>
            <Text style={[styles.recentInfo, { color: colors.textSecondary }]}>to Sarah • 2 min ago</Text>
          </View>
          <View style={styles.recentItem}>
            <View style={styles.recentVibe}>
              <Text style={styles.recentEmoji}>❤️</Text>
              <Text style={[styles.recentLabel, { color: colors.textSecondary }]}>Love</Text>
            </View>
            <Text style={[styles.recentInfo, { color: colors.textSecondary }]}>to Mike • 5 min ago</Text>
          </View>
        </View>
        
        {/* Add bottom padding for scroll */}
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingTop: 30,
  },
  scrollView: {
    flex: 1,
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
  createVibeButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: '#FFB800',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    fontWeight: "900",
  },
  friendSection: {
    backgroundColor: '#fff',
    marginHorizontal: 19,
    marginVertical: 8,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    shadowColor: '#7a7777ff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    marginBottom: 12,
    fontFamily: 'Quicksand_600SemiBold',
    paddingHorizontal: 20,
  },
  friendList: {
    paddingHorizontal: 20,
  },
  friendCard: {
    alignItems: 'center',
    marginRight: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 80,
  },
  friendCardSelected: {
    backgroundColor: '#fff9f0',
    borderColor: '#FFB800',
  },
  friendAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: 4,
  },
  friendName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1B1B1B',
    textAlign: 'center',
    fontFamily: 'Quicksand_500Medium',
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ccc',
    position: 'absolute',
    top: 8,
    right: 8,
  },
  onlineDotActive: {
    backgroundColor: '#4CAF50',
  },
  selectedCheck: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFB800',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  selectedCheckText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  instructionsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  instructionsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1B1B1B',
    marginBottom: 8,
    fontFamily: 'Quicksand_600SemiBold',
  },
  instructionsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    fontFamily: 'Quicksand_400Regular',
  },
  vibeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  vibeGridItem: {
    width: '30%',
    marginBottom: 16,
  },
  vibeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minHeight: 100,
  },
  vibeButtonSelected: {
    shadowColor: '#FFB800',
    shadowOpacity: 0.4,
    elevation: 8,
    borderWidth: 2,
    borderColor: '#FFB800',
  },
  vibeEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  vibeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
    fontFamily: 'Quicksand_600SemiBold',
  },
  recentActivity: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    marginBottom: 12,
    fontFamily: 'Quicksand_600SemiBold',
  },
  recentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  recentVibe: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recentEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  recentLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1B1B1B',
    fontFamily: 'Quicksand_600SemiBold',
  },
  recentTime: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'Quicksand_400Regular',
  },
  recentInfo: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Quicksand_400Regular',
  },
});

export default VibesScreen;
