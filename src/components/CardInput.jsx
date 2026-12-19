function CardInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  autoComplete,
  inputMode,
  error,
  hint,
  className = '',
}) {
  let describedBy
  let inputClassName = 'text-input'
  let invalidState

  if (error) {
    describedBy = `${id}-error`
    inputClassName += ' input-error'
    invalidState = 'true'
  } else if (hint) {
    describedBy = `${id}-hint`
  }

  return (
    <div className={`field-group ${className}`}>
      <label className="field-label" htmlFor={id}>{label}</label>
      <input
        className={inputClassName}
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={invalidState}
        aria-describedby={describedBy}
      />
      {error && <p className="field-message field-error" id={`${id}-error`}>{error}</p>}
      {!error && hint && <p className="field-message" id={`${id}-hint`}>{hint}</p>}
    </div>
  )
}

export default CardInput
