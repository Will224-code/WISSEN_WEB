import ComponenteMensajeAlerta from '../ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../ComponenteBotonGeneral'
import ComponenteIndicadorCargando from '../ComponenteIndicadorCargando'
import ComponenteTarjetaCredencial from '../ComponenteTarjetaCredencial'
import ComponenteMensajeVacio from '../ComponenteMensajeVacio'
import ComponenteIconoSimbolo from '../ComponenteIconoSimbolo'
import ComponenteMenuRuta from '../estructura/ComponenteMenuRuta'
import ComponenteTarjetaPublicacion from '../ComponenteTarjetaPublicacion'
import '../../styles/paginas/usuario/perfil-negocio.css'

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
