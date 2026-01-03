import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import ChatsScreen from './ChatsScreen';

const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState('Buzz Chat');
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  // Tab content components
  const BuzzChatScreen = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Buzz Chat</Text>
      <Text style={styles.tabSubtitle}>Private conversations</Text>
    </View>
  );

  const BuzzesScreen = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Buzzes</Text>
      <Text style={styles.tabSubtitle}>See what's buzzing</Text>
    </View>
  );

  const HivesScreen = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Hives</Text>
      <Text style={styles.tabSubtitle}>Your communities</Text>
    </View>
  );

  const ProfileScreen = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Profile</Text>
      <Text style={styles.tabSubtitle}>Your account</Text>
    </View>
  );

  const MyBuzzesScreen = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>My Buzzes</Text>
      <Text style={styles.tabSubtitle}>Your recent activity</Text>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Buzz Chat':
        return <BuzzChatScreen />;
      case 'Hives':
        return <HivesScreen />;
      case 'Buzzes':
        return <BuzzesScreen />;
      case 'My Buzzes':
        return <MyBuzzesScreen />;
      case 'Profile':
        return <ProfileScreen />;
      default:
        return <BuzzChatScreen />;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar 
        barStyle={colors.background === '#f8f9fa' ? 'dark-content' : 'light-content'}
        backgroundColor={colors.background}
        translucent={false}
      />
      
      {/* Tab Content */}
      <View style={styles.contentArea}>
        {renderTabContent()}
      </View>

      {/* Custom Bottom Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'Buzz Chat' && styles.tabButtonActive]}
          onPress={() => setActiveTab('Buzz Chat')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'Buzz Chat' && styles.tabButtonTextActive]}>
            Buzz Chat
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
          style={[styles.tabButton, activeTab === 'Buzzes' && styles.tabButtonActive]}
          onPress={() => setActiveTab('Buzzes')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'Buzzes' && styles.tabButtonTextActive]}>
            Buzzes
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'My Buzzes' && styles.tabButtonActive]}
          onPress={() => setActiveTab('My Buzzes')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'My Buzzes' && styles.tabButtonTextActive]}>
            My Buzzes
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
