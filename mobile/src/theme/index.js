/**
 * StockBhandar Design System
 * Inspired by Shopify Polaris — Light & Dark themes.
 */
import { Platform } from 'react-native';

// ═══ Color Palettes ═══

const lightColors = {
  // Primary
  primary: '#008060',
  primaryHover: '#006E52',
  primaryPressed: '#005E46',
  primaryLight: '#E3F1EB',

  // Surfaces
  background: '#F6F6F7',
  surface: '#FFFFFF',
  surfaceSubdued: '#FAFBFB',
  surfaceHovered: '#F1F2F3',
  surfacePressed: '#EDEEEF',
  surfaceSelected: '#EDEEEF',

  // Text
  text: '#202223',
  textSecondary: '#6D7175',
  textMuted: '#8C9196',
  textDisabled: '#B5B5B5',
  textInverse: '#FFFFFF',

  // Borders
  border: '#E1E3E5',
  borderSubdued: '#EDEEEF',
  borderFocused: '#008060',

  // Status
  critical: '#D72C0D',
  criticalLight: '#FFF4F4',
  criticalSubdued: '#E0B3B2',
  warning: '#B98900',
  warningLight: '#FFF5EA',
  success: '#008060',
  successLight: '#E3F1EB',

  // Interactive
  interactive: '#2C6ECB',
  interactiveLight: '#E4EFFA',
  highlight: '#5C6AC4',
  highlightLight: '#F4F5FA',

  // Specialty
  decorativePurple: '#7C3AED',
  decorativeBlue: '#3B82F6',
  decorativeAmber: '#F59E0B',
  decorativePink: '#EC4899',

  // Legacy
  danger: '#D72C0D',
  dangerLight: '#FFF4F4',
  info: '#2C6ECB',
  infoLight: '#E4EFFA',

  // Sidebar
  navBg: '#1A1C1D',
  navText: '#A6ACB2',
  navTextActive: '#FFFFFF',
  navHighlight: '#2A2C2E',
};

const darkColors = {
  // Primary — brighter green for dark mode
  primary: '#2EA57C',
  primaryHover: '#38B78A',
  primaryPressed: '#1D9068',
  primaryLight: '#1A3A2F',

  // Surfaces
  background: '#0D1117',
  surface: '#161B22',
  surfaceSubdued: '#1C2128',
  surfaceHovered: '#21262D',
  surfacePressed: '#292E36',
  surfaceSelected: '#1A3A2F',

  // Text
  text: '#E6EDF3',
  textSecondary: '#8B949E',
  textMuted: '#6E7681',
  textDisabled: '#484F58',
  textInverse: '#0D1117',

  // Borders
  border: '#30363D',
  borderSubdued: '#21262D',
  borderFocused: '#2EA57C',

  // Status
  critical: '#F85149',
  criticalLight: '#2D1B1B',
  criticalSubdued: '#6E3630',
  warning: '#D29922',
  warningLight: '#2D2714',
  success: '#2EA57C',
  successLight: '#1A3A2F',

  // Interactive
  interactive: '#58A6FF',
  interactiveLight: '#1A2B40',
  highlight: '#8B8CF8',
  highlightLight: '#22233D',

  // Specialty
  decorativePurple: '#A78BFA',
  decorativeBlue: '#60A5FA',
  decorativeAmber: '#FBBF24',
  decorativePink: '#F472B6',

  // Legacy
  danger: '#F85149',
  dangerLight: '#2D1B1B',
  info: '#58A6FF',
  infoLight: '#1A2B40',

  // Sidebar
  navBg: '#010409',
  navText: '#8B949E',
  navTextActive: '#E6EDF3',
  navHighlight: '#161B22',
};

// ═══ Shared Values ═══

const spacing = {
  '0': 0, '05': 2, '1': 4, '2': 8, '3': 12, '4': 16, '5': 20, '6': 24, '8': 32, '10': 40, '12': 48, '16': 64,
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48,
};

const borderRadius = {
  none: 0, sm: 4, md: 8, lg: 12, xl: 16, pill: 9999, full: 9999,
};

const makeShadows = (isDark) => {
  const opacity = isDark ? 0.3 : 0.04;
  const medOpacity = isDark ? 0.4 : 0.06;
  const largeOpacity = isDark ? 0.5 : 0.08;

  return {
    card: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: opacity, shadowRadius: 3 },
      android: { elevation: isDark ? 0 : 1 },
      default: { boxShadow: `0 1px 3px rgba(0,0,0,${opacity})` },
    }),
    soft: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: opacity, shadowRadius: 3 },
      android: { elevation: isDark ? 0 : 1 },
      default: { boxShadow: `0 1px 3px rgba(0,0,0,${opacity})` },
    }),
    medium: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: medOpacity, shadowRadius: 6 },
      android: { elevation: isDark ? 0 : 3 },
      default: { boxShadow: `0 2px 8px rgba(0,0,0,${medOpacity})` },
    }),
    large: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: largeOpacity, shadowRadius: 12 },
      android: { elevation: isDark ? 0 : 6 },
      default: { boxShadow: `0 4px 16px rgba(0,0,0,${largeOpacity})` },
    }),
    overlay: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 24 },
      android: { elevation: 12 },
      default: { boxShadow: '0 8px 32px rgba(0,0,0,0.12)' },
    }),
    small: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 0.5 }, shadowOpacity: 0.03, shadowRadius: 1 },
      android: { elevation: isDark ? 0 : 1 },
      default: { boxShadow: '0 0.5px 2px rgba(0,0,0,0.03)' },
    }),
  };
};

const makeTypography = (colors) => ({
  displayLg: { fontSize: 28, fontWeight: '700', color: colors.text, letterSpacing: -0.4 },
  displayMd: { fontSize: 22, fontWeight: '700', color: colors.text, letterSpacing: -0.2 },
  headingXl: { fontSize: 20, fontWeight: '600', color: colors.text },
  headingLg: { fontSize: 18, fontWeight: '600', color: colors.text },
  headingMd: { fontSize: 16, fontWeight: '600', color: colors.text },
  headingSm: { fontSize: 14, fontWeight: '600', color: colors.text },
  bodyLg: { fontSize: 16, fontWeight: '400', color: colors.text, lineHeight: 24 },
  body: { fontSize: 14, fontWeight: '400', color: colors.text, lineHeight: 20 },
  bodySm: { fontSize: 13, fontWeight: '400', color: colors.textSecondary, lineHeight: 18 },
  caption: { fontSize: 12, fontWeight: '500', color: colors.textSecondary },
  label: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  // Legacy
  h1: { fontSize: 28, fontWeight: '700', color: colors.text },
  h2: { fontSize: 22, fontWeight: '700', color: colors.text },
  h3: { fontSize: 18, fontWeight: '600', color: colors.text },
});

const motion = { quick: 150, standard: 200, slow: 300, spring: { speed: 14, bounciness: 4 } };
const zIndex = { base: 0, overlay: 100, modal: 200, toast: 300 };

// ═══ Theme Builders ═══

export const buildTheme = (isDark = false) => {
  const colors = isDark ? darkColors : lightColors;
  return {
    isDark,
    colors,
    spacing,
    borderRadius,
    shadows: makeShadows(isDark),
    typography: makeTypography(colors),
    motion,
    zIndex,
  };
};

// Default export for backward compatibility (static import fallback)
export const theme = buildTheme(false);
