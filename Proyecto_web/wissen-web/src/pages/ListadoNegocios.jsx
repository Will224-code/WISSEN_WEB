import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import BarraFiltros from '../components/BarraFiltros'
import Boton from '../components/Boton'
import Cargando from '../components/Cargando'
import EncabezadoSeccion from '../components/estructura/EncabezadoSeccion'
import EstadoVacio from '../components/EstadoVacio'
import TarjetaNegocio from '../components/TarjetaNegocio'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { FILTROS_VACIOS, hayFiltrosActivos } from '../lib/filtros'
import { useCarga } from '../lib/useCarga'
import { listarCategorias } from '../services/categorias'
import { listarNegocios } from '../services/negocios'
import '../styles/paginas/listado-negocios.css'

// Pantalla 27 · /negocios · todos. Orden: el de registro (lo da el servicio).
export default function ListadoNegocios() {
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
            <BarraSuperior variante="catalogo" activa="negocios" />
            <Pagina className="listado-negocios">
                <EncabezadoSeccion titulo="Negocios" apoyo="Conoce a los emprendedores de tu comunidad." />

                <BarraFiltros
                    filtros={filtros}
                    alCambiar={setFiltros}
                    categorias={listaCategorias ?? []}
                    conTipo={false}
                    total={cargando || errorListarNegocios ? undefined : negocios.length}
                    marcador="Buscar negocio"
                />

                <div className="listado-negocios__resultados">
                    {cargando && <Cargando />}

                    {!cargando && errorListarNegocios && (
                        <div className="listado-negocios__error">
                            <Alerta mensaje={errorListarNegocios} />
                            <Boton variante="contorno" onClick={recargar}>
                                Reintentar
                            </Boton>
                        </div>
                    )}

                    {!cargando && !errorListarNegocios && negocios.length === 0 && (
                        <EstadoVacio mensaje={hayFiltros ? 'VAC-03' : 'VAC-12'} />
                    )}

                    {negocios.length > 0 && (
                        <div className="rejilla-negocios">
                            {negocios.map((negocio) => (
                                <TarjetaNegocio
                                    key={negocio.id_negocio}
                                    negocio={negocio}
                                    alPulsar={(negocio) => navegar(`/negocio/${negocio.id_negocio}`)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </Pagina>
        </>
    )
}
