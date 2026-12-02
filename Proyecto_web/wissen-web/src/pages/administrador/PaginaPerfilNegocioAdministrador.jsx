import { useCallback, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteVentanaBaja from '../../components/admin/ComponenteVentanaBaja'
import ComponenteZonaBaja from '../../components/admin/ComponenteZonaBaja'
import ComponenteSeccionPerfilNegocio from '../../components/negocio/ComponenteSeccionPerfilNegocio'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import { useCarga } from '../../hooks/useCarga'
import { usePaginacion } from '../../hooks/usePaginacion'
import { darBajaNegocio, obtenerNegocio } from '../../services/negocios'
import { listarPublicaciones } from '../../services/publicaciones'
import PaginaNoEncontrada from '../PaginaNoEncontrada'
import '../../styles/paginas/usuario/perfil-negocio.css'

// Pantalla 39 · /admin/negocio/:id · solo administrador
// Barra morada, publicaciones que abren su detalle de administrador y zona de baja del negocio.
export default function PaginaPerfilNegocioAdministrador() {
    const { id: idNegocioRuta } = useParams()
    const navegar = useNavigate()
    const ubicacion = useLocation()

    // Baja pendiente de confirmar
    const [bajaNegocioPendiente, setBajaNegocioPendiente] = useState(false)

    const pedirNegocio = useCallback(() => obtenerNegocio({ idNegocio: idNegocioRuta }), [idNegocioRuta])
    const { datos: negocio, error: errorObtenerNegocio, cargando: cargandoNegocio } = useCarga(pedirNegocio)

    const pedirPaginaPublicaciones = useCallback(
        (numeroPagina) => listarPublicaciones({ idNegocio: idNegocioRuta, pagina: numeroPagina }),
        [idNegocioRuta],
    )
    const publicaciones = usePaginacion(pedirPaginaPublicaciones)

    // «Volver»: a la pagina anterior; si se abrio directo, al listado
    function volver() {
        if (ubicacion.key === 'default') navegar('/admin/negocios')
        else navegar(-1)
    }

    const barraSuperior = (
        <ComponenteBarraSuperior variante="administrador-detalle" alVolver={() => navegar('/admin/negocios')} />
    )

    if (cargandoNegocio) {
        return (
            <>
                {barraSuperior}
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

    // Si todavia hay publicaciones por cargar no se sabe cuantas son
    const cantidadSinCerrar = publicaciones.hayMas || publicaciones.cargando || publicaciones.error
    const textoZonaBaja = cantidadSinCerrar
        ? 'Se borrarán también sus publicaciones.'
        : `Se borrarán también sus ${publicaciones.lista.length} publicaciones.`

    return (
        <>
            {barraSuperior}
            <ComponenteEstructuraPagina className="perfil-negocio">
                <ComponenteSeccionPerfilNegocio
                    negocio={negocio}
                    publicaciones={publicaciones}
                    rutaListado="/admin/negocios"
                    alVolver={volver}
                    alPulsarPublicacion={(publicacion) => navegar(`/admin/publicacion/${publicacion.id_publicacion}`)}
                >
                    <ComponenteZonaBaja
                        texto={textoZonaBaja}
                        textoBoton="Eliminar negocio"
                        alPulsar={() => setBajaNegocioPendiente(true)}
                    />
                </ComponenteSeccionPerfilNegocio>
            </ComponenteEstructuraPagina>

            {bajaNegocioPendiente && (
                <ComponenteVentanaBaja
                    tipo="negocio"
                    nombre={negocio.nombre}
                    ejecutar={() => darBajaNegocio({ idNegocio: negocio.id_negocio })}
                    alTerminar={() => navegar('/admin/negocios', { state: { aviso: 'AVI-02' } })}
                    alCancelar={() => setBajaNegocioPendiente(false)}
                />
            )}
        </>
    )
}
