// Campo de formulario con error. Etiqueta arriba, ayuda en texto suave, error debajo (06-DISENO-UI §3).
export function CampoFormulario({
  label, name, id, type = 'text', value, onChange, error, ayuda, required, autoComplete, placeholder, disabled,
}) {
  const inputId = id ?? name;
  const describedBy = error ? `${inputId}-error` : ayuda ? `${inputId}-ayuda` : undefined;

  return (
    <div className="mb-4">
      <label htmlFor={inputId} className="block mb-1 font-titulos font-semibold text-texto">
        {label}
        {required ? <span className="text-error" aria-hidden="true"> *</span> : null}
      </label>
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="w-full rounded border border-neutro/40 bg-superficie px-3 py-2 text-texto min-h-44 focus:border-primario disabled:opacity-60"
      />
      {ayuda ? <p id={`${inputId}-ayuda`} className="mt-1 text-sm text-texto-suave">{ayuda}</p> : null}
      {error ? <p id={`${inputId}-error`} className="mt-1 text-sm text-error" role="alert">{error}</p> : null}
    </div>
  );
}

export default CampoFormulario;
