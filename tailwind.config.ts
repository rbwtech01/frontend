import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#172033", muted: "#7b8498", brand: "#6658e8", canvas: "#f6f7fb" } } },
  plugins: []
};
export default config;
