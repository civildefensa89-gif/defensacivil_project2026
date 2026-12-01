// Cloudflare Turnstile (CAPTCHA) — `10-SEGURIDAD.md`, `03-TECNOLOGIAS`, PROMPTS-IA Prompt 10.
// Verificación SOLO cuando la petición viene del formulario web (canal WEB). `TURNSTILE_SECRET` env; no secreto en código.
// Si no hay secret en canal WEB, NO se saltea silencioso: se rechaza. `no inventar`.
const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function verificarTurnstile(token, remoteIp) {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret || !secret.trim()) {
    return { ok: false, motivo: 'turnstile_no_configurado' };
  }
  if (!token || typeof token !== 'string') return { ok: false, motivo: 'token_faltante' };

  try {
    const body = new URLSearchParams({ secret: secret.trim(), response: token });
    if (remoteIp) body.set('remoteip', remoteIp);
    const resp = await fetch(SITEVERIFY_URL, { method: 'POST', body });
    const data = await resp.json().catch(() => ({}));
    return { ok: data?.success === true, motivo: data?.success ? null : 'turnstile_fallo' };
  } catch {
    return { ok: false, motivo: 'turnstile_error' }; // sin detalle técnico al cliente
  }
}
