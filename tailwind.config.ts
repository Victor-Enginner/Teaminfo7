export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0A0A0C",
        surface: "#101014",
        border: "#1F1F26",
        text: "#EDEDED",
        muted: "#7A7A85",
        accent: "#FF2B2B",
        neonGreen: "#45ff9c",
        neonRed: "#ff434f",
        "accent-dim": "#3A0F0F",
      },
      fontFamily: { display: ["var(--display)"], mono: ["var(--mono)"] },
    },
  },
};
