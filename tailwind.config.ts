import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    screens: {
      md: "750px",
      lg: "990px",
      xl: "1280px",
    },
    extend: {
      colors: {
        bg: "#FFFFFF",
        surface: "#F3F3F3",
        ink: "#121212",
        "ink-strong": "#000000",
        muted: "#606060",
        line: "#E5E5E5",
        sale: "#D0021B",
        success: "#1E7B45",
      },
      fontFamily: {
        sans: ["Inter", "Neue Haas Grotesk Display Pro", "Helvetica Neue", "Arial", "sans-serif"],
      },
      maxWidth: { page: "1600px" },
      transitionTimingFunction: { apex: "cubic-bezier(0.2, 0.7, 0.2, 1)" },
      transitionDuration: { fast: "150ms", base: "250ms" },
    },
  },
  plugins: [],
};

export default config;
