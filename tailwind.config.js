import forms from '@tailwindcss/forms';
import containerQueries from '@tailwindcss/container-queries';

/** Colour tokens are RGB channels defined in src/styles/global.css so a scope can invert them. */
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: token('primary'),
        'on-primary': token('on-primary'),
        'primary-container': token('primary-container'),
        'on-primary-container': token('on-primary-container'),
        'primary-hover': token('primary-hover'),
        surface: token('surface'),
        'on-surface': token('on-surface'),
        'surface-card': token('surface-card'),
        'on-surface-card': token('on-surface-card'),
        'surface-elevated': token('surface-elevated'),
        'on-surface-elevated': token('on-surface-elevated'),
        'surface-variant': token('surface-variant'),
        'on-surface-variant': token('on-surface-variant'),
        outline: token('outline'),
        'outline-subtle': token('outline-subtle'),
        'outline-strong': token('outline-strong'),
        edge: token('edge'),
        success: token('success'),
        'on-success': token('on-success'),
        'success-container': token('success-container'),
        'on-success-container': token('on-success-container'),
        warning: token('warning'),
        'on-warning': token('on-warning'),
        'warning-container': token('warning-container'),
        'on-warning-container': token('on-warning-container'),
        critical: token('critical'),
        'on-critical': token('on-critical'),
        'critical-container': token('critical-container'),
        'on-critical-container': token('on-critical-container'),
        // The sidebar is always dark; it pairs with the `theme-inverse` scope in global.css.
        'surface-sidebar': '#111111',
        'on-surface-sidebar': '#FFFFFF',
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '10px',
        lg: '10px',
        full: '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '16px',
        'gutter-xl': '24px',
        section: '32px',
        'page-margin': '24px',
      },
      fontFamily: {
        display: ['"Inter"', 'sans-serif'],
        headline: ['"Inter"', 'sans-serif'],
        title: ['"Inter"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        label: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        'display-sm': ['32px', { lineHeight: '40px', letterSpacing: '-0.9px', fontWeight: '700' }],
        'headline-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.3px', fontWeight: '600' }],
        'headline-md': ['18px', { lineHeight: '26px', letterSpacing: '-0.35px', fontWeight: '700' }],
        'title-md': ['16px', { lineHeight: '24px', letterSpacing: '-0.2px', fontWeight: '650' }],
        'title-sm': ['13px', { lineHeight: '18px', letterSpacing: '0px', fontWeight: '600' }],
        'body-md': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '18px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['13px', { lineHeight: '18px', letterSpacing: '0px', fontWeight: '500' }],
        'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '500' }],
        'label-sm': ['12px', { lineHeight: '14px', letterSpacing: '0.4px', fontWeight: '600' }],
        'mono-md': ['13px', { lineHeight: '18px', letterSpacing: '0px', fontWeight: '500' }],
        'mono-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '400' }],
      },
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px',
      },
      maxWidth: {
        content: '1360px',
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '180ms',
        'surface-exit': '120ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
  plugins: [forms, containerQueries],
};
