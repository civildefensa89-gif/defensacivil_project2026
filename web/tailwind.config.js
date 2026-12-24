// Tokens de identidad (docs/06-DISENO-UI.md + IDENTIDAD-MARCA.md + marca/paleta.json).
// Los HEX viven SOLO aquí (fuente de tokens); nunca HEX suelto en componentes.
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Interfaz
        primario: '#0A6597',
        secundario: '#28282A',
        fondo: '#F8FAFC',
        superficie: '#FFFFFF',
        'azul-suave': '#EAF4FA',
        texto: '#28282A',
        'texto-suave': '#54565B',
        // Colores del logo
        acento: '#F29D0F',
        'azul-logo': '#0E7FBB',
        'azul-claro': '#84C0DA',
        arena: '#F8CE86',
        'rojo-logo': '#EC3237',
        // Estados
        error: '#C8242B',
        'rojo-alerta': '#A63D3D',
        exito: '#15803D',
        advertencia: '#B45309',
        neutro: '#6B7280',
        info: '#0A6597',
      },
      fontFamily: {
        titulos: ['Montserrat', 'system-ui', 'sans-serif'],
        texto: ['Roboto', 'system-ui', 'sans-serif'],
      },
      borderRadius: { DEFAULT: '8px' },
      minHeight: { '44': '44px', '56': '56px' },
      screens: { sm: '640px', md: '1024px', lg: '1280px' },
    },
  },
  plugins: [],
};
