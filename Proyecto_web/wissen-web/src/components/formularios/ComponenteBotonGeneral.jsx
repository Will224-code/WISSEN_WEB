import '../../styles/componentes/formularios/boton.css'

// variante: primario | confirmar | peligro | opciones | secundario | suave |
//           contorno | contorno-peligro | texto
export default function ComponenteBotonGeneral({
    variante = 'primario',
    chico = false,
    ancho = false,
    type = 'button',
    className = '',
    children,
    ...resto
}) {
    const clases = [
        'boton',
        `boton--${variante}`,
        chico && 'boton--chico',
        ancho && 'boton--ancho',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <button type={type} className={clases} {...resto}>
            {children}
        </button>
    )
}
