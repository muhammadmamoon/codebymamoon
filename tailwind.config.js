/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./app/**/*.{js,ts,jsx,tsx}",
        "./pages/**/*.{js,ts,jsx,tsx}",
        "./components/**/*.{js,ts,jsx,tsx}",

        // Or if using `src` directory:
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
  animation: {
    vibrate: 'vibrate 0.3s ease-in-out infinite',
  },
  keyframes: {
    vibrate: {
      '0%, 100%': { transform: 'translateX(0)' },
      '20%': { transform: 'translateX(-2px)' },
      '40%': { transform: 'translateX(2px)' },
      '60%': { transform: 'translateX(-2px)' },
      '80%': { transform: 'translateX(2px)' },
    },
  },
},
    },
    plugins: [],
}