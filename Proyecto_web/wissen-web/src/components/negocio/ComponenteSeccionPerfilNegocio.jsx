import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteIndicadorCargando from '../comunes/ComponenteIndicadorCargando'
import ComponenteMensajeVacio from '../comunes/ComponenteMensajeVacio'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import ComponenteMenuRuta from '../estructura/ComponenteMenuRuta'
import ComponenteTarjetaPublicacion from '../publicacion/ComponenteTarjetaPublicacion'
import { primeraDeCadaRed } from '../../lib/redes'
import { enlaceWhatsApp } from '../../lib/whatsapp'
import ComponenteBotonRed from './ComponenteBotonRed'
import ComponenteEtiquetaTexto from '../comunes/ComponenteEtiquetaTexto'
import ComponenteImagenNegocio from './ComponenteImagenNegocio'
import '../../styles/paginas/usuario/perfil-negocio.css'
import '../../styles/componentes/negocio/credencial.css'

// Cabecera del negocio con forma de credencial (.credencial del boceto).
// negocio: fila de obtenerNegocio (con categoria y red_social_negocio)
function ComponenteTarjetaCredencial({ negocio }) {
    if (!negocio) return null

    const enlace = enlaceWhatsApp(negocio.telefono)
    // Solo el primer enlace de cada red (decisión 9.1)
    const redes = primeraDeCadaRed(negocio.red_social_negocio)

    return (
        <section className="credencial">
            <div className="credencial__franja">
                CREDENCIAL DE NEGOCIO
                <i aria-hidden="true" />
            </div>

            <div className="credencial__cuerpo">
                <ComponenteImagenNegocio foto={negocio.foto_negocio} tamano="grande" className="credencial__foto" />

                <div className="credencial__datos">
                    <h1 className="credencial__nombre">{negocio.nombre}</h1>
                    {negocio.categoria?.nombre && (
                        <ComponenteEtiquetaTexto variante="categoria" menta>
                            {negocio.categoria.nombre}
                        </ComponenteEtiquetaTexto>
                    )}
                    <p className="credencial__descripcion">
                        {negocio.descripcion || 'Este negocio aún no tiene descripción.'}
                    </p>

                    <div className="credencial__contacto">
                        <div>
                            <div className="credencial__etiqueta">Teléfono · WhatsApp</div>
                            {enlace ? (
                                <a className="credencial__whatsapp" href={enlace} target="_blank" rel="noreferrer">
                                    <ComponenteIconoSimbolo nombre="telefono" tamano="chico" /> {negocio.telefono}
                                </a>
                            ) : (
                                <span className="credencial__suave">Sin teléfono</span>
                            )}
                        </div>
                        <div>
                            <div className="credencial__etiqueta">Redes sociales</div>
                            {redes.length > 0 ? (
                                <div className="credencial__redes">
                                    {redes.map((redNegocio) => (
                                        <ComponenteBotonRed
                                            key={redNegocio.red}
                                            red={redNegocio.red}
                                            enlace={redNegocio.enlace}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <span className="credencial__suave">Sin redes sociales</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

// Credencial del negocio y su lista de publicaciones con «Ver más».
// negocio: fila de obtenerNegocio
// publicaciones: resultado de usePaginacion ({ lista, cargando, error, hayMas, cargandoMas, errorMas, verMas, recargar })
// rutaListado: a donde lleva «Negocios» en la ruta de migas ("/negocios" o "/admin/negocios")
// alVolver(): boton «Volver»
// alPulsarPublicacion(publicacion): abre el detalle de la publicacion
// children: se muestra al final (la zona de baja del administrador)
export default function ComponenteSeccionPerfilNegocio({
    negocio,
    publicaciones,
    rutaListado,
    alVolver,
    alPulsarPublicacion,
    children,
}) {
    const {
        lista: listaPublicaciones,
        cargando,
        error,
        hayMas,
        cargandoMas,
        errorMas,
        verMas,
        recargar,
    } = publicaciones

    return (
        <>
            <div className="perfil-negocio__volver">
                <ComponenteBotonGeneral variante="contorno" chico onClick={alVolver}>
                    <ComponenteIconoSimbolo nombre="atras" /> Volver
                </ComponenteBotonGeneral>
                <ComponenteMenuRuta
                    className="perfil-negocio__ruta"
                    pasos={[{ etiqueta: 'Negocios', a: rutaListado }, { etiqueta: negocio.nombre }]}
                />
            </div>

            <ComponenteTarjetaCredencial negocio={negocio} />

            <h2 className="perfil-negocio__subtitulo">
                Publicaciones{' '}
                {!cargando && !error && <span className="perfil-negocio__cantidad">({listaPublicaciones.length})</span>}
            </h2>

            <div className="perfil-negocio__publicaciones">
                {cargando && <ComponenteIndicadorCargando />}

                {!cargando && error && (
                    <div className="perfil-negocio__error">
                        <ComponenteMensajeAlerta mensaje={error} />
                        <ComponenteBotonGeneral variante="contorno" onClick={recargar}>
                            Reintentar
                        </ComponenteBotonGeneral>
                    </div>
                )}

                {!cargando && !error && listaPublicaciones.length === 0 && <ComponenteMensajeVacio mensaje="VAC-06" />}

                {listaPublicaciones.length > 0 && (
                    <div className="rejilla-fichas perfil-negocio__rejilla">
                        {listaPublicaciones.map((publicacion) => (
                            <ComponenteTarjetaPublicacion
                                key={publicacion.id_publicacion}
                                publicacion={publicacion}
                                alPulsar={() => alPulsarPublicacion(publicacion)}
                            />
                        ))}
                    </div>
                )}

                {hayMas && (
                    <div className="perfil-negocio__mas">
                        <ComponenteMensajeAlerta mensaje={errorMas} />
                        <ComponenteBotonGeneral variante="contorno" onClick={verMas} disabled={cargandoMas}>
                            {cargandoMas ? 'Cargando…' : 'Ver más'}
                        </ComponenteBotonGeneral>
                    </div>
                )}
            </div>

            {children}
        </>
    )
}
