import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import '../../styles/componentes/comunes/etiqueta.css'

// Dato corto, como el «chip» del boceto.
// variante: categoria (con ícono de etiqueta) | tipo (Producto / Servicio) | rol (píldora: Maestro, Hijo)
// menta: fondo menta (la categoría en la credencial del negocio)
// morado: píldora morada (variante rol, administrador hijo)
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
