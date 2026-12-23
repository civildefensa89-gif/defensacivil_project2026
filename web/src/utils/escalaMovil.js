// Corrige la escala cuando un navegador de celular ignora <meta viewport> y muestra
// la página con un ancho de escritorio (modo "Sitio de escritorio" o navegador interno).
// En ese caso el navegador achica toda la página para que entre en la pantalla; acá
// agrandamos la raíz en la misma proporción para que el resultado visual sea el de un
// celular normal, sin tocar la versión de escritorio ni los celulares que ya van bien.
const ES_TELEFONO = /Android|iPhone|iPod|Mobile|Windows Phone/i.test(navigator.userAgent)
  && !/iPad|Tablet/i.test(navigator.userAgent);

export function ajustarEscalaMovil() {
  const raiz = document.documentElement;
  const ancho = window.innerWidth;
  const alto = window.innerHeight;
  const anchoPantalla = window.screen?.width || ancho;
  const altoPantalla = window.screen?.height || alto;
  const pantallaEsTelefono = Math.min(anchoPantalla, altoPantalla) <= 540;

  // Si el viewport es más ancho que la pantalla real, el navegador está achicando la página.
  const desbordeDePantalla = pantallaEsTelefono && ancho > anchoPantalla * 1.05;
  // Algunos navegadores internos además falsean screen.width y reportan ancho de escritorio.
  const anchoEscritorio = ancho >= 560 && Math.min(ancho, alto) >= 560;

  if (!ES_TELEFONO || (!desbordeDePantalla && !anchoEscritorio)) {
    raiz.classList.remove('forzar-escala-movil');
    raiz.style.fontSize = '';
    return;
  }

  const base = desbordeDePantalla ? anchoPantalla : 390;
  const factor = Math.min(Math.max(ancho / base, 1.05), 3.2);

  raiz.classList.add('forzar-escala-movil');
  raiz.style.fontSize = `${16 * factor}px`;
}

ajustarEscalaMovil();
window.addEventListener('resize', ajustarEscalaMovil);
window.addEventListener('orientationchange', ajustarEscalaMovil);
