import { useEffect, useMemo, useState } from 'react'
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
import { obtenerMensaje } from '../lib/mensajes'
import { listarCategorias } from '../services/categorias'
import { listarPublicaciones } from '../services/publicaciones'
import '../styles/paginas/catalogo.css'

// Debe coincidir con las publicaciones que pide el servicio por página
const POR_PAGINA = 10

// Los filtros como los recibe listarPublicaciones (los vacíos no se mandan)
function filtrosParaServicio(filtros) {
    return {
        texto: filtros.texto,
        idCategoria: filtros.idCategoria || undefined,
        tipo: filtros.tipo || undefined,
    }
}

// Pantallas 2 y 4 · / · todos (visitante y usuario)
export default function Catalogo() {
    const navegar = useNavigate()
    const [filtros, setFiltros] = useState(FILTROS_VACIOS)
    const [categorias, setCategorias] = useState([])
    const [version, setVersion] = useState(0)

    // Categorías para el filtro (si fallan, el filtro queda solo con «Todas»)
    useEffect(() => {
        let activo = true
        listarCategorias().then(({ datos }) => {
            if (activo && datos) setCategorias(datos)
        })
        return () => {
            activo = false
        }
    }, [])

    // ---- Página 1: se pide de nuevo con cada cambio de filtros o con «Reintentar» ----
    // Cada combinación de filtros es una solicitud nueva; mientras no llega su respuesta,
    // la página está cargando (se deriva, sin cambiar estado dentro del efecto).
    const solicitud = useMemo(() => ({ filtros, version }), [filtros, version])
    const [primera, setPrimera] = useState({ solicitud: null, lista: [], error: '' })

    useEffect(() => {
        let activo = true
        listarPublicaciones({ ...filtrosParaServicio(solicitud.filtros), pagina: 1 }).then(({ datos, error }) => {
            if (!activo) return
            setPrimera({
                solicitud,
                lista: error ? [] : datos,
                error: error ? obtenerMensaje('SIS-01') : '',
            })
        })
        return () => {
            activo = false
        }
    }, [solicitud])

    const cargando = primera.solicitud !== solicitud

    // ---- «Ver más»: páginas siguientes, ligadas a la solicitud con la que se pidieron ----
    // Si cambian los filtros, lo acumulado se descarta solo.
    const [extra, setExtra] = useState({ base: null, lista: [], pagina: 1, hayMas: false })
    const [cargandoMas, setCargandoMas] = useState(false)
    const [errorMas, setErrorMas] = useState('')

    const extraVigente = !cargando && extra.base === solicitud
    const publicaciones = cargando ? [] : [...primera.lista, ...(extraVigente ? extra.lista : [])]
    const pagina = extraVigente ? extra.pagina : 1
    const hayMas = cargando ? false : extraVigente ? extra.hayMas : primera.lista.length === POR_PAGINA

    async function verMas() {
        setCargandoMas(true)
        setErrorMas('')
        const { datos, error } = await listarPublicaciones({
            ...filtrosParaServicio(solicitud.filtros),
            pagina: pagina + 1,
        })
        setCargandoMas(false)

        if (error) {
            setErrorMas(obtenerMensaje('SIS-01'))
            return
        }

        // Sin duplicados, por si algo cambió entre una página y otra
        const idsCargados = new Set(publicaciones.map((p) => p.id_publicacion))
        setExtra({
            base: solicitud,
            lista: [...(extraVigente ? extra.lista : []), ...datos.filter((p) => !idsCargados.has(p.id_publicacion))],
            pagina: pagina + 1,
            hayMas: datos.length === POR_PAGINA,
        })
    }

    // Al cambiar cualquier filtro se vuelve a la página 1 (lo hace la solicitud nueva)
    function cambiarFiltros(nuevos) {
        setErrorMas('')
        setFiltros(nuevos)
    }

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
                    alCambiar={cambiarFiltros}
                    categorias={categorias}
                    total={cargando ? undefined : publicaciones.length}
                    marcador="Buscar publicación"
                />

                <div className="catalogo__resultados">
                    {cargando && <Cargando />}

                    {!cargando && primera.error && (
                        <div className="catalogo__error">
                            <Alerta mensaje={primera.error} />
                            <Boton variante="contorno" onClick={() => setVersion((v) => v + 1)}>
                                Reintentar
                            </Boton>
                        </div>
                    )}

                    {!cargando && !primera.error && publicaciones.length === 0 && (
                        <EstadoVacio mensaje={hayFiltros ? 'VAC-02' : 'VAC-01'} />
                    )}

                    {publicaciones.length > 0 && (
                        <div className="rejilla-fichas catalogo__rejilla">
                            {publicaciones.map((publicacion) => (
                                <TarjetaPublicacion
                                    key={publicacion.id_publicacion}
                                    publicacion={publicacion}
                                    alPulsar={(p) => navegar(`/publicacion/${p.id_publicacion}`)}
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
