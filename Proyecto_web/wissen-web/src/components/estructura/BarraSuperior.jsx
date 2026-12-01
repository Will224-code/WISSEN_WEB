import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import Avatar from '../Avatar'
import Boton from '../Boton'
import Icono from '../Icono'
import Marca from './Marca.jsx'
import Pestanas from './Pestanas.jsx'
import '../../styles/piezas/barra-superior.css'

const PESTANAS_CATALOGO = [
  { id: 'catalogo', etiqueta: 'Catálogo' },
  { id: 'negocios', etiqueta: 'Negocios' },
]
const RUTAS_CATALOGO = { catalogo: '/', negocios: '/negocios' }

// variante: catalogo (marca + pestañas + sesión) | detalle (Volver + logo + sesión) | perfil (logo + «Mi perfil» + avatar)
// activa (solo catalogo): 'catalogo' | 'negocios'
export default function BarraSuperior({ variante = 'catalogo', activa = 'catalogo' }) {
  const navegar = useNavigate()
  const { usuario, rol } = useAuth()
  const fotoUsuario = usuario?.foto_perfil || undefined

  const sesion = usuario ? (
    <div className="barra-superior__sesion">
      {rol === 'administrador' && variante === 'catalogo' && (
        <Boton variante="opciones" chico onClick={() => navegar('/admin/publicaciones')}>
          Ver panel de administrador
        </Boton>
      )}
      <button type="button" className="barra-superior__enlace" onClick={() => navegar('/perfil')}>
        Mi perfil
      </button>
      <Avatar foto={fotoUsuario} alPulsar={() => navegar('/perfil')} etiqueta="Mi perfil" />
    </div>
  ) : (
    <Boton variante="contorno" chico onClick={() => navegar('/entrar')}>
      Iniciar sesión
    </Boton>
  )

  const marca = (
    <button
      type="button"
      className="barra-superior__marca"
      onClick={() => navegar('/')}
      aria-label="Wissen, ir al catálogo"
    >
      <Marca />
    </button>
  )

  if (variante === 'detalle') {
    return (
      <header className="barra-superior">
        <button type="button" className="barra-superior__enlace" onClick={() => navegar(-1)}>
          <Icono nombre="atras" /> Volver
        </button>
        {marca}
        {sesion}
      </header>
    )
  }

  if (variante === 'perfil') {
    return (
      <header className="barra-superior">
        {marca}
        <span className="barra-superior__titulo">Mi perfil</span>
        <Avatar foto={fotoUsuario} />
      </header>
    )
  }

  return (
    <header className="barra-superior">
      {marca}
      <div className="barra-superior__pestanas">
        <Pestanas
          pestanas={PESTANAS_CATALOGO}
          activa={activa}
          alElegir={(id) => navegar(RUTAS_CATALOGO[id])}
          etiqueta="Secciones del catálogo"
        />
      </div>
      {sesion}
    </header>
  )
}
