import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image, StatusBar, Dimensions, Linking, ScrollView, Modal } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { countries, Country } from '../data/countries';

const { width, height } = Dimensions.get('window');

const LoginScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [selectedCountry, setSelectedCountry] = useState('United States');
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  const handleContinue = () => {
    // Navigate to number verification screen with phone number
    const fullPhoneNumber = countryCode + phoneNumber.replace(/[^0-9]/g, '');
    navigation.navigate('NumberVerification', { phoneNumber: fullPhoneNumber });
  };

  const handleGoogleLogin = () => {
    // Handle Google login
    console.log('Google login pressed');
  };

  const handleTermsPress = () => {
    // Handle terms and privacy policy link
    Linking.openURL('https://buzz-app.com/terms');
  };

  const handleCountrySelect = (country: Country) => {
    setCountryCode(country.code);
    setSelectedCountry(country.name);
    setShowCountryPicker(false);
  };

  const getCurrentFlag = () => {
    const country = countries.find(c => c.code === countryCode);
    return country ? country.flag : 'https://flagcdn.com/w40/us.png';
  };

  const filteredCountries = countries.filter(country => 
    country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    country.code.includes(searchQuery)
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Logo and App Name */}
      <View style={styles.headerContainer}>
        <Image 
          source={require('../assets/icon.png')} 
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.appName}>Buzz</Text>
        <Text style={styles.tagline}>Secure messaging. Voice. Moments.</Text>
      </View>

      {/* Phone Number Input */}
      <View style={styles.inputContainer}>
        <View style={styles.phoneInputContainer}>
          <TouchableOpacity 
            style={styles.countrySelector}
            onPress={() => setShowCountryPicker(true)}
          >
            <Image 
              source={{ uri: getCurrentFlag() }} 
              style={styles.flag}
            />
            <Text style={styles.countryCode}>{countryCode}</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.phoneInput}
            placeholder="Enter your phone number"
            placeholderTextColor="#999"
            keyboardType="phone-pad"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
          />
        </View>
        <Text style={styles.helperText}>We'll send you a one-time verification code.</Text>
      </View>

      {/* Continue Button */}
      <TouchableOpacity 
        style={[styles.continueButton, !phoneNumber && styles.disabledButton]}
        onPress={handleContinue}
        disabled={!phoneNumber}
      >
        <Text style={styles.continueText}>Continue</Text>
      </TouchableOpacity>

      {/* Separator */}
      <View style={styles.separatorContainer}>
        <View style={styles.separatorLine} />
        <Text style={styles.separatorText}>or continue with</Text>
        <View style={styles.separatorLine} />
      </View>

      {/* Google Login Button */}
      <TouchableOpacity style={styles.googleButton} onPress={handleGoogleLogin}>
        <Image 
          source={{ uri: 'https://developers.google.com/identity/images/g-logo.png' }} 
          style={styles.googleLogo}
        />
        <Text style={styles.googleText}>Continue with Google</Text>
      </TouchableOpacity>

      {/* Terms and Privacy */}
      <View style={styles.termsContainer}>
        <Text style={styles.termsText}>
          By continuing, you agree to our{' '}
          <Text style={styles.termsLink} onPress={handleTermsPress}>
            Terms & Privacy Policy
          </Text>
        </Text>
      </View>

      {/* Country Picker Modal */}
      <Modal
        visible={showCountryPicker}
        animationType="slide"
        presentationStyle="overFullScreen"
        transparent={true}
        onRequestClose={() => setShowCountryPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* Handle Bar */}
            <View style={styles.handleBarContainer}>
              <View style={styles.handleBar} />
            </View>
            
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowCountryPicker(false)}>
                <Text style={styles.cancelButton}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Select Country</Text>
              <View style={styles.placeholder} />
            </View>
            
            {/* Search Input */}
            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search country or code..."
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus={true}
              />
            </View>
            
            <ScrollView style={styles.countryList}>
              {filteredCountries.map((country, index) => (
                <TouchableOpacity
                  key={`${country.code}-${index}`}
                  style={styles.countryItem}
                  onPress={() => handleCountrySelect(country)}
                >
                  <Image source={{ uri: country.flag }} style={styles.countryFlag} />
                  <View style={styles.countryInfo}>
                    <Text style={styles.countryName}>{country.name}</Text>
                    <Text style={styles.countryCodeText}>{country.code}</Text>
                  </View>
                  {country.code === countryCode && (
                    <View style={styles.checkmark}>
                      <Text style={styles.checkmarkText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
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
    backgroundColor: '#ffffffff',
    paddingHorizontal: 24,
    paddingTop: 30,
  },
  headerContainer: {
    alignItems: 'center',
    paddingTop: 30,
    marginTop: height * 0.08,
    marginBottom: height * 0.08,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 16,
  },
  appName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
    fontFamily: 'Quicksand_700Bold',
  },
  tagline: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'Quicksand_400Regular',
  },
  inputContainer: {
    marginBottom: 24,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 8,
  },
  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    paddingVertical: 4,
  },
  flag: {
    width: 24,
    height: 16,
    marginRight: 6,
  },
  countryCode: {
    fontSize: 16,
    color: '#000',
    fontFamily: 'Quicksand_600SemiBold',
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    fontFamily: 'Quicksand_400Regular',
  },
  helperText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    fontFamily: 'Quicksand_400Regular',
  },
  continueButton: {
    backgroundColor: '#FFC044',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 24,
  },
  disabledButton: {
    backgroundColor: '#f0f0f0',
  },
  continueText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    fontFamily: 'Quicksand_600SemiBold',
  },
  separatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  separatorText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: '#999',
    fontFamily: 'Quicksand_400Regular',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 24,
  },
  googleLogo: {
    width: 20,
    height: 20,
    marginRight: 12,
  },
  googleText: {
    fontSize: 16,
    color: '#000',
    fontFamily: 'Quicksand_600SemiBold',
  },
  termsContainer: {
    position: 'absolute',
    bottom: height * 0.05,
    left: 24,
    right: 24,
    alignItems: 'center',
  },
  termsText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    fontFamily: 'Quicksand_400Regular',
  },
  termsLink: {
    color: '#FFC044',
    textDecorationLine: 'underline',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    height: height * 0.6,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  handleBarContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: '#ccc',
    borderRadius: 2,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  searchInput: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    fontFamily: 'Quicksand_400Regular',
  },
  cancelButton: {
    fontSize: 16,
    color: '#007AFF',
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    fontFamily: 'Quicksand_600SemiBold',
  },
  placeholder: {
    width: 60,
  },
  countryList: {
    flex: 1,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  countryFlag: {
    width: 32,
    height: 20,
    marginRight: 12,
  },
  countryInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: 16,
    color: '#000',
    fontFamily: 'Quicksand_600SemiBold',
  },
  countryCodeText: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
    fontFamily: 'Quicksand_400Regular',
  },
  checkmark: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFC044',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default LoginScreen;
