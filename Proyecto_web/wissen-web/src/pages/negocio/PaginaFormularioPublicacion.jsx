import { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import ComponenteMensajeAlerta from '../../components/comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteTarjetaBase from '../../components/comunes/ComponenteTarjetaBase'
import ComponenteFormularioPublicacion from '../../components/negocio/ComponenteFormularioPublicacion'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import { useCarga } from '../../hooks/useCarga'
import { useNegocioAbierto } from '../../hooks/useNegocioAbierto'
import { obtenerPublicacion } from '../../services/publicaciones'
import PaginaNoEncontrada from '../PaginaNoEncontrada'
import '../../styles/paginas/negocio/formulario-publicacion.css'

// Pantallas 10 y 15 · crear (/mi-negocio/:id/publicar) y modificar (/mi-negocio/:id/publicacion/:pid/editar)
// Al modificar, primero se lee la publicacion y despues se muestra el formulario ya relleno.
export default function PaginaFormularioPublicacion({ modo = 'crear' }) {
    const editando = modo === 'editar'
    const { pid: idPublicacionRuta } = useParams()
    const { id: idNegocio, negocio } = useNegocioAbierto()

    const pedirPublicacion = useCallback(
        () =>
            editando
                ? obtenerPublicacion({ idPublicacion: idPublicacionRuta })
                : Promise.resolve({ datos: null, error: null }),
        [editando, idPublicacionRuta],
    )
    const {
        datos: publicacionCargada,
        error: errorCargarPublicacion,
        cargando: cargandoPublicacion,
        recargar: recargarPublicacion,
    } = useCarga(pedirPublicacion)
    const cargandoFormulario = editando && cargandoPublicacion

    if (!negocio) return null

    // Solo se puede modificar una publicacion del negocio abierto
    if (publicacionCargada && String(publicacionCargada.id_negocio) !== String(idNegocio)) {
        return <PaginaNoEncontrada codigo="SIS-04" />
    }

    return (
        <>
            <ComponenteBarraSuperior variante="negocio" negocio={negocio} />
            <ComponenteEstructuraPagina>
                {cargandoFormulario && (
                    <ComponenteTarjetaBase className="formulario-publicacion">
                        <ComponenteIndicadorCargando />
                    </ComponenteTarjetaBase>
                )}

                {errorCargarPublicacion && (
                    <ComponenteTarjetaBase className="formulario-publicacion">
                        <div className="formulario-publicacion__error">
                            <ComponenteMensajeAlerta mensaje={errorCargarPublicacion} />
                            <ComponenteBotonGeneral onClick={recargarPublicacion}>Reintentar</ComponenteBotonGeneral>
                        </div>
                    </ComponenteTarjetaBase>
                )}

                {!cargandoFormulario && !errorCargarPublicacion && (
                    <ComponenteFormularioPublicacion negocio={negocio} publicacionInicial={publicacionCargada} />
                )}
            </ComponenteEstructuraPagina>
        </>
    )
}
