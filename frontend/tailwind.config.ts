import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        oracle: {
          bg:      "#0a0a0f",
          surface: "#12121a",
          border:  "#1e1e2e",
          dim:     "#6b7280",
          muted:   "#374151",
          accent:  "#6366f1",
          glow:    "#818cf8",
        }
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "monospace"],
      }
    }
  },
  plugins: [],
} satisfies Config;
