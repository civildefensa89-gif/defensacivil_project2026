// Tabla. Encabezado secundario con texto blanco; filas alternadas azul-suave (06-DISENO-UI §3).
export function Tabla({ columnas = [], filas = [], className = '' }) {
  return (
    <div className={`overflow-x-auto rounded ${className}`}>
      <table className="w-full min-w-max border-collapse text-sm">
        <thead>
          <tr className="bg-secundario text-white">
            {columnas.map((c) => (
              <th key={c.clave ?? c.titulo} className="px-3 py-2 text-left font-titulos font-semibold">{c.titulo}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila, i) => (
            <tr key={fila.id ?? i} className={i % 2 ? 'bg-azul-suave' : 'bg-superficie'}>
              {columnas.map((c) => (
                <td key={c.clave ?? c.titulo} className="px-3 py-2 border-b border-neutro/20">
                  {typeof c.render === 'function' ? c.render(fila) : fila[c.clave]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Tabla;
