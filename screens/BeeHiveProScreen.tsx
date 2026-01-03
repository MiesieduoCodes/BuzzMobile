import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import { useThemeStore } from '../stores/themeStore';
import Ionicons from '@expo/vector-icons/Ionicons';

const BeeHiveProScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { colors } = useTheme();
  const { isPremiumUser, setPremiumUser } = useThemeStore();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  const handleUpgradeToPro = () => {
    Alert.alert(
      'Upgrade to BeeHive Pro 🐝',
      'Unlock all premium features and support the development of BuzzChat!\n\n• All premium themes\n• Advanced analytics\n• Unlimited hives\n• Priority support\n• Custom emojis',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Upgrade Now - $4.99/month', 
          style: 'default',
          onPress: () => {
            setPremiumUser(true);
            Alert.alert('Welcome to BeeHive Pro! 🎉', 'Thank you for upgrading! You now have access to all premium features.');
          }
        },
      ]
    );
  };

  const handleRestorePurchase = () => {
    Alert.alert('Restore Purchase', 'Checking for previous purchases...');
    // Simulate restore logic
    setTimeout(() => {
      Alert.alert('Purchase Restored', 'Your BeeHive Pro subscription has been restored!');
      setPremiumUser(true);
    }, 1500);
  };

  const features = [
    {
      icon: 'color-palette-outline',
      title: 'Premium Themes',
      description: 'Access to 20+ exclusive premium themes with custom colors',
      available: true,
    },
    {
      icon: 'analytics-outline',
      title: 'Advanced Analytics',
      description: 'Detailed insights about your hive activity and engagement',
      available: true,
    },
    {
      icon: 'infinite-outline',
      title: 'Unlimited Hives',
      description: 'Create and join unlimited number of hives',
      available: true,
    },
    {
      icon: 'headset-outline',
      title: 'Priority Support',
      description: 'Get faster response times from our support team',
      available: true,
    },
    {
      icon: 'happy-outline',
      title: 'Custom Emojis',
      description: 'Exclusive BeeHive emoji pack and custom emoji support',
      available: true,
    },
    {
      icon: 'cloud-upload-outline',
      title: 'Increased Storage',
      description: '100GB cloud storage for your moments and media',
      available: true,
    },
    {
      icon: 'shield-checkmark-outline',
      title: 'Ad-Free Experience',
      description: 'Enjoy BuzzChat without any advertisements',
      available: true,
    },
    {
      icon: 'rocket-outline',
      title: 'Early Access',
      description: 'Be the first to try new features and updates',
      available: true,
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
        <Text style={[styles.headerTitle, { color: colors.text }]}>BeeHive Pro</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Pro Status Card */}
        <View style={[styles.proStatusCard, { backgroundColor: colors.surface }]}>
          {isPremiumUser ? (
            <View style={styles.proStatusActive}>
              <Ionicons name="star" size={40} color={colors.warning} />
              <Text style={[styles.proStatusTitle, { color: colors.text }]}>BeeHive Pro Active</Text>
              <Text style={[styles.proStatusSubtitle, { color: colors.textSecondary }]}>
                You have access to all premium features
              </Text>
            </View>
          ) : (
            <View style={styles.proStatusInactive}>
              <Ionicons name="lock-closed" size={40} color={colors.textSecondary} />
              <Text style={[styles.proStatusTitle, { color: colors.text }]}>Upgrade to BeeHive Pro</Text>
              <Text style={[styles.proStatusSubtitle, { color: colors.textSecondary }]}>
                Unlock exclusive features and support BuzzChat
              </Text>
            </View>
          )}
        </View>

        {/* Features List */}
        <View style={[styles.featuresSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Premium Features</Text>
          
          {features.map((feature, index) => (
            <View key={index} style={[styles.featureItem, { borderBottomColor: colors.border }]}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name={feature.icon as any} size={24} color={colors.primary} />
              </View>
              <View style={styles.featureInfo}>
                <Text style={[styles.featureTitle, { color: colors.text }]}>{feature.title}</Text>
                <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
                  {feature.description}
                </Text>
              </View>
              <View style={styles.featureStatus}>
                {feature.available ? (
                  <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                ) : (
                  <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Pricing Section */}
        {!isPremiumUser && (
          <View style={[styles.pricingSection, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Pricing</Text>
            
            <View style={[styles.pricingCard, { borderColor: colors.primary }]}>
              <View style={[styles.pricingHeader, { backgroundColor: colors.primary }]}>
                <Text style={[styles.pricingTitle, { color: colors.text }]}>BeeHive Pro</Text>
                <Text style={[styles.pricingPrice, { color: colors.text }]}>$4.99/month</Text>
              </View>
              <View style={styles.pricingFeatures}>
                <Text style={[styles.pricingFeature, { color: colors.text }]}>✓ All premium themes</Text>
                <Text style={[styles.pricingFeature, { color: colors.text }]}>✓ Advanced analytics</Text>
                <Text style={[styles.pricingFeature, { color: colors.text }]}>✓ Unlimited hives</Text>
                <Text style={[styles.pricingFeature, { color: colors.text }]}>✓ Priority support</Text>
                <Text style={[styles.pricingFeature, { color: colors.text }]}>✓ Custom emojis</Text>
                <Text style={[styles.pricingFeature, { color: colors.text }]}>✓ 100GB storage</Text>
                <Text style={[styles.pricingFeature, { color: colors.text }]}>✓ Ad-free experience</Text>
                <Text style={[styles.pricingFeature, { color: colors.text }]}>✓ Early access</Text>
              </View>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        {!isPremiumUser ? (
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[styles.upgradeButton, { backgroundColor: colors.primary }]} 
              onPress={handleUpgradeToPro}
            >
              <Text style={[styles.upgradeButtonText, { color: colors.text }]}>Upgrade to Pro</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.restoreButton, { borderColor: colors.border }]} 
              onPress={handleRestorePurchase}
            >
              <Text style={[styles.restoreButtonText, { color: colors.textSecondary }]}>Restore Purchase</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[styles.manageButton, { borderColor: colors.border }]} 
              onPress={() => Alert.alert('Manage Subscription', 'Opening subscription management...')}
            >
              <Text style={[styles.manageButtonText, { color: colors.text }]}>Manage Subscription</Text>
            </TouchableOpacity>
          </View>
        )}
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
    paddingVertical: 16,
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
  proStatusCard: {
    margin: 16,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  proStatusActive: {
    alignItems: 'center',
  },
  proStatusInactive: {
    alignItems: 'center',
  },
  proStatusTitle: {
    fontSize: 20,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
    marginTop: 12,
    marginBottom: 4,
  },
  proStatusSubtitle: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    textAlign: 'center',
  },
  featuresSection: {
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
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureInfo: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
    lineHeight: 20,
  },
  featureStatus: {
    marginLeft: 12,
  },
  pricingSection: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
  },
  pricingCard: {
    borderRadius: 12,
    borderWidth: 2,
    overflow: 'hidden',
  },
  pricingHeader: {
    padding: 16,
    alignItems: 'center',
  },
  pricingTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
    marginBottom: 4,
  },
  pricingPrice: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Quicksand_700Bold',
  },
  pricingFeatures: {
    padding: 16,
  },
  pricingFeature: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
    marginBottom: 8,
  },
  actionButtons: {
    padding: 16,
    gap: 12,
  },
  upgradeButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  restoreButton: {
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  restoreButtonText: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
  },
  manageButton: {
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  manageButtonText: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
  },
});

export default BeeHiveProScreen;
