import { useNavigate } from 'react-router-dom'
import Icono from '../Icono'
import Marca from './Marca.jsx'
import Pestanas from './Pestanas.jsx'
import '../../styles/piezas/admin/barra-administrador.css'

// variante: panel (marca + «Modo administrador» + pestañas + «Salir del panel»)
//         | detalle (Volver + título + «Salir del panel»)
// pestanas: [{ id, etiqueta, contador? }] · activa: id · alElegir(id)  (solo panel)
// titulo · alVolver (solo detalle; por defecto vuelve a la página anterior)
export default function BarraAdministrador({
  variante = 'panel',
  pestanas = [],
  activa,
  alElegir,
  titulo = 'Modo administrador',
  alVolver,
}) {
  const navegar = useNavigate()

  const salir = (
    <button type="button" className="barra-administrador__enlace" onClick={() => navegar('/')}>
      <Icono nombre="salir" /> Salir del panel
    </button>
  )

  if (variante === 'detalle') {
    return (
      <header className="barra-administrador">
        <div className="barra-administrador__fila">
          <button
            type="button"
            className="barra-administrador__enlace"
            onClick={() => (alVolver ? alVolver() : navegar(-1))}
          >
            <Icono nombre="atras" /> Volver
          </button>
          <span className="barra-administrador__modo">{titulo}</span>
          {salir}
        </div>
      </header>
    )
  }

  return (
    <header className="barra-administrador">
      <div className="barra-administrador__fila">
        <Marca />
        <span className="barra-administrador__modo">Modo administrador</span>
        {salir}
      </div>
      <Pestanas
        variante="administrador"
        pestanas={pestanas}
        activa={activa}
        alElegir={alElegir}
        etiqueta="Secciones del panel de administrador"
      />
    </header>
  )
}
