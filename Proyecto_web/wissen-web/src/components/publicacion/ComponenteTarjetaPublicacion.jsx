import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import { formatearPrecio } from '../../lib/formatoPrecio'
import '../../styles/componentes/publicacion/tarjeta-publicacion.css'

// La imagen principal es la de orden menor.
function obtenerImagenPrincipal(imagenes) {
    if (!imagenes || imagenes.length === 0) return null
    const ordenadas = [...imagenes].sort((imagenA, imagenB) => imagenA.orden - imagenB.orden)
    return ordenadas[0].url_imagen || null
}

// Ficha de publicación con cinta (como .pcard del boceto).
// publicacion: fila de listarPublicaciones / obtenerPublicacion
// alPulsar(publicacion): opcional; si llega, la tarjeta es un botón
// nueva: fondo amarillo claro y la marca «Nueva»
export default function ComponenteTarjetaPublicacion({ publicacion, alPulsar, nueva = false, className = '' }) {
    if (!publicacion) return null

    const imagen = obtenerImagenPrincipal(publicacion.imagen_publicacion)
    const nombreNegocio = publicacion.negocio?.nombre

    const clases = [
        'tarjeta-publicacion',
        alPulsar && 'tarjeta-publicacion--boton',
        nueva && 'tarjeta-publicacion--nueva',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    // Solo <span>: un <button> no puede llevar <div> ni <h3> dentro
    const contenido = (
        <>
            {nueva && <span className="tarjeta-publicacion__marca">Nueva</span>}

            <span className="tarjeta-publicacion__imagen">
                {imagen ? (
                    <img src={imagen} alt="" loading="lazy" />
                ) : (
                    <ComponenteIconoSimbolo nombre="imagen" tamano="grande" />
                )}
            </span>

            <span className="tarjeta-publicacion__nombre">{publicacion.nombre}</span>
            <span className="tarjeta-publicacion__precio">{formatearPrecio(publicacion.precio)}</span>
            {nombreNegocio && <span className="tarjeta-publicacion__negocio">{nombreNegocio}</span>}
        </>
    )

    if (alPulsar) {
        return (
            <button type="button" className={clases} onClick={() => alPulsar(publicacion)}>
                {contenido}
            </button>
        )
    }

    return <article className={clases}>{contenido}</article>
}
