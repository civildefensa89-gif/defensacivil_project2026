// Doble pitido breve para avisar de una solicitud nueva (Web Audio, sin archivos externos).
let contexto;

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

function obtenerContexto() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  contexto = contexto ?? new AudioCtx();
  return contexto;
}

// Los navegadores móviles exigen una interacción del usuario antes de reproducir audio.
// Al primer toque/click dejamos el contexto listo para el próximo pitido.
export function prepararSonidoAlerta() {
  const desbloquear = () => {
    try {
      const ctx = obtenerContexto();
      if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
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
    const ctx = obtenerContexto();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => programarPitidos(ctx)).catch(() => {});
    } else {
      programarPitidos(ctx);
    }
  } catch {
    // Si el navegador bloquea el audio automático, la alerta visual sigue funcionando.
  }
}
