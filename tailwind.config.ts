import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "Segoe UI", "Tahoma", "Noto Sans Arabic", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
      },
      /* Plex Arabic only ships ≤700; Outfit ≤800 — map black/extrabold down so glyphs render */
      fontWeight: {
        extrabold: "700",
        black: "700",
      },
      colors: {
        brand: {
          cyan: "#00C2CB",
          navy: "#0B3D56",
          deep: "#0A7A84",
          dark: "#050b12",
          gold: "#f59e0b",
          mist: "#A8DDE3",
        },
      },
      boxShadow: {
        cinema: "0 24px 60px -28px rgba(0,194,203,0.4)",
        panel: "0 1px 0 rgba(255,255,255,0.6) inset, 0 12px 40px -20px rgba(11,61,86,0.28)",
      },
      animation: {
        "fade-in": "fadeIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) both",
        "slide-up": "slideUp 0.32s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-rise": "fadeRise 0.34s cubic-bezier(0.22, 1, 0.36, 1) both",
        "nx-float": "nxFloat 7s ease-in-out infinite",
        "nx-pulse": "nxPulseSoft 4.5s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        fadeRise: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        nxFloat: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(0,-14px,0) scale(1.04)" },
        },
        nxPulseSoft: {
          "0%, 100%": { opacity: "0.45" },
          "50%": { opacity: "0.85" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
