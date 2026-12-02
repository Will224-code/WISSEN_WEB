import { armarClases } from '../../lib/formato/clases'
// Papel cuadriculado con ancho máximo. Con portada lleva el fondo azul del inicio de sesión.
export default function ComponenteEstructuraPagina({
    portada = false,
    sinContenedor = false,
    className = '',
    children,
}) {
    const clases = armarClases(['pagina', portada && 'pagina--portada', className])

    if (portada || sinContenedor) {
        return <div className={clases}>{children}</div>
    }

    return (
        <div className={clases}>
            <div className="pagina__contenido">{children}</div>
        </div>
    )
}
