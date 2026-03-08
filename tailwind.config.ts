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
          "40%": { transform: "scale(0.5) scaleX(0.7) translateY(20px)", opacity: "0.7", borderRadius: "35%" },
          "70%": { transform: "scale(0.9) scaleX(0.95) translateY(4px)", opacity: "0.95", borderRadius: "20px" },
          "85%": { transform: "scale(1.02) scaleX(1.01) translateY(-1px)", opacity: "1", borderRadius: "16px" },
          "100%": { transform: "scale(1) scaleX(1) translateY(0)", opacity: "1", borderRadius: "16px" },
        },
        "genie-close": {
          "0%": { transform: "scale(1) scaleX(1) translateY(0)", opacity: "1", borderRadius: "16px" },
          "40%": { transform: "scale(0.7) scaleX(0.8) translateY(15px)", opacity: "0.7", borderRadius: "28px" },
          "80%": { transform: "scale(0.2) scaleX(0.4) translateY(55px)", opacity: "0.3", borderRadius: "45%" },
          "100%": { transform: "scale(0.05) scaleX(0.2) translateY(80px)", opacity: "0", borderRadius: "50%" },
        },
        "sparkle-burst": {
          "0%": { transform: "translate(-50%, -50%) scale(0)", opacity: "1" },
          "60%": { opacity: "0.8" },
          "100%": { transform: "translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1)", opacity: "0" },
        },
        "genie-float": {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "25%": { transform: "translateY(-5px) rotate(0.5deg)" },
          "50%": { transform: "translateY(-10px) rotate(0deg)" },
          "75%": { transform: "translateY(-5px) rotate(-0.5deg)" },
        },
        "smoke-wisp": {
          "0%": { transform: "translateY(0) scale(0.4)", opacity: "0" },
          "15%": { opacity: "0.5" },
          "40%": { transform: "translateY(-40px) scale(1)", opacity: "0.35" },
          "70%": { transform: "translateY(-70px) scale(1.4)", opacity: "0.15" },
          "100%": { transform: "translateY(-95px) scale(1.8)", opacity: "0" },
        },
        "genie-intro": {
          "0%": { transform: "translateY(60px) scale(0)", opacity: "0" },
          "12%": { transform: "translateY(-5px) scale(1.1) rotate(-3deg)", opacity: "1" },
          "25%": { transform: "translateY(-15px) scale(1.02) rotate(2deg)", opacity: "1" },
          "40%": { transform: "translateY(-12px) scale(1) rotate(-0.5deg)", opacity: "1" },
          "70%": { transform: "translateY(-12px) scale(1) rotate(0deg)", opacity: "1" },
          "85%": { transform: "translateY(-8px) scale(0.7)", opacity: "0.4" },
          "100%": { transform: "translateY(0px) scale(0.3)", opacity: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.3s ease-in-out",
        "accordion-up": "accordion-up 0.3s ease-in-out",
        "typing-dot": "typing-dot 1.4s ease-in-out infinite",
        "pulse-glow": "pulse-glow 2.5s ease-in-out infinite",
        "genie-open": "genie-open 0.8s cubic-bezier(0.25, 1, 0.5, 1) forwards",
        "genie-close": "genie-close 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "genie-float": "genie-float 3s ease-in-out infinite",
        "smoke-wisp": "smoke-wisp 3s ease-in-out infinite",
        "genie-intro": "genie-intro 4.5s cubic-bezier(0.25, 1, 0.5, 1) forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
