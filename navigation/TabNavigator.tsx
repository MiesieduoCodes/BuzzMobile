import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import ChatsScreen from '../screens/ChatsScreen';
import HivesScreen from '../screens/HivesScreen';
import VibesScreen from '../screens/VibesScreen';
import MomentsScreen from '../screens/MomentsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const TabNavigator = () => {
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
      <View style={styles.contentArea}>
        {renderTabContent()}
      </View>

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
  },
  contentArea: {
    flex: 1,
    paddingBottom: 80,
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

export default TabNavigator;
