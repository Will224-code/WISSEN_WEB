import Alerta from '../Alerta'
import Boton from '../Boton'
import Cargando from '../Cargando'
import Credencial from '../Credencial'
import EstadoVacio from '../EstadoVacio'
import Icono from '../Icono'
import Ruta from '../estructura/Ruta'
import TarjetaPublicacion from '../TarjetaPublicacion'
import '../../styles/paginas/perfil-negocio.css'

// Credencial del negocio y su lista de publicaciones con «Ver más».
// negocio: fila de obtenerNegocio
// publicaciones: resultado de usePaginacion ({ lista, cargando, error, hayMas, cargandoMas, errorMas, verMas, recargar })
// rutaListado: a donde lleva «Negocios» en la ruta de migas ("/negocios" o "/admin/negocios")
// alVolver(): boton «Volver»
// alPulsarPublicacion(publicacion): abre el detalle de la publicacion
// children: se muestra al final (la zona de baja del administrador)
export default function SeccionPerfilNegocio({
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
                <Boton variante="contorno" chico onClick={alVolver}>
                    <Icono nombre="atras" /> Volver
                </Boton>
                <Ruta
                    className="perfil-negocio__ruta"
                    pasos={[{ etiqueta: 'Negocios', a: rutaListado }, { etiqueta: negocio.nombre }]}
                />
            </div>

            <Credencial negocio={negocio} />

            <h2 className="perfil-negocio__subtitulo">
                Publicaciones{' '}
                {!cargando && !error && <span className="perfil-negocio__cantidad">({listaPublicaciones.length})</span>}
            </h2>

            <div className="perfil-negocio__publicaciones">
                {cargando && <Cargando />}

                {!cargando && error && (
                    <div className="perfil-negocio__error">
                        <Alerta mensaje={error} />
                        <Boton variante="contorno" onClick={recargar}>
                            Reintentar
                        </Boton>
                    </div>
                )}

                {!cargando && !error && listaPublicaciones.length === 0 && <EstadoVacio mensaje="VAC-06" />}

                {listaPublicaciones.length > 0 && (
                    <div className="rejilla-fichas perfil-negocio__rejilla">
                        {listaPublicaciones.map((publicacion) => (
                            <TarjetaPublicacion
                                key={publicacion.id_publicacion}
                                publicacion={publicacion}
                                alPulsar={() => alPulsarPublicacion(publicacion)}
                            />
                        ))}
                    </div>
                )}

                {hayMas && (
                    <div className="perfil-negocio__mas">
                        <Alerta mensaje={errorMas} />
                        <Boton variante="contorno" onClick={verMas} disabled={cargandoMas}>
                            {cargandoMas ? 'Cargando…' : 'Ver más'}
                        </Boton>
                    </div>
                )}
            </div>

            {children}
        </>
    )
}
