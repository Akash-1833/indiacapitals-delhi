// Indian Flag Theme Colors
export const indianTheme = {
  // Primary palette — Indian Tricolor
  saffron: {
    50: '#FFF7ED',
    100: '#FFEDD5',
    200: '#FED7AA',
    300: '#FDBA74',
    400: '#FB923C',
    500: '#FF9933', // 🇮🇳 Official India Saffron
    600: '#EA580C',
    700: '#C2410C',
    800: '#9A3412',
    900: '#7C2D12',
  },
  white: {
    pure: '#FFFFFF',
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#E5E5E5',
    300: '#D4D4D4',
  },
  green: {
    50: '#F0FDF4',
    100: '#DCFCE7',
    200: '#BBF7D0',
    300: '#86EFAC',
    400: '#4ADE80',
    500: '#138808', // 🇮🇳 Official India Green
    600: '#16A34A',
    700: '#15803D',
    800: '#166534',
    900: '#14532D',
  },
  navy: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#000080', // 🇮🇳 Ashoka Chakra Navy Blue
    600: '#1E3A5F',
    700: '#1E2A4A',
    800: '#172035',
    900: '#0F1629',
  },

  // Semantic colors
  background: {
    light: '#FAFAF9',
    dark: '#0F1629',
  },
  surface: {
    light: '#FFFFFF',
    dark: '#172035',
  },
  sidebar: {
    light: '#1E2A4A',
    dark: '#0F1629',
  },
  text: {
    primary: '#1E2A4A',
    secondary: '#64748B',
    light: '#FFFFFF',
    muted: '#94A3B8',
  },

  // Domain colors (mapped to tricolor accents)
  domains: {
    geopolitics: '#000080',   // Navy blue
    economics: '#138808',     // India green
    defense: '#FF9933',       // Saffron
    technology: '#6366F1',    // Indigo (complementary)
    climate: '#059669',       // Emerald variant
    society: '#D97706',       // Amber variant
  },

  // Status colors
  status: {
    success: '#138808',
    warning: '#FF9933',
    error: '#DC2626',
    info: '#000080',
  },

  // Chart palette (tricolor-inspired)
  chart: [
    '#FF9933', // Saffron
    '#000080', // Navy
    '#138808', // Green
    '#FB923C', // Light saffron
    '#60A5FA', // Light blue
    '#4ADE80', // Light green
    '#FDBA74', // Peach
    '#93C5FD', // Sky
    '#86EFAC', // Mint
  ],
} as const;

export type IndianTheme = typeof indianTheme;
