// src/screens/OnboardingScreen.tsx

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Image } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';

const { width, height } = Dimensions.get('window');

interface OnboardingItem {
  key: string;
  title: string;
  description: string;
  image: any;
}

const slides: OnboardingItem[] = [
  {
    key: '1',
    title: '🌐 Connect with Vibes',
    description: 'Send micro-emotional signals instead of just text. Let your feelings be seen and felt in real-time.',
    image: require('../assets/icon.png'),
  },
  {
    key: '2',
    title: '🐝 Join Hives',
    description: 'Be part of small, meaningful communities where your voice matters. Create or join hives that match your vibe.',
    image: require('../assets/adaptive-icon.png'),
  },
  {
    key: '3',
    title: '🍯 Earn Honey',
    description: 'Collect Honey as you engage meaningfully. Your positive interactions are rewarded!',
    image: require('../assets/splash-icon.png'),
  },
  {
    key: '4',
    title: '✨ Feel the Presence',
    description: 'Experience connections as living energy. See who\'s around and feel the buzz of real-time presence.',
    image: require('../assets/favicon.png'),
  },
];

const OnboardingScreen = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  let flatListRef: FlatList<OnboardingItem> | null = null;

  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      navigation.navigate('Login'); // or your login/register screen
    }
  };

  const onViewableItemsChanged = ({ viewableItems }: any) => {
    setCurrentIndex(viewableItems[0].index);
  };

  const viewConfig = { viewAreaCoveragePercentThreshold: 50 };

  const renderItem = ({ item }: { item: OnboardingItem }) => (
    <View style={styles.slide}>
      <Image source={item.image} style={styles.image} resizeMode="contain" />
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.description}>{item.description}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Skip Button - Top Right */}
      <TouchableOpacity style={styles.skipButton} onPress={() => navigation.navigate('Login')}>
        <Text style={styles.skip}>Skip</Text>
      </TouchableOpacity>

      <FlatList
        data={slides}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item: OnboardingItem) => item.key}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewConfig}
        ref={(ref: any) => (flatListRef = ref)}
      />

      {/* Dots */}
      <View style={styles.dotsContainer}>
        {slides.map((_, index) => (
          <View
            key={index.toString()}
            style={[
              styles.dot,
              currentIndex === index ? styles.activeDot : styles.inactiveDot,
            ]}
          />
        ))}
      </View>

      {/* Next Button - Centered */}
      <View style={styles.nextButtonContainer}>
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextText}>{currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default OnboardingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  slide: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  image: {
    width: width * 0.7,
    height: height * 0.4,
    marginBottom: 30,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1B1B1B',
    textAlign: 'center',
    marginBottom: 15,
    fontFamily: 'Quicksand_700Bold',
  },
  description: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: 'Quicksand_400Regular',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 50,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  activeDot: {
    backgroundColor: '#E89C31',
  },
  inactiveDot: {
    backgroundColor: '#ccc',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 30,
    marginBottom: 30,
  },
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1,
  },
  nextButtonContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  skip: {
    fontSize: 20,
    color: '#555',
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  nextButton: {
    backgroundColor: '#E89C31',
    paddingVertical: 20,
    paddingHorizontal: 25,
    borderRadius: 15,
    width: '100%',
    alignItems: 'center',
  },
  nextText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
});
