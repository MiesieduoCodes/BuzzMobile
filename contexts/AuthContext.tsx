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
import { ResponseType } from 'expo-auth-session';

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
  const [googleRequest, googleResponse, promptGoogleSignIn] = Google.useAuthRequest({
    webClientId: '775935575582-08tumr87506hs8tbor8eh0qqarthpotq.apps.googleusercontent.com', // Required for Firebase
    androidClientId: '775935575582-q9t74q8qg7aie55c5og9mhcu0nvlaetd.apps.googleusercontent.com', // Required for Android
    redirectUri: 'com.chat.buzz:/oauth2redirect/google', // Android package scheme
    responseType: ResponseType.IdToken,
    scopes: ['openid', 'profile', 'email'],
    extraParams: {
      access_type: 'offline',
      prompt: 'consent',
    },
  });

  // Update context after Google login
  useEffect(() => {
    if (googleResponse?.type === 'success') {
      const { id_token, access_token } = googleResponse.params;
      const credential = GoogleAuthProvider.credential(id_token, access_token);

      signInWithCredential(auth, credential)
        .then((firebaseUser) => {
          if (firebaseUser.user) setUserFromFirebase(firebaseUser.user);
        })
        .catch((err) => console.error('Google SignIn Error:', err));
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
      const result = await promptGoogleSignIn();
      console.log('promptGoogleSignIn result:', result);
    } catch (err) {
      console.error('Google login failed', err);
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
