// Alerta de solicitud nueva: reproduce en bucle el efecto de alarma incluido en /public
// mientras el cartel rojo esté visible. Se corta con detenerSonidoAlerta() al cerrar el cartel.
// Si el navegador bloquea el archivo, cae al doble pitido generado con Web Audio en bucle.
const RUTA_ALERTA = `${import.meta.env.BASE_URL}alerta-solicitud.mp3`;
const INTERVALO_FALLBACK_MS = 1200;
let audio;
let contexto;
let sonando = false;
let fallbackTemporizador;

function obtenerAudio() {
  if (!audio) {
    audio = new Audio(RUTA_ALERTA);
    audio.preload = 'auto';
    audio.volume = 1;
    audio.loop = true;
  }
  return audio;
}

function programarPitidos(ctx) {
  const ahora = ctx.currentTime;
  [0, 0.24].forEach((inicio, indice) => {
    const osc = ctx.createOscillator();
    const ganancia = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = indice === 0 ? 880 : 660;
    ganancia.gain.setValueAtTime(0.0001, ahora + inicio);
    ganancia.gain.exponentialRampToValueAtTime(0.25, ahora + inicio + 0.02);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, ahora + inicio + 0.2);
    osc.connect(ganancia).connect(ctx.destination);
    osc.start(ahora + inicio);
    osc.stop(ahora + inicio + 0.22);
  });
}

function reproducirFallback() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    contexto = contexto ?? new AudioCtx();
    const disparar = () => {
      if (contexto.state === 'suspended') {
        contexto.resume().then(() => programarPitidos(contexto)).catch(() => {});
      } else {
        programarPitidos(contexto);
      }
    };
    disparar();
    clearInterval(fallbackTemporizador);
    fallbackTemporizador = setInterval(disparar, INTERVALO_FALLBACK_MS);
  } catch {
    // Si tampoco anda el audio sintetizado, la alerta visual sigue funcionando.
  }
}

export function detenerSonidoAlerta() {
  sonando = false;
  clearInterval(fallbackTemporizador);
  fallbackTemporizador = undefined;
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }
}

// Los navegadores móviles exigen una interacción del usuario antes de reproducir audio.
// Al primer toque/click precargamos y desbloqueamos el elemento de audio (clave en iOS).
export function prepararSonidoAlerta() {
  const desbloquear = () => {
    try {
      const el = obtenerAudio();
      const intento = el.play();
      const frenar = () => { if (!sonando) { el.pause(); el.currentTime = 0; } };
      if (intento && typeof intento.then === 'function') {
        intento.then(frenar).catch(() => {});
      } else {
        frenar();
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        contexto = contexto ?? new AudioCtx();
        if (contexto.state === 'suspended') contexto.resume().catch(() => {});
      }
    } catch {
      // Sin audio, la alerta visual sigue funcionando.
    }
    window.removeEventListener('pointerdown', desbloquear);
    window.removeEventListener('keydown', desbloquear);
  };
  window.addEventListener('pointerdown', desbloquear, { once: true });
  window.addEventListener('keydown', desbloquear, { once: true });
  return () => {
    window.removeEventListener('pointerdown', desbloquear);
    window.removeEventListener('keydown', desbloquear);
  };
}

export function reproducirSonidoAlerta() {
  if (sonando) return; // ya está sonando en bucle: no reiniciar el audio con cada solicitud nueva
  sonando = true;
  try {
    const el = obtenerAudio();
    el.currentTime = 0;
    const intento = el.play();
    if (intento && typeof intento.catch === 'function') {
      intento.catch(() => { if (sonando) reproducirFallback(); });
    }
  } catch {
    reproducirFallback();
  }
}
