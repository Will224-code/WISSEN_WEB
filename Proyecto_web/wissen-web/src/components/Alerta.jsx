import Icono from './Icono.jsx'
import '../styles/piezas/alerta.css'

// Error en línea. Si no hay mensaje, no dibuja nada.
export default function Alerta({ mensaje, children, className = '' }) {
    const contenido = children ?? mensaje
    if (!contenido) return null

    return (
        <div className={['alerta', className].filter(Boolean).join(' ')} role="alert">
            <Icono nombre="alerta" />
            <span>{contenido}</span>
        </div>
    )
}
