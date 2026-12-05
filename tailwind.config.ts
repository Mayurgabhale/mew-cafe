import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", md: "2rem", lg: "3rem" },
      screens: { "2xl": "1440px" },
    },
    extend: {
      colors: {
        ivory: { DEFAULT: "#F5F0E8", deep: "#EFE7DB" },
        oat: { DEFAULT: "#E6D9C8", deep: "#D6C4AD" },
        espresso: { DEFAULT: "#4A332A", soft: "#6B5045" },
        // Sage is decorative on ivory; use sage.ink for any text (AA contrast).
        sage: { DEFAULT: "#A5A58D", ink: "#62624C" },
        charcoal: { DEFAULT: "#292622", soft: "#4D4842" },
        // Cozy-interior accents (exposed beams, bulbs, ivy, aprons, brick)
        wood: { DEFAULT: "#8B5E3C", light: "#C89B6D", dark: "#5A3A24" },
        honey: { DEFAULT: "#F2B866", glow: "#FFD79A" },
        leaf: { DEFAULT: "#5E7F4A", light: "#8FB070" },
        rose: { DEFAULT: "#E8A3A8", neon: "#FF7FA8" },
        brick: { DEFAULT: "#A8584A", light: "#C98A76" },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Noto Serif KR", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Noto Sans KR", "system-ui", "sans-serif"],
        hand: ["var(--font-hand)", "cursive"],
      },
      fontSize: {
        "display-xl": ["clamp(4.5rem, 16vw, 15rem)", { lineHeight: "0.82", letterSpacing: "-0.035em" }],
        "display-lg": ["clamp(2.4rem, 1.1rem + 5.2vw, 6.25rem)", { lineHeight: "0.95", letterSpacing: "-0.025em" }],
        "display-md": ["clamp(1.7rem, 1.05rem + 2.7vw, 3.75rem)", { lineHeight: "1.02", letterSpacing: "-0.02em" }],
        eyebrow: ["clamp(1rem, 0.92rem + 0.3vw, 1.15rem)", { lineHeight: "1.2", letterSpacing: "0" }],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(41,38,34,0.04), 0 12px 32px -12px rgba(74,51,42,0.18)",
        lift: "0 2px 4px rgba(41,38,34,0.05), 0 30px 60px -24px rgba(74,51,42,0.32)",
      },
      borderRadius: {
        organic: "48% 52% 46% 54% / 55% 45% 55% 45%",
      },
      transitionTimingFunction: {
        silk: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        grain: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "20%": { transform: "translate(-3%, 2%)" },
          "40%": { transform: "translate(2%, -3%)" },
          "60%": { transform: "translate(-2%, -1%)" },
          "80%": { transform: "translate(3%, 3%)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        sway: {
          "0%, 100%": { transform: "rotate(-1.6deg)" },
          "50%": { transform: "rotate(1.6deg)" },
        },
        flicker: {
          "0%, 18%, 22%, 25%, 53%, 57%, 100%": { opacity: "1" },
          "20%, 24%, 55%": { opacity: "0.55" },
        },
        glow: {
          "0%, 100%": { opacity: "0.85" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        grain: "grain 8s steps(6) infinite",
        marquee: "marquee 40s linear infinite",
        sway: "sway 6s ease-in-out infinite",
        "sway-slow": "sway 9s ease-in-out infinite",
        flicker: "flicker 7s linear infinite",
        glow: "glow 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
