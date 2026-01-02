import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, PanResponderInstance, PanResponder } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import ChatsScreen from '../screens/ChatsScreen';
import HivesScreen from '../screens/HivesScreen';
import VibesScreen from '../screens/VibesScreen';
import MomentsScreen from '../screens/MomentsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const TabNavigator = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState('Chats');
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  const tabs = [
    { id: 'Chats', screen: ChatsScreen, icon: '💬' },
    { id: 'Hives', screen: HivesScreen, icon: '🐝' },
    { id: 'Vibes', screen: VibesScreen, icon: '✨' },
    { id: 'Moments', screen: MomentsScreen, icon: '📸' },
    { id: 'Profile', screen: ProfileScreen, icon: '👤' },
  ];

  const currentIndex = tabs.findIndex(tab => tab.id === activeTab);
  const ActiveScreen = tabs[currentIndex].screen;

  const handleTabChange = (tabIndex: number) => {
    setActiveTab(tabs[tabIndex].id);
  };

  const handleSwipe = (direction: 'left' | 'right') => {
    if (direction === 'left' && currentIndex < tabs.length - 1) {
      handleTabChange(currentIndex + 1);
    } else if (direction === 'right' && currentIndex > 0) {
      handleTabChange(currentIndex - 1);
    }
  };

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      // Only respond to horizontal gestures with minimal vertical movement
      return Math.abs(gestureState.dx) > 50 && Math.abs(gestureState.dy) < 30;
    },
    onPanResponderRelease: (evt, gestureState) => {
      // Handle swipe if it's mostly horizontal and significant
      if (Math.abs(gestureState.dx) > 80 && Math.abs(gestureState.dy) < 50) {
        handleSwipe(gestureState.dx > 0 ? 'right' : 'left');
      }
    },
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.contentArea, { backgroundColor: colors.surface }]} {...panResponder.panHandlers}>
        <ActiveScreen />
      </View>

      <View style={[styles.tabBar, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
        {tabs.map((tab, index) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tabButton, activeTab === tab.id && styles.tabButtonActive]}
            onPress={() => handleTabChange(index)}
          >
            <Text style={[styles.tabIcon, activeTab === tab.id && styles.tabIconActive]}>
              {tab.icon}
            </Text>
            <Text style={[styles.tabButtonText, activeTab === tab.id && { color: colors.primary }]}>
              {tab.id}
            </Text>
          </TouchableOpacity>
        ))}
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
    paddingBottom: 65,
  },
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 65,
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
    paddingVertical: 4,
  },
  tabButtonActive: {
    // Active state handled by text color
  },
  tabIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  tabIconActive: {
    // Active state handled by color
  },
  tabButtonText: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'Quicksand_600SemiBold',
    textAlign: 'center',
  },
  tabButtonTextActive: {
    color: '#FFB800',
  },
});

export default TabNavigator;
