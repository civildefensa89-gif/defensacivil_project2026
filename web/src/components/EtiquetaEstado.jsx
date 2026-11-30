// Etiqueta de estado. El color nunca es el único indicador: siempre lleva su texto (06-DISENO-UI §3).
// Colores por estado de solicitud; texto en español rioplatense.
const COLORES_SOLICITUD = {
  RECIBIDA: 'bg-info text-white',
  EN_VERIFICACION: 'bg-advertencia text-white',
  CONFIRMADA: 'bg-error text-white',
  DESCARTADA: 'bg-neutro text-white',
  ATENDIDA: 'bg-exito text-white',
};

const TEXTO_SOLICITUD = {
  RECIBIDA: 'Recibida',
  EN_VERIFICACION: 'En verificación',
  CONFIRMADA: 'Confirmada',
  DESCARTADA: 'Descartada',
  ATENDIDA: 'Atendida',
};

export function EtiquetaEstado({ estado, tipo = 'solicitud', texto }) {
  const clase = tipo === 'solicitud' ? (COLORES_SOLICITUD[estado] ?? 'bg-neutro text-white') : 'bg-neutro text-white';
  const contenido = texto ?? (tipo === 'solicitud' ? (TEXTO_SOLICITUD[estado] ?? estado) : estado);
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-titulos font-semibold ${clase}`}>{contenido}</span>;
}

export default EtiquetaEstado;
