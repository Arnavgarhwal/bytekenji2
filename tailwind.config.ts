import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['Sora', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "typing-dot": {
          "0%, 60%, 100%": { transform: "translateY(0)", opacity: "0.4" },
          "30%": { transform: "translateY(-4px)", opacity: "1" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
        "genie-open": {
          "0%": { transform: "scale(0.05) scaleX(0.3) translateY(80px)", opacity: "0", borderRadius: "50%" },
          "30%": { transform: "scale(0.4) scaleX(0.6) translateY(30px)", opacity: "0.6", borderRadius: "40%" },
          "60%": { transform: "scale(0.8) scaleX(0.9) translateY(8px)", opacity: "0.9", borderRadius: "24px" },
          "80%": { transform: "scale(1.03) scaleX(1.02) translateY(-2px)", opacity: "1", borderRadius: "16px" },
          "100%": { transform: "scale(1) scaleX(1) translateY(0)", opacity: "1", borderRadius: "16px" },
        },
        "genie-close": {
          "0%": { transform: "scale(1) scaleX(1) translateY(0)", opacity: "1", borderRadius: "16px" },
          "30%": { transform: "scale(0.8) scaleX(0.85) translateY(10px)", opacity: "0.8", borderRadius: "24px" },
          "70%": { transform: "scale(0.3) scaleX(0.5) translateY(50px)", opacity: "0.4", borderRadius: "40%" },
          "100%": { transform: "scale(0.05) scaleX(0.2) translateY(80px)", opacity: "0", borderRadius: "50%" },
        },
        "sparkle-burst": {
          "0%": { transform: "translate(-50%, -50%) scale(0)", opacity: "1" },
          "50%": { opacity: "1" },
          "100%": { transform: "translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1)", opacity: "0" },
        },
        "genie-float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "smoke-wisp": {
          "0%": { transform: "translateY(0) scale(0.5)", opacity: "0" },
          "20%": { opacity: "0.6" },
          "50%": { transform: "translateY(-50px) scale(1.2)", opacity: "0.3" },
          "100%": { transform: "translateY(-90px) scale(1.8)", opacity: "0" },
        },
        "genie-intro": {
          "0%": { transform: "translateY(60px) scale(0)", opacity: "0" },
          "25%": { transform: "translateY(-10px) scale(1.15) rotate(-5deg)", opacity: "1" },
          "50%": { transform: "translateY(-20px) scale(1.05) rotate(3deg)", opacity: "1" },
          "75%": { transform: "translateY(-15px) scale(1) rotate(-1deg)", opacity: "1" },
          "90%": { transform: "translateY(-15px) scale(0.95)", opacity: "0.8" },
          "100%": { transform: "translateY(-10px) scale(0.5)", opacity: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "typing-dot": "typing-dot 1.4s ease-in-out infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "genie-open": "genie-open 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        "genie-close": "genie-close 0.5s cubic-bezier(0.55, 0, 1, 0.45) forwards",
        "genie-float": "genie-float 2.5s ease-in-out infinite",
        "smoke-wisp": "smoke-wisp 2.5s ease-out infinite",
        "genie-intro": "genie-intro 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
