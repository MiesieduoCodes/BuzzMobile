import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, TextInput, Modal, ScrollView, Alert } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import BackendService, { Hive as BackendHive } from '../services/BackendService';
import { useAuth } from '../contexts/AuthContext';
import EmptyState from '../components/EmptyState';

interface Hive {
  id: string;
  name: string;
  members: number;
  energy: number;
  maxEnergy: number;
  description: string;
  avatar: string;
}

const HivesScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  // State for real data
  const [hives, setHives] = useState<Hive[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newHiveName, setNewHiveName] = useState('');
  const [newHiveDescription, setNewHiveDescription] = useState('');
  const [newHivePrivacy, setNewHivePrivacy] = useState<'public' | 'private'>('public');

  // Load hives from backend
  useEffect(() => {
    if (user) {
      loadHives();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadHives = async () => {
    try {
      setLoading(true);
      const userHives = await BackendService.getInstance().getHives(user?.uid);
      // Convert BackendHive[] to Hive[] for display
      const displayHives = userHives.map(hive => ({
        id: hive.id,
        name: hive.name,
        members: hive.members.length,
        energy: hive.energy,
        maxEnergy: hive.maxEnergy,
        description: hive.description || '',
        avatar: hive.avatar || 'https://i.pravatar.cc/150?img=1'
      }));
      setHives(displayHives);
    } catch (error) {
      console.error('Error loading hives:', error);
      Alert.alert('Error', 'Failed to load hives. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHives();
    setRefreshing(false);
  };

  const handleCreateHive = () => {
    navigation.navigate('CreateHive');
  };

  const handleJoinHive = (hiveId: string) => {
    if (user) {
      BackendService.getInstance().joinHive(hiveId, user.uid);
      Alert.alert('Success', 'You joined the hive!');
      loadHives();
    }
  };

  if (!fontsLoaded) {
    return null;
  }

  const renderHiveItem = ({ item }: { item: Hive }) => (
    <TouchableOpacity 
      style={[styles.hiveItem, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}
      onPress={() => navigation.navigate('HiveDetail', { hiveId: item.id })}
    >
      <TouchableOpacity 
        style={styles.avatar}
        onPress={() => navigation.navigate('UserProfile', { userId: item.id })}
      >
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
      </TouchableOpacity>
      <View style={styles.hiveInfo}>
        <Text style={[styles.hiveName, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.hiveDescription, { color: colors.textSecondary }]} numberOfLines={2}>{item.description}</Text>
        <View style={styles.hiveStats}>
          <Text style={[styles.memberCount, { color: colors.textSecondary }]}>{item.members} members</Text>
          <View style={[styles.energyBar, { backgroundColor: colors.border }]}>
            <View style={[styles.energyFill, { width: `${item.energy}%`, backgroundColor: colors.primary }]} />
          </View>
          <Text style={[styles.energyText, { color: colors.textSecondary }]}>{item.energy}%</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border , backgroundColor: colors.surface}]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Hives</Text>
        <TouchableOpacity style={[styles.createHiveButton, { backgroundColor: colors.primary }]} onPress={() => setShowCreateModal(true)}>
          <Text style={styles.createHiveText}>Create</Text>
        </TouchableOpacity>
      </View>

      {/* Hive List */}
      <FlatList
        data={hives}
        renderItem={renderHiveItem}
        keyExtractor={(item) => item.id}
        style={styles.hiveList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingContainer}>
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                Loading hives...
              </Text>
            </View>
          ) : (
            <EmptyState
              title="No Hives Yet"
              subtitle="Create your first hive to start buzzing with friends!"
              icon="chatbubble-outline"
              actionText="Create Hive"
              onAction={() => setShowCreateModal(true)}
            />
          )
        }
      />

      {/* Create Hive Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Text style={[styles.modalCancel, { color: colors.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Create New Hive</Text>
            <TouchableOpacity onPress={handleCreateHive}>
              <Text style={[styles.modalCreate, { color: colors.primary }]}>Create</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputSection}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>🐝 Hive Name</Text>
              <TextInput
                style={[styles.modalTextInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }]}
                placeholder="Enter your hive name..."
                placeholderTextColor={colors.textSecondary}
                value={newHiveName}
                onChangeText={setNewHiveName}
                maxLength={50}
              />
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>📝 Description</Text>
              <TextInput
                style={[styles.modalTextInput, styles.textArea]}
                placeholder="Describe your hive's purpose..."
                value={newHiveDescription}
                onChangeText={setNewHiveDescription}
                multiline
                maxLength={200}
              />
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>🔒 Privacy Type</Text>
              <View style={styles.privacyOptions}>
                <TouchableOpacity 
                  style={[styles.privacyOption, newHivePrivacy === 'public' && styles.selectedPrivacy]}
                  onPress={() => setNewHivePrivacy('public')}
                >
                  <Ionicons name="globe" size={28} color={newHivePrivacy === 'public' ? '#FFC044' : '#999'} />
                  <Text style={styles.privacyOptionText}>Public Hive</Text>
                  <Text style={styles.privacyOptionSubtext}>Anyone can buzz in</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.privacyOption, newHivePrivacy === 'private' && styles.selectedPrivacy]}
                  onPress={() => setNewHivePrivacy('private')}
                >
                  <Ionicons name="lock-closed" size={28} color={newHivePrivacy === 'private' ? '#FF6B35' : '#999'} />
                  <Text style={styles.privacyOptionText}>Private Hive</Text>
                  <Text style={styles.privacyOptionSubtext}>Invite only buzz</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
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
  createHiveButton: {
      backgroundColor: '#FFB800',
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
  createHiveText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  hiveList: {
    flex: 1,
  },
  hiveItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  avatarContainer: {
    // No additional styles needed - uses avatar styles
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 16,
  },
  hiveInfo: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  hiveName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1B1B1B',
    marginBottom: 8,
    fontFamily: 'Quicksand_600SemiBold',
  },
  hiveDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  hiveStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberCount: {
    fontSize: 12,
    color: '#999',
    marginRight: 16,
    fontFamily: 'Quicksand_400Regular',
  },
  energyBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    marginRight: 12,
    overflow: 'hidden',
  },
  energyFill: {
    height: '100%',
    backgroundColor: '#FFC044',
    borderRadius: 3,
  },
  energyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFC044',
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalCancel: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'Quicksand_400Regular',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1B1B1B',
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalCreate: {
    fontSize: 16,
    color: '#FFC044',
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    marginBottom: 8,
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalTextInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  privacyOptions: {
    gap: 12,
  },
  privacyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
  },
  selectedPrivacy: {
    borderColor: '#FFC044',
    backgroundColor: '#fff9f0',
  },
  privacyOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    marginLeft: 12,
    fontFamily: 'Quicksand_600SemiBold',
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
    fontFamily: 'Quicksand_400Regular',
  },
  privacyOptionSubtext: {
    fontSize: 12,
    color: '#666',
    marginLeft: 12,
    fontFamily: 'Quicksand_400Regular',
  },
});

export default HivesScreen;
