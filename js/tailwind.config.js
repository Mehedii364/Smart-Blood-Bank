/* Tailwind Play CDN configuration.
 * Colors are driven by CSS variables (see css/styles.css) so dark/light themes
 * switch instantly without rebuilding utility classes. */
tailwind.config = {
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Hind Siliguri"', "system-ui", "sans-serif"],
        bn: ['"Hind Siliguri"', "sans-serif"],
      },
      colors: {
        canvas: "rgb(var(--canvas) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        brand: {
          DEFAULT: "rgb(var(--brand) / <alpha-value>)",
          50: "#fff1f3", 100: "#ffe0e6", 200: "#ffc7d2", 300: "#ff9cb0",
          400: "#ff6385", 500: "#f43f5e", 600: "#e11d48", 700: "#be123c",
          800: "#9f1239", 900: "#881337",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(2,6,23,.06), 0 12px 30px -12px rgba(2,6,23,.18)",
        glow: "0 10px 40px -10px rgba(225,29,72,.55)",
      },
      borderRadius: { xl2: "1.25rem", xl3: "1.75rem" },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        pulseRing: { "0%": { transform: "scale(.8)", opacity: ".7" }, "100%": { transform: "scale(2.4)", opacity: "0" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: {
        float: "float 4s ease-in-out infinite",
        pulseRing: "pulseRing 2.4s cubic-bezier(.4,0,.2,1) infinite",
      },
    },
  },
};
