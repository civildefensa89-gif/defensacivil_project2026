// Alerta de solicitud nueva: reproduce una vez el efecto de alarma incluido en /public.
// Si el navegador bloquea el archivo, cae al doble pitido generado con Web Audio.
const RUTA_ALERTA = `${import.meta.env.BASE_URL}alerta-solicitud.mp3`;
let audio;
let contexto;

function obtenerAudio() {
  if (!audio) {
    audio = new Audio(RUTA_ALERTA);
    audio.preload = 'auto';
    audio.volume = 1;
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
    if (contexto.state === 'suspended') {
      contexto.resume().then(() => programarPitidos(contexto)).catch(() => {});
    } else {
      programarPitidos(contexto);
    }
  } catch {
    // Si tampoco anda el audio sintetizado, la alerta visual sigue funcionando.
  }
}

// Los navegadores móviles exigen una interacción del usuario antes de reproducir audio.
// Al primer toque/click precargamos y desbloqueamos el elemento de audio (clave en iOS).
export function prepararSonidoAlerta() {
  const desbloquear = () => {
    try {
      const el = obtenerAudio();
      const intento = el.play();
      if (intento && typeof intento.then === 'function') {
        intento.then(() => { el.pause(); el.currentTime = 0; }).catch(() => {});
      } else {
        el.pause();
        el.currentTime = 0;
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
  try {
    const el = obtenerAudio();
    el.currentTime = 0;
    const intento = el.play();
    if (intento && typeof intento.catch === 'function') {
      intento.catch(() => reproducirFallback());
    }
  } catch {
    reproducirFallback();
  }
}
