import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import Ionicons from '@expo/vector-icons/Ionicons';

const ReadmeScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { colors } = useTheme();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  const handleLinkPress = (url: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Unable to open link');
    });
  };

  const sections = [
    {
      title: 'Welcome to BuzzChat 🐝',
      icon: 'happy',
      content: [
        'BuzzChat is a modern messaging and social networking app designed for seamless communication and community building.',
        'Connect with friends, join hives, share moments, and express yourself with themes and emojis.',
        'Built with React Native for smooth performance across all devices.',
      ],
    },
    {
      title: 'Key Features',
      icon: 'star',
      content: [
        '• Real-time messaging with friends',
        '• Hive-based group conversations',
        '• Moments sharing (like Instagram stories)',
        '• Voice and video calls',
        '• Customizable themes',
        '• Advanced privacy controls',
        '• Bee-themed gamification system',
      ],
    },
    {
      title: 'Getting Started',
      icon: 'rocket',
      content: [
        '1. Create your profile with avatar and bio',
        '2. Add friends using their username or phone number',
        '3. Join or create hives based on your interests',
        '4. Share moments to express yourself',
        '5. Customize your experience with themes',
        '6. Earn honey points by being active',
      ],
    },
    {
      title: 'Hives Explained',
      icon: 'people',
      content: [
        'Hives are community spaces where like-minded people gather.',
        'Each hive has its own rules, culture, and purpose.',
        'Join hives about topics you love: tech, art, gaming, etc.',
        'Create your own hive and build a community.',
        'Hive levels unlock as you participate more.',
      ],
    },
    {
      title: 'Moments & Sharing',
      icon: 'camera',
      content: [
        'Share photos, videos, and text moments.',
        'Moments stay visible for 24 hours by default.',
        'Friends can like and comment on your moments.',
        'Reply to comments to start conversations.',
        'Control who sees your moments with privacy settings.',
      ],
    },
    {
      title: 'Bee Economy 🍯',
      icon: 'trophy',
      content: [
        'Earn honey points by being active in the app.',
        'Send vibes to friends to brighten their day.',
        'Level up your bee avatar as you earn more honey.',
        'Unlock special features with higher bee levels.',
        'Compete with friends on leaderboards.',
      ],
    },
    {
      title: 'Privacy & Safety',
      icon: 'shield-checkmark',
      content: [
        'Your data is encrypted and secure.',
        'Control who can contact you and see your content.',
        'Report inappropriate behavior easily.',
        'Block users who bother you.',
        'Two-factor authentication available.',
      ],
    },
    {
      title: 'BeeHive Pro',
      icon: 'crown',
      content: [
        'Upgrade to Pro for premium features:',
        '• 20+ exclusive themes',
        '• Advanced analytics',
        '• Unlimited hives',
        '• Priority support',
        '• Custom emojis',
        '• 100GB cloud storage',
        '• Ad-free experience',
      ],
    },
    {
      title: 'Tips & Tricks',
      icon: 'bulb',
      content: [
        '• Double-tap a moment to like it quickly',
        '• Swipe left on a chat to archive it',
        '• Long-press on a message for more options',
        '• Use @mentions to notify friends',
        '• Customize notification sounds in settings',
        '• Enable dark mode for better battery life',
      ],
    },
    {
      title: 'Support & Feedback',
      icon: 'headset',
      content: [
        'Need help? We\'re here for you!',
        'Email: support@buzz.app',
        'Help Center: help.buzz.app',
        'Twitter: @BuzzChatApp',
        'Report bugs and suggest features in the app.',
      ],
    },
  ];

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
        <Text style={[styles.headerTitle, { color: colors.text }]}>About BuzzChat</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {sections.map((section, index) => (
          <View key={index} style={[styles.section, { backgroundColor: colors.surface }]}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIcon, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name={section.icon as any} size={24} color={colors.primary} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{section.title}</Text>
            </View>
            
            <View style={styles.sectionContent}>
              {section.content.map((item, itemIndex) => (
                <Text key={itemIndex} style={[styles.sectionItem, { color: colors.text }]}>
                  {item}
                </Text>
              ))}
            </View>
          </View>
        ))}

        {/* Version Info */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: colors.primary + '20' }]}>
              <Ionicons name="information-circle" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>App Information</Text>
          </View>
          
          <View style={styles.sectionContent}>
            <Text style={[styles.sectionItem, { color: colors.text }]}>
              Version: 1.0.0
            </Text>
            <Text style={[styles.sectionItem, { color: colors.text }]}>
              Build: 2026.01.03
            </Text>
            <TouchableOpacity 
              style={styles.linkItem}
              onPress={() => handleLinkPress('https://buzz.app/privacy')}
            >
              <Text style={[styles.linkText, { color: colors.primary }]}>Privacy Policy</Text>
              <Ionicons name="open-outline" size={16} color={colors.primary} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.linkItem}
              onPress={() => handleLinkPress('https://buzz.app/terms')}
            >
              <Text style={[styles.linkText, { color: colors.primary }]}>Terms of Service</Text>
              <Ionicons name="open-outline" size={16} color={colors.primary} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.linkItem}
              onPress={() => handleLinkPress('https://buzz.app/licenses')}
            >
              <Text style={[styles.linkText, { color: colors.primary }]}>Open Source Licenses</Text>
              <Ionicons name="open-outline" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Made with ❤️ by MiesieduoCodes
          </Text>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            © 2026 MiesieduoCodes. All rights reserved.
          </Text>
        </View>
      </ScrollView>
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
    paddingVertical: 26,
    paddingTop:32,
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
  section: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  sectionContent: {
    paddingLeft: 64, // Align with section header content
  },
  sectionItem: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    lineHeight: 24,
    marginBottom: 8,
  },
  linkItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 8,
  },
  linkText: {
    fontSize: 16,
    fontFamily: 'Quicksand_600SemiBold',
  },
  footer: {
    alignItems: 'center',
    padding: 20,
    marginTop: 20,
  },
  footerText: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
    marginBottom: 4,
  },
});

export default ReadmeScreen;
