const { plugin } = require("postcss");

module.exports = {
  content: ["./views/**/*.ejs"],
  theme: {
    extend: {
      // Agregamos las fuentes
      fontFamily: {
        sans: ['Inter', 'sans-serif'],    // Fuente por defecto
        mono: ['JetBrains Mono', 'monospace'], // Para cosas técnicas
      },
      // Agregamos colores personalizados para tu tema oscuro
      colors: {
        // Un negro muy elegante (no es negro puro #000000, que cansa la vista)
        'dark-bg': '#09090b', // Un tono Zinc muy oscuro
        'dark-card': '#18181b', // Un tono un poco más claro para tarjetas
        'dark-border': '#27272a', // Bordes sutiles
      }
    },
  },
  plugins: [],
}