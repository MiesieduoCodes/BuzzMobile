import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import ChatsScreen from './ChatsScreen';

const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const [activeTab, setActiveTab] = useState('Chats');
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  // Tab content components
  const HivesScreen = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Hives</Text>
      <Text style={styles.tabSubtitle}>Your communities</Text>
    </View>
  );

  const VibesScreen = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Vibes</Text>
      <Text style={styles.tabSubtitle}>Share your feelings</Text>
    </View>
  );

  const ProfileScreen = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Profile</Text>
      <Text style={styles.tabSubtitle}>Your account</Text>
    </View>
  );

  const MomentsScreen = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Moments</Text>
      <Text style={styles.tabSubtitle}>Share your moments</Text>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Chats':
        return <ChatsScreen />;
      case 'Hives':
        return <HivesScreen />;
      case 'Vibes':
        return <VibesScreen />;
      case 'Moments':
        return <MomentsScreen />;
      case 'Profile':
        return <ProfileScreen />;
      default:
        return <ChatsScreen />;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Tab Content */}
      <View style={styles.contentArea}>
        {renderTabContent()}
      </View>

      {/* Custom Bottom Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'Chats' && styles.tabButtonActive]}
          onPress={() => setActiveTab('Chats')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'Chats' && styles.tabButtonTextActive]}>
            Chats
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'Hives' && styles.tabButtonActive]}
          onPress={() => setActiveTab('Hives')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'Hives' && styles.tabButtonTextActive]}>
            Hives
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'Vibes' && styles.tabButtonActive]}
          onPress={() => setActiveTab('Vibes')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'Vibes' && styles.tabButtonTextActive]}>
            Vibes
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'Moments' && styles.tabButtonActive]}
          onPress={() => setActiveTab('Moments')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'Moments' && styles.tabButtonTextActive]}>
            Moments
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'Profile' && styles.tabButtonActive]}
          onPress={() => setActiveTab('Profile')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'Profile' && styles.tabButtonTextActive]}>
            Profile
          </Text>
        </TouchableOpacity>
        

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
  contentArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 80, // Space for tab bar
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1B1B1B',
    marginBottom: 8,
    fontFamily: 'Quicksand_700Bold',
  },
  tabSubtitle: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'Quicksand_400Regular',
  },
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    flexDirection: 'row',
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  tabButtonActive: {
    // Active state handled by text color
  },
  tabButtonText: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'Quicksand_600SemiBold',
  },
  tabButtonTextActive: {
    color: '#FFC044',
  },
});

export default HomeScreen;
