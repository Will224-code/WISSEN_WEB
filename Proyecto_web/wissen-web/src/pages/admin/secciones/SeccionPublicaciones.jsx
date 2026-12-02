import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BarraFiltros from '../../../components/BarraFiltros'
import Boton from '../../../components/Boton'
import EncabezadoSeccion from '../../../components/estructura/EncabezadoSeccion'
import EstadoVacio from '../../../components/EstadoVacio'
import Etiqueta from '../../../components/Etiqueta'
import Tarjeta from '../../../components/Tarjeta'
import FilaLista from '../../../components/admin/FilaLista'
import Sugerencia from '../../../components/admin/Sugerencia'
import { FILTROS_VACIOS, hayFiltrosActivos } from '../../../lib/filtros'
import { formatearPrecio } from '../../../lib/formatoPrecio'
import { useCarga } from '../../../lib/useCarga'
import { listarCategorias } from '../../../services/categorias'
import { listarPublicaciones } from '../../../services/publicaciones'
import EstadoCarga from '../apoyo/EstadoCarga'

// Debe coincidir con las publicaciones que pide el servicio por página
const POR_PAGINA = 10

// Pantalla 29 · sección «Publicaciones» · listarPublicaciones + darBajaPublicacion
// La baja se hace desde el detalle (pantalla 38); las filas solo abren el detalle.
export default function SeccionPublicaciones() {
    const navegar = useNavigate()
    const [filtros, setFiltros] = useState(FILTROS_VACIOS)

    const categorias = useCarga(listarCategorias)

    // Página 1: se vuelve a pedir con cada filtro nuevo o recarga
    const cargarPrimera = useCallback(
        () =>
            listarPublicaciones({
                texto: filtros.texto,
                idCategoria: filtros.idCategoria,
                tipo: filtros.tipo,
                pagina: 1,
            }),
        [filtros],
    )
    const { datos: primera, error, cargando, recargar } = useCarga(cargarPrimera)

    // «Ver más»: páginas siguientes, ligadas a la primera con la que se pidieron.
    // Si la primera página cambia (otro filtro, recarga), lo acumulado se descarta solo.
    const [extra, setExtra] = useState({ base: null, lista: [], pagina: 1, hayMas: false })
    const [cargandoMas, setCargandoMas] = useState(false)
    const [errorMas, setErrorMas] = useState('')

    const extraVigente = primera !== null && extra.base === primera
    const publicaciones = primera ? [...primera, ...(extraVigente ? extra.lista : [])] : []
    const pagina = extraVigente ? extra.pagina : 1
    const hayMas = primera ? (extraVigente ? extra.hayMas : primera.length === POR_PAGINA) : false

    async function verMas() {
        setCargandoMas(true)
        setErrorMas('')
        const { datos, error: errorCarga } = await listarPublicaciones({
            texto: filtros.texto,
            idCategoria: filtros.idCategoria,
            tipo: filtros.tipo,
            pagina: pagina + 1,
        })
        setCargandoMas(false)
        if (errorCarga) {
            setErrorMas(errorCarga)
            return
        }
        // Sin duplicados, por si algo cambió entre una página y otra
        const ids = new Set(publicaciones.map((p) => p.id_publicacion))
        setExtra({
            base: primera,
            lista: [...(extraVigente ? extra.lista : []), ...datos.filter((p) => !ids.has(p.id_publicacion))],
            pagina: pagina + 1,
            hayMas: datos.length === POR_PAGINA,
        })
    }

    return (
        <>
            <EncabezadoSeccion titulo="Publicaciones" apoyo="Todas las publicaciones del sistema." />

            <BarraFiltros
                filtros={filtros}
                alCambiar={setFiltros}
                categorias={categorias.datos ?? []}
                total={cargando ? undefined : publicaciones.length}
                marcador="Buscar publicación"
            />
            <Sugerencia mensaje="SUG-01" />

            <EstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                {publicaciones.length === 0 ? (
                    <EstadoVacio mensaje={hayFiltrosActivos(filtros) ? 'VAC-02' : 'VAC-11'} />
                ) : (
                    <>
                        <Tarjeta className="panel-admin__tarjeta">
                            <ul className="panel-admin__lista">
                                {publicaciones.map((publicacion) => (
                                    <FilaLista
                                        key={publicacion.id_publicacion}
                                        forma="miniatura"
                                        icono="imagen"
                                        foto={publicacion.imagen_publicacion?.[0]?.url_imagen}
                                        titulo={publicacion.nombre}
                                        secundario={`${publicacion.negocio?.nombre ?? ''} · ${formatearPrecio(publicacion.precio)}`}
                                        etiquetas={[<Etiqueta key="tipo">{publicacion.tipo}</Etiqueta>]}
                                        alPulsar={() => navegar(`/admin/publicacion/${publicacion.id_publicacion}`)}
                                        textoAbre="Ver detalle"
                                    />
                                ))}
                            </ul>
                        </Tarjeta>
                        {errorMas && <p role="alert">{errorMas}</p>}
                        {hayMas && (
                            <div className="panel-admin__mas">
                                <Boton variante="contorno" onClick={verMas} disabled={cargandoMas}>
                                    {cargandoMas ? 'Cargando…' : 'Ver más'}
                                </Boton>
                            </div>
                        )}
                    </>
                )}
            </EstadoCarga>
        </>
    )
}
