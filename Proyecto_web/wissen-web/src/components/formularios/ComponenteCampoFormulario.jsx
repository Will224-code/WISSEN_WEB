import { useId } from 'react'
import '../../styles/componentes/formularios/campo.css'

const TIPOS_HTML = {
    texto: 'text',
    contrasena: 'password',
    numero: 'number',
}

// tipo: texto | contrasena | numero | area | lista
// opciones (solo lista): ['Software', ...] o [{ valor, etiqueta }]
// error: texto del error; si existe el campo se marca como inválido
export default function ComponenteCampoFormulario({
    etiqueta,
    tipo = 'texto',
    opciones = [],
    marcador,
    error,
    className = '',
    id,
    ...resto
}) {
    const idAuto = useId()
    const idCampo = id ?? idAuto
    const idError = `${idCampo}-error`
    const comunes = {
        id: idCampo,
        className: `campo__control campo__control--${tipo}`,
        'aria-invalid': error ? 'true' : undefined,
        'aria-describedby': error ? idError : undefined,
        ...resto,
    }

    let control
    if (tipo === 'area') {
        control = <textarea {...comunes} />
    } else if (tipo === 'lista') {
        control = (
            <select {...comunes}>
                {marcador && <option value="">{marcador}</option>}
                {opciones.map((opcion) => {
                    const valor = typeof opcion === 'string' ? opcion : opcion.valor
                    const texto = typeof opcion === 'string' ? opcion : opcion.etiqueta
                    return (
                        <option key={valor} value={valor}>
                            {texto}
                        </option>
                    )
                })}
            </select>
        )
    } else {
        control = <input type={TIPOS_HTML[tipo] ?? 'text'} {...comunes} />
    }

    return (
        <div className={['campo', className].filter(Boolean).join(' ')}>
            {etiqueta && (
                <label className="campo__etiqueta" htmlFor={idCampo}>
                    {etiqueta}
                </label>
            )}
            {control}
            {error && (
                <p className="campo__error" id={idError}>
                    {error}
                </p>
            )}
        </div>
    )
}
