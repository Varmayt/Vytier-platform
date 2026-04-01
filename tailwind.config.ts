import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#1B4FD8", foreground: "#FFFFFF" },
        secondary: { DEFAULT: "#10B981", foreground: "#FFFFFF" },
        accent: { DEFAULT: "#F59E0B", foreground: "#FFFFFF" },
        background: "#F8FAFC",
        dark: "#0F172A",
        guardian: "#1B4FD8",
        caregiver: "#10B981",
        recipient: "#F59E0B",
      },
      borderRadius: { xl: "0.75rem", "2xl": "1rem" },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
