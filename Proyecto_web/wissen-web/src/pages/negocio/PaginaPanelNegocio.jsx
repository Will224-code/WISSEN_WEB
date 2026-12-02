import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteMensajeAlerta from '../../components/comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteMensajeVacio from '../../components/comunes/ComponenteMensajeVacio'
import ComponenteIconoSimbolo from '../../components/comunes/ComponenteIconoSimbolo'
import ComponenteTarjetaPublicacion from '../../components/publicacion/ComponenteTarjetaPublicacion'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import { useNegocioAbierto } from '../../hooks/useNegocioAbierto'
import { usePaginacion } from '../../hooks/usePaginacion'
import { listarPublicaciones } from '../../services/publicaciones'
import '../../styles/paginas/negocio/panel-negocio.css'

// Pantalla 9 · /mi-negocio/:id · vendedor con el negocio abierto
export default function PaginaPanelNegocio() {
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
            <ComponenteBarraSuperior variante="negocio" negocio={negocio} activa="panel" />
            <ComponenteEstructuraPagina>
                <div className="panel-negocio__cabecera">
                    <div>
                        <h1 className="panel-negocio__titulo">Publicaciones</h1>
                        <p className="panel-negocio__ayuda">
                            Lo que ofreces en este negocio. Pulsa una para verla, modificarla o eliminarla.
                        </p>
                    </div>
                    <ComponenteBotonGeneral onClick={irAPublicar}>
                        <ComponenteIconoSimbolo nombre="mas" /> Agregar publicación
                    </ComponenteBotonGeneral>
                </div>

                <div className="panel-negocio__zona">
                    {cargando && <ComponenteIndicadorCargando />}

                    {error && (
                        <div className="panel-negocio__error">
                            <ComponenteMensajeAlerta mensaje={error} />
                            <ComponenteBotonGeneral onClick={recargar}>Reintentar</ComponenteBotonGeneral>
                        </div>
                    )}

                    {!cargando && !error && listaPublicaciones.length === 0 && (
                        <ComponenteMensajeVacio
                            mensaje="VAC-05"
                            accion={{ etiqueta: 'Agregar publicación', alPulsar: irAPublicar }}
                        />
                    )}

                    {listaPublicaciones.length > 0 && (
                        <>
                            <div className="rejilla-fichas">
                                {listaPublicaciones.map((publicacion) => (
                                    <ComponenteTarjetaPublicacion
                                        key={publicacion.id_publicacion}
                                        publicacion={publicacion}
                                        alPulsar={() =>
                                            navegar(
                                                `/mi-negocio/${idNegocio}/publicacion/${publicacion.id_publicacion}`,
                                            )
                                        }
                                    />
                                ))}
                            </div>
                            {hayMas && (
                                <div className="panel-negocio__mas">
                                    <ComponenteBotonGeneral variante="contorno" disabled={cargandoMas} onClick={verMas}>
                                        {cargandoMas ? 'Cargando…' : 'Ver más'}
                                    </ComponenteBotonGeneral>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </ComponenteEstructuraPagina>
        </>
    )
}
