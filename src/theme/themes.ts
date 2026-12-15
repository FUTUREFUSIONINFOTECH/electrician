export type AppThemeId =
  | 'cobalt_amber'
  | 'indigo_coral'
  | 'emerald_gold'
  | 'navy_crimson'
  | 'teal_tangerine'
  | 'violet_mint';

export interface AppThemePreset {
  id: AppThemeId;
  label: string;
  swatchPrimary: string;
  swatchAccent: string;
  vars: {
    '--brand-primary': string;
    '--brand-primary-hover': string;
    '--brand-soft': string;
    '--brand-soft-border': string;
    '--brand-accent': string;
    '--brand-dark': string;
    '--brand-dark-2': string;
  };
}

export const APP_THEMES: AppThemePreset[] = [
  {
    id: 'cobalt_amber',
    label: 'Cobalt & Amber',
    swatchPrimary: '#1D4ED8',
    swatchAccent: '#D97706',
    vars: {
      '--brand-primary': '#1D4ED8',
      '--brand-primary-hover': '#1E40AF',
      '--brand-soft': '#EFF6FF',
      '--brand-soft-border': '#BFDBFE',
      '--brand-accent': '#D97706',
      '--brand-dark': '#0F172A',
      '--brand-dark-2': '#1E3A8A',
    },
  },
  {
    id: 'indigo_coral',
    label: 'Indigo & Coral',
    swatchPrimary: '#4338CA',
    swatchAccent: '#EA580C',
    vars: {
      '--brand-primary': '#4338CA',
      '--brand-primary-hover': '#3730A3',
      '--brand-soft': '#EEF2FF',
      '--brand-soft-border': '#C7D2FE',
      '--brand-accent': '#EA580C',
      '--brand-dark': '#1E1B4B',
      '--brand-dark-2': '#312E81',
    },
  },
  {
    id: 'emerald_gold',
    label: 'Emerald & Gold',
    swatchPrimary: '#047857',
    swatchAccent: '#CA8A04',
    vars: {
      '--brand-primary': '#047857',
      '--brand-primary-hover': '#065F46',
      '--brand-soft': '#ECFDF5',
      '--brand-soft-border': '#A7F3D0',
      '--brand-accent': '#CA8A04',
      '--brand-dark': '#064E3B',
      '--brand-dark-2': '#047857',
    },
  },
  {
    id: 'teal_tangerine',
    label: 'Teal & Tangerine',
    swatchPrimary: '#0F766E',
    swatchAccent: '#F97316',
    vars: {
      '--brand-primary': '#0F766E',
      '--brand-primary-hover': '#115E59',
      '--brand-soft': '#F0FDFA',
      '--brand-soft-border': '#99F6E4',
      '--brand-accent': '#F97316',
      '--brand-dark': '#134E4A',
      '--brand-dark-2': '#0E7490',
    },
  },
  {
    id: 'violet_mint',
    label: 'Violet & Mint',
    swatchPrimary: '#6D28D9',
    swatchAccent: '#10B981',
    vars: {
      '--brand-primary': '#6D28D9',
      '--brand-primary-hover': '#5B21B6',
      '--brand-soft': '#F5F3FF',
      '--brand-soft-border': '#DDD6FE',
      '--brand-accent': '#10B981',
      '--brand-dark': '#2E1065',
      '--brand-dark-2': '#4C1D95',
    },
  },
  {
    id: 'navy_crimson',
    label: 'Navy & Crimson',
    swatchPrimary: '#BE123C',
    swatchAccent: '#0284C7',
    vars: {
      '--brand-primary': '#BE123C',
      '--brand-primary-hover': '#9F1239',
      '--brand-soft': '#FFF1F2',
      '--brand-soft-border': '#FECDD3',
      '--brand-accent': '#0284C7',
      '--brand-dark': '#0F172A',
      '--brand-dark-2': '#881337',
    },
  },
];
