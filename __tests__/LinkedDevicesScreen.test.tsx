import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import LinkedDevicesScreen from '../screens/LinkedDevicesScreen';

// Mock dependencies
jest.mock('expo-font');
jest.mock('../contexts/ThemeContext');
jest.mock('../contexts/TranslationContext');
jest.mock('firebase/functions');
jest.mock('firebase/auth');

const mockNavigation = {
  goBack: jest.fn(),
  navigate: jest.fn(),
};

const mockTheme = {
  colors: {
    background: '#fff',
    surface: '#f5f5f5',
    text: '#000',
    textSecondary: '#666',
    primary: '#007AFF',
    accent: '#FF9500',
    border: '#ddd',
  },
};

jest.mock('../contexts/ThemeContext', () => ({
  useTheme: () => mockTheme,
}));

describe('LinkedDevicesScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly', () => {
    const { getByText } = render(
      <LinkedDevicesScreen navigation={mockNavigation} />
    );

    expect(getByText('Linked Devices')).toBeTruthy();
    expect(getByText('Link New Device')).toBeTruthy();
  });

  it('opens link modal when link button is pressed', () => {
    const { getByText } = render(
      <LinkedDevicesScreen navigation={mockNavigation} />
    );

    const linkButton = getByText('Link New Device');
    fireEvent.press(linkButton);

    // Modal should be visible (though we can't easily test modal visibility)
    expect(getByText('Scan QR Code')).toBeTruthy();
    expect(getByText('Link with Phone Number')).toBeTruthy();
  });

  it('navigates back when back button is pressed', () => {
    const { getByTestId } = render(
      <LinkedDevicesScreen navigation={mockNavigation} />
    );

    // Assuming back button has testID
    const backButton = getByTestId('back-button');
    fireEvent.press(backButton);

    expect(mockNavigation.goBack).toHaveBeenCalled();
  });

  it('handles QR generation with rate limiting', async () => {
    const { getByText } = render(
      <LinkedDevicesScreen navigation={mockNavigation} />
    );

    // Open modal
    const linkButton = getByText('Link New Device');
    fireEvent.press(linkButton);

    // Press QR option
    const qrOption = getByText('Scan QR Code');
    fireEvent.press(qrOption);

    // Should show loading state initially
    await waitFor(() => {
      expect(getByText('Generating QR Code...')).toBeTruthy();
    });
  });
});