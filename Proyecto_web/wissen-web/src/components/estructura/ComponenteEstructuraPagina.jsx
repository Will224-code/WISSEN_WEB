// Papel cuadriculado con ancho máximo. portada: fondo azul de Inicio de sesión.
// Los estilos viven en styles/02-estructura.css.
export default function ComponenteEstructuraPagina({
    portada = false,
    sinContenedor = false,
    className = '',
    children,
}) {
    const clases = ['pagina', portada && 'pagina--portada', className].filter(Boolean).join(' ')

    if (portada || sinContenedor) {
        return <div className={clases}>{children}</div>
    }

    return (
        <div className={clases}>
            <div className="pagina__contenido">{children}</div>
        </div>
    )
}
