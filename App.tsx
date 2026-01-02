import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import SplashScreen from './auth/SplashScreen';
import OnboardingScreen from './auth/OnboardingScreen';
import LoginScreen from './auth/LoginScreen';
import NumberVerificationScreen from './auth/NumberVerificationScreen';
import TabNavigator from './navigation/TabNavigator';
import AddFriendsScreen from './screens/AddFriendsScreen';
import ChatScreen from './screens/ChatScreen';
import CallScreen from './screens/CallScreen';
import HiveScreen from './screens/HiveScreen';
import { ThemeProvider } from './contexts/ThemeContext';
import { StackParamList } from './types/navigation';

const Stack = createStackNavigator<StackParamList>();

const AppNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="NumberVerification" component={NumberVerificationScreen} />
      <Stack.Screen name="Home" component={TabNavigator} />
      <Stack.Screen name="AddFriends" component={AddFriendsScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="Call" component={CallScreen} />
      <Stack.Screen name="HiveDetail" component={HiveScreen} />
    </Stack.Navigator>
  );
};

export default function App() {
  let [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <NavigationContainer>
      <ThemeProvider>
        <AppNavigator />
      </ThemeProvider>
    </NavigationContainer>
  );
}
