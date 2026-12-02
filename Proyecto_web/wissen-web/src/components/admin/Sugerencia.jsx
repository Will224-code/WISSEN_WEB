import { obtenerMensaje } from '../../lib/mensajes'
import Icono from '../Icono'
import '../../styles/piezas/admin/sugerencia.css'

// Recuadro morado con una idea o consejo para el administrador.
// mensaje: código SUG-xx
export default function Sugerencia({ mensaje, children }) {
    return (
        <p className="sugerencia">
            <Icono nombre="idea" />
            <span>{children ?? obtenerMensaje(mensaje)}</span>
        </p>
    )
}
