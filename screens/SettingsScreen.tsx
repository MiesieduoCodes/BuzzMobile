import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, ScrollView, Alert } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import { useThemeStore } from '../stores/themeStore';
import { allThemes } from '../constants/themes';
import { useTranslation, SUPPORTED_LANGUAGES } from '../contexts/TranslationContext';
import Ionicons from '@expo/vector-icons/Ionicons';

const SettingsScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { colors } = useTheme();
  const { currentTheme, isPremiumUser, setTheme } = useThemeStore();
  const availableThemes = allThemes;
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  const [showThemesModal, setShowThemesModal] = React.useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = React.useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = React.useState(false);
  const [showLanguageModal, setShowLanguageModal] = React.useState(false);
  
  const { selectedLanguage, autoTranslate, setLanguage, toggleAutoTranslate } = useTranslation();

  // Carousel scroll state
  const [currentCardIndex, setCurrentCardIndex] = React.useState(0);
  const scrollViewRef = React.useRef<ScrollView>(null);

  const handleScroll = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset;
    const currentIndex = Math.round(contentOffset.x / 296); // 280px card + 16px margin
    setCurrentCardIndex(currentIndex);
  };

  const user = {
    name: 'Alex Johnson',
    username: '@alexj',
    avatar: 'https://i.pravatar.cc/150?img=currentuser',
    bio: 'Digital creator | Tech enthusiast | Coffee lover ☕',
    stats: {
      buzzes: 127,
      followers: 2847,
      following: 892,
    },
  };

  const handleThemeSelect = (theme: any) => {
    if (theme.category === 'premium' && !isPremiumUser) {
      Alert.alert('Premium Theme', 'This theme is only available for premium users. Upgrade to unlock all themes!');
      return;
    }
    setTheme(theme);
    setShowThemesModal(false);
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: () => {
            console.log('Signing out...');
            // Handle sign out logic here
          }
        },
      ]
    );
  };

  const handleHelpSupport = () => {
    Alert.alert('Help & Support', 'Opening help center...');
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Auto Sliding Carousel */}
        <View style={[styles.carouselContainer, { backgroundColor: colors.surface }]}>
          <ScrollView 
            ref={scrollViewRef}
            horizontal 
            showsHorizontalScrollIndicator={false}
            pagingEnabled={true}
            style={styles.carousel}
            onScroll={handleScroll}
            scrollEventThrottle={16}
          >
            {/* App Feature Card */}
            <View style={[styles.carouselCard, { backgroundColor: colors.background }]}>
              <View style={[styles.carouselIcon, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name="chatbubble-ellipses" size={32} color={colors.primary} />
              </View>
              <Text style={[styles.carouselTitle, { color: colors.text }]}>Connect & Chat</Text>
              <Text style={[styles.carouselDescription, { color: colors.textSecondary }]}>
                Real-time messaging with friends and hives
              </Text>
            </View>
            
            {/* BeeHive Pro Card */}
            <View style={[styles.carouselCard, { backgroundColor: colors.background }]}>
              <View style={[styles.carouselIcon, { backgroundColor: colors.warning + '20' }]}>
                <Ionicons name="star" size={32} color={colors.warning} />
              </View>
              <Text style={[styles.carouselTitle, { color: colors.text }]}>BeeHive Pro</Text>
              <Text style={[styles.carouselDescription, { color: colors.textSecondary }]}>
                Unlock premium themes and exclusive features
              </Text>
            </View>
            
            {/* Buzzes Feature Card */}
            <View style={[styles.carouselCard, { backgroundColor: colors.background }]}>
              <View style={[styles.carouselIcon, { backgroundColor: colors.accent + '20' }]}>
                <Ionicons name="camera" size={32} color={colors.accent} />
              </View>
              <Text style={[styles.carouselTitle, { color: colors.text }]}>Share Buzzes</Text>
              <Text style={[styles.carouselDescription, { color: colors.textSecondary }]}>
                Share your life with photos and videos
              </Text>
            </View>
          </ScrollView>
          
          {/* Centered Dots */}
          <View style={styles.carouselDotsContainer}>
            <View style={[styles.dot, currentCardIndex === 0 && { backgroundColor: colors.primary }]} />
            <View style={[styles.dot, currentCardIndex === 1 && { backgroundColor: colors.primary }]} />
            <View style={[styles.dot, currentCardIndex === 2 && { backgroundColor: colors.primary }]} />
          </View>
        </View>

        {/* Account Section */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>
          
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={handleHelpSupport}>
            <Text style={[styles.menuItemText, { color: colors.text }]}>Help & Support</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={() => navigation.navigate('BeeHivePro' as never)}>
            <Text style={[styles.menuItemText, { color: colors.text }]}>BeeHive Pro</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
          
           <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={() => navigation.navigate('Readme' as never)}>
             <Text style={[styles.menuItemText, { color: colors.text }]}>About BuzzChat</Text>
             <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
           </TouchableOpacity>

           <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={() => navigation.navigate('LinkedDevices' as never)}>
             <Text style={[styles.menuItemText, { color: colors.text }]}>Linked Devices</Text>
             <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
           </TouchableOpacity>

           <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={() => setShowPrivacyModal(true)}>
            <Text style={[styles.menuItemText, { color: colors.text }]}>Privacy Settings</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={() => setShowNotificationsModal(true)}>
            <Text style={[styles.menuItemText, { color: colors.text }]}>Notifications</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={() => setShowLanguageModal(true)}>
            <Text style={[styles.menuItemText, { color: colors.text }]}>Language</Text>
            <View style={styles.languageValue}>
              <Text style={styles.languageFlag}>{selectedLanguage.flag}</Text>
              <Text style={[styles.languageName, { color: colors.textSecondary }]}>{selectedLanguage.name}</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={() => setShowThemesModal(true)}>
            <Text style={[styles.menuItemText, { color: colors.text }]}>Themes</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={handleSignOut}>
            <Text style={[styles.menuItemText, styles.signOutText, { color: colors.error }]}>Sign Out</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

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
              <Text style={[styles.modalMenuItemText, { color: colors.text }]}>Buzz Notifications</Text>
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
              {availableThemes.map((theme: any) => {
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

      {/* Language Modal */}
      <Modal
        visible={showLanguageModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
              <Text style={[styles.modalCancelText, { color: colors.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Language</Text>
            <View style={{ width: 40 }} />
          </View>
          <View style={styles.modalContent}>
            <Text style={[styles.modalSectionTitle, { color: colors.text }]}>Select Language</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {SUPPORTED_LANGUAGES.map((language) => {
                const isSelected = selectedLanguage.code === language.code;
                return (
                  <TouchableOpacity
                    key={language.code}
                    style={[styles.languageOption, { borderBottomColor: colors.border }]}
                    onPress={() => {
                      setLanguage(language);
                      setShowLanguageModal(false);
                    }}
                  >
                    <View style={styles.languageOptionContent}>
                      <Text style={styles.languageOptionFlag}>{language.flag}</Text>
                      <View style={styles.languageOptionInfo}>
                        <Text style={[styles.languageOptionName, { color: colors.text }]}>{language.name}</Text>
                        <Text style={[styles.languageOptionCode, { color: colors.textSecondary }]}>{language.code.toUpperCase()}</Text>
                      </View>
                    </View>
                    {isSelected && (
                      <Ionicons name="checkmark" size={20} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            
            <View style={[styles.modalDivider, { borderBottomColor: colors.border }]} />
            
            <Text style={[styles.modalSectionTitle, { color: colors.text }]}>Auto-Translate</Text>
            <TouchableOpacity
              style={[styles.autoTranslateOption, { borderBottomColor: colors.border }]}
              onPress={toggleAutoTranslate}
            >
              <View style={styles.autoTranslateContent}>
                <Text style={[styles.autoTranslateText, { color: colors.text }]}>Automatically translate messages</Text>
                <Text style={[styles.autoTranslateSubtext, { color: colors.textSecondary }]}>Translate incoming messages to your selected language</Text>
              </View>
              <View style={[styles.toggle, { backgroundColor: autoTranslate ? colors.primary : colors.border }]}>
                <View style={[styles.toggleKnob, { transform: [{ translateX: autoTranslate ? 20 : 0 }], backgroundColor: '#fff' }]} />
              </View>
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
    paddingTop: 35,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 30,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Quicksand_700Bold',
  },
  content: {
    flex: 1,
  },
  // Carousel styles
  carouselContainer: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
  },
  carousel: {
    flexDirection: 'row',
    paddingBottom: 12,
  },
  carouselCard: {
    width: 280,
    height: 160,
    marginHorizontal: 8,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  carouselIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  carouselTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
    marginBottom: 4,
    textAlign: 'center',
  },
  carouselDescription: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
    textAlign: 'center',
    lineHeight: 18,
  },
  carouselDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  carouselDotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
    paddingTop: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 2, // Make them squares with slight rounding
    backgroundColor: '#ccc', // Default inactive color
  },
  section: {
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  themePreview: {
    width: 60,
    height: 40,
    borderRadius: 8,
    marginRight: 16,
    overflow: 'hidden',
  },
  previewHeader: {
    height: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    gap: 2,
  },
  previewDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  previewContent: {
    flex: 1,
    padding: 4,
    gap: 2,
  },
  previewLine: {
    height: 2,
    borderRadius: 1,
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
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Language styles
  languageValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  languageFlag: {
    fontSize: 20,
    marginRight: 8,
  },
  languageName: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  languageOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  languageOptionFlag: {
    fontSize: 24,
    marginRight: 16,
  },
  languageOptionInfo: {
    flex: 1,
  },
  languageOptionName: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Quicksand_600SemiBold',
    marginBottom: 2,
  },
  languageOptionCode: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  modalDivider: {
    height: 1,
    marginVertical: 20,
    borderBottomWidth: 1,
  },
  autoTranslateOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  autoTranslateContent: {
    flex: 1,
  },
  autoTranslateText: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Quicksand_600SemiBold',
    marginBottom: 4,
  },
  autoTranslateSubtext: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
});

export default SettingsScreen;
