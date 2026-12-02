import { useCallback } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteSeccionPerfilNegocio from '../../components/negocio/ComponenteSeccionPerfilNegocio'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import { useCarga } from '../../hooks/useCarga'
import { usePaginacion } from '../../hooks/usePaginacion'
import { obtenerNegocio } from '../../services/negocios'
import { listarPublicaciones } from '../../services/publicaciones'
import PaginaNoEncontrada from '../PaginaNoEncontrada'
import '../../styles/paginas/usuario/perfil-negocio.css'

// Pantalla 28 · /negocio/:id · todos
// El administrador usa PerfilNegocioAdministrador (pantalla 39).
export default function PaginaPerfilNegocio() {
    const { id: idNegocioRuta } = useParams()
    const navegar = useNavigate()
    const ubicacion = useLocation()

    const pedirNegocio = useCallback(() => obtenerNegocio({ idNegocio: idNegocioRuta }), [idNegocioRuta])
    const { datos: negocio, error: errorObtenerNegocio, cargando: cargandoNegocio } = useCarga(pedirNegocio)

    const pedirPaginaPublicaciones = useCallback(
        (numeroPagina) => listarPublicaciones({ idNegocio: idNegocioRuta, pagina: numeroPagina }),
        [idNegocioRuta],
    )
    const publicaciones = usePaginacion(pedirPaginaPublicaciones)

    // «Volver»: a la pagina anterior; si se abrio directo, al listado
    function volver() {
        if (ubicacion.key === 'default') navegar('/negocios')
        else navegar(-1)
    }

    if (cargandoNegocio) {
        return (
            <>
                <ComponenteBarraSuperior variante="catalogo" activa="negocios" />
                <ComponenteEstructuraPagina>
                    <div className="perfil-negocio__cargando">
                        <ComponenteIndicadorCargando />
                    </div>
                </ComponenteEstructuraPagina>
            </>
        )
    }

    if (errorObtenerNegocio || !negocio) {
        return <PaginaNoEncontrada codigo="SIS-03" />
    }

    return (
        <>
            <ComponenteBarraSuperior variante="catalogo" activa="negocios" />
            <ComponenteEstructuraPagina className="perfil-negocio">
                <ComponenteSeccionPerfilNegocio
                    negocio={negocio}
                    publicaciones={publicaciones}
                    rutaListado="/negocios"
                    alVolver={volver}
                    alPulsarPublicacion={(publicacion) => navegar(`/publicacion/${publicacion.id_publicacion}`)}
                />
            </ComponenteEstructuraPagina>
        </>
    )
}
