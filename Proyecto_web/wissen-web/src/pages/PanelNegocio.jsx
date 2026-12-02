import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Boton from '../components/Boton'
import Cargando from '../components/Cargando'
import EstadoVacio from '../components/EstadoVacio'
import Icono from '../components/Icono'
import TarjetaPublicacion from '../components/TarjetaPublicacion'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { useNegocioAbierto } from '../lib/useNegocioAbierto'
import { usePaginacion } from '../lib/usePaginacion'
import { listarPublicaciones } from '../services/publicaciones'
import '../styles/paginas/panel-negocio.css'

// Pantalla 9 · /mi-negocio/:id · vendedor con el negocio abierto
export default function PanelNegocio() {
    const navegar = useNavigate()
    const { id: idNegocio, negocio } = useNegocioAbierto()

    const pedirPaginaPublicaciones = useCallback(
        (numeroPagina) => listarPublicaciones({ idNegocio, pagina: numeroPagina }),
        [idNegocio],
    )
    const {
        lista: listaPublicaciones,
        cargando,
        error,
        hayMas,
        cargandoMas,
        verMas,
        recargar,
    } = usePaginacion(pedirPaginaPublicaciones)

    if (!negocio) return null

    const irAPublicar = () => navegar(`/mi-negocio/${idNegocio}/publicar`)

    return (
        <>
            <BarraSuperior variante="negocio" negocio={negocio} activa="panel" />
            <Pagina>
                <div className="panel-negocio__cabecera">
                    <div>
                        <h1 className="panel-negocio__titulo">Publicaciones</h1>
                        <p className="panel-negocio__ayuda">Lo que ofreces en este negocio. Pulsa una para verla, modificarla o eliminarla.</p>
                    </div>
                    <Boton onClick={irAPublicar}>
                        <Icono nombre="mas" /> Agregar publicación
                    </Boton>
                </div>

                <div className="panel-negocio__zona">
                    {cargando && <Cargando />}

                    {error && (
                        <div className="panel-negocio__error">
                            <Alerta mensaje={error} />
                            <Boton onClick={recargar}>
                                Reintentar
                            </Boton>
                        </div>
                    )}

                    {!cargando && !error && listaPublicaciones.length === 0 && (
                        <EstadoVacio mensaje="VAC-05" accion={{ etiqueta: 'Agregar publicación', alPulsar: irAPublicar }} />
                    )}

                    {listaPublicaciones.length > 0 && (
                        <>
                            <div className="rejilla-fichas">
                                {listaPublicaciones.map((publicacion) => (
                                    <TarjetaPublicacion
                                        key={publicacion.id_publicacion}
                                        publicacion={publicacion}
                                        alPulsar={() => navegar(`/mi-negocio/${idNegocio}/publicacion/${publicacion.id_publicacion}`)}
                                    />
                                ))}
                            </div>
                            {hayMas && (
                                <div className="panel-negocio__mas">
                                    <Boton variante="contorno" disabled={cargandoMas} onClick={verMas}>
                                        {cargandoMas ? 'Cargando…' : 'Ver más'}
                                    </Boton>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </Pagina>
        </>
    )
}
