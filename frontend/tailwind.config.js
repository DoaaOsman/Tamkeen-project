/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js}"],
  theme: {
    extend: {
      colors: {
        teal: {
          50:  "#E9F3EC",  // soft mint — pill/card backgrounds, active nav bg
          100: "#D6E8DC",  // mint border
          400: "#3C9E72",  // mid emerald — lighter accents
          600: "#146C4B",  // primary emerald — buttons, links
          700: "#0F5A3E",  // darker emerald — hover states
          900: "#0E1F19",  // deep near-black green — headings, dark band section
        },
        amber: {
          100: "#F3E3B8",  // soft gold — tag backgrounds
          400: "#CBA135",  // gold — dividers, mid accents
          600: "#8A6A1D",  // deep gold — tag text
        },
        sand: "#F7F4ED",   // warm cream page background
        ink: "#20231F",
      },
      fontFamily: { sans: ["Tajawal", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
