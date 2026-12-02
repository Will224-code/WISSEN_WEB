import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteMensajeAlerta from '../../components/comunes/ComponenteMensajeAlerta'
import ComponenteBarraFiltros from '../../components/formularios/ComponenteBarraFiltros'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteEncabezadoSeccion from '../../components/estructura/ComponenteEncabezadoSeccion'
import ComponenteMensajeVacio from '../../components/comunes/ComponenteMensajeVacio'
import ComponenteImagenNegocio from '../../components/negocio/ComponenteImagenNegocio'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import { FILTROS_VACIOS, hayFiltrosActivos } from '../../lib/filtros'
import { useCarga } from '../../hooks/useCarga'
import { listarCategorias } from '../../services/categorias'
import { listarNegocios } from '../../services/negocios'
import '../../styles/componentes/negocio/tarjeta-negocio.css'
import '../../styles/paginas/usuario/catalogo.css'

// Pantalla 27 · /negocios · todos. Orden: el de registro (lo da el servicio).
export default function PaginaListadoNegocios() {
    const navegar = useNavigate()
    const [filtros, setFiltros] = useState(FILTROS_VACIOS)

    const { datos: listaCategorias } = useCarga(listarCategorias)

    const pedirNegocios = useCallback(
        () => listarNegocios({
            texto: filtros.texto,
            idCategoria: filtros.idCategoria || undefined,
        }),
        [filtros],
    )
    const {
        datos: listaNegocios,
        error: errorListarNegocios,
        cargando,
        recargar,
    } = useCarga(pedirNegocios)

    const negocios = listaNegocios ?? []
    const hayFiltros = hayFiltrosActivos(filtros)

    return (
        <>
            <ComponenteBarraSuperior variante="catalogo" activa="negocios" />
            <ComponenteEstructuraPagina className="listado-negocios">
                <ComponenteEncabezadoSeccion titulo="Negocios" apoyo="Conoce a los emprendedores de tu comunidad." />

                <ComponenteBarraFiltros
                    filtros={filtros}
                    alCambiar={setFiltros}
                    categorias={listaCategorias ?? []}
                    conTipo={false}
                    total={cargando || errorListarNegocios ? undefined : negocios.length}
                    marcador="Buscar negocio"
                />

                <div className="listado-negocios__resultados">
                    {cargando && <ComponenteIndicadorCargando />}

                    {!cargando && errorListarNegocios && (
                        <div className="listado-negocios__error">
                            <ComponenteMensajeAlerta mensaje={errorListarNegocios} />
                            <ComponenteBotonGeneral variante="contorno" onClick={recargar}>
                                Reintentar
                            </ComponenteBotonGeneral>
                        </div>
                    )}

                    {!cargando && !errorListarNegocios && negocios.length === 0 && (
                        <ComponenteMensajeVacio mensaje={hayFiltros ? 'VAC-03' : 'VAC-12'} />
                    )}

                    {negocios.length > 0 && (
                        <div className="rejilla-negocios">
                            {negocios.map((negocio) => (
                                <button
                                    key={negocio.id_negocio}
                                    type="button"
                                    className="tarjeta-negocio"
                                    onClick={() => navegar(`/negocio/${negocio.id_negocio}`)}
                                >
                                    <ComponenteImagenNegocio
                                        foto={negocio.foto_negocio}
                                        tamano="grande"
                                        className="tarjeta-negocio__foto"
                                    />
                                    <span className="tarjeta-negocio__nombre">{negocio.nombre}</span>
                                    {negocio.categoria?.nombre && (
                                        <span className="tarjeta-negocio__categoria">{negocio.categoria.nombre}</span>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </ComponenteEstructuraPagina>
        </>
    )
}
