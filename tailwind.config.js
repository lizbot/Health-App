/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        optimal: { DEFAULT: '#059669', light: '#d1fae5', text: '#065f46' },
        normal:  { DEFAULT: '#0284c7', light: '#e0f2fe', text: '#0c4a6e' },
        borderline: { DEFAULT: '#d97706', light: '#fef3c7', text: '#92400e' },
        abnormal: { DEFAULT: '#dc2626', light: '#fee2e2', text: '#7f1d1d' },
        missing:  { DEFAULT: '#94a3b8', light: '#f1f5f9', text: '#475569' },
      },
    },
  },
  plugins: [],
}
