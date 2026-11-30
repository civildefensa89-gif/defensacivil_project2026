// Botón base. Variantes: primary / secondary / danger (06-DISENO-UI §3). Sin HEX sueltos.
export function Boton({ variante = 'primary', type = 'button', className = '', children, ...props }) {
  const clases = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger', // solo anular/descartar, con confirmación
  }[variante] ?? 'btn-primary';

  return (
    <button type={type} className={`${clases} ${className}`} {...props}>
      {children}
    </button>
  );
}

export default Boton;
