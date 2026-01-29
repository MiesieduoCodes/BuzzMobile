import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../firebase';
import {
  onAuthStateChanged,
  User,
  signOut,
  GoogleAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { ResponseType, makeRedirectUri } from 'expo-auth-session';
import Constants from 'expo-constants';
import { Alert, Platform, ToastAndroid } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

interface AuthUser {
  uid: string;
  email?: string;
  phoneNumber?: string;
  displayName?: string;
  photoURL?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signOutUser: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  setUserFromFirebase: (firebaseUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Google Auth
  const isDev = __DEV__;
  const isExpoGo = Constants.appOwnership === 'expo';
  const useProxy = isDev && isExpoGo; // Use Expo proxy in Expo Go during development

  const redirectUri = makeRedirectUri({
    scheme: 'com.chat.buzz',
    native: 'com.chat.buzz:/oauth2redirect/google',
    useProxy,
  });

  console.log('Auth redirectUri:', redirectUri, { useProxy, isDev, isExpoGo });

  const [googleRequest, googleResponse, promptGoogleSignIn] = Google.useAuthRequest({
    webClientId: '775935575582-08tumr87506hs8tbor8eh0qqarthpotq.apps.googleusercontent.com', // Required for Firebase
    androidClientId: '775935575582-q9t74q8qg7aie55c5og9mhcu0nvlaetd.apps.googleusercontent.com', // Required for Android
    redirectUri: redirectUri,
    responseType: ResponseType.IdToken,
    scopes: ['openid', 'profile', 'email'],
    extraParams: {
      access_type: 'offline',
      prompt: 'consent',
    },
  });

  // Update context after Google login
  // Handle googleResponse and surface errors to user via toast/alert
  useEffect(() => {
    console.log('Google auth response:', googleResponse);
    if (!googleResponse) return;

    if (googleResponse.type === 'success') {
      const { id_token, access_token } = googleResponse.params;
      console.log('Received id_token:', !!id_token);
      const credential = GoogleAuthProvider.credential(id_token, access_token);

      signInWithCredential(auth, credential)
        .then((firebaseUser) => {
          if (firebaseUser.user) setUserFromFirebase(firebaseUser.user);
        })
        .catch((err) => {
          console.error('Google SignIn Error:', err);
          const message = err?.message || 'Google sign-in failed. Check configuration.';
          if (Platform.OS === 'android') {
            ToastAndroid.show(message, ToastAndroid.LONG);
          } else {
            Alert.alert('Google Sign-In Error', message);
          }
        });
    } else {
      // Non-success responses: surface them in dev/prod for quicker debug
      const errMsg = googleResponse?.params?.error_description || googleResponse?.params?.error || `Google auth result: ${googleResponse.type}`;
      console.warn('Google auth non-success:', googleResponse.type, errMsg);
      if (Platform.OS === 'android') {
        ToastAndroid.show(errMsg, ToastAndroid.LONG);
      } else {
        Alert.alert('Google Sign-In', errMsg.toString());
      }
    }
  }, [googleResponse]);

  // Listen to Firebase auth state changes (Google + Phone)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUserFromFirebase(firebaseUser);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Sign out
  const signOutUser = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  // Update user from a Firebase User object (Phone or Google)
  const setUserFromFirebase = (firebaseUser: User) => {
    const authUser: AuthUser = {
      uid: firebaseUser.uid,
      email: firebaseUser.email || undefined,
      phoneNumber: firebaseUser.phoneNumber || undefined,
      displayName: firebaseUser.displayName || undefined,
      photoURL: firebaseUser.photoURL || undefined,
    };
    setUser(authUser);
  };

  // Trigger Google sign-in
  const signInWithGoogle = async () => {
    try {
      if (!googleRequest) {
        const msg = 'Google sign-in is not ready yet.';
        console.warn(msg);
        if (Platform.OS === 'android') ToastAndroid.show(msg, ToastAndroid.SHORT);
        else Alert.alert('Google Sign-In', msg);
        return;
      }

      const result = await promptGoogleSignIn();
      console.log('promptGoogleSignIn result:', result);

      if (!result || result.type !== 'success') {
        const errMsg = result?.params?.error_description || result?.params?.error || `Google sign-in failed: ${result?.type}`;
        console.warn('Google sign-in failed', errMsg);
        if (Platform.OS === 'android') ToastAndroid.show(errMsg, ToastAndroid.LONG);
        else Alert.alert('Google Sign-In Error', errMsg.toString());
      }
    } catch (err: any) {
      console.error('Google login failed', err);
      const message = err?.message || 'Google sign-in encountered an error.';
      if (Platform.OS === 'android') ToastAndroid.show(message, ToastAndroid.LONG);
      else Alert.alert('Google Sign-In Error', message);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, signOutUser, signInWithGoogle, setUserFromFirebase }}
    >
      {children}
    </AuthContext.Provider>
  );
};
