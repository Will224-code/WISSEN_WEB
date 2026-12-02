import { useCallback } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Cargando from '../components/Cargando'
import SeccionPerfilNegocio from '../components/negocio/SeccionPerfilNegocio'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { useCarga } from '../lib/useCarga'
import { usePaginacion } from '../lib/usePaginacion'
import { obtenerNegocio } from '../services/negocios'
import { listarPublicaciones } from '../services/publicaciones'
import NoEncontrada from './NoEncontrada'
import '../styles/paginas/perfil-negocio.css'

// Pantalla 28 · /negocio/:id · todos
// El administrador usa PerfilNegocioAdministrador (pantalla 39).
export default function PerfilNegocio() {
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
                <BarraSuperior variante="catalogo" activa="negocios" />
                <Pagina>
                    <div className="perfil-negocio__cargando">
                        <Cargando />
                    </div>
                </Pagina>
            </>
        )
    }

    if (errorObtenerNegocio || !negocio) {
        return <NoEncontrada codigo="SIS-03" />
    }

    return (
        <>
            <BarraSuperior variante="catalogo" activa="negocios" />
            <Pagina className="perfil-negocio">
                <SeccionPerfilNegocio
                    negocio={negocio}
                    publicaciones={publicaciones}
                    rutaListado="/negocios"
                    alVolver={volver}
                    alPulsarPublicacion={(publicacion) => navegar(`/publicacion/${publicacion.id_publicacion}`)}
                />
            </Pagina>
        </>
    )
}
