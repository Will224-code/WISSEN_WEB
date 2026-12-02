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


// Rutas de la sección 3 del documento de desarrollo.
// Las páginas que aún no existen usan <Marcador /> (temporal).
function protegida(nivel, elemento) {
    return <RutaProtegida nivel={nivel}>{elemento}</RutaProtegida>
}

export default function AppRutas() {
    return (
        <Routes>
            {/* Solo visitante */}
            <Route path="/entrar" element={protegida('visitante', <IniciarSesion />)} />
            <Route path="/registro" element={protegida('visitante', <Registro />)} />

            {/* Todos */}
            <Route path="/" element={<Catalogo />} />
            <Route path="/publicacion/:id" element={<DetallePublicacion />} />
            <Route path="/negocios" element={<ListadoNegocios />} />
            <Route path="/negocio/:id" element={<PerfilNegocio />} />

            {/* Usuario con sesión */}
            <Route path="/perfil" element={protegida('usuario', <MiPerfil />)} />
            <Route path="/perfil/editar" element={protegida('usuario', <EditarPerfil />)} />
            <Route path="/negocio/nuevo" element={protegida('usuario', <AnadirNegocio />)} />
            <Route
                path="/mi-negocio/:id/entrar"
                element={protegida('usuario', <IngresoNegocio />)}
            />

            {/* Vendedor (negocio abierto). Nivel 'usuario': cada página comprueba el negocio abierto
                    con useNegocioAbierto y, si no coincide (p. ej. al recargar), manda a /entrar del negocio. */}
            <Route path="/mi-negocio/:id" element={protegida('usuario', <PanelNegocio />)} />
            <Route
                path="/mi-negocio/:id/publicacion/:pid"
                element={protegida('usuario', <DetallePublicacionNegocio />)}
            />
            <Route
                path="/mi-negocio/:id/publicar"
                element={protegida('usuario', <FormularioPublicacion />)}
            />
            <Route
                path="/mi-negocio/:id/publicacion/:pid/editar"
                element={protegida('usuario', <FormularioPublicacion modo="editar" />)}
            />
            <Route
                path="/mi-negocio/:id/configuracion"
                element={protegida('usuario', <ConfiguracionNegocio />)}
            />
            <Route
                path="/mi-negocio/:id/configuracion/editar"
                element={protegida('usuario', <EditarNegocio />)}
            />
            <Route
                path="/mi-negocio/:id/reportes"
                element={protegida('vendedor', <Marcador titulo="Reportes del negocio" />)}
            />
            <Route
                path="/mi-negocio/:id/reportes/:pid"
                element={protegida('vendedor', <Marcador titulo="Reporte de la publicación" />)}
            />

            {/* Administrador */}
            <Route
                path="/admin/publicacion/:id"
                element={protegida('administrador', <DetallePublicacionAdministrador />)}
            />
            <Route
                path="/admin/negocio/:id"
                element={protegida('administrador', <PerfilNegocioAdministrador />)}
            />
            <Route
                path="/admin/reportes/:pid"
                element={protegida('administrador', <Marcador titulo="Reporte (administrador)" />)}
            />
            <Route
                path="/admin/:seccion"
                element={protegida('administrador', <PanelAdministrador />)}
            />

            <Route path="*" element={<NoEncontrada />} />
        </Routes>
    )
}
