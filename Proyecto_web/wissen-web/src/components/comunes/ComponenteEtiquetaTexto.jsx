import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/comunes/etiqueta.css'

// Dato corto en forma de chip. variante: categoria, tipo (Producto o Servicio) o rol (Maestro, Hijo).
export default function ComponenteEtiquetaTexto({
    variante = 'tipo',
    menta = false,
    morado = false,
    className = '',
    children,
}) {
    const clases = armarClases([
        'etiqueta',
        `etiqueta--${variante}`,
        menta && 'etiqueta--menta',
        morado && 'etiqueta--morado',
        className,
    ])

    return (
        <span className={clases}>
            {variante === 'categoria' && <ComponenteIconoSimbolo nombre="etiqueta" tamano="chico" />}
            {children}
        </span>
    )
}
