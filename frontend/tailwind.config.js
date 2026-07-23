/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        enadeDarkBlue: "#2563EB",
        enadeLightBlue: "#0F2A4D",
        enadeGray: "#05070F",
        enadeBlack: "#E5EEF9",
      }
    }
  },
  plugins: [],
};
