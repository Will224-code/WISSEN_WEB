import { obtenerMensaje } from '../lib/mensajes'
import Boton from './Boton'
import Icono from './Icono'
import '../styles/piezas/estado-vacio.css'

// Estado vacío: ícono, texto y un botón opcional.
// mensaje: código VAC-xx · texto: texto suelto · accion: { etiqueta, alPulsar }
export default function EstadoVacio({ mensaje, texto, accion }) {
    return (
        <div className="estado-vacio">
            <Icono nombre="bandeja" tamano="grande" />
            <p className="estado-vacio__texto">{texto ?? obtenerMensaje(mensaje)}</p>
            {accion && <Boton onClick={accion.alPulsar}>{accion.etiqueta}</Boton>}
        </div>
    )
}
