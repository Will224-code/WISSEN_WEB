import { Route, Routes } from 'react-router-dom'
import AnadirNegocio from '../pages/AnadirNegocio'
import Catalogo from '../pages/Catalogo'
import ConfiguracionNegocio from '../pages/ConfiguracionNegocio'
import DetallePublicacion from '../pages/DetallePublicacion'
import DetallePublicacionAdministrador from '../pages/DetallePublicacionAdministrador'
import DetallePublicacionNegocio from '../pages/DetallePublicacionNegocio'
import EditarNegocio from '../pages/EditarNegocio'
import EditarPerfil from '../pages/EditarPerfil'
import FormularioPublicacion from '../pages/FormularioPublicacion'
import IngresoNegocio from '../pages/IngresoNegocio'
import IniciarSesion from '../pages/IniciarSesion'
import ListadoNegocios from '../pages/ListadoNegocios'
import Marcador from '../pages/Marcador'
import MiPerfil from '../pages/MiPerfil'
import NoEncontrada from '../pages/NoEncontrada'
import PanelAdministrador from '../pages/admin/PanelAdministrador'
import PanelNegocio from '../pages/PanelNegocio'
import PerfilNegocio from '../pages/PerfilNegocio'
import PerfilNegocioAdministrador from '../pages/PerfilNegocioAdministrador'
import Registro from '../pages/Registro'
import RutaProtegida from './RutaProtegida.jsx'
import { nivelAdministrador, nivelUsuario, nivelVendedor, nivelVisitante } from '../lib/constantes'


// Rutas de la sección 3 del documento de desarrollo.
// Las páginas que aún no existen usan <Marcador /> (temporal).
function protegida(nivel, elemento) {
    return <RutaProtegida nivel={nivel}>{elemento}</RutaProtegida>
}

export default function AppRutas() {
    return (
        <Routes>
            {/* Solo visitante */}
            <Route path="/entrar" element={protegida(nivelVisitante, <IniciarSesion />)} />
            <Route path="/registro" element={protegida(nivelVisitante, <Registro />)} />

            {/* Todos */}
            <Route path="/" element={<Catalogo />} />
            <Route path="/publicacion/:id" element={<DetallePublicacion />} />
            <Route path="/negocios" element={<ListadoNegocios />} />
            <Route path="/negocio/:id" element={<PerfilNegocio />} />

            {/* Usuario con sesión */}
            <Route path="/perfil" element={protegida(nivelUsuario, <MiPerfil />)} />
            <Route path="/perfil/editar" element={protegida(nivelUsuario, <EditarPerfil />)} />
            <Route path="/negocio/nuevo" element={protegida(nivelUsuario, <AnadirNegocio />)} />
            <Route
                path="/mi-negocio/:id/entrar"
                element={protegida(nivelUsuario, <IngresoNegocio />)}
            />

            {/* Vendedor (negocio abierto). Nivel 'usuario': cada página comprueba el negocio abierto
                    con useNegocioAbierto y, si no coincide (p. ej. al recargar), manda a /entrar del negocio. */}
            <Route path="/mi-negocio/:id" element={protegida(nivelUsuario, <PanelNegocio />)} />
            <Route
                path="/mi-negocio/:id/publicacion/:pid"
                element={protegida(nivelUsuario, <DetallePublicacionNegocio />)}
            />
            <Route
                path="/mi-negocio/:id/publicar"
                element={protegida(nivelUsuario, <FormularioPublicacion />)}
            />
            <Route
                path="/mi-negocio/:id/publicacion/:pid/editar"
                element={protegida(nivelUsuario, <FormularioPublicacion modo="editar" />)}
            />
            <Route
                path="/mi-negocio/:id/configuracion"
                element={protegida(nivelUsuario, <ConfiguracionNegocio />)}
            />
            <Route
                path="/mi-negocio/:id/configuracion/editar"
                element={protegida(nivelUsuario, <EditarNegocio />)}
            />
            <Route
                path="/mi-negocio/:id/reportes"
                element={protegida(nivelVendedor, <Marcador titulo="Reportes del negocio" />)}
            />
            <Route
                path="/mi-negocio/:id/reportes/:pid"
                element={protegida(nivelVendedor, <Marcador titulo="Reporte de la publicación" />)}
            />

            {/* Administrador */}
            <Route
                path="/admin/publicacion/:id"
                element={protegida(nivelAdministrador, <DetallePublicacionAdministrador />)}
            />
            <Route
                path="/admin/negocio/:id"
                element={protegida(nivelAdministrador, <PerfilNegocioAdministrador />)}
            />
            <Route
                path="/admin/reportes/:pid"
                element={protegida(nivelAdministrador, <Marcador titulo="Reporte (administrador)" />)}
            />
            <Route
                path="/admin/:seccion"
                element={protegida(nivelAdministrador, <PanelAdministrador />)}
            />

            <Route path="*" element={<NoEncontrada />} />
        </Routes>
    )
}
