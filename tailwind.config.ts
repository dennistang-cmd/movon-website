import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        movon: {
          blue: "#2563eb",
          "blue-dark": "#1e3a8a",
          navy: "#0f172a",
          red: "#ff6b6b",
          cream: "#efe9d8",
        },
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
