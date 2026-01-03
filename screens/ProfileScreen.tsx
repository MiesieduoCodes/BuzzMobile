import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Modal, Alert } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useThemeStore, allThemes } from '../stores/themeStore';
import { Theme } from '../constants/themes';
import { useTheme } from '../contexts/ThemeContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';

const ProfileScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { colors } = useTheme();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  // Modal states
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showThemesModal, setShowThemesModal] = useState(false);

  // Theme store
  const { currentTheme, isPremiumUser, setTheme, setPremiumUser, getAvailableThemes, isThemePremium } = useThemeStore();

  // Mock user data
  const [user, setUser] = useState({
    name: 'Alex Thompson',
    username: '@alexthompson',
    bio: 'Digital creator | Bee enthusiast | Coffee lover ☕',
    beeLevel: 7,
    honeyCount: 2450,
    joinedDate: 'January 2024',
    avatar: 'https://i.pravatar.cc/150?img=currentuser',
  });

  // Modal handlers
  const handleEditProfile = () => {
    setShowEditProfileModal(true);
  };

  const handlePrivacySettings = () => {
    setShowPrivacyModal(true);
  };

  const handleNotifications = () => {
    setShowNotificationsModal(true);
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: () => {
          // Handle sign out logic here
          console.log('User signed out');
        }},
      ]
    );
  };

  const handleHelpSupport = () => {
    Alert.alert('Help & Support', 'Contact us at support@buzz.app 🐝');
  };

  const handleThemes = () => {
    setShowThemesModal(true);
  };

  const handleThemeSelect = (theme: Theme) => {
    if (theme.category === 'premium' && !isPremiumUser) {
      Alert.alert(
        'Premium Theme 🌟',
        'This theme requires a premium subscription. Upgrade to unlock all premium themes!',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Upgrade', 
            style: 'default',
            onPress: () => {
              setPremiumUser(true);
              setTheme(theme);
              Alert.alert('Welcome to Premium! 🎉', 'You now have access to all premium themes!');
            }
          }
        ]
      );
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTheme(theme);
    Alert.alert('Theme Applied! 🎨', `${theme.name} theme has been applied successfully!`);
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
        <TouchableOpacity style={[styles.settingsButton, { backgroundColor: colors.surface }]}>
          <Text style={[styles.settingsText, { color: colors.text }]}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Profile Info */}
        <View style={[styles.profileSection, { backgroundColor: colors.surface }]}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
            <TouchableOpacity style={[styles.changeAvatarButton, { backgroundColor: colors.primary }]}>
              <Text style={[styles.changeAvatarText, { color: colors.text }]}>Change</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: colors.text }]}>{user.name}</Text>
            <Text style={[styles.userHandle, { color: colors.textSecondary }]}>{user.username}</Text>
            <Text style={[styles.bio, { color: colors.textSecondary }]}>{user.bio}</Text>
          </View>
        </View>

        {/* Stats Section */}
        <View style={[styles.statsSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Bee Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.primary }]}>{user.beeLevel}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Bee Level</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.primary }]}>{user.honeyCount}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Honey</Text>
            </View>
          </View>
        </View>

        {/* Account Section */}
        <View style={[styles.accountSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Account Settings</Text>
          
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={handleEditProfile}>
            <Text style={[styles.menuItemText, { color: colors.text }]}>Edit Profile</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={handlePrivacySettings}>
            <Text style={[styles.menuItemText, { color: colors.text }]}>Privacy Settings</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={handleNotifications}>
            <Text style={[styles.menuItemText, { color: colors.text }]}>Notifications</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={handleThemes}>
            <Text style={[styles.menuItemText, { color: colors.text }]}>Themes</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={handleHelpSupport}>
            <Text style={[styles.menuItemText, { color: colors.text }]}>Help & Support</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={handleSignOut}>
            <Text style={[styles.menuItemText, styles.signOutText, { color: colors.error }]}>Sign Out</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditProfileModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowEditProfileModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowEditProfileModal(false)}>
              <Text style={[styles.modalCancelText, { color: colors.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Profile</Text>
            <TouchableOpacity onPress={handleEditProfile}>
              <Text style={[styles.modalSaveText, { color: colors.primary }]}>Save</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.modalContent}>
            <Text style={[styles.modalSectionTitle, { color: colors.text }]}>Profile Information</Text>
            <TouchableOpacity style={[styles.modalMenuItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalMenuItemText, { color: colors.text }]}>Change Name</Text>
              <Text style={[styles.modalMenuItemValue, { color: colors.textSecondary }]}>{user.name}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modalMenuItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalMenuItemText, { color: colors.text }]}>Change Username</Text>
              <Text style={[styles.modalMenuItemValue, { color: colors.textSecondary }]}>{user.username}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modalMenuItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalMenuItemText, { color: colors.text }]}>Change Bio</Text>
              <Text style={[styles.modalMenuItemValue, { color: colors.textSecondary }]}>{user.bio}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modalMenuItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalMenuItemText, { color: colors.text }]}>Change Avatar</Text>
              <Text style={[styles.modalMenuItemValue, { color: colors.textSecondary }]}>Tap to change</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Privacy Settings Modal */}
      <Modal
        visible={showPrivacyModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPrivacyModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowPrivacyModal(false)}>
              <Text style={[styles.modalCancelText, { color: colors.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Privacy Settings</Text>
            <View style={{ width: 40 }} />
          </View>
          <View style={styles.modalContent}>
            <Text style={[styles.modalSectionTitle, { color: colors.text }]}>Privacy</Text>
            <TouchableOpacity style={[styles.modalMenuItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalMenuItemText, { color: colors.text }]}>Private Profile</Text>
              <Text style={[styles.modalMenuItemValue, { color: colors.textSecondary }]}>Off</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modalMenuItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalMenuItemText, { color: colors.text }]}>Show Activity Status</Text>
              <Text style={[styles.modalMenuItemValue, { color: colors.textSecondary }]}>On</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modalMenuItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalMenuItemText, { color: colors.text }]}>Allow DMs from Everyone</Text>
              <Text style={[styles.modalMenuItemValue, { color: colors.textSecondary }]}>Friends Only</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Notifications Modal */}
      <Modal
        visible={showNotificationsModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowNotificationsModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowNotificationsModal(false)}>
              <Text style={[styles.modalCancelText, { color: colors.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Notifications</Text>
            <View style={{ width: 40 }} />
          </View>
          <View style={styles.modalContent}>
            <Text style={[styles.modalSectionTitle, { color: colors.text }]}>Notifications</Text>
            <TouchableOpacity style={[styles.modalMenuItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalMenuItemText, { color: colors.text }]}>Message Notifications</Text>
              <Text style={[styles.modalMenuItemValue, { color: colors.textSecondary }]}>On</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modalMenuItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalMenuItemText, { color: colors.text }]}>Vibe Notifications</Text>
              <Text style={[styles.modalMenuItemValue, { color: colors.textSecondary }]}>On</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modalMenuItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalMenuItemText, { color: colors.text }]}>Hive Notifications</Text>
              <Text style={[styles.modalMenuItemValue, { color: colors.textSecondary }]}>On</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modalMenuItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalMenuItemText, { color: colors.text }]}>Moment Notifications</Text>
              <Text style={[styles.modalMenuItemValue, { color: colors.textSecondary }]}>Off</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Themes Modal */}
      <Modal
        visible={showThemesModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowThemesModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowThemesModal(false)}>
              <Text style={[styles.modalCancelText, { color: colors.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Themes</Text>
            <View style={{ width: 40 }} />
          </View>
          <View style={styles.modalContent}>
            <Text style={[styles.modalSectionTitle, { color: colors.text }]}>Choose Theme</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {allThemes.map((theme: Theme) => {
                const isCurrent = currentTheme.id === theme.id;
                const isPremium = theme.category === 'premium';
                const isLocked = isPremium && !isPremiumUser;

                return (
                  <TouchableOpacity
                    key={theme.id}
                    style={[
                      styles.themeOption,
                      isCurrent && styles.themeOptionActive,
                      { borderColor: theme.colors.primary, backgroundColor: colors.surface }
                    ]}
                    onPress={() => handleThemeSelect(theme)}
                    disabled={isLocked}
                  >
                    <View style={[styles.themePreview, { backgroundColor: theme.colors.background }]}>
                      <View style={[styles.previewHeader, { backgroundColor: theme.colors.primary }]}>
                        <View style={[styles.previewDot, { backgroundColor: theme.colors.secondary }]} />
                        <View style={[styles.previewDot, { backgroundColor: theme.colors.accent }]} />
                      </View>
                      <View style={styles.previewContent}>
                        <View style={[styles.previewLine, { backgroundColor: theme.colors.text }]} />
                        <View style={[styles.previewLine, { backgroundColor: theme.colors.textSecondary, width: '80%' }]} />
                      </View>
                    </View>
                    <View style={styles.themeInfo}>
                      <Text style={[styles.themeName, { color: colors.text }]}>{theme.name}</Text>
                      <View style={styles.themeBadges}>
                        {isPremium && (
                          <View style={[styles.badge, styles.premiumBadge, { backgroundColor: colors.warning }]}>
                            <Text style={[styles.badgeText, { color: colors.text }]}>PRO</Text>
                          </View>
                        )}
                        {isCurrent && (
                          <View style={[styles.badge, styles.activeBadge, { backgroundColor: colors.success }]}>
                            <Text style={[styles.badgeText, { color: colors.text }]}>ACTIVE</Text>
                          </View>
                        )}
                      </View>
                      {isLocked && (
                        <View style={styles.lockOverlay}>
                          <Ionicons name="lock-closed" size={16} color={colors.text} />
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 30,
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
});

export default ProfileScreen;
