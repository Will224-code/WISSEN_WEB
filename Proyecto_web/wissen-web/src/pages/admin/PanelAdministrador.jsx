import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Aviso from '../../components/Aviso'
import BarraAdministrador from '../../components/estructura/BarraAdministrador'
import Pagina from '../../components/estructura/Pagina'
import { obtenerMensaje } from '../../lib/mensajes'
import NoEncontrada from '../NoEncontrada'
import SeccionAdministradores from './secciones/SeccionAdministradores'
import SeccionBitacora from './secciones/SeccionBitacora'
import SeccionCategorias from './secciones/SeccionCategorias'
import SeccionNegocios from './secciones/SeccionNegocios'
import SeccionPublicaciones from './secciones/SeccionPublicaciones'
import SeccionUsuarios from './secciones/SeccionUsuarios'
import '../../styles/paginas/admin/panel-administrador.css'

// Secciones del panel (sin «Reportes», recortada). `contador`: solo si la lista se carga completa.
const SECCIONES = [
  { id: 'publicaciones', etiqueta: 'Publicaciones', Componente: SeccionPublicaciones, contador: false },
  { id: 'negocios', etiqueta: 'Negocios', Componente: SeccionNegocios, contador: true },
  { id: 'usuarios', etiqueta: 'Usuarios', Componente: SeccionUsuarios, contador: true },
  { id: 'categorias', etiqueta: 'Categorías', Componente: SeccionCategorias, contador: true },
  { id: 'administradores', etiqueta: 'Administradores', Componente: SeccionAdministradores, contador: true },
  { id: 'bitacora', etiqueta: 'Bitácora', Componente: SeccionBitacora, contador: true },
]

// Pantallas 29–34 · /admin/:seccion · solo administrador (RutaProtegida)
export default function PanelAdministrador() {
  const navegar = useNavigate()
  const { seccion } = useParams()
  const [contadores, setContadores] = useState({})
  const [aviso, setAviso] = useState('')

  const actual = SECCIONES.find((s) => s.id === seccion)

  const alAvisar = useCallback((codigo, datos) => setAviso(obtenerMensaje(codigo, datos)), [])
  const alContar = useCallback(
    (cantidad) => setContadores((anteriores) => ({ ...anteriores, [seccion]: cantidad })),
    [seccion],
  )

  // Sección desconocida
  if (!actual) return <NoEncontrada />

  const pestanas = SECCIONES.map((s) => ({
    id: s.id,
    etiqueta: s.etiqueta,
    contador: s.contador ? contadores[s.id] : undefined,
  }))
  const { Componente } = actual

  return (
    <>
      <BarraAdministrador
        pestanas={pestanas}
        activa={actual.id}
        alElegir={(id) => navegar(`/admin/${id}`)}
      />
      <Pagina>
        <h1 className="panel-admin__titulo">{actual.etiqueta}</h1>
        {/* key: al cambiar de sección se vuelve a cargar y se limpia el buscador */}
        <Componente key={actual.id} alAvisar={alAvisar} alContar={alContar} />
      </Pagina>
      <Aviso mensaje={aviso} alCerrar={() => setAviso('')} />
    </>
  )
}
