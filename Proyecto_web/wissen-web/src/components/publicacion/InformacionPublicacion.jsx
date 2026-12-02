import BotonRed from '../BotonRed'
import DatoContacto from '../DatoContacto'
import Etiqueta from '../Etiqueta'
import Galeria from '../Galeria'
import Hoja from '../estructura/Hoja'
import Icono from '../Icono'
import Precio from '../Precio'
import Tarjeta from '../Tarjeta'
import { formatearFecha } from '../../lib/formatoFecha'
import { primeraDeCadaRed } from '../../lib/redes'
import { enlaceWhatsApp } from '../../lib/whatsapp'
import '../../styles/paginas/detalle-publicacion.css'

// Hoja con la galeria, los datos de la publicacion y la tarjeta del vendedor.
// publicacion: fila de obtenerPublicacion (con su negocio e imagenes)
// rutaBaseNegocio: ruta a la que se agrega el id del negocio ("/negocio" o "/admin/negocio")
// mostrarFechaPublicacion: el administrador ve cuando se publico
// alPulsarContacto: se llama al abrir el WhatsApp del vendedor (para contar el clic)
export default function InformacionPublicacion({
    publicacion,
    rutaBaseNegocio,
    mostrarFechaPublicacion = false,
    alPulsarContacto,
}) {
    const negocio = publicacion.negocio ?? {}
    const redesNegocio = primeraDeCadaRed(negocio.red_social_negocio)

    return (
        <Hoja className="detalle__hoja">
            <Galeria imagenes={publicacion.imagen_publicacion} />

            <div className="detalle__info">
                <h1 className="detalle__nombre">{publicacion.nombre}</h1>
                <div className="detalle__datos">
                    <Precio valor={publicacion.precio} />
                    {publicacion.tipo && <Etiqueta variante="tipo">{publicacion.tipo}</Etiqueta>}
                    {negocio.categoria?.nombre && <Etiqueta variante="categoria">{negocio.categoria.nombre}</Etiqueta>}
                </div>
                {mostrarFechaPublicacion && publicacion.fecha_creacion && (
                    <p className="detalle__nota">
                        <Icono nombre="calendario" tamano="chico" /> Publicado el {formatearFecha(publicacion.fecha_creacion)}
                    </p>
                )}
                <p className="detalle__descripcion">{publicacion.descripcion}</p>

                <Tarjeta className="detalle__vendedor">
                    <DatoContacto
                        icono="tienda"
                        nota="Vendido por"
                        valor={negocio.nombre}
                        a={`${rutaBaseNegocio}/${negocio.id_negocio}`}
                        textoIr="Ver negocio"
                    />
                    <DatoContacto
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
                                <BotonRed key={redNegocio.red} red={redNegocio.red} enlace={redNegocio.enlace} />
                            ))}
                        </div>
                    )}
                </Tarjeta>
            </div>
        </Hoja>
    )
}
