import React, { useState, useRef, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, TextInput, StatusBar, Dimensions, Animated 
} from 'react-native';
import { useNavigation, NavigationProp, useRoute, RouteProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { PhoneAuthProvider, signInWithCredential, RecaptchaVerifier } from 'firebase/auth';
import { auth } from '../firebase';
import { firebaseConfig } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

const { width, height } = Dimensions.get('window');
type NumberVerificationRouteProp = RouteProp<StackParamList, 'NumberVerification'>;

const NumberVerificationScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const route = useRoute<NumberVerificationRouteProp>();
  const phoneNumber = route.params?.phoneNumber ?? '';

  const { setUserFromFirebase } = useAuth();

  // Track mounted state to avoid setting state after unmount
  const isMounted = useRef(true);
  useEffect(() => () => { isMounted.current = false; }, []);

  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<Array<TextInput | null>>([]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const toastAnimation = useRef(new Animated.Value(-100)).current;

  // Recaptcha verifier instance
  const recaptchaVerifier = useRef<RecaptchaVerifier | null>(null);

  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  if (!fontsLoaded) return null;

  // Initialize reCAPTCHA verifier on mount (lazy initialization)
  if (!recaptchaVerifier.current) {
    try {
      recaptchaVerifier.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: (token) => {
          console.log('Recaptcha verified:', !!token);
        },
        'expired-callback': () => {
          console.log('Recaptcha expired');
        },
        'error-callback': (error) => {
          console.error('Recaptcha error:', error);
        },
      });
      console.log('RecaptchaVerifier initialized');
    } catch (error: any) {
      console.error('RecaptchaVerifier init failed:', error?.message);
    }
  }

  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    Animated.timing(toastAnimation, { toValue: 0, duration: 300, useNativeDriver: true }).start();
    setTimeout(() => {
      Animated.timing(toastAnimation, { toValue: -100, duration: 300, useNativeDriver: true }).start(() => setShowToast(false));
    }, 3000);
  };

  // Send initial verification code — retry until recaptcha is mounted (limited attempts)
  useEffect(() => {
    let attempts = 0;
    let retryTimer: NodeJS.Timeout | null = null;

    const sendCodeOnce = async () => {
      console.log('Attempting to send verification code', { phoneNumber, recaptchaReady: !!recaptchaVerifier.current });
      if (!phoneNumber) {
        console.error('NumberVerificationScreen: phoneNumber missing, navigating back');
        showToastMessage('Phone number missing. Please re-enter.');
        navigation.goBack();
        return;
      }

      if (!recaptchaVerifier.current) {
        // Retry with incremental delay up to 10 attempts
        if (attempts >= 10) {
          console.error('Recaptcha verifier not available after retries');
          showToastMessage('Unable to verify device. Try again later.');
          return;
        }
        attempts += 1;
        const delay = 500 * attempts; // 500ms, 1000ms, 1500ms...
        retryTimer = setTimeout(() => sendCodeOnce(), delay);
        return;
      }

      try {
        const provider = new PhoneAuthProvider(auth);
        // Use recaptchaVerifier for React Native Firebase
        const id = await provider.verifyPhoneNumber(phoneNumber, recaptchaVerifier.current);
        console.log('verifyPhoneNumber returned id:', id);
        if (isMounted.current) setVerificationId(id);
        if (isMounted.current) showToastMessage('Verification code sent! Check your messages.');
      } catch (error: any) {
        console.error('Initial verification error:', error);
        if (isMounted.current) showToastMessage(`Failed to send code: ${error?.message ?? error}`);
      }
    };

    sendCodeOnce();

    return () => {
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [phoneNumber]);

  const handleCodeChange = (text: string, index: number) => {
    const newCode = [...verificationCode];
    newCode[index] = text;
    setVerificationCode(newCode);
    if (text && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !verificationCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = verificationCode.join('');
    if (!verificationId) {
      console.error('handleVerify: verificationId is missing');
      return showToastMessage('Verification ID not found. Try resending the code.');
    }
    if (code.length !== 6) return showToastMessage('Enter all 6 digits.');

    setIsVerifying(true);
    try {
      const credential = PhoneAuthProvider.credential(verificationId, code);
      await signInWithCredential(auth, credential);

      // Update context
      if (isMounted.current && auth.currentUser) {
        setUserFromFirebase(auth.currentUser);
      }

      if (isMounted.current) {
        showToastMessage('Phone number verified!');
        setTimeout(() => {
          if (isMounted.current) navigation.navigate('Home');
        }, 1000);
      }
    } catch (error: any) {
      console.error('Verification error:', error);
      if (error?.code === 'auth/invalid-verification-code') {
        showToastMessage('Invalid code. Check your SMS.');
      } else if (error?.code === 'auth/code-expired') {
        showToastMessage('Code expired. Resend a new one.');
      } else {
        showToastMessage(`Verification failed: ${error?.message ?? 'Try again.'}`);
      }
    } finally {
      if (isMounted.current) setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (isResending) return;
    if (!phoneNumber) {
      console.error('handleResendCode: no phone number');
      return showToastMessage('Phone number missing. Go back and enter it again.');
    }

    // Wait for recaptcha to be ready (limited retries)
    let attempts = 0;
    while (!recaptchaVerifier.current && attempts < 10) {
      attempts += 1;
      await new Promise((res) => setTimeout(res, 300 * attempts));
    }

    if (!recaptchaVerifier.current) {
      console.error('handleResendCode: recaptcha not ready');
      return showToastMessage('Cannot resend right now. Try again later.');
    }

    setIsResending(true);
    setResendCountdown(30);

    try {
      const provider = new PhoneAuthProvider(auth);
      // Use recaptchaVerifier for React Native Firebase
      const id = await provider.verifyPhoneNumber(phoneNumber, recaptchaVerifier.current);
      if (isMounted.current) setVerificationId(id);
      if (isMounted.current) showToastMessage('New code sent!');

      const interval = setInterval(() => {
        setResendCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            if (isMounted.current) setIsResending(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error: any) {
      console.error('Resend error:', error);
      if (isMounted.current) showToastMessage('Failed to resend code. Try again.');
      if (isMounted.current) setIsResending(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* reCAPTCHA container for Firebase verification */}
      <View id="recaptcha-container" style={{ display: 'none' }} />

      {showToast && (
        <Animated.View style={[styles.toast, { transform: [{ translateY: toastAnimation }] }]}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}

      <View style={styles.card}>
        <Text style={styles.title}>Verify your number</Text>
        <Text style={styles.subtitle}>We sent a 6-digit code to</Text>
        <Text style={styles.phoneNumber}>{phoneNumber}</Text>

        <View style={styles.codeInputContainer}>
          {verificationCode.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                if (ref !== null) {
                  inputRefs.current[index] = ref;
                }
              }}
              style={styles.codeInput}
              value={digit}
              onChangeText={(text) => handleCodeChange(text, index)}
              onKeyPress={({ nativeEvent: { key } }) => handleKeyPress(key, index)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.resendButton, isResending && styles.resendButtonDisabled]}
            onPress={handleResendCode}
            disabled={isResending}
          >
            <Text style={[styles.resendText, isResending && styles.resendTextDisabled]}>
              {isResending ? `Resend (${resendCountdown}s)` : 'Resend code'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.verifyButton, verificationCode.join('').length === 6 && styles.verifyButtonActive]}
            onPress={handleVerify}
            disabled={verificationCode.join('').length !== 6 || isVerifying}
          >
            <Text style={styles.verifyText}>{isVerifying ? 'Verifying...' : 'Verify'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.changePhoneButton} onPress={() => navigation.goBack()}>
          <Text style={styles.changePhoneText}>Change phone number</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFC044', justifyContent: 'center', paddingHorizontal: 24 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 32, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 8 },
  title: { fontSize: 24, fontWeight: '700', color: '#1B1B1B', textAlign: 'center', marginBottom: 8, fontFamily: 'Quicksand_700Bold' },
  subtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 4, fontFamily: 'Quicksand_400Regular' },
  phoneNumber: { fontSize: 16, fontWeight: '600', color: '#1B1B1B', textAlign: 'center', marginBottom: 32, fontFamily: 'Quicksand_600SemiBold' },
  codeInputContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 32 },
  codeInput: { width: 45, height: 55, borderWidth: 2, borderColor: '#e0e0e0', borderRadius: 8, textAlign: 'center', fontSize: 20, fontWeight: '600', color: '#1B1B1B', fontFamily: 'Quicksand_600SemiBold' },
  buttonContainer: { width: '100%', marginBottom: 24 },
  resendButton: { alignItems: 'center', marginBottom: 16 },
  resendButtonDisabled: { opacity: 0.5 },
  resendText: { fontSize: 16, color: '#FFC044', fontWeight: '600', fontFamily: 'Quicksand_600SemiBold' },
  resendTextDisabled: { color: '#ccc' },
  verifyButton: { backgroundColor: '#f0f0f0', paddingVertical: 16, borderRadius: 8, alignItems: 'center' },
  verifyButtonActive: { backgroundColor: '#FFC044' },
  verifyText: { fontSize: 16, fontWeight: '600', color: '#666', fontFamily: 'Quicksand_600SemiBold' },
  changePhoneButton: { alignItems: 'center' },
  changePhoneText: { fontSize: 16, color: '#FFC044', fontWeight: '600', fontFamily: 'Quicksand_600SemiBold' },
  toast: { position: 'absolute', top: 50, left: 20, right: 20, backgroundColor: '#333', paddingVertical: 16, paddingHorizontal: 20, borderRadius: 8, zIndex: 1000 },
  toastText: { color: '#fff', fontSize: 14, textAlign: 'center', fontFamily: 'Quicksand_400Regular' },
});

export default NumberVerificationScreen;
