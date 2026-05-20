/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          primary: "#FBFBF9",
          secondary: "#F2F2EF",
          tertiary: "#EAEAE6"
        },
        text: {
          primary: "#1C1C1A",
          secondary: "#5C5C58",
          tertiary: "#8A8A85",
          inverse: "#FFFFFF"
        },
        accents: {
          primary: "#6F8E7C",
          primary_hover: "#5A7767",
          primary_light: "#E9F0EC",
          destructive: "#D95D5D",
          destructive_light: "#FDECEC",
          warning: "#D99B5D",
          success: "#6F8E7C"
        },
        borders: {
          default: "#E2E2DE",
          focus: "#6F8E7C"
        }
      },
      fontFamily: {
        heading: ["Outfit", "sans-serif"],
        body: ["Manrope", "sans-serif"]
      },
      boxShadow: {
        soft: "0 4px 24px rgba(28,28,26,0.04)",
        floating: "0 12px 40px rgba(28,28,26,0.08)"
      }
    },
  },
  plugins: [],
}
