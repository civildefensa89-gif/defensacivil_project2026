// Tema SIG-DC. Colores/tipografías de `06-DISENO-UI.md` + `IDENTIDAD-MARCA.md` + `marca/paleta.json`.
// NO HEX sueltos en componentes; importar `tema`. `no inventar`.
export const colores = {
  // interfaz
  primario: '#0A6597',
  secundario: '#28282A',
  fondo: '#F8FAFC',
  superficie: '#FFFFFF',
  azulSuave: '#EAF4FA',
  texto: '#28282A',
  textoSuave: '#54565B',
  // logo
  acento: '#F29D0F',
  azulLogo: '#0E7FBB',
  azulClaro: '#84C0DA',
  arena: '#F8CE86',
  rojoLogo: '#EC3237',
  // estados
  error: '#C8242B', // botón "Enviar alerta" rojo de acción
  exito: '#15803D',
  advertencia: '#B45309',
  neutro: '#6B7280',
  info: '#0A6597',
  // app
  encabezadoFondo: '#F29D0F', // acento; texto oscuro nunca blanco sobre naranja
  blanco: '#FFFFFF',
};

export const tipografias = {
  titulos: 'Montserrat', // 600/700
  texto: 'Roboto', // 400/500
};

export const espaciado = { sm: 8, md: 12, lg: 16, xl: 24 };
export const radio = 8;
export const tamanoMinimoTactil = 44; // px; `06-DISENO-UI`
export const ALTO_BOTON_ALERTA = 56; // px; botón "Enviar alerta" rojo, ancho completo, alto mínimo 56

export const tema = { colores, tipografias, espaciado, radio, tamanoMinimoTactil, ALTO_BOTON_ALERTA };
export default tema;
