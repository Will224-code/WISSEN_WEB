import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/comunes/cargando.css'

// Cubre su contenedor (debe tener position: relative). Con pantalla cubre toda la ventana.
export default function ComponenteIndicadorCargando({ pantalla = false, texto = 'Cargando…' }) {
    return (
        <div className={armarClases(['cargando', pantalla && 'cargando--pantalla'])} role="status">
            <div className="cargando__contenido">
                <ComponenteIconoSimbolo nombre="cargando" tamano="grande" className="cargando__icono" />
                {texto}
            </div>
        </div>
    )
}
