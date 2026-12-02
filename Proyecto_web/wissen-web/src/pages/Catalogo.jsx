import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import BarraFiltros from '../components/BarraFiltros'
import Boton from '../components/Boton'
import Cargando from '../components/Cargando'
import EncabezadoSeccion from '../components/estructura/EncabezadoSeccion'
import EstadoVacio from '../components/EstadoVacio'
import TarjetaPublicacion from '../components/TarjetaPublicacion'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { FILTROS_VACIOS, hayFiltrosActivos } from '../lib/filtros'
import { useCarga } from '../lib/useCarga'
import { usePaginacion } from '../lib/usePaginacion'
import { listarCategorias } from '../services/categorias'
import { listarPublicaciones } from '../services/publicaciones'
import '../styles/paginas/catalogo.css'

// Pantallas 2 y 4 · / · todos (visitante y usuario)
export default function Catalogo() {
    const navegar = useNavigate()
    const [filtros, setFiltros] = useState(FILTROS_VACIOS)

    // Categorias para el filtro (si fallan, el filtro queda solo con «Todas»)
    const { datos: listaCategorias } = useCarga(listarCategorias)

    // Los filtros vacios no se mandan al servicio
    const pedirPaginaPublicaciones = useCallback(
        (numeroPagina) => listarPublicaciones({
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
            <BarraSuperior variante="catalogo" activa="catalogo" />
            <Pagina className="catalogo">
                <EncabezadoSeccion
                    titulo="Catálogo"
                    apoyo="Productos y servicios de los emprendedores de tu comunidad. Pulsa uno para ver su detalle."
                />

                <BarraFiltros
                    filtros={filtros}
                    alCambiar={setFiltros}
                    categorias={listaCategorias ?? []}
                    total={cargando ? undefined : listaPublicaciones.length}
                    marcador="Buscar publicación"
                />

                <div className="catalogo__resultados">
                    {cargando && <Cargando />}

                    {!cargando && errorListarPublicaciones && (
                        <div className="catalogo__error">
                            <Alerta mensaje={errorListarPublicaciones} />
                            <Boton variante="contorno" onClick={recargar}>
                                Reintentar
                            </Boton>
                        </div>
                    )}

                    {!cargando && !errorListarPublicaciones && listaPublicaciones.length === 0 && (
                        <EstadoVacio mensaje={hayFiltros ? 'VAC-02' : 'VAC-01'} />
                    )}

                    {listaPublicaciones.length > 0 && (
                        <div className="rejilla-fichas catalogo__rejilla">
                            {listaPublicaciones.map((publicacion) => (
                                <TarjetaPublicacion
                                    key={publicacion.id_publicacion}
                                    publicacion={publicacion}
                                    alPulsar={(publicacion) => navegar(`/publicacion/${publicacion.id_publicacion}`)}
                                />
                            ))}
                        </div>
                    )}

                    {hayMas && (
                        <div className="catalogo__mas">
                            <Alerta mensaje={errorMas} />
                            <Boton variante="contorno" onClick={verMas} disabled={cargandoMas}>
                                {cargandoMas ? 'Cargando…' : 'Ver más'}
                            </Boton>
                        </div>
                    )}
                </div>
            </Pagina>
        </>
    )
}
