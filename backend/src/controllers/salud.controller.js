// GET /api/salud — comprueba que el servicio está vivo. Sin lógica de negocio.
export function obtenerSalud(req, res) {
  res.status(200).json({ ok: true });
}
