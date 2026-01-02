import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation, NavigationProp, useRoute, RouteProp } from '@react-navigation/native';
import { StackParamList } from '../types/navigation';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import Ionicons from '@expo/vector-icons/Ionicons';

type CallScreenRouteProp = RouteProp<StackParamList, 'Call'>;

const CallScreen = () => {
  const navigation = useNavigation<NavigationProp<StackParamList>>();
  const route = useRoute<CallScreenRouteProp>();
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  // Mock call data - in real app this would come from route params or API
  const [callUser] = useState({
    id: '1',
    name: 'Sarah Johnson',
    avatar: 'https://i.pravatar.cc/150?img=1',
  });

  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);

  if (!fontsLoaded) {
    return null;
  }

  useEffect(() => {
    // Simulate call timer
    const timer = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatCallDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    navigation.goBack();
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleToggleSpeaker = () => {
    setIsSpeakerOn(!isSpeakerOn);
  };

  const handleToggleVideo = () => {
    setIsVideoOn(!isVideoOn);
  };

  return (
    <View style={styles.container}>
      {/* Dark overlay */}
      <View style={styles.overlay} />
      
      {/* Call Status */}
      <View style={styles.callStatus}>
        <Text style={styles.callStatusText}>Voice Call</Text>
        <Text style={styles.callDuration}>{formatCallDuration(callDuration)}</Text>
      </View>

      {/* User Info */}
      <View style={styles.userInfo}>
        <Image source={{ uri: callUser.avatar }} style={styles.userAvatar} />
        <Text style={styles.userName}>{callUser.name}</Text>
        <Text style={styles.connectionStatus}>Connected</Text>
      </View>

      {/* Audio Wave Animation Placeholder */}
      <View style={styles.audioWaveContainer}>
        <View style={styles.audioWave}>
          {[1, 2, 3, 4, 5, 6, 7].map((index) => (
            <View
              key={index}
              style={[
                styles.audioBar,
                { 
                  height: Math.random() * 40 + 10,
                  backgroundColor: isMuted ? '#666' : '#FFB800'
                }
              ]}
            />
          ))}
        </View>
      </View>

      {/* Call Controls */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity style={styles.controlButton} onPress={handleToggleMute}>
          <Ionicons 
            name={isMuted ? "mic-off" : "mic"} 
            size={24} 
            color={isMuted ? "#ff4444" : "#fff"} 
          />
          <Text style={styles.controlText}>Mute</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlButton} onPress={handleToggleSpeaker}>
          <Ionicons 
            name={isSpeakerOn ? "volume-high" : "volume-medium"} 
            size={24} 
            color={isSpeakerOn ? "#FFB800" : "#fff"} 
          />
          <Text style={styles.controlText}>Speaker</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlButton} onPress={handleToggleVideo}>
          <Ionicons 
            name={isVideoOn ? "videocam" : "videocam-off"} 
            size={24} 
            color={isVideoOn ? "#FFB800" : "#fff"} 
          />
          <Text style={styles.controlText}>Video</Text>
        </TouchableOpacity>
      </View>

      {/* End Call Button */}
      <TouchableOpacity style={styles.endCallButton} onPress={handleEndCall}>
        <Ionicons name="call" size={28} color="#fff" />
        <Text style={styles.endCallText}>End Call</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1B1B1B',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  callStatus: {
    alignItems: 'center',
    marginTop: 60,
  },
  callStatusText: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.8,
    fontFamily: 'Quicksand_400Regular',
  },
  callDuration: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginTop: 8,
    fontFamily: 'Quicksand_700Bold',
  },
  userInfo: {
    alignItems: 'center',
    marginTop: 40,
  },
  userAvatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
    borderWidth: 3,
    borderColor: '#FFB800',
  },
  userName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
    fontFamily: 'Quicksand_600SemiBold',
  },
  connectionStatus: {
    fontSize: 14,
    color: '#4CAF50',
    fontFamily: 'Quicksand_400Regular',
  },
  audioWaveContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  audioWave: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    gap: 4,
  },
  audioBar: {
    width: 4,
    backgroundColor: '#FFB800',
    borderRadius: 2,
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
    marginBottom: 40,
  },
  controlButton: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  controlText: {
    fontSize: 12,
    color: '#fff',
    marginTop: 8,
    fontFamily: 'Quicksand_400Regular',
  },
  endCallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ff4444',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
    marginBottom: 40,
    alignSelf: 'center',
  },
  endCallText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
    fontFamily: 'Quicksand_600SemiBold',
  },
});

export default CallScreen;
