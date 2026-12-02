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
import { usePaginacion } from '../../../lib/usePaginacion'
import { listarCategorias } from '../../../services/categorias'
import { listarPublicaciones } from '../../../services/publicaciones'
import EstadoCarga from '../apoyo/EstadoCarga'

// Pantalla 29 · sección «Publicaciones» · listarPublicaciones + darBajaPublicacion
// La baja se hace desde el detalle (pantalla 38); las filas solo abren el detalle.
export default function SeccionPublicaciones() {
    const navegar = useNavigate()
    const [filtros, setFiltros] = useState(FILTROS_VACIOS)

    const { datos: listaCategorias } = useCarga(listarCategorias)

    const pedirPaginaPublicaciones = useCallback(
        (numeroPagina) => listarPublicaciones({
            texto: filtros.texto,
            idCategoria: filtros.idCategoria,
            tipo: filtros.tipo,
            pagina: numeroPagina,
        }),
        [filtros],
    )
    const {
        lista: publicaciones,
        cargando,
        error,
        hayMas,
        cargandoMas,
        errorMas,
        verMas,
        recargar,
    } = usePaginacion(pedirPaginaPublicaciones)

    return (
        <>
            <EncabezadoSeccion titulo="Publicaciones" apoyo="Todas las publicaciones del sistema." />

            <BarraFiltros
                filtros={filtros}
                alCambiar={setFiltros}
                categorias={listaCategorias ?? []}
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
