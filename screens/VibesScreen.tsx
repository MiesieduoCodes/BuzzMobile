import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';

interface Vibe {
  id: string;
  type: 'happy' | 'excited' | 'calm' | 'energetic' | 'love' | 'creative' | 'grateful';
  message: string;
  author: string;
  time: string;
  likes: number;
  color: string;
}

const VibesScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  // Mock vibe data
  const [vibes] = useState<Vibe[]>([
    {
      id: '1',
      type: 'happy',
      message: 'Feeling amazing after our team meeting! 🌟',
      author: 'Sarah J.',
      time: '2 min ago',
      likes: 12,
      color: '#FFD700',
    },
    {
      id: '2',
      type: 'excited',
      message: 'CAN\'T WAIT for the weekend! 🎉',
      author: 'Mike R.',
      time: '15 min ago',
      likes: 8,
      color: '#FF6B35',
    },
    {
      id: '3',
      type: 'calm',
      message: 'Peaceful morning meditation session 🧘',
      author: 'Emma L.',
      time: '1 hour ago',
      likes: 15,
      color: '#4CAF50',
    },
    {
      id: '4',
      type: 'energetic',
      message: 'Ready to crush this workout! 💪',
      author: 'Alex K.',
      time: '2 hours ago',
      likes: 6,
      color: '#FF5722',
    },
    {
      id: '5',
      type: 'love',
      message: 'Grateful for all the support ❤️',
      author: 'You',
      time: '3 hours ago',
      likes: 24,
      color: '#E91E63',
    },
  ]);

  if (!fontsLoaded) {
    return null;
  }

  const renderVibeItem = ({ item }: { item: Vibe }) => (
    <TouchableOpacity 
      style={styles.vibeItem}
      onPress={() => {
        // Navigate to vibe detail screen
        console.log(`Opening vibe: ${item.type}`);
      }}
    >
      <View style={styles.vibeHeader}>
        <Image source={{ uri: `https://i.pravatar.cc/150?img=${item.id}` }} style={styles.authorAvatar} />
        <View style={styles.vibeMeta}>
          <Text style={styles.authorName}>{item.author}</Text>
          <Text style={styles.vibeTime}>{item.time}</Text>
        </View>
        <View style={[styles.vibeDot, { backgroundColor: item.color }]} />
      </View>
      <Text style={styles.vibeMessage}>{item.message}</Text>
      <View style={styles.vibeFooter}>
        <TouchableOpacity style={styles.likeButton}>
          <Text style={styles.likeText}>❤️ {item.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.shareButton}>
          <Text style={styles.shareText}>Share</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Vibes</Text>
        <TouchableOpacity style={styles.createVibeButton}>
          <Text style={styles.createVibeText}>Send Vibe</Text>
        </TouchableOpacity>
      </View>

      {/* Vibe List */}
      <FlatList
        data={vibes}
        renderItem={renderVibeItem}
        keyExtractor={(item) => item.id}
        style={styles.vibeList}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
  createVibeButton: {
    backgroundColor: '#FFC044',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  createVibeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  vibeList: {
    flex: 1,
  },
  vibeItem: {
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
  vibeHeader: {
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
  vibeMeta: {
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1B1B1B',
    fontFamily: 'Quicksand_600SemiBold',
  },
  vibeTime: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'Quicksand_400Regular',
  },
  vibeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  vibeMessage: {
    fontSize: 16,
    color: '#1B1B1B',
    lineHeight: 22,
    marginBottom: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  vibeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeText: {
    fontSize: 14,
    color: '#E91E63',
    fontFamily: 'Quicksand_600SemiBold',
  },
  shareButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  shareText: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Quicksand_400Regular',
  },
});

export default VibesScreen;
