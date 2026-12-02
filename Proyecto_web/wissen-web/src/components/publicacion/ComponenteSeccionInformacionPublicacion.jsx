import ComponenteBotonRed from '../ComponenteBotonRed'
import ComponenteDatoContacto from '../ComponenteDatoContacto'
import ComponenteEtiquetaTexto from '../ComponenteEtiquetaTexto'
import ComponenteImagenGaleria from '../ComponenteImagenGaleria'
import ComponenteIconoSimbolo from '../ComponenteIconoSimbolo'
import ComponenteTarjetaBase from '../ComponenteTarjetaBase'
import { formatearFecha } from '../../lib/formatoFecha'
import { formatearPrecio } from '../../lib/formatoPrecio'
import { primeraDeCadaRed } from '../../lib/redes'
import { enlaceWhatsApp } from '../../lib/whatsapp'
import '../../styles/componentes/estructura/hoja.css'
import '../../styles/paginas/usuario/detalle-publicacion.css'

// Hoja con la galeria, los datos de la publicacion y la tarjeta del vendedor.
// publicacion: fila de obtenerPublicacion (con su negocio e imagenes)
// rutaBaseNegocio: ruta a la que se agrega el id del negocio ("/negocio" o "/admin/negocio")
// mostrarFechaPublicacion: el administrador ve cuando se publico
// alPulsarContacto: se llama al abrir el WhatsApp del vendedor (para contar el clic)
export default function ComponenteSeccionInformacionPublicacion({
    publicacion,
    rutaBaseNegocio,
    mostrarFechaPublicacion = false,
    alPulsarContacto,
}) {
    const negocio = publicacion.negocio ?? {}
    const textoPrecio = formatearPrecio(publicacion.precio)
    const redesNegocio = primeraDeCadaRed(negocio.red_social_negocio)

    return (
        <div className="hoja detalle__hoja">
            <ComponenteImagenGaleria imagenes={publicacion.imagen_publicacion} />

            <div className="detalle__info">
                <h1 className="detalle__nombre">{publicacion.nombre}</h1>
                <div className="detalle__datos">
                    {textoPrecio && <span className="precio">{textoPrecio}</span>}
                    {publicacion.tipo && <ComponenteEtiquetaTexto variante="tipo">{publicacion.tipo}</ComponenteEtiquetaTexto>}
                    {negocio.categoria?.nombre && <ComponenteEtiquetaTexto variante="categoria">{negocio.categoria.nombre}</ComponenteEtiquetaTexto>}
                </div>
                {mostrarFechaPublicacion && publicacion.fecha_creacion && (
                    <p className="detalle__nota">
                        <ComponenteIconoSimbolo nombre="calendario" tamano="chico" /> Publicado el {formatearFecha(publicacion.fecha_creacion)}
                    </p>
                )}
                <p className="detalle__descripcion">{publicacion.descripcion}</p>

                <ComponenteTarjetaBase className="detalle__vendedor">
                    <ComponenteDatoContacto
                        icono="tienda"
                        nota="Vendido por"
                        valor={negocio.nombre}
                        a={`${rutaBaseNegocio}/${negocio.id_negocio}`}
                        textoIr="Ver negocio"
                    />
                    <ComponenteDatoContacto
                        resaltado
                        icono="telefono"
                        nota="Contacto del vendedor · pulsa para abrir WhatsApp"
                        valor={negocio.telefono}
                        vacio="Sin teléfono"
                        enlace={enlaceWhatsApp(negocio.telefono)}
                        alPulsarEnlace={alPulsarContacto}
                    />
                    {redesNegocio.length > 0 && (
                        <div className="detalle__redes">
                            {redesNegocio.map((redNegocio) => (
                                <ComponenteBotonRed key={redNegocio.red} red={redNegocio.red} enlace={redNegocio.enlace} />
                            ))}
                        </div>
                    )}
                </ComponenteTarjetaBase>
            </div>
        </div>
    )
}
