import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import '../../styles/componentes/comunes/etiqueta.css'

// Dato corto en forma de chip. variante: categoria, tipo (Producto o Servicio) o rol (Maestro, Hijo).
export default function ComponenteEtiquetaTexto({
    variante = 'tipo',
    menta = false,
    morado = false,
    className = '',
    children,
}) {
    const clases = [
        'etiqueta',
        `etiqueta--${variante}`,
        menta && 'etiqueta--menta',
        morado && 'etiqueta--morado',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <span className={clases}>
            {variante === 'categoria' && <ComponenteIconoSimbolo nombre="etiqueta" tamano="chico" />}
            {children}
        </span>
    )
}
