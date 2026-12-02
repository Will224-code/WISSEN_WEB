import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import ComponenteIndicadorCargando from '../components/comunes/ComponenteIndicadorCargando'
import PaginaCatalogo from '../pages/usuario/PaginaCatalogo'
import PaginaNoEncontrada from '../pages/PaginaNoEncontrada'
import RutaProtegida from './RutaProtegida.jsx'
import { nivelAdministrador, nivelUsuario, nivelVendedor, nivelVisitante } from '../lib/constantes'

// Cada página se descarga cuando se necesita (el catálogo va en la carga inicial)
const PaginaAnadirNegocio = lazy(() => import('../pages/usuario/PaginaAnadirNegocio'))
const PaginaConfiguracionNegocio = lazy(() => import('../pages/negocio/PaginaConfiguracionNegocio'))
const PaginaDetallePublicacion = lazy(() => import('../pages/usuario/PaginaDetallePublicacion'))
const PaginaDetallePublicacionAdministrador = lazy(() => import('../pages/administrador/PaginaDetallePublicacionAdministrador'))
const PaginaDetallePublicacionNegocio = lazy(() => import('../pages/negocio/PaginaDetallePublicacionNegocio'))
const PaginaEditarNegocio = lazy(() => import('../pages/negocio/PaginaEditarNegocio'))
const PaginaEditarPerfil = lazy(() => import('../pages/usuario/PaginaEditarPerfil'))
const PaginaFormularioPublicacion = lazy(() => import('../pages/negocio/PaginaFormularioPublicacion'))
const PaginaIngresoNegocio = lazy(() => import('../pages/usuario/PaginaIngresoNegocio'))
const PaginaIniciarSesion = lazy(() => import('../pages/usuario/PaginaIniciarSesion'))
const PaginaListadoNegocios = lazy(() => import('../pages/usuario/PaginaListadoNegocios'))
const PaginaMarcador = lazy(() => import('../pages/PaginaMarcador'))
const PaginaMiPerfil = lazy(() => import('../pages/usuario/PaginaMiPerfil'))
const PaginaPanelAdministrador = lazy(() => import('../pages/administrador/PaginaPanelAdministrador'))
const PaginaPanelNegocio = lazy(() => import('../pages/negocio/PaginaPanelNegocio'))
const PaginaPerfilNegocio = lazy(() => import('../pages/usuario/PaginaPerfilNegocio'))
const PaginaPerfilNegocioAdministrador = lazy(() => import('../pages/administrador/PaginaPerfilNegocioAdministrador'))
const PaginaRegistro = lazy(() => import('../pages/usuario/PaginaRegistro'))


// Rutas de la sección 3 del documento de desarrollo.
// Las páginas que aún no existen usan <PaginaMarcador /> (temporal).
function protegida(nivel, elemento) {
    return <RutaProtegida nivel={nivel}>{elemento}</RutaProtegida>
}

export default function AppRutas() {
    return (
        <Suspense fallback={<ComponenteIndicadorCargando pantalla />}>
            <Routes>
                {/* Solo visitante */}
                <Route path="/entrar" element={protegida(nivelVisitante, <PaginaIniciarSesion />)} />
                <Route path="/registro" element={protegida(nivelVisitante, <PaginaRegistro />)} />

                {/* Todos */}
                <Route path="/" element={<PaginaCatalogo />} />
                <Route path="/publicacion/:id" element={<PaginaDetallePublicacion />} />
                <Route path="/negocios" element={<PaginaListadoNegocios />} />
                <Route path="/negocio/:id" element={<PaginaPerfilNegocio />} />

                {/* Usuario con sesión */}
                <Route path="/perfil" element={protegida(nivelUsuario, <PaginaMiPerfil />)} />
                <Route path="/perfil/editar" element={protegida(nivelUsuario, <PaginaEditarPerfil />)} />
                <Route path="/negocio/nuevo" element={protegida(nivelUsuario, <PaginaAnadirNegocio />)} />
                <Route
                    path="/mi-negocio/:id/entrar"
                    element={protegida(nivelUsuario, <PaginaIngresoNegocio />)}
                />

                {/* Vendedor (negocio abierto). Nivel 'usuario': cada página comprueba el negocio abierto
                        con useNegocioAbierto y, si no coincide (p. ej. al recargar), manda a /entrar del negocio. */}
                <Route path="/mi-negocio/:id" element={protegida(nivelUsuario, <PaginaPanelNegocio />)} />
                <Route
                    path="/mi-negocio/:id/publicacion/:pid"
                    element={protegida(nivelUsuario, <PaginaDetallePublicacionNegocio />)}
                />
                <Route
                    path="/mi-negocio/:id/publicar"
                    element={protegida(nivelUsuario, <PaginaFormularioPublicacion />)}
                />
                <Route
                    path="/mi-negocio/:id/publicacion/:pid/editar"
                    element={protegida(nivelUsuario, <PaginaFormularioPublicacion modo="editar" />)}
                />
                <Route
                    path="/mi-negocio/:id/configuracion"
                    element={protegida(nivelUsuario, <PaginaConfiguracionNegocio />)}
                />
                <Route
                    path="/mi-negocio/:id/configuracion/editar"
                    element={protegida(nivelUsuario, <PaginaEditarNegocio />)}
                />
                <Route
                    path="/mi-negocio/:id/reportes"
                    element={protegida(nivelVendedor, <PaginaMarcador titulo="Reportes del negocio" />)}
                />
                <Route
                    path="/mi-negocio/:id/reportes/:pid"
                    element={protegida(nivelVendedor, <PaginaMarcador titulo="Reporte de la publicación" />)}
                />

                {/* Administrador */}
                <Route
                    path="/admin/publicacion/:id"
                    element={protegida(nivelAdministrador, <PaginaDetallePublicacionAdministrador />)}
                />
                <Route
                    path="/admin/negocio/:id"
                    element={protegida(nivelAdministrador, <PaginaPerfilNegocioAdministrador />)}
                />
                <Route
                    path="/admin/reportes/:pid"
                    element={protegida(nivelAdministrador, <PaginaMarcador titulo="Reporte (administrador)" />)}
                />
                <Route
                    path="/admin/:seccion"
                    element={protegida(nivelAdministrador, <PaginaPanelAdministrador />)}
                />

                <Route path="*" element={<PaginaNoEncontrada />} />
            </Routes>
        </Suspense>
    )
}
