import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image, StatusBar, Dimensions, Animated, Alert } from 'react-native';
import { useNavigation, NavigationProp, useRoute, RouteProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { PhoneAuthProvider, signInWithCredential, signOut } from 'firebase/auth';
import { FirebaseRecaptchaVerifierModal } from 'expo-firebase-recaptcha';
import { auth } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

const { width, height } = Dimensions.get('window');

type NumberVerificationRouteProp = RouteProp<StackParamList, 'NumberVerification'>;

const NumberVerificationScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const route = useRoute<NumberVerificationRouteProp>();
  const { phoneNumber } = route.params || { phoneNumber: '+2348012345678' }; // Get phone number from route params
  const { user, mockSignIn } = useAuth();
  
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const toastAnimation = useRef(new Animated.Value(-100)).current;
  const [isResending, setIsResending] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [isVerified, setIsVerified] = useState(false);
  const [verificationId, setVerificationId] = useState<string | null>(null);
  
  // Firebase reCAPTCHA verifier
  const recaptchaVerifier = useRef<FirebaseRecaptchaVerifierModal>(null);
  
  // For now, we'll use a mock verification ID for testing
  useEffect(() => {
    // Auto-generate verification ID for any phone number
    if (phoneNumber) {
      console.log('Setting up mock verification for:', phoneNumber);
      setVerificationId('mock-verification-id');
      showToastMessage('Test mode: Use code 123456 for verification');
      return;
    }
  }, [phoneNumber]);
  
  const sendRealVerificationCode = async () => {
    if (!recaptchaVerifier.current) return;
    
    try {
      console.log('Sending verification to:', phoneNumber);
      const provider = new PhoneAuthProvider(auth);
      const id = await provider.verifyPhoneNumber(
        phoneNumber,
        recaptchaVerifier.current
      );
      setVerificationId(id);
      console.log('Verification ID generated:', id);
      
      // Check if this is a test number
      if (phoneNumber === '+2349060462206') {
        showToastMessage('Test number detected! SMS may not work. Try code: 123456');
      } else {
        showToastMessage('Verification code sent! Check your messages 📱');
      }
    } catch (error: any) {
      console.error('Real verification error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      
      // Check for specific error types
      if (error.code === 'auth/invalid-phone-number') {
        showToastMessage('Invalid phone number format');
      } else if (error.code === 'auth/quota-exceeded') {
        showToastMessage('SMS quota exceeded. Try again later.');
      } else if (error.code === 'auth/too-many-requests') {
        showToastMessage('Too many requests. Try again later.');
      } else if (error.code === 'ERR_FIREBASE_RECAPTCHA_CANCEL') {
        showToastMessage('reCAPTCHA cancelled. Please try again.');
      } else {
        // Fall back to mock verification
        setVerificationId('mock-verification-id');
        showToastMessage('Test mode: Use code 123456 for verification');
      }
    }
  };
  
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    
    // Animate toast down
    Animated.timing(toastAnimation, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
    
    // Hide after 3 seconds
    setTimeout(() => {
      Animated.timing(toastAnimation, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setShowToast(false);
      });
    }, 3000);
  };

  const handleCodeChange = (text: string, index: number) => {
    const newCode = [...verificationCode];
    newCode[index] = text;
    setVerificationCode(newCode);

    // Auto-focus next input
    if (text && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !verificationCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = verificationCode.join('');
    console.log('Verification attempt:', { code, verificationId, phoneNumber });
    
    if (code.length === 6 && verificationId) {
      setIsVerifying(true);
      
      // Check if using mock verification
      if (verificationId === 'mock-verification-id') {
        console.log('Using mock verification');
        setTimeout(async () => {
          if (code === '123456') {
            try {
              console.log('Mock verification successful');
              setIsVerifying(false);
              setIsVerified(true);
              showToastMessage('Phone number verified successfully!');
              
              // Use AuthContext mockSignIn
              await mockSignIn(phoneNumber);
              setTimeout(() => {
                navigation.navigate('Home');
              }, 1000);
            } catch (error) {
              console.error('Mock authentication error:', error);
              setIsVerifying(false);
              showToastMessage('Authentication failed. Please try again.');
            }
          } else {
            console.log('Invalid code entered:', code);
            setIsVerifying(false);
            showToastMessage('Invalid verification code. Use 123456 for testing.');
          }
        }, 1500);
        return;
      }
      
      // Try real Firebase verification
      try {
        console.log('Attempting real Firebase verification');
        const credential = PhoneAuthProvider.credential(verificationId, code);
        await signInWithCredential(auth, credential);
        
        setIsVerifying(false);
        setIsVerified(true);
        showToastMessage('Phone number verified successfully!');
        
        // Navigate to home screen after 2 seconds
        setTimeout(() => {
          navigation.navigate('Home');
        }, 2000);
      } catch (error: any) {
        setIsVerifying(false);
        console.error('Verification error:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        
        if (error.code === 'auth/invalid-verification-code') {
          showToastMessage('Invalid code. Check your SMS and try again.');
        } else if (error.code === 'auth/code-expired') {
          showToastMessage('Code expired. Request a new one.');
        } else {
          showToastMessage('Verification failed. Please try again.');
        }
      }
    } else {
      showToastMessage('Please enter all 6 digits');
    }
  };

  const handleResendCode = async () => {
    if (isResending) return;
    
    setIsResending(true);
    setResendCountdown(30); // 30 second countdown
    
    // Try real Firebase verification first
    if (recaptchaVerifier.current) {
      try {
        const provider = new PhoneAuthProvider(auth);
        const id = await provider.verifyPhoneNumber(
          phoneNumber,
          recaptchaVerifier.current
        );
        setVerificationId(id);
        showToastMessage("New verification code sent! Check your messages 📱");
        
        // Start countdown timer
        const countdownInterval = setInterval(() => {
          setResendCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(countdownInterval);
              setIsResending(false);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } catch (error: any) {
        console.error('Resend error:', error);
        // Fall back to mock
        setTimeout(() => {
          setVerificationId('mock-verification-id');
          showToastMessage("Test mode: Use code 123456 📱");
          setIsResending(false);
          setResendCountdown(0);
        }, 1000);
      }
    } else {
      // Fall back to mock verification
      setTimeout(() => {
        setVerificationId('mock-verification-id');
        showToastMessage("Test mode: Use code 123456 📱");
        setIsResending(false);
        setResendCountdown(0);
      }, 1000);
    }
  };

  const handleChangePhone = () => {
    // Go back to login screen
    navigation.goBack();
  };

  // Send initial verification code when component mounts
  useEffect(() => {
    const sendInitialCode = async () => {
      if (!verificationId) {
        // Try real Firebase verification first
        if (recaptchaVerifier.current) {
          try {
            const provider = new PhoneAuthProvider(auth);
            const id = await provider.verifyPhoneNumber(
              phoneNumber,
              recaptchaVerifier.current
            );
            setVerificationId(id);
            showToastMessage('Verification code sent! Check your messages 📱');
          } catch (error: any) {
            console.error('Initial send error:', error);
            // Fall back to mock verification
            setVerificationId('mock-verification-id');
            showToastMessage('Test mode: Use code 123456 for verification');
          }
        } else {
          // Fall back to mock verification
          setVerificationId('mock-verification-id');
          showToastMessage('Test mode: Use code 123456 for verification');
        }
      }
    };

    sendInitialCode();
  }, [phoneNumber]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Firebase reCAPTCHA Modal - Only show when needed */}
      <FirebaseRecaptchaVerifierModal
        ref={recaptchaVerifier}
        firebaseConfig={auth.app.options}
        attemptInvisibleVerification={false}
      />
      
      {/* Toast Notification */}
      {showToast && (
        <Animated.View 
          style={[styles.toast, { transform: [{ translateY: toastAnimation }] }]}
        >
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}
      
      {!isVerified ? (
        /* Verification Form */
        <View style={styles.card}>
        {/* Phone Icon */}
        <View style={styles.iconContainer}>
          <View style={styles.iconBackground}>
            <View style={styles.shieldIcon}>
              <View style={styles.checkmark}>
                <Text style={styles.checkmarkText}>✓</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>Verify your number</Text>
        
        {/* Subtitle */}
        <Text style={styles.subtitle}>We sent a 6-digit code to</Text>
        <Text style={styles.phoneNumber}>{phoneNumber}</Text>
        
        {/* Manual Trigger Button */}
        {verificationId === 'mock-verification-id' && (
          <TouchableOpacity 
            style={styles.manualTriggerButton}
            onPress={() => {
              if (recaptchaVerifier.current) {
                sendRealVerificationCode();
              } else {
                showToastMessage('reCAPTCHA not ready yet');
              }
            }}
          >
            <Text style={styles.manualTriggerText}>Try Real SMS Verification</Text>
          </TouchableOpacity>
        )}

        {/* Code Input Boxes */}
        <View style={styles.codeInputContainer}>
          {verificationCode.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                inputRefs.current[index] = ref;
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

        {/* Action Buttons */}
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
            <Text style={styles.verifyText}>
              {isVerifying ? 'Verifying...' : 'Verify'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Change Phone Number */}
        <TouchableOpacity style={styles.changePhoneButton} onPress={handleChangePhone}>
          <Text style={styles.changePhoneText}>Change phone number</Text>
        </TouchableOpacity>
        </View>
      ) : (
        /* Success Screen */
        <View style={styles.successCard}>
          {/* Big Green Check */}
          <View style={styles.successIconContainer}>
            <View style={styles.successIcon}>
              <Text style={styles.successCheck}>✓</Text>
            </View>
          </View>

          {/* Success Message */}
          <Text style={styles.successTitle}>Bee Verified</Text>
          <Text style={styles.successSubtitle}>Welcome to the busyest hive!</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFC044',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconBackground: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFC044',
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneIcon: {
    width: 32,
    height: 32,
    tintColor: '#fff',
  },
  shieldIcon: {
    width: 32,
    height: 32,
    backgroundColor: '#fff',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1B1B1B',
    textAlign: 'center',
    marginBottom: 8,
    fontFamily: 'Quicksand_700Bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
    fontFamily: 'Quicksand_400Regular',
  },
  phoneNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B1B1B',
    textAlign: 'center',
    marginBottom: 32,
    fontFamily: 'Quicksand_600SemiBold',
  },
  codeInputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 32,
  },
  codeInput: {
    width: 45,
    height: 55,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '600',
    color: '#1B1B1B',
    fontFamily: 'Quicksand_600SemiBold',
  },
  buttonContainer: {
    width: '100%',
    marginBottom: 24,
  },
  resendButton: {
    alignItems: 'center',
    marginBottom: 16,
  },
  resendButtonDisabled: {
    opacity: 0.5,
  },
  resendText: {
    fontSize: 16,
    color: '#FFC044',
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  resendTextDisabled: {
    color: '#ccc',
  },
  verifyButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  verifyButtonActive: {
    backgroundColor: '#FFC044',
  },
  verifyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    fontFamily: 'Quicksand_600SemiBold',
  },
  changePhoneButton: {
    alignItems: 'center',
  },
  changePhoneText: {
    fontSize: 16,
    color: '#FFC044',
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  // Toast styles
  toast: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: '#333',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    zIndex: 1000,
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'Quicksand_400Regular',
  },
  // Success screen styles
  successCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 48,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  successIconContainer: {
    marginBottom: 32,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successCheck: {
    color: '#fff',
    fontSize: 40,
    fontWeight: 'bold',
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#4CAF50',
    textAlign: 'center',
    marginBottom: 8,
    fontFamily: 'Quicksand_700Bold',
  },
  successSubtitle: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    fontFamily: 'Quicksand_400Regular',
  },
  // Manual trigger button styles
  manualTriggerButton: {
    backgroundColor: '#FFB800',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
    alignSelf: 'center',
  },
  manualTriggerText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
});

export default NumberVerificationScreen;
