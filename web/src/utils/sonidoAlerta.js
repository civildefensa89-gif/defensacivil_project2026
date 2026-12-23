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

export function reproducirSonidoAlerta() {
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
    // Si el navegador bloquea el audio automático, la alerta visual sigue funcionando.
  }
}
