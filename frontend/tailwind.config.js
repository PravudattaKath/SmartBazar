/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#12203D",
          light: "#1D3159",
          dark: "#0B1526",
        },
        marigold: {
          DEFAULT: "#F2A93B",
          dark: "#D68C1E",
          light: "#FCD98B",
        },
        teal: {
          DEFAULT: "#0F6B62",
          light: "#12857A",
        },
        paper: "#FBF7F0",
        line: "#E4DED2",
        ink900: "#232323",
      },
      fontFamily: {
        display: ["Manrope", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "10px",
      },
    },
  },
  plugins: [],
};
