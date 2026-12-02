import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/estructura/marca.css'

// Logo de libreta con [Wissen]. tinta es la versión para fondo de papel.
export default function ComponenteImagenMarca({ tinta = false, className = '' }) {
    const clases = armarClases(['marca', tinta && 'marca--tinta', className])
    return (
        <span className={clases}>
            <span className="marca__logo">
                <ComponenteIconoSimbolo nombre="libreta" />
            </span>
            Wissen
        </span>
    )
}
