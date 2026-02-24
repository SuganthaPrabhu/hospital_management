/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx,jsx,js}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "ui-sans-serif", "sans-serif"],
        display: ["Poppins", "Inter", "system-ui", "ui-sans-serif", "sans-serif"],
      },
      colors: {
        primary: {
          DEFAULT: "#0ea5e9",
          soft: "#e0f2fe",
          dark: "#0369a1",
        },
        accent: "#22c55e",
        surface: "#0f172a",
      },
      boxShadow: {
        card: "0 18px 45px rgba(15,23,42,0.22)",
      },
      borderRadius: {
        xl: "1.1rem",
      },
    },
  },
  plugins: [],
};

