// Tabla. Encabezado secundario con texto blanco; filas alternadas azul-suave (06-DISENO-UI §3).
// En celular se muestran tarjetas generadas desde las mismas columnas: evita comprimir 8 columnas
// en pantallas chicas (letras partidas) y ensanchar el viewport (zoom al cambiar de sección).
// `compacta` topa el ancho del cuadro en escritorio; `c.clase` permite personalizar una columna.
export function Tabla({ columnas = [], filas = [], className = '', compacta = false }) {
  const celda = compacta ? 'px-3 py-2 whitespace-nowrap' : 'px-3 py-2';
  return (
    <>
      <div className={`hidden md:block tabla-escritorio overflow-x-auto rounded ${compacta ? 'max-w-5xl' : ''} ${className}`}>
        <table className="w-full min-w-max border-collapse text-sm">
          <thead>
            <tr className="bg-secundario text-white">
              {columnas.map((c) => (
                <th key={c.clave ?? c.titulo} className={`${celda} ${c.clase ?? ''} text-left font-titulos font-semibold`}>{c.titulo}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((fila, i) => (
              <tr key={fila.id ?? i} className={i % 2 ? 'bg-azul-suave' : 'bg-superficie'}>
                {columnas.map((c) => (
                  <td key={c.clave ?? c.titulo} className={`${celda} ${c.clase ?? ''} border-b border-neutro/20`}>
                    {typeof c.render === 'function' ? c.render(fila) : fila[c.clave]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={`md:hidden tarjetas-celular space-y-2 ${className}`}>
        {filas.map((fila, i) => (
          <div key={fila.id ?? i} className="rounded border border-neutro/30 bg-superficie p-3 shadow-sm">
            {columnas.map((c, j) => {
              const contenido = typeof c.render === 'function' ? c.render(fila) : fila[c.clave];
              const etiqueta = typeof c.titulo === 'string' ? c.titulo.trim() : '';
              if (!etiqueta) {
                return <div key={c.clave ?? j} className="flex flex-wrap items-center gap-2 pt-2">{contenido}</div>;
              }
              return (
                <div key={c.clave ?? j} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-neutro/20 py-1 last:border-0">
                  <span className="font-titulos font-semibold text-texto-suave">{etiqueta}</span>
                  <div className="min-w-0 flex-1 break-words text-texto">{contenido}</div>
                </div>
              );
            })}
          </div>
        ))}
        {filas.length === 0 ? <p className="text-texto-suave">No hay registros para mostrar.</p> : null}
      </div>
    </>
  );
}

export default Tabla;
