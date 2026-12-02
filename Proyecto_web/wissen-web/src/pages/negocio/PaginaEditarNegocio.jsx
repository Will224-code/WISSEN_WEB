import { useCallback } from 'react'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteMensajeAlerta from '../../components/comunes/ComponenteMensajeAlerta'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import ComponenteFormularioEdicionNegocio from '../../components/negocio/ComponenteFormularioEdicionNegocio'
import { useCarga } from '../../hooks/useCarga'
import { useNegocioAbierto } from '../../hooks/useNegocioAbierto'
import { listarCategorias } from '../../services/categorias'
import { obtenerNegocio } from '../../services/negocios'
import '../../styles/paginas/negocio/editar-negocio.css'

// Pantalla 17 · /mi-negocio/:id/configuracion/editar · vendedor con el negocio abierto
export default function PaginaEditarNegocio() {
    const { id: idNegocio, negocio: negocioAbierto } = useNegocioAbierto()

    const pedirNegocio = useCallback(() => obtenerNegocio({ idNegocio }), [idNegocio])
    const cargaNegocio = useCarga(pedirNegocio)
    const cargaCategorias = useCarga(listarCategorias)

    if (!negocioAbierto) return null

    const cargando = cargaNegocio.cargando || cargaCategorias.cargando
    const error = cargaNegocio.error || cargaCategorias.error

    function reintentar() {
        cargaNegocio.recargar()
        cargaCategorias.recargar()
    }

    return (
        <>
            <ComponenteBarraSuperior variante="negocio" negocio={negocioAbierto} activa="configuracion" />
            <ComponenteEstructuraPagina>
                <div className="editar-negocio__zona">
                    {cargando && <ComponenteIndicadorCargando />}
                    {!cargando && error && (
                        <>
                            <ComponenteMensajeAlerta mensaje={error} />
                            <ComponenteBotonGeneral variante="contorno" onClick={reintentar}>
                                Reintentar
                            </ComponenteBotonGeneral>
                        </>
                    )}
                    {!cargando && !error && cargaNegocio.datos && cargaCategorias.datos && (
                        <ComponenteFormularioEdicionNegocio
                            negocio={cargaNegocio.datos}
                            listaCategorias={cargaCategorias.datos}
                        />
                    )}
                </div>
            </ComponenteEstructuraPagina>
        </>
    )
}
