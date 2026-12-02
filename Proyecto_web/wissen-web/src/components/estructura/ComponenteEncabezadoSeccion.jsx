import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/estructura/encabezado-seccion.css'

// Título con marcatextos amarillo, texto de apoyo y una acción opcional a la derecha.
export default function ComponenteEncabezadoSeccion({ titulo, apoyo, accion, className = '' }) {
    const clases = armarClases(['encabezado-seccion', className])

    return (
        <header className={clases}>
            <div>
                <h2 className="encabezado-seccion__titulo">{titulo}</h2>
                {apoyo && <p className="encabezado-seccion__apoyo">{apoyo}</p>}
            </div>
            {accion && <div className="encabezado-seccion__accion">{accion}</div>}
        </header>
    )
}
