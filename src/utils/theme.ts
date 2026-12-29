import { Platform, type ViewStyle } from 'react-native';

export const colors = {
  navy: '#173B63',
  navyDeep: '#102B49',
  navySoft: '#2D5C88',
  primary: '#2878D0',
  accent: '#E7F1FF',
  background: '#F3F7FC',
  surface: '#FFFFFF',
  border: '#E1EAF4',
  text: '#172B43',
  textMuted: '#6B7D92',
  textOnNavy: '#FFFFFF',
  textOnNavyMuted: '#C5D6E8',
  success: '#16836B',
  successSoft: '#E2F5EF',
  danger: '#C04450',
  field: '#F8FAFD',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
  xl: 26,
  xxl: 36,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const typography = {
  title: 26,
  heading: 19,
  body: 15,
  small: 13,
  tiny: 11,
} as const;

/** Platform specific card shadow. */
export const cardShadow: ViewStyle =
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.navyDeep,
      shadowOpacity: 0.07,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 7 },
    },
    android: { elevation: 3 },
    default: {},
  }) ?? {};

/** Platform specific shadow for pressed / floating elements. */
export const raisedShadow: ViewStyle =
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.navyDeep,
      shadowOpacity: 0.14,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 9 },
    },
    android: { elevation: 6 },
    default: {},
  }) ?? {};
