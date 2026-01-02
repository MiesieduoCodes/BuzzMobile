import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, TextInput, ActivityIndicator } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import Ionicons from '@expo/vector-icons/Ionicons';

interface User {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatar: string;
  beeLevel: number;
  isAdded: boolean;
}

const AddFriendsScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { colors } = useTheme();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [users, setUsers] = useState<User[]>([
    {
      id: '1',
      username: 'sarahj',
      displayName: 'Sarah Johnson',
      bio: 'Digital creator | Coffee enthusiast ☕',
      avatar: 'https://i.pravatar.cc/150?img=1',
      beeLevel: 5,
      isAdded: false,
    },
    {
      id: '2',
      username: 'mikec',
      displayName: 'Mike Chen',
      bio: 'Gamer | Tech lover | Foodie 🎮',
      avatar: 'https://i.pravatar.cc/150?img=2',
      beeLevel: 3,
      isAdded: false,
    },
    {
      id: '3',
      username: 'emmad',
      displayName: 'Emma Davis',
      bio: 'Artist | Nature lover 🎨',
      avatar: 'https://i.pravatar.cc/150?img=3',
      beeLevel: 7,
      isAdded: false,
    },
    {
      id: '4',
      username: 'alexk',
      displayName: 'Alex Kim',
      bio: 'Fitness | Healthy living 💪',
      avatar: 'https://i.pravatar.cc/150?img=4',
      beeLevel: 4,
      isAdded: false,
    },
    {
      id: '5',
      username: 'jennyp',
      displayName: 'Jennifer Park',
      bio: 'Musician | Dreamer 🎵',
      avatar: 'https://i.pravatar.cc/150?img=5',
      beeLevel: 6,
      isAdded: false,
    },
  ]);

  if (!fontsLoaded) {
    return null;
  }

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setIsSearching(true);
      // Simulate API search
      setTimeout(() => {
        setIsSearching(false);
      }, 1000);
    }
  };

  const handleAddBee = (userId: string) => {
    setUsers(prevUsers =>
      prevUsers.map(user =>
        user.id === userId ? { ...user, isAdded: !user.isAdded } : user
      )
    );
  };

  const handleUserPress = (user: User) => {
    // Navigate to user profile detail screen
    console.log(`Viewing profile: ${user.displayName}`);
  };

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderUserItem = ({ item }: { item: User }) => (
    <TouchableOpacity 
      style={[styles.userItem, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}
      onPress={() => handleUserPress(item)}
    >
      <Image source={{ uri: item.avatar }} style={styles.avatar} />
      <View style={styles.userInfo}>
        <Text style={[styles.displayName, { color: colors.text }]}>{item.displayName}</Text>
        <Text style={[styles.username, { color: colors.textSecondary }]}>@{item.username}</Text>
        <Text style={[styles.bio, { color: colors.textSecondary }]} numberOfLines={2}>{item.bio}</Text>
        <View style={styles.beeLevel}>
          <Text style={[styles.beeLevelText, { color: colors.textSecondary }]}>Bee Level {item.beeLevel}</Text>
        </View>
      </View>
      <TouchableOpacity 
        style={[styles.addButton, { backgroundColor: colors.primary }, item.isAdded && { backgroundColor: colors.success }]}
        onPress={() => handleAddBee(item.id)}
      >
        <Text style={[styles.addButtonText, item.isAdded && styles.addButtonTextAdded]}>
          {item.isAdded ? 'Added ✓' : 'Add Bee'}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={30} color={colors.text} style={styles.backButton} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Add Friends</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Search Section */}
      <View style={[styles.searchSection, { backgroundColor: colors.surface }]}>
        <Text style={[styles.searchTitle, { color: colors.text }]}>Find friends by username</Text>
        <View style={[styles.searchContainer, { borderColor: colors.border }]}>
          <TextInput
            style={[styles.searchInput, { color: colors.text, borderColor: colors.border }]}
            placeholder="Search username..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity 
            style={[styles.searchButton, { backgroundColor: colors.primary }, isSearching && styles.searchButtonDisabled]}
            onPress={handleSearch}
            disabled={isSearching}
          >
            {isSearching ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.searchButtonText}>Search</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Results Section */}
      <View style={styles.resultsSection}>
        <Text style={styles.resultsTitle}>
          {searchQuery ? `Results for "${searchQuery}"` : 'Suggested Friends'}
        </Text>
        <FlatList
          data={searchQuery ? filteredUsers : users}
          renderItem={renderUserItem}
          keyExtractor={(item) => item.id}
          style={styles.userList}
          showsVerticalScrollIndicator={false}
        />
      </View>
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
  backButton: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFC044',
    fontFamily: 'Quicksand_600SemiBold',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1B1B1B',
    fontFamily: 'Quicksand_700Bold',
  },
  placeholder: {
    width: 24,
  },
  searchSection: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    marginBottom: 12,
    fontFamily: 'Quicksand_600SemiBold',
  },
  searchContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  searchButton: {
    backgroundColor: '#FFC044',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButtonDisabled: {
    backgroundColor: '#ccc',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  resultsSection: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1B1B1B',
    marginBottom: 16,
    fontFamily: 'Quicksand_600SemiBold',
  },
  userList: {
    flex: 1,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  displayName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    marginBottom: 4,
    fontFamily: 'Quicksand_600SemiBold',
  },
  username: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    fontFamily: 'Quicksand_400Regular',
  },
  bio: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
    fontFamily: 'Quicksand_400Regular',
  },
  beeLevel: {
    alignSelf: 'flex-start',
  },
  beeLevelText: {
    fontSize: 10,
    color: '#FFC044',
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  addButton: {
    backgroundColor: '#FFC044',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 12,
  },
  addButtonAdded: {
    backgroundColor: '#4CAF50',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  addButtonTextAdded: {
    color: '#fff',
  },
});

export default AddFriendsScreen;
