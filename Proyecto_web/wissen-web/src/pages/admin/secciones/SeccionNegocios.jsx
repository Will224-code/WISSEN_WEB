import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BarraFiltros from '../../../components/BarraFiltros'
import EncabezadoSeccion from '../../../components/estructura/EncabezadoSeccion'
import EstadoVacio from '../../../components/EstadoVacio'
import Etiqueta from '../../../components/Etiqueta'
import Tarjeta from '../../../components/Tarjeta'
import FilaLista from '../../../components/admin/FilaLista'
import Sugerencia from '../../../components/admin/Sugerencia'
import { FILTROS_VACIOS, hayFiltrosActivos } from '../../../lib/filtros'
import { useCarga } from '../../../lib/useCarga'
import { listarCategorias } from '../../../services/categorias'
import { listarNegocios } from '../../../services/negocios'
import EstadoCarga from '../apoyo/EstadoCarga'

// Pantalla 30 · sección «Negocios» · listarNegocios
// La baja se hace desde el perfil del negocio (pantalla 39); las filas solo lo abren.
export default function SeccionNegocios({ alContar }) {
    const navegar = useNavigate()
    const [filtros, setFiltros] = useState(FILTROS_VACIOS)

    const categorias = useCarga(listarCategorias)
    const cargar = useCallback(
        () => listarNegocios({ texto: filtros.texto, idCategoria: filtros.idCategoria }),
        [filtros],
    )
    const { datos: negocios, error, cargando, recargar } = useCarga(cargar)

    // El contador de la pestaña solo cuenta la lista completa (sin filtros)
    useEffect(() => {
        if (negocios && !hayFiltrosActivos(filtros)) alContar(negocios.length)
    }, [negocios, filtros, alContar])

    return (
        <>
            <EncabezadoSeccion titulo="Negocios" apoyo="Todos los negocios registrados." />

            <BarraFiltros
                filtros={filtros}
                alCambiar={setFiltros}
                categorias={categorias.datos ?? []}
                conTipo={false}
                total={cargando ? undefined : (negocios ?? []).length}
                marcador="Buscar negocio"
            />
            <Sugerencia mensaje="SUG-02" />

            <EstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                {negocios && negocios.length === 0 ? (
                    <EstadoVacio mensaje={hayFiltrosActivos(filtros) ? 'VAC-03' : 'VAC-12'} />
                ) : (
                    <Tarjeta className="panel-admin__tarjeta">
                        <ul className="panel-admin__lista">
                            {(negocios ?? []).map((negocio) => (
                                <FilaLista
                                    key={negocio.id_negocio}
                                    icono="tienda"
                                    foto={negocio.foto_negocio}
                                    titulo={negocio.nombre}
                                    secundario={negocio.telefono}
                                    etiquetas={
                                        negocio.categoria?.nombre
                                            ? [
                                                    <Etiqueta key="categoria" variante="categoria">
                                                        {negocio.categoria.nombre}
                                                    </Etiqueta>,
                                                ]
                                            : []
                                    }
                                    alPulsar={() => navegar(`/admin/negocio/${negocio.id_negocio}`)}
                                    textoAbre="Ver perfil"
                                />
                            ))}
                        </ul>
                    </Tarjeta>
                )}
            </EstadoCarga>
        </>
    )
}
