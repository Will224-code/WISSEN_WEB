import ComponenteIconoSimbolo from './ComponenteIconoSimbolo.jsx'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/comunes/mensajes.css'

// Error en línea. Si no hay mensaje, no dibuja nada.
export default function ComponenteMensajeAlerta({ mensaje, children, className = '' }) {
    const contenido = children ?? mensaje
    if (!contenido) return null

    return (
        <div className={armarClases(['alerta', className])} role="alert">
            <ComponenteIconoSimbolo nombre="alerta" />
            <span>{contenido}</span>
        </div>
    )
}
