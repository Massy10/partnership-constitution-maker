/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Configure the paths to all of your component files.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Soft, Emotional, & Warm Palette
        primary: '#FF8FAB', // Soft warm pink/red
        secondary: '#FFC2D1', // Lighter pink
        accent: '#FB6F92', // Deeper accent

        // Backgrounds
        cream: '#FFF9F5', // Warm background
        surface: '#FFFFFF',

        // Text
        dark: '#4A4A4A',
        gray: '#8D8D8D',
      },
      fontFamily: {
        // Default to system fonts for MVP, can add specialized fonts later
      }
    },
  },
  plugins: [],
}
