/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        kp: { // keeping 'calm' palette related
          blue: '#4F9DE7',
          green: '#A8D5BA',
          neutral: '#F5F5F5',
        }
      }
    },
  },
  plugins: [],
}

