import { Route, Routes } from 'react-router-dom'
import Catalogo from '../pages/Catalogo'
import ConfiguracionNegocio from '../pages/ConfiguracionNegocio'
import DetallePublicacion from '../pages/DetallePublicacion'
import IniciarSesion from '../pages/IniciarSesion'
import ListadoNegocios from '../pages/ListadoNegocios'
import Marcador from '../pages/Marcador'
import NoEncontrada from '../pages/NoEncontrada'
import PanelAdministrador from '../pages/admin/PanelAdministrador'
import PerfilNegocio from '../pages/PerfilNegocio'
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
      <Route path="/perfil" element={protegida('usuario', <Marcador titulo="Mi perfil" conSalir />)} />
      <Route path="/perfil/editar" element={protegida('usuario', <Marcador titulo="Editar perfil" />)} />
      <Route path="/negocio/nuevo" element={protegida('usuario', <Marcador titulo="Añadir negocio" />)} />
      <Route
        path="/mi-negocio/:id/entrar"
        element={protegida('usuario', <Marcador titulo="Ingreso al negocio" />)}
      />

      {/* Vendedor (negocio abierto) */}
      <Route path="/mi-negocio/:id" element={protegida('vendedor', <Marcador titulo="Panel del negocio" />)} />
      <Route
        path="/mi-negocio/:id/publicacion/:pid"
        element={protegida('vendedor', <Marcador titulo="Publicación del negocio" />)}
      />
      <Route
        path="/mi-negocio/:id/publicar"
        element={protegida('vendedor', <Marcador titulo="Nueva publicación" />)}
      />
      <Route
        path="/mi-negocio/:id/publicacion/:pid/editar"
        element={protegida('vendedor', <Marcador titulo="Editar publicación" />)}
      />
      <Route
        path="/mi-negocio/:id/configuracion"
        element={protegida('vendedor', <ConfiguracionNegocio />)}
      />
      <Route
        path="/mi-negocio/:id/configuracion/editar"
        element={protegida('vendedor', <Marcador titulo="Editar negocio" />)}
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
        element={protegida('administrador', <Marcador titulo="Publicación (administrador)" />)}
      />
      <Route
        path="/admin/negocio/:id"
        element={protegida('administrador', <Marcador titulo="Negocio (administrador)" />)}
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
