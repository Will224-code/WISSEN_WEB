import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/formularios/boton.css'

// variante: primario, confirmar, peligro, opciones, secundario, suave, contorno, contorno-peligro o texto
export default function ComponenteBotonGeneral({
    variante = 'primario',
    chico = false,
    ancho = false,
    type = 'button',
    className = '',
    children,
    ...resto
}) {
    const clases = armarClases([
        'boton',
        `boton--${variante}`,
        chico && 'boton--chico',
        ancho && 'boton--ancho',
        className,
    ])

    return (
        <button type={type} className={clases} {...resto}>
            {children}
        </button>
    )
}
