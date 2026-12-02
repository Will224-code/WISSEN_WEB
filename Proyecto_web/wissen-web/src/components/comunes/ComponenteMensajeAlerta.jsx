import ComponenteIconoSimbolo from './ComponenteIconoSimbolo.jsx'
import '../../styles/componentes/comunes/mensajes.css'

// Error en línea. Si no hay mensaje, no dibuja nada.
export default function ComponenteMensajeAlerta({ mensaje, children, className = '' }) {
    const contenido = children ?? mensaje
    if (!contenido) return null

    return (
        <div className={['alerta', className].filter(Boolean).join(' ')} role="alert">
            <ComponenteIconoSimbolo nombre="alerta" />
            <span>{contenido}</span>
        </div>
    )
}
