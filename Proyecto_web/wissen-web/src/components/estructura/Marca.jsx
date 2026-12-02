import Icono from '../Icono'
import '../../styles/piezas/marca.css'

// Logo de libreta + «Wissen». tinta: versión para fondo de papel.
export default function Marca({ tinta = false, className = '' }) {
    const clases = ['marca', tinta && 'marca--tinta', className].filter(Boolean).join(' ')
    return (
        <span className={clases}>
            <span className="marca__logo">
                <Icono nombre="libreta" />
            </span>
            Wissen
        </span>
    )
}
