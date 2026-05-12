/** @type {import("tailwindcss").Config} */
export default {
  content: ["./index.html","./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter","system-ui","sans-serif"] },
      colors: {
        brand: { 50:"#fff7f3",100:"#ffe8db",400:"#f0956a",500:"#e85d24",600:"#d14520",700:"#b03318" },
        dark: { 900:"#0a0a0f",800:"#111118",700:"#1a1a24",600:"#252535" }
      },
      animation: {
        "fade-up": "fadeUp 0.6s ease forwards",
        "float": "float 3s ease-in-out infinite",
        "pulse-slow": "pulse 3s ease-in-out infinite"
      },
      keyframes: {
        fadeUp: { from:{ opacity:0,transform:"translateY(20px)" }, to:{ opacity:1,transform:"translateY(0)" } },
        float: { "0%,100%":{ transform:"translateY(0)" }, "50%":{ transform:"translateY(-8px)" } }
      }
    }
  },
  plugins: []
}