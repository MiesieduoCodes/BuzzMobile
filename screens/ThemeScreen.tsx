import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, Alert, Image } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useThemeStore, allThemes } from '../stores/themeStore';
import { Theme } from '../constants/themes';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';

const ThemeScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  const { currentTheme, isPremiumUser, setTheme, setPremiumUser, getAvailableThemes, isThemePremium } = useThemeStore();
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<Theme | null>(null);

  const availableThemes = getAvailableThemes();

  const handleThemeSelect = (theme: Theme) => {
    if (theme.category === 'premium' && !isPremiumUser) {
      setSelectedTheme(theme);
      setShowPremiumModal(true);
      return;
    }

    // Apply theme with haptic feedback
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTheme(theme);
    
    Alert.alert(
      'Theme Applied! 🎨',
      `${theme.name} theme has been applied successfully!`,
      [{ text: 'OK' }]
    );
  };

  const handleUpgradeToPremium = () => {
    setShowPremiumModal(false);
    Alert.alert(
      'Upgrade to Premium 🌟',
      'Get access to all premium themes and exclusive features!\n\n• 6 Premium Themes\n• Custom Theme Creator\n• Early Access to New Features\n• Ad-Free Experience\n\n$4.99/month or $49.99/year',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Upgrade Now', 
          style: 'default',
          onPress: () => {
            setPremiumUser(true);
            if (selectedTheme) {
              setTheme(selectedTheme);
            }
            Alert.alert(
              'Welcome to Premium! 🎉',
              'You now have access to all premium themes!',
              [{ text: 'OK' }]
            );
          }
        }
      ]
    );
  };

  const renderThemeCard = (theme: Theme) => {
    const isCurrent = currentTheme.id === theme.id;
    const isPremium = theme.category === 'premium';
    const isLocked = isPremium && !isPremiumUser;

    return (
      <TouchableOpacity
        key={theme.id}
        style={[
          styles.themeCard,
          isCurrent && styles.themeCardActive,
          { borderColor: theme.colors.primary }
        ]}
        onPress={() => handleThemeSelect(theme)}
        disabled={isLocked}
      >
        {/* Theme Preview */}
        <View style={[styles.themePreview, { backgroundColor: theme.colors.background }]}>
          <View style={[styles.previewHeader, { backgroundColor: theme.colors.primary }]}>
            <View style={[styles.previewDot, { backgroundColor: theme.colors.secondary }]} />
            <View style={[styles.previewDot, { backgroundColor: theme.colors.accent }]} />
            <View style={[styles.previewDot, { backgroundColor: theme.colors.honey }]} />
          </View>
          <View style={styles.previewContent}>
            <View style={[styles.previewLine, { backgroundColor: theme.colors.text }]} />
            <View style={[styles.previewLine, { backgroundColor: theme.colors.textSecondary, width: '80%' }]} />
            <View style={[styles.previewLine, { backgroundColor: theme.colors.border, width: '60%' }]} />
          </View>
        </View>

        {/* Theme Info */}
        <View style={styles.themeInfo}>
          <View style={styles.themeHeader}>
            <Text style={[styles.themeName, { color: theme.colors.text }]}>
              {theme.name}
            </Text>
            <View style={styles.themeBadges}>
              {isPremium && (
                <View style={[styles.badge, styles.premiumBadge]}>
                  <Text style={styles.badgeText}>PRO</Text>
                </View>
              )}
              {isCurrent && (
                <View style={[styles.badge, styles.activeBadge]}>
                  <Text style={styles.badgeText}>ACTIVE</Text>
                </View>
              )}
            </View>
          </View>

          {/* Color Palette */}
          <View style={styles.colorPalette}>
            <View style={[styles.colorDot, { backgroundColor: theme.colors.primary }]} />
            <View style={[styles.colorDot, { backgroundColor: theme.colors.secondary }]} />
            <View style={[styles.colorDot, { backgroundColor: theme.colors.accent }]} />
            <View style={[styles.colorDot, { backgroundColor: theme.colors.honey }]} />
            <View style={[styles.colorDot, { backgroundColor: theme.colors.success }]} />
          </View>

          {/* Lock Overlay */}
          {isLocked && (
            <View style={styles.lockOverlay}>
              <Ionicons name="lock-closed" size={24} color="#fff" />
              <Text style={styles.lockText}>Premium</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: currentTheme.colors.border }]}>
        <Text style={[styles.headerTitle, { color: currentTheme.colors.text }]}>
          Themes
        </Text>
        <TouchableOpacity 
          style={[styles.premiumButton, { backgroundColor: currentTheme.colors.primary }]}
          onPress={() => setShowPremiumModal(true)}
        >
          <Text style={styles.premiumButtonText}>
            {isPremiumUser ? 'Premium Active' : 'Upgrade'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Themes List */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
            {isPremiumUser ? 'All Themes' : 'Free Themes'}
          </Text>
          <View style={styles.themesGrid}>
            {availableThemes.map(renderThemeCard)}
          </View>
        </View>

        {!isPremiumUser && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
              Premium Themes
            </Text>
            <View style={styles.themesGrid}>
              {allThemes.filter((t: Theme) => t.category === 'premium').map(renderThemeCard)}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Premium Upgrade Modal */}
      <Modal
        visible={showPremiumModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPremiumModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowPremiumModal(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Unlock Premium Themes</Text>
            <View style={{ width: 40 }} />
          </View>
          <View style={styles.modalContent}>
            <View style={styles.premiumFeature}>
              <Ionicons name="sparkles" size={32} color="#FFB800" />
              <Text style={styles.premiumFeatureTitle}>6 Premium Themes</Text>
              <Text style={styles.premiumFeatureDesc}>
                Sunset Coral, Arctic Aurora, Royal Purple, Golden Hour, Cosmic Nebula, and more!
              </Text>
            </View>
            <View style={styles.premiumFeature}>
              <Ionicons name="color-palette" size={32} color="#FFB800" />
              <Text style={styles.premiumFeatureTitle}>Custom Theme Creator</Text>
              <Text style={styles.premiumFeatureDesc}>
                Design your own themes with our advanced editor
              </Text>
            </View>
            <View style={styles.premiumFeature}>
              <Ionicons name="rocket" size={32} color="#FFB800" />
              <Text style={styles.premiumFeatureTitle}>Early Access</Text>
              <Text style={styles.premiumFeatureDesc}>
                Be the first to try new themes and features
              </Text>
            </View>
            <TouchableOpacity 
              style={styles.upgradeButton}
              onPress={handleUpgradeToPremium}
            >
              <Text style={styles.upgradeButtonText}>Upgrade to Premium - $4.99/month</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  premiumButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  premiumButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    fontFamily: 'Quicksand_600SemiBold',
  },
  themesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  themeCard: {
    width: '48%',
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 2,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  themeCardActive: {
    borderWidth: 3,
    elevation: 5,
    shadowOpacity: 0.2,
  },
  themePreview: {
    height: 100,
    padding: 12,
  },
  previewHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  previewDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  previewContent: {
    flex: 1,
  },
  previewLine: {
    height: 2,
    borderRadius: 1,
    marginBottom: 4,
  },
  themeInfo: {
    padding: 12,
    position: 'relative',
  },
  themeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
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
    backgroundColor: '#FFB800',
  },
  activeBadge: {
    backgroundColor: '#4CAF50',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  colorPalette: {
    flexDirection: 'row',
    marginTop: 8,
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 4,
  },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  lockText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalCancelText: {
    fontSize: 16,
    color: '#007AFF',
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1B1B1B',
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  premiumFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
  },
  premiumFeatureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    marginLeft: 12,
    fontFamily: 'Quicksand_600SemiBold',
  },
  premiumFeatureDesc: {
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
    flex: 1,
    fontFamily: 'Quicksand_400Regular',
  },
  upgradeButton: {
    backgroundColor: '#FFB800',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  upgradeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
});

export default ThemeScreen;
