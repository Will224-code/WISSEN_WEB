import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteBarraFiltros from '../formularios/ComponenteBarraFiltros'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteEncabezadoSeccion from '../estructura/ComponenteEncabezadoSeccion'
import ComponenteMensajeVacio from '../comunes/ComponenteMensajeVacio'
import ComponenteEtiquetaTexto from '../comunes/ComponenteEtiquetaTexto'
import ComponenteTarjetaBase from '../comunes/ComponenteTarjetaBase'
import ComponenteFilaLista from './ComponenteFilaLista'
import ComponenteMensajeSugerencia from './ComponenteMensajeSugerencia'
import { FILTROS_VACIOS, hayFiltrosActivos } from '../../lib/filtros'
import { formatearPrecio } from '../../lib/formatoPrecio'
import { useCarga } from '../../hooks/useCarga'
import { usePaginacion } from '../../hooks/usePaginacion'
import { listarCategorias } from '../../services/categorias'
import { listarPublicaciones } from '../../services/publicaciones'
import ComponenteZonaEstadoCarga from './ComponenteZonaEstadoCarga'

// Pantalla 29 · sección «Publicaciones» · listarPublicaciones + darBajaPublicacion
// La baja se hace desde el detalle (pantalla 38); las filas solo abren el detalle.
export default function ComponenteSeccionPublicaciones() {
    const navegar = useNavigate()
    const [filtros, setFiltros] = useState(FILTROS_VACIOS)

    const { datos: listaCategorias } = useCarga(listarCategorias)

    const pedirPaginaPublicaciones = useCallback(
        (numeroPagina) =>
            listarPublicaciones({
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
            <ComponenteEncabezadoSeccion titulo="Publicaciones" apoyo="Todas las publicaciones del sistema." />

            <ComponenteBarraFiltros
                filtros={filtros}
                alCambiar={setFiltros}
                categorias={listaCategorias ?? []}
                total={cargando ? undefined : publicaciones.length}
                marcador="Buscar publicación"
            />
            <ComponenteMensajeSugerencia mensaje="SUG-01" />

            <ComponenteZonaEstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                {publicaciones.length === 0 ? (
                    <ComponenteMensajeVacio mensaje={hayFiltrosActivos(filtros) ? 'VAC-02' : 'VAC-11'} />
                ) : (
                    <>
                        <ComponenteTarjetaBase className="panel-admin__tarjeta">
                            <ul className="panel-admin__lista">
                                {publicaciones.map((publicacion) => (
                                    <ComponenteFilaLista
                                        key={publicacion.id_publicacion}
                                        forma="miniatura"
                                        icono="imagen"
                                        foto={publicacion.imagen_publicacion?.[0]?.url_imagen}
                                        titulo={publicacion.nombre}
                                        secundario={`${publicacion.negocio?.nombre ?? ''} · ${formatearPrecio(publicacion.precio)}`}
                                        etiquetas={[
                                            <ComponenteEtiquetaTexto key="tipo">
                                                {publicacion.tipo}
                                            </ComponenteEtiquetaTexto>,
                                        ]}
                                        alPulsar={() => navegar(`/admin/publicacion/${publicacion.id_publicacion}`)}
                                        textoAbre="Ver detalle"
                                    />
                                ))}
                            </ul>
                        </ComponenteTarjetaBase>
                        {errorMas && <p role="alert">{errorMas}</p>}
                        {hayMas && (
                            <div className="panel-admin__mas">
                                <ComponenteBotonGeneral variante="contorno" onClick={verMas} disabled={cargandoMas}>
                                    {cargandoMas ? 'Cargando…' : 'Ver más'}
                                </ComponenteBotonGeneral>
                            </div>
                        )}
                    </>
                )}
            </ComponenteZonaEstadoCarga>
        </>
    )
}
