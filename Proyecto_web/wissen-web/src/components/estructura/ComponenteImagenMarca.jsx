import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/componentes/estructura/marca.css'

// Logo de libreta con [Wissen]. tinta es la versión para fondo de papel.
export default function ComponenteImagenMarca({ tinta = false, className = '' }) {
    const clases = ['marca', tinta && 'marca--tinta', className].filter(Boolean).join(' ')
    return (
        <span className={clases}>
            <span className="marca__logo">
                <ComponenteIconoSimbolo nombre="libreta" />
            </span>
            Wissen
        </span>
    )
}
