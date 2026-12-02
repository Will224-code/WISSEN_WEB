import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteBarraFiltros from '../formularios/ComponenteBarraFiltros'
import ComponenteEncabezadoSeccion from '../estructura/ComponenteEncabezadoSeccion'
import ComponenteMensajeVacio from '../comunes/ComponenteMensajeVacio'
import ComponenteEtiquetaTexto from '../comunes/ComponenteEtiquetaTexto'
import ComponenteTarjetaBase from '../comunes/ComponenteTarjetaBase'
import ComponenteFilaLista from './ComponenteFilaLista'
import ComponenteMensajeSugerencia from './ComponenteMensajeSugerencia'
import { FILTROS_VACIOS, hayFiltrosActivos } from '../../lib/filtros'
import { useCarga } from '../../hooks/useCarga'
import { listarCategorias } from '../../services/categorias'
import { listarNegocios } from '../../services/negocios'
import ComponenteZonaEstadoCarga from './ComponenteZonaEstadoCarga'

// Pantalla 30 · sección «Negocios» · listarNegocios
// La baja se hace desde el perfil del negocio (pantalla 39); las filas solo lo abren.
export default function ComponenteSeccionNegocios({ alContar }) {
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
            <ComponenteEncabezadoSeccion titulo="Negocios" apoyo="Todos los negocios registrados." />

            <ComponenteBarraFiltros
                filtros={filtros}
                alCambiar={setFiltros}
                categorias={categorias.datos ?? []}
                conTipo={false}
                total={cargando ? undefined : (negocios ?? []).length}
                marcador="Buscar negocio"
            />
            <ComponenteMensajeSugerencia mensaje="SUG-02" />

            <ComponenteZonaEstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                {negocios && negocios.length === 0 ? (
                    <ComponenteMensajeVacio mensaje={hayFiltrosActivos(filtros) ? 'VAC-03' : 'VAC-12'} />
                ) : (
                    <ComponenteTarjetaBase className="panel-admin__tarjeta">
                        <ul className="panel-admin__lista">
                            {(negocios ?? []).map((negocio) => (
                                <ComponenteFilaLista
                                    key={negocio.id_negocio}
                                    icono="tienda"
                                    foto={negocio.foto_negocio}
                                    titulo={negocio.nombre}
                                    secundario={negocio.telefono}
                                    etiquetas={
                                        negocio.categoria?.nombre
                                            ? [
                                                    <ComponenteEtiquetaTexto key="categoria" variante="categoria">
                                                        {negocio.categoria.nombre}
                                                    </ComponenteEtiquetaTexto>,
                                                ]
                                            : []
                                    }
                                    alPulsar={() => navegar(`/admin/negocio/${negocio.id_negocio}`)}
                                    textoAbre="Ver perfil"
                                />
                            ))}
                        </ul>
                    </ComponenteTarjetaBase>
                )}
            </ComponenteZonaEstadoCarga>
        </>
    )
}
