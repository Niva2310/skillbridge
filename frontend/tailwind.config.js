// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Sora", "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          bg:      "#0b0f1a",
          bg2:     "#111827",
          bg3:     "#1a2236",
          bg4:     "#1e2b42",
          accent:  "#6382ff",
          accent2: "#a78bfa",
          accent3: "#38bdf8",
          success: "#10d9a8",
          warn:    "#f59e0b",
          danger:  "#f87171",
        },
      },
      borderColor: {
        DEFAULT: "rgba(99, 130, 255, 0.12)",
      },
      animation: {
        "fade-in-up": "fadeInUp 0.35s ease forwards",
        shimmer:      "shimmer 1.4s infinite linear",
        "pulse-glow": "pulseGlow 2.5s ease-in-out infinite",
      },
      keyframes: {
        fadeInUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition:  "400px 0" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(99,130,255,0)" },
          "50%":       { boxShadow: "0 0 20px 4px rgba(99,130,255,0.25)" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
