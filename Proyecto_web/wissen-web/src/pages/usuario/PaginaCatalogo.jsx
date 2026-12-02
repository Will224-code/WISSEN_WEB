import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteMensajeAlerta from '../../components/comunes/ComponenteMensajeAlerta'
import ComponenteBarraFiltros from '../../components/formularios/ComponenteBarraFiltros'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteEncabezadoSeccion from '../../components/estructura/ComponenteEncabezadoSeccion'
import ComponenteMensajeVacio from '../../components/comunes/ComponenteMensajeVacio'
import ComponenteTarjetaPublicacion from '../../components/publicacion/ComponenteTarjetaPublicacion'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import { FILTROS_VACIOS, hayFiltrosActivos } from '../../lib/formularios/filtros'
import { useCarga } from '../../hooks/useCarga'
import { usePaginacion } from '../../hooks/usePaginacion'
import { listarCategorias } from '../../services/categorias'
import { listarPublicaciones } from '../../services/publicaciones'
import '../../styles/paginas/usuario/catalogo.css'

// / · todos
export default function PaginaCatalogo() {
    const navegar = useNavigate()
    const [filtros, setFiltros] = useState(FILTROS_VACIOS)

    // Categorías del filtro, si fallan queda solo [Todas]
    const { datos: listaCategorias } = useCarga(listarCategorias)

    // Los filtros vacíos no se mandan al servicio
    const pedirPaginaPublicaciones = useCallback(
        (numeroPagina) =>
            listarPublicaciones({
                texto: filtros.texto,
                idCategoria: filtros.idCategoria || undefined,
                tipo: filtros.tipo || undefined,
                pagina: numeroPagina,
            }),
        [filtros],
    )
    const {
        lista: listaPublicaciones,
        cargando,
        error: errorListarPublicaciones,
        hayMas,
        cargandoMas,
        errorMas,
        verMas,
        recargar,
    } = usePaginacion(pedirPaginaPublicaciones)

    const hayFiltros = hayFiltrosActivos(filtros)

    return (
        <>
            <ComponenteBarraSuperior variante="catalogo" activa="catalogo" />
            <ComponenteEstructuraPagina className="catalogo">
                <ComponenteEncabezadoSeccion
                    titulo="Catálogo"
                    apoyo="Productos y servicios de los emprendedores de tu comunidad. Pulsa uno para ver su detalle."
                />

                <ComponenteBarraFiltros
                    filtros={filtros}
                    alCambiar={setFiltros}
                    categorias={listaCategorias ?? []}
                    total={cargando ? undefined : listaPublicaciones.length}
                    marcador="Buscar publicación"
                />

                <div className="catalogo__resultados">
                    {cargando && <ComponenteIndicadorCargando />}

                    {!cargando && errorListarPublicaciones && (
                        <div className="catalogo__error">
                            <ComponenteMensajeAlerta mensaje={errorListarPublicaciones} />
                            <ComponenteBotonGeneral variante="contorno" onClick={recargar}>
                                Reintentar
                            </ComponenteBotonGeneral>
                        </div>
                    )}

                    {!cargando && !errorListarPublicaciones && listaPublicaciones.length === 0 && (
                        <ComponenteMensajeVacio mensaje={hayFiltros ? 'VAC-02' : 'VAC-01'} />
                    )}

                    {listaPublicaciones.length > 0 && (
                        <div className="rejilla-fichas catalogo__rejilla">
                            {listaPublicaciones.map((publicacion) => (
                                <ComponenteTarjetaPublicacion
                                    key={publicacion.id_publicacion}
                                    publicacion={publicacion}
                                    alPulsar={(publicacion) => navegar(`/publicacion/${publicacion.id_publicacion}`)}
                                />
                            ))}
                        </div>
                    )}

                    {hayMas && (
                        <div className="catalogo__mas">
                            <ComponenteMensajeAlerta mensaje={errorMas} />
                            <ComponenteBotonGeneral variante="contorno" onClick={verMas} disabled={cargandoMas}>
                                {cargandoMas ? 'Cargando…' : 'Ver más'}
                            </ComponenteBotonGeneral>
                        </div>
                    )}
                </div>
            </ComponenteEstructuraPagina>
        </>
    )
}
