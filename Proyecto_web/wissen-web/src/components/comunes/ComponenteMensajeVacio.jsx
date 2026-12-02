import { obtenerMensaje } from '../../lib/mensajes'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import '../../styles/componentes/comunes/mensajes.css'

// Estado vacío: ícono, texto y un botón opcional.
// mensaje: código VAC-xx · texto: texto suelto · accion: { etiqueta, alPulsar }
export default function ComponenteMensajeVacio({ mensaje, texto, accion }) {
    return (
        <div className="estado-vacio">
            <ComponenteIconoSimbolo nombre="bandeja" tamano="grande" />
            <p className="estado-vacio__texto">{texto ?? obtenerMensaje(mensaje)}</p>
            {accion && <ComponenteBotonGeneral onClick={accion.alPulsar}>{accion.etiqueta}</ComponenteBotonGeneral>}
        </div>
    )
}
