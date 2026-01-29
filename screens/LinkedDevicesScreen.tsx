import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Quicksand_400Regular, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { useTheme } from '../contexts/ThemeContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import QRCode from 'react-native-qrcode-svg';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { getAuth } from 'firebase/auth';

const LinkedDevicesScreen = () => {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [phoneCode, setPhoneCode] = useState<string | null>(null);
  const [linkingCode, setLinkingCode] = useState<string | null>(null);
  const [linkedDevices, setLinkedDevices] = useState([]); // Will be populated from Firestore later
  const [lastTokenGenerated, setLastTokenGenerated] = useState<number | null>(null);
  const [lastCodeGenerated, setLastCodeGenerated] = useState<number | null>(null);
  const [isGeneratingQR, setIsGeneratingQR] = useState(false);
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);

  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  // Listen for linking code requests from PC
  useEffect(() => {
    const auth = getAuth();
    const currentUser = auth.currentUser;

    if (!currentUser?.phoneNumber) return;

    const linkingCodesRef = collection(db, 'linkingCodes');
    const q = query(
      linkingCodesRef,
      where('phoneNumber', '==', currentUser.phoneNumber),
      where('used', '==', false),
      where('expiresAt', '>', new Date())
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.code && !data.used) {
          console.log('Received linking code request:', data.code);
          setLinkingCode(data.code);

          // Mark as displayed (optional - could add a 'displayed' field)
          // For now, just show it and let the PC verify
        }
      });
    });

    return () => unsubscribe();
  }, []);

  const handleLinkWithQR = async () => {
    setShowLinkModal(false);

    // Rate limiting: prevent generating tokens too frequently
    const now = Date.now();
    if (lastTokenGenerated && (now - lastTokenGenerated) < 30000) { // 30 seconds
      Alert.alert('Please wait', 'Please wait 30 seconds before generating another QR code.');
      return;
    }

    setIsGeneratingQR(true);
    try {
      // Call Cloud Function to generate secure token
      const { getFunctions, httpsCallable } = await import('firebase/functions');
      const functions = getFunctions();
      const generateToken = httpsCallable(functions, 'generateDeviceLinkToken');

      const result = await generateToken();
      const qrUrl = `buzzchat://link?token=${result.data.token}`;

      setQrToken(qrUrl);
      setLastTokenGenerated(now);
      setShowQRModal(true);
    } catch (error) {
      console.error('Error generating QR token:', error);
      Alert.alert('Error', 'Failed to generate QR code. Please try again.');
    } finally {
      setIsGeneratingQR(false);
    }
  };

  const handleLinkWithPhone = () => {
    setShowLinkModal(false);
    // No longer generates code here - code is generated when PC requests it
    setShowPhoneModal(true);
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Linked Devices</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Info Section */}
        <View style={[styles.infoSection, { backgroundColor: colors.surface }]}>
          <Ionicons name="information-circle" size={24} color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            Link your PC or other devices to access BuzzChat from multiple devices.
            Your messages and data will be synced securely.
          </Text>
        </View>

        {/* Current Device */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Current Device</Text>
          <View style={[styles.deviceItem, { borderBottomColor: colors.border }]}>
            <View style={[styles.deviceIcon, { backgroundColor: colors.primary + '20' }]}>
              <Ionicons name="phone-portrait" size={20} color={colors.primary} />
            </View>
            <View style={styles.deviceInfo}>
              <Text style={[styles.deviceName, { color: colors.text }]}>This Phone</Text>
              <Text style={[styles.deviceStatus, { color: colors.textSecondary }]}>Active now</Text>
            </View>
            <View style={[styles.deviceBadge, { backgroundColor: colors.success }]}>
              <Text style={[styles.badgeText, { color: colors.text }]}>Primary</Text>
            </View>
          </View>
        </View>

        {/* Linked Devices */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Linked Devices</Text>

          {linkedDevices.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="desktop-outline" size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No linked devices</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Link your PC or tablet to access BuzzChat from anywhere
              </Text>
            </View>
          ) : (
            linkedDevices.map((device, index) => (
              <View key={index} style={[styles.deviceItem, { borderBottomColor: colors.border }]}>
                <View style={[styles.deviceIcon, { backgroundColor: colors.accent + '20' }]}>
                  <Ionicons name="desktop-outline" size={20} color={colors.accent} />
                </View>
                <View style={styles.deviceInfo}>
                  <Text style={[styles.deviceName, { color: colors.text }]}>{device.name}</Text>
                  <Text style={[styles.deviceStatus, { color: colors.textSecondary }]}>Last active {device.lastActive}</Text>
                </View>
                <TouchableOpacity style={[styles.unlinkButton, { borderColor: colors.error }]}>
                  <Text style={[styles.unlinkText, { color: colors.error }]}>Unlink</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Link New Device Button */}
      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.linkButton, { backgroundColor: colors.primary }]}
          onPress={() => setShowLinkModal(true)}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.linkButtonText}>Link New Device</Text>
        </TouchableOpacity>
      </View>

      {/* Link Options Modal */}
      <Modal
        visible={showLinkModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowLinkModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowLinkModal(false)}>
              <Text style={[styles.modalCancelText, { color: colors.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Link New Device</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.modalContent}>
            <TouchableOpacity style={[styles.linkOption, { borderBottomColor: colors.border }]} onPress={handleLinkWithQR} disabled={isGeneratingQR}>
              <View style={[styles.optionIcon, { backgroundColor: colors.primary + '20' }]}>
                {isGeneratingQR ? (
                  <Ionicons name="refresh" size={24} color={colors.primary} />
                ) : (
                  <Ionicons name="qr-code" size={24} color={colors.primary} />
                )}
              </View>
              <View style={styles.optionInfo}>
                <Text style={[styles.optionTitle, { color: colors.text }]}>
                  {isGeneratingQR ? 'Generating QR Code...' : 'Scan QR Code'}
                </Text>
                <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                  {isGeneratingQR ? 'Please wait...' : 'Open BuzzChat on your PC and scan the QR code'}
                </Text>
              </View>
              {isGeneratingQR ? (
                <Ionicons name="refresh" size={20} color={colors.primary} />
              ) : (
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              )}
            </TouchableOpacity>

            <TouchableOpacity style={[styles.linkOption]} onPress={handleLinkWithPhone} disabled={isGeneratingCode}>
              <View style={[styles.optionIcon, { backgroundColor: colors.accent + '20' }]}>
                {isGeneratingCode ? (
                  <Ionicons name="refresh" size={24} color={colors.accent} />
                ) : (
                  <Ionicons name="call" size={24} color={colors.accent} />
                )}
              </View>
              <View style={styles.optionInfo}>
                <Text style={[styles.optionTitle, { color: colors.text }]}>
                  {isGeneratingCode ? 'Generating Code...' : 'Link with Phone Number'}
                </Text>
                <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                  {isGeneratingCode ? 'Please wait...' : 'Use your phone number to link devices'}
                </Text>
              </View>
              {isGeneratingCode ? (
                <Ionicons name="refresh" size={20} color={colors.accent} />
              ) : (
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* QR Code Modal */}
      <Modal
        visible={showQRModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowQRModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowQRModal(false)}>
              <Text style={[styles.modalCancelText, { color: colors.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Scan QR Code</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.modalContent}>
            <Text style={[styles.qrInstructions, { color: colors.textSecondary }]}>
              Open BuzzChat on your PC and scan this QR code to link your device
            </Text>

            <View style={styles.qrContainer}>
              {qrToken && (
                <QRCode
                  value={qrToken}
                  size={200}
                  color={colors.text}
                  backgroundColor={colors.surface}
                />
              )}
            </View>

            <Text style={[styles.qrNote, { color: colors.textSecondary }]}>
              This code will expire in 5 minutes for security reasons
            </Text>

            <TouchableOpacity
              style={[styles.doneButton, { backgroundColor: colors.primary }]}
              onPress={() => setShowQRModal(false)}
            >
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Phone Code Modal */}
      <Modal
        visible={showPhoneModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPhoneModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowPhoneModal(false)}>
              <Text style={[styles.modalCancelText, { color: colors.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Link with Phone Number</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.modalContent}>
            <Text style={[styles.phoneInstructions, { color: colors.textSecondary }]}>
              {linkingCode ? 'Show this code on your PC:' : 'Waiting for PC to request linking...'}
            </Text>

            <View style={styles.codeContainer}>
              <Text style={[styles.codeText, { color: colors.text }]}>
                {linkingCode || '------'}
              </Text>
            </View>

            <Text style={[styles.codeNote, { color: colors.textSecondary }]}>
              This code will expire in 5 minutes for security reasons
            </Text>

            <TouchableOpacity
              style={[styles.doneButton, { backgroundColor: colors.primary }]}
              onPress={() => setShowPhoneModal(false)}
            >
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 35,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 30,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Quicksand_700Bold',
  },
  content: {
    flex: 1,
  },
  infoSection: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
    lineHeight: 20,
  },
  section: {
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    fontFamily: 'Quicksand_600SemiBold',
  },
  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  deviceIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
    marginBottom: 2,
  },
  deviceStatus: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
  },
  deviceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  unlinkButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 16,
  },
  unlinkText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  linkButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalCancelText: {
    fontSize: 16,
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  linkOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  optionInfo: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    fontFamily: 'Quicksand_400Regular',
    lineHeight: 18,
  },
  qrInstructions: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  qrContainer: {
    alignItems: 'center',
    marginVertical: 32,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  qrNote: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
    textAlign: 'center',
    marginBottom: 32,
  },
  doneButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Quicksand_600SemiBold',
  },
  phoneInstructions: {
    fontSize: 16,
    fontFamily: 'Quicksand_400Regular',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  codeContainer: {
    alignItems: 'center',
    marginVertical: 32,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  codeText: {
    fontSize: 32,
    fontWeight: '700',
    fontFamily: 'Quicksand_700Bold',
    letterSpacing: 8,
  },
  codeNote: {
    fontSize: 12,
    fontFamily: 'Quicksand_400Regular',
    textAlign: 'center',
    marginBottom: 32,
  },
});

export default LinkedDevicesScreen;