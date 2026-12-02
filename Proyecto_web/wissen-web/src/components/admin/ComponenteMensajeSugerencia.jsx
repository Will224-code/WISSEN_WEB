import { obtenerMensaje } from '../../lib/mensajes'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/componentes/admin/bloques-admin.css'

// Recuadro morado con una idea o consejo para el administrador.
// mensaje: código SUG-xx
export default function ComponenteMensajeSugerencia({ mensaje, children }) {
    return (
        <p className="sugerencia">
            <ComponenteIconoSimbolo nombre="idea" />
            <span>{children ?? obtenerMensaje(mensaje)}</span>
        </p>
    )
}
