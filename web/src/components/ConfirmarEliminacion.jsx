import { useEffect } from 'react';
import { Boton } from './Boton.jsx';

// Cartel de advertencia antes de eliminar una solicitud, con opciones Sí / No.
export function ConfirmarEliminacion({ solicitud, eliminando = false, error = '', onSi, onNo }) {
  useEffect(() => {
    if (!solicitud) return undefined;
    const alEsc = (evento) => { if (evento.key === 'Escape' && !eliminando) onNo(); };
    window.addEventListener('keydown', alEsc);
    return () => window.removeEventListener('keydown', alEsc);
  }, [solicitud, eliminando, onNo]);

  if (!solicitud) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-secundario/70 p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirmar-eliminar-titulo"
    >
      <div className="w-full max-w-md rounded border-2 border-rojo-alerta bg-superficie p-5 shadow-lg">
        <h2 id="confirmar-eliminar-titulo" className="font-titulos text-lg font-bold text-texto">
          ¿Estás seguro de eliminar esta solicitud?
        </h2>
        <p className="mt-2 text-sm text-texto-suave">
          Código <span className="font-semibold text-texto">{solicitud.codigo_seguimiento}</span>. Esta acción no se puede deshacer.
        </p>
        {error ? <p className="mt-2 text-sm text-error" role="alert">{error}</p> : null}
        <div className="mt-4 flex justify-end gap-2">
          <Boton variante="secondary" onClick={onNo} disabled={eliminando}>No</Boton>
          <Boton variante="danger" onClick={onSi} disabled={eliminando}>{eliminando ? 'Eliminando…' : 'Sí'}</Boton>
        </div>
      </div>
    </div>
  );
}

export default ConfirmarEliminacion;
