// Tabla. Encabezado secundario con texto blanco; filas alternadas azul-suave (06-DISENO-UI §3).
// `compacta` mantiene el cuadro amplio pero sin estirarse de más (tope max-w-5xl); `c.clase` permite personalizar una columna.
export function Tabla({ columnas = [], filas = [], className = '', compacta = false }) {
  const celda = compacta ? 'px-3 py-2 whitespace-nowrap' : 'px-3 py-2';
  return (
    <div className={`overflow-x-auto rounded ${compacta ? 'max-w-5xl' : ''} ${className}`}>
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
  );
}

export default Tabla;
