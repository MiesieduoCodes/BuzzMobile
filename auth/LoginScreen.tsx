import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  StatusBar,
  Dimensions,
  Linking,
  ScrollView,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import {
  Quicksand_400Regular,
  Quicksand_600SemiBold,
  Quicksand_700Bold,
} from '@expo-google-fonts/quicksand';
import { countries, Country } from '../data/countries';
import { useAuth } from '../contexts/AuthContext';

const { width, height } = Dimensions.get('window');

const LoginScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const { signInWithGoogle, user } = useAuth();

  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [selectedCountry, setSelectedCountry] = useState('United States');
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  if (!fontsLoaded) return null;

  // Auto navigate if user is logged in
  useEffect(() => {
    if (user) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    }
  }, [user]);

  const handleContinue = () => {
    const fullPhoneNumber = countryCode + phoneNumber.replace(/[^0-9]/g, '');
    navigation.navigate('NumberVerification', { phoneNumber: fullPhoneNumber });
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleTermsPress = () => {
    Linking.openURL('https://buzz-app.com/terms');
  };

  const handleCountrySelect = (country: Country) => {
    setCountryCode(country.code);
    setSelectedCountry(country.name);
    setShowCountryPicker(false);
  };

  const getCurrentFlag = () => {
    const country = countries.find((c) => c.code === countryCode);
    return country ? country.flag : 'https://flagcdn.com/w40/us.png';
  };

  const filteredCountries = countries.filter(
    (country) =>
      country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      country.code.includes(searchQuery)
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Logo */}
      <View style={styles.headerContainer}>
        <Image
          source={require('../assets/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.appName}>Buzz</Text>
        <Text style={styles.tagline}>Secure messaging. Voice. Moments.</Text>
      </View>

      {/* Phone Input */}
      <View style={styles.inputContainer}>
        <View style={styles.phoneInputContainer}>
          <TouchableOpacity
            style={styles.countrySelector}
            onPress={() => setShowCountryPicker(true)}
          >
            <Image source={{ uri: getCurrentFlag() }} style={styles.flag} />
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
        <Text style={styles.helperText}>
          We'll send you a one-time verification code.
        </Text>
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

      {/* Google Login */}
      <TouchableOpacity
        style={styles.googleButton}
        onPress={handleGoogleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#000" style={{ marginRight: 12 }} />
        ) : (
          <Image
            source={{ uri: 'https://developers.google.com/identity/images/g-logo.png' }}
            style={styles.googleLogo}
          />
        )}
        <Text style={styles.googleText}>
          {loading ? 'Signing in...' : 'Continue with Google'}
        </Text>
      </TouchableOpacity>

      {/* Terms */}
      <View style={styles.termsContainer}>
        <Text style={styles.termsText}>
          By continuing, you agree to our{' '}
          <Text style={styles.termsLink} onPress={handleTermsPress}>
            Terms & Privacy Policy
          </Text>
        </Text>
      </View>

      {/* Country Picker */}
      <Modal
        visible={showCountryPicker}
        animationType="slide"
        presentationStyle="overFullScreen"
        transparent
        onRequestClose={() => setShowCountryPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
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

            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search country or code..."
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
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
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24, paddingTop: 30 },
  headerContainer: { alignItems: 'center', paddingTop: 30, marginTop: height * 0.08, marginBottom: height * 0.08 },
  logo: { width: 80, height: 80, marginBottom: 16 },
  appName: { fontSize: 32, fontFamily: 'Quicksand_700Bold', color: '#000', marginBottom: 8 },
  tagline: { fontSize: 16, fontFamily: 'Quicksand_400Regular', color: '#666' },
  inputContainer: { marginBottom: 24 },
  phoneInputContainer: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#e0e0e0', paddingBottom: 8 },
  countrySelector: { flexDirection: 'row', alignItems: 'center', marginRight: 12, paddingVertical: 4 },
  flag: { width: 24, height: 16, marginRight: 6 },
  countryCode: { fontSize: 16, fontFamily: 'Quicksand_600SemiBold', color: '#000' },
  phoneInput: { flex: 1, fontSize: 16, fontFamily: 'Quicksand_400Regular', color: '#000' },
  helperText: { fontSize: 14, color: '#666', marginTop: 8, fontFamily: 'Quicksand_400Regular' },
  continueButton: { backgroundColor: '#FFC044', paddingVertical: 16, borderRadius: 8, alignItems: 'center', marginBottom: 24 },
  disabledButton: { backgroundColor: '#f0f0f0' },
  continueText: { fontSize: 16, fontFamily: 'Quicksand_600SemiBold', color: '#000' },
  separatorContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 24 },
  separatorLine: { flex: 1, height: 1, backgroundColor: '#e0e0e0' },
  separatorText: { marginHorizontal: 16, fontSize: 14, fontFamily: 'Quicksand_400Regular', color: '#999' },
  googleButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#e0e0e0', paddingVertical: 12, borderRadius: 8, marginBottom: 24 },
  googleLogo: { width: 20, height: 20, marginRight: 12 },
  googleText: { fontSize: 16, fontFamily: 'Quicksand_600SemiBold', color: '#000' },
  termsContainer: { position: 'absolute', bottom: height * 0.05, left: 24, right: 24, alignItems: 'center' },
  termsText: { fontSize: 12, fontFamily: 'Quicksand_400Regular', color: '#999', textAlign: 'center' },
  termsLink: { color: '#FFC044', textDecorationLine: 'underline' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'flex-end' },
  modalContainer: { backgroundColor: '#fff', height: height * 0.6, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  handleBarContainer: { alignItems: 'center', paddingVertical: 12 },
  handleBar: { width: 40, height: 4, backgroundColor: '#ccc', borderRadius: 2 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  cancelButton: { fontSize: 16, fontFamily: 'Quicksand_600SemiBold', color: '#007AFF' },
  modalTitle: { fontSize: 18, fontFamily: 'Quicksand_600SemiBold', color: '#000' },
  placeholder: { width: 60 },
  searchContainer: { paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  searchInput: { fontSize: 16, fontFamily: 'Quicksand_400Regular', paddingVertical: 12, paddingHorizontal: 16, backgroundColor: '#f8f8f8', borderRadius: 8 },
  countryList: { flex: 1 },
  countryItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  countryFlag: { width: 32, height: 20, marginRight: 12 },
  countryInfo: { flex: 1 },
  countryName: { fontSize: 16, fontFamily: 'Quicksand_600SemiBold', color: '#000' },
  countryCodeText: { fontSize: 14, fontFamily: 'Quicksand_400Regular', color: '#666', marginTop: 2 },
  checkmark: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFC044', alignItems: 'center', justifyContent: 'center' },
  checkmarkText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
});

export default LoginScreen;
