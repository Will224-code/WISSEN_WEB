import ComponenteBotonRed from '../negocio/ComponenteBotonRed'
import ComponenteDatoContacto from '../comunes/ComponenteDatoContacto'
import ComponenteEtiquetaTexto from '../comunes/ComponenteEtiquetaTexto'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import ComponenteTarjetaBase from '../comunes/ComponenteTarjetaBase'
import { formatearFecha } from '../../lib/formato/formatoFecha'
import { formatearPrecio } from '../../lib/formato/formatoPrecio'
import { primeraDeCadaRed } from '../../lib/formularios/redes'
import { enlaceWhatsApp } from '../../lib/formato/whatsapp'
import { useState } from 'react'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/estructura/hoja.css'
import '../../styles/paginas/usuario/detalle-publicacion.css'
import '../../styles/componentes/publicacion/galeria.css'

// Galería con contador, flechas y miniaturas. Se ordena por el campo orden.
function ComponenteImagenGaleria({ imagenes = [], className = '' }) {
    const [posicion, setPosicion] = useState(0)
    const lista = [...imagenes].sort((imagenA, imagenB) => imagenA.orden - imagenB.orden)
    const total = lista.length
    const actual = Math.min(posicion, Math.max(total - 1, 0))

    function mover(paso) {
        setPosicion((actual + paso + total) % total)
    }

    return (
        <div className={armarClases(['galeria', className])}>
            <div className="galeria__foto">
                <div className="galeria__marco">
                    {total > 0 ? (
                        <img className="galeria__imagen" src={lista[actual].url_imagen} alt="" />
                    ) : (
                        <ComponenteIconoSimbolo nombre="imagen" tamano="grande" />
                    )}

                    {total > 1 && (
                        <>
                            <button
                                type="button"
                                className="galeria__flecha galeria__flecha--atras"
                                onClick={() => mover(-1)}
                                aria-label="Imagen anterior"
                            >
                                <ComponenteIconoSimbolo nombre="atras" />
                            </button>
                            <button
                                type="button"
                                className="galeria__flecha galeria__flecha--siguiente"
                                onClick={() => mover(1)}
                                aria-label="Imagen siguiente"
                            >
                                <ComponenteIconoSimbolo nombre="siguiente" />
                            </button>
                        </>
                    )}

                    {total > 0 && (
                        <span className="galeria__contador">
                            {actual + 1} / {total}
                        </span>
                    )}
                </div>
            </div>

            {total > 1 && (
                <div className="galeria__miniaturas">
                    {lista.map((imagen, posicion) => (
                        <button
                            key={imagen.url_imagen + posicion}
                            type="button"
                            className={armarClases(['galeria__miniatura', posicion === actual && 'es-activa'])}
                            onClick={() => setPosicion(posicion)}
                            aria-label={`Ver imagen ${posicion + 1} de ${total}`}
                            aria-current={posicion === actual}
                        >
                            <img src={imagen.url_imagen} alt="" loading="lazy" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

// Hoja con la galería, los datos de la publicación y la tarjeta del vendedor.
// rutaBaseNegocio es /negocio o /admin/negocio. alPulsarContacto sirve para contar el clic en WhatsApp.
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
                    {publicacion.tipo && (
                        <ComponenteEtiquetaTexto variante="tipo">{publicacion.tipo}</ComponenteEtiquetaTexto>
                    )}
                    {negocio.categoria?.nombre && (
                        <ComponenteEtiquetaTexto variante="categoria">
                            {negocio.categoria.nombre}
                        </ComponenteEtiquetaTexto>
                    )}
                </div>
                {mostrarFechaPublicacion && publicacion.fecha_creacion && (
                    <p className="detalle__nota">
                        <ComponenteIconoSimbolo nombre="calendario" tamano="chico" /> Publicado el{' '}
                        {formatearFecha(publicacion.fecha_creacion)}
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
                                <ComponenteBotonRed
                                    key={redNegocio.red}
                                    red={redNegocio.red}
                                    enlace={redNegocio.enlace}
                                />
                            ))}
                        </div>
                    )}
                </ComponenteTarjetaBase>
            </div>
        </div>
    )
}
