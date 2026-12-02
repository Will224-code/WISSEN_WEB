import { useId } from 'react'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/formularios/campo.css'

const TIPOS_HTML = {
    texto: 'text',
    contrasena: 'password',
    numero: 'number',
}

// tipo: texto, contrasena, numero, area o lista. Con error el campo se marca como inválido.
// opciones (solo lista): ['Software', ...] o [{ valor, etiqueta }]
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
        <div className={armarClases(['campo', className])}>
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
