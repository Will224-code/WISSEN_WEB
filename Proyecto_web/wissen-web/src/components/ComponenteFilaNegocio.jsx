import ComponenteImagenNegocio from './ComponenteImagenNegocio'
import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import '../styles/componentes/negocio/fila-negocio.css'

// Una fila de la lista «Mis negocios». Si recibe alPulsar es un botón.
export default function ComponenteFilaNegocio({ negocio, alPulsar }) {
    const contenido = (
        <>
            <ComponenteImagenNegocio foto={negocio.foto_negocio} />
            <span className="fila-negocio__datos">
                <span className="fila-negocio__nombre">{negocio.nombre}</span>
                {negocio.categoria?.nombre && (
                    <span className="fila-negocio__categoria">{negocio.categoria.nombre}</span>
                )}
            </span>
            {alPulsar && <ComponenteIconoSimbolo nombre="siguiente" />}
        </>
    )

    if (!alPulsar) return <div className="fila-negocio">{contenido}</div>

    return (
        <button type="button" className="fila-negocio fila-negocio--boton" onClick={alPulsar}>
            {contenido}
        </button>
    )
}
