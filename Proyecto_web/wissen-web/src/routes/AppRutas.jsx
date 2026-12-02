import { Route, Routes } from 'react-router-dom'
import PaginaAnadirNegocio from '../pages/usuario/PaginaAnadirNegocio'
import PaginaCatalogo from '../pages/usuario/PaginaCatalogo'
import PaginaConfiguracionNegocio from '../pages/negocio/PaginaConfiguracionNegocio'
import PaginaDetallePublicacion from '../pages/usuario/PaginaDetallePublicacion'
import PaginaDetallePublicacionAdministrador from '../pages/administrador/PaginaDetallePublicacionAdministrador'
import PaginaDetallePublicacionNegocio from '../pages/negocio/PaginaDetallePublicacionNegocio'
import PaginaEditarNegocio from '../pages/negocio/PaginaEditarNegocio'
import PaginaEditarPerfil from '../pages/usuario/PaginaEditarPerfil'
import PaginaFormularioPublicacion from '../pages/negocio/PaginaFormularioPublicacion'
import PaginaIngresoNegocio from '../pages/usuario/PaginaIngresoNegocio'
import PaginaIniciarSesion from '../pages/usuario/PaginaIniciarSesion'
import PaginaListadoNegocios from '../pages/usuario/PaginaListadoNegocios'
import PaginaMarcador from '../pages/PaginaMarcador'
import PaginaMiPerfil from '../pages/usuario/PaginaMiPerfil'
import PaginaNoEncontrada from '../pages/PaginaNoEncontrada'
import PaginaPanelAdministrador from '../pages/administrador/PaginaPanelAdministrador'
import PaginaPanelNegocio from '../pages/negocio/PaginaPanelNegocio'
import PaginaPerfilNegocio from '../pages/usuario/PaginaPerfilNegocio'
import PaginaPerfilNegocioAdministrador from '../pages/administrador/PaginaPerfilNegocioAdministrador'
import PaginaRegistro from '../pages/usuario/PaginaRegistro'
import RutaProtegida from './RutaProtegida.jsx'
import { nivelAdministrador, nivelUsuario, nivelVendedor, nivelVisitante } from '../lib/constantes'


// Rutas de la sección 3 del documento de desarrollo.
// Las páginas que aún no existen usan <PaginaMarcador /> (temporal).
function protegida(nivel, elemento) {
    return <RutaProtegida nivel={nivel}>{elemento}</RutaProtegida>
}

export default function AppRutas() {
    return (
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
    )
}
