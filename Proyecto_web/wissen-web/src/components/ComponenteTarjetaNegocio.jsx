import ComponenteImagenNegocio from './ComponenteImagenNegocio'
import '../styles/componentes/negocio/tarjeta-negocio.css'

// Tarjeta de un negocio en el listado (.bcard del boceto): foto o tienda, nombre y categoría.
// negocio: fila de listarNegocios · alPulsar(negocio)
export default function ComponenteTarjetaNegocio({ negocio, alPulsar }) {
    if (!negocio) return null

    return (
        <button type="button" className="tarjeta-negocio" onClick={() => alPulsar?.(negocio)}>
            <ComponenteImagenNegocio foto={negocio.foto_negocio} tamano="grande" className="tarjeta-negocio__foto" />
            <span className="tarjeta-negocio__nombre">{negocio.nombre}</span>
            {negocio.categoria?.nombre && <span className="tarjeta-negocio__categoria">{negocio.categoria.nombre}</span>}
        </button>
    )
}
