export interface Theme {
  id: string;
  name: string;
  category: 'free' | 'premium';
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    honey: string;
    success: string;
    warning: string;
    error: string;
  };
  gradients: {
    primary: string[];
    secondary: string[];
    accent: string[];
  };
  vibes: {
    happy: string;
    excited: string;
    calm: string;
    energetic: string;
    love: string;
    creative: string;
    grateful: string;
  };
}

// Free Themes
export const freeThemes: Theme[] = [
  {
    id: 'honey-gold',
    name: 'Honey Gold',
    category: 'free',
    colors: {
      primary: '#FFB800',
      secondary: '#FF8C00',
      accent: '#FF6B35',
      background: '#f8f9fa',
      surface: '#ffffff',
      text: '#1B1B1B',
      textSecondary: '#666666',
      border: '#e0e0e0',
      honey: '#FFB800',
      success: '#4CAF50',
      warning: '#FF9800',
      error: '#F44336',
    },
    gradients: {
      primary: ['#FFB800', '#FF8C00'],
      secondary: ['#FF8C00', '#FF6B35'],
      accent: ['#FF6B35', '#FF8E53'],
    },
    vibes: {
      happy: '#FFD700',
      excited: '#FF6B35',
      calm: '#4FC3F7',
      energetic: '#FF9800',
      love: '#E91E63',
      creative: '#9C27B0',
      grateful: '#00BCD4',
    },
  },
  {
    id: 'midnight-blue',
    name: 'Midnight Blue',
    category: 'free',
    colors: {
      primary: '#1976D2',
      secondary: '#1565C0',
      accent: '#0D47A1',
      background: '#121212',
      surface: '#1E1E1E',
      text: '#ffffff',
      textSecondary: '#B0B0B0',
      border: '#333333',
      honey: '#FFB800',
      success: '#4CAF50',
      warning: '#FF9800',
      error: '#F44336',
    },
    gradients: {
      primary: ['#1976D2', '#1565C0'],
      secondary: ['#1565C0', '#0D47A1'],
      accent: ['#0D47A1', '#01579B'],
    },
    vibes: {
      happy: '#FFD700',
      excited: '#FF6B35',
      calm: '#4FC3F7',
      energetic: '#FF9800',
      love: '#E91E63',
      creative: '#9C27B0',
      grateful: '#00BCD4',
    },
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    category: 'free',
    colors: {
      primary: '#62bb65ff',
      secondary: '#388E3C',
      accent: '#2E7D32',
      background: '#F1F8E9',
      surface: '#ffffff',
      text: '#1B1B1B',
      textSecondary: '#666666',
      border: '#C8E6C9',
      honey: '#FFB800',
      success: '#4CAF50',
      warning: '#FF9800',
      error: '#F44336',
    },
    gradients: {
      primary: ['#4CAF50', '#388E3C'],
      secondary: ['#388E3C', '#2E7D32'],
      accent: ['#2E7D32', '#1B5E20'],
    },
    vibes: {
      happy: '#FFD700',
      excited: '#FF6B35',
      calm: '#4FC3F7',
      energetic: '#FF9800',
      love: '#E91E63',
      creative: '#9C27B0',
      grateful: '#00BCD4',
    },
  },
];

// Premium Themes
export const premiumThemes: Theme[] = [
  {
    id: 'sunset-coral',
    name: 'Sunset Coral',
    category: 'premium',
    colors: {
      primary: '#FF6B6B',
      secondary: '#FF5252',
      accent: '#FF1744',
      background: '#FFF5F5',
      surface: '#ffffff',
      text: '#1B1B1B',
      textSecondary: '#666666',
      border: '#FFCDD2',
      honey: '#FFB800',
      success: '#4CAF50',
      warning: '#FF9800',
      error: '#F44336',
    },
    gradients: {
      primary: ['#FF6B6B', '#FF5252'],
      secondary: ['#FF5252', '#FF1744'],
      accent: ['#FF1744', '#D50000'],
    },
    vibes: {
      happy: '#FFD700',
      excited: '#FF6B35',
      calm: '#4FC3F7',
      energetic: '#FF9800',
      love: '#E91E63',
      creative: '#9C27B0',
      grateful: '#00BCD4',
    },
  },
  {
    id: 'arctic-aurora',
    name: 'Arctic Aurora',
    category: 'premium',
    colors: {
      primary: '#00BCD4',
      secondary: '#00ACC1',
      accent: '#0097A7',
      background: '#E0F7FA',
      surface: '#ffffff',
      text: '#1B1B1B',
      textSecondary: '#666666',
      border: '#B2EBF2',
      honey: '#FFB800',
      success: '#4CAF50',
      warning: '#FF9800',
      error: '#F44336',
    },
    gradients: {
      primary: ['#00BCD4', '#00ACC1'],
      secondary: ['#00ACC1', '#0097A7'],
      accent: ['#0097A7', '#006064'],
    },
    vibes: {
      happy: '#FFD700',
      excited: '#FF6B35',
      calm: '#4FC3F7',
      energetic: '#FF9800',
      love: '#E91E63',
      creative: '#9C27B0',
      grateful: '#00BCD4',
    },
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    category: 'premium',
    colors: {
      primary: '#9C27B0',
      secondary: '#7B1FA2',
      accent: '#6A1B9A',
      background: '#F3E5F5',
      surface: '#ffffff',
      text: '#1B1B1B',
      textSecondary: '#666666',
      border: '#E1BEE7',
      honey: '#FFB800',
      success: '#4CAF50',
      warning: '#FF9800',
      error: '#F44336',
    },
    gradients: {
      primary: ['#9C27B0', '#7B1FA2'],
      secondary: ['#7B1FA2', '#6A1B9A'],
      accent: ['#6A1B9A', '#4A148C'],
    },
    vibes: {
      happy: '#FFD700',
      excited: '#FF6B35',
      calm: '#4FC3F7',
      energetic: '#FF9800',
      love: '#E91E63',
      creative: '#9C27B0',
      grateful: '#00BCD4',
    },
  },
  {
    id: 'golden-hour',
    name: 'Golden Hour',
    category: 'premium',
    colors: {
      primary: '#FFD700',
      secondary: '#FFC107',
      accent: '#FFA000',
      background: '#FFF8E1',
      surface: '#ffffff',
      text: '#1B1B1B',
      textSecondary: '#666666',
      border: '#FFECB3',
      honey: '#FFB800',
      success: '#4CAF50',
      warning: '#FF9800',
      error: '#F44336',
    },
    gradients: {
      primary: ['#FFD700', '#FFC107'],
      secondary: ['#FFC107', '#FFA000'],
      accent: ['#FFA000', '#FF6F00'],
    },
    vibes: {
      happy: '#FFD700',
      excited: '#FF6B35',
      calm: '#4FC3F7',
      energetic: '#FF9800',
      love: '#E91E63',
      creative: '#9C27B0',
      grateful: '#00BCD4',
    },
  },
  {
    id: 'cosmic-nebula',
    name: 'Cosmic Nebula',
    category: 'premium',
    colors: {
      primary: '#673AB7',
      secondary: '#512DA8',
      accent: '#311B92',
      background: '#1A1A2E',
      surface: '#16213E',
      text: '#ffffff',
      textSecondary: '#B0B0B0',
      border: '#4A148C',
      honey: '#FFB800',
      success: '#4CAF50',
      warning: '#FF9800',
      error: '#F44336',
    },
    gradients: {
      primary: ['#673AB7', '#512DA8'],
      secondary: ['#512DA8', '#311B92'],
      accent: ['#311B92', '#1A237E'],
    },
    vibes: {
      happy: '#FFD700',
      excited: '#FF6B35',
      calm: '#4FC3F7',
      energetic: '#FF9800',
      love: '#E91E63',
      creative: '#9C27B0',
      grateful: '#00BCD4',
    },
  },
];

export const allThemes = [...freeThemes, ...premiumThemes];
export const defaultTheme = freeThemes[0]; // Honey Gold
