import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image, StatusBar, Dimensions, Animated } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';

const { width, height } = Dimensions.get('window');

const NumberVerificationScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const [phoneNumber] = useState('+234••••••••1234'); // This would come from previous screen
  const [isVerifying, setIsVerifying] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const toastAnimation = useRef(new Animated.Value(-100)).current;
  const [isResending, setIsResending] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [isVerified, setIsVerified] = useState(false);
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

  const handleVerify = () => {
    const code = verificationCode.join('');
    if (code.length === 6) {
      setIsVerifying(true);
      
      // Simulate verification process with 3-second timer
      setTimeout(() => {
        setIsVerifying(false);
        setIsVerified(true);
        
        // Navigate to home screen after 2 seconds
        setTimeout(() => {
          navigation.navigate('Home');
        }, 2000);
      }, 3000);
    }
  };

  const handleResendCode = () => {
    if (isResending) return;
    
    setIsResending(true);
    setResendCountdown(5); // 30 second countdown
    
    // Start countdown timer
    const countdownInterval = setInterval(() => {
      setResendCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          setIsResending(false);
          
          // Show toast message
          showToastMessage("New verification code sent! Check your messages 📱");
          
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleChangePhone = () => {
    // Go back to login screen
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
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
});

export default NumberVerificationScreen;
