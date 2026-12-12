// Tarjeta. Fondo superficie, borde gris claro, sombra leve, radio 8 (06-DISENO-UI §3).
export function Tarjeta({ className = '', children, ...props }) {
  return <div className={`card ${className}`} {...props}>{children}</div>;
}

export default Tarjeta;
