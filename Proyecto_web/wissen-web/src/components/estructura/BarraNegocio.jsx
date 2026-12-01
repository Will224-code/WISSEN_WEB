import { useNavigate } from 'react-router-dom'
import FotoNegocio from '../FotoNegocio'
import Icono from '../Icono'
import Pestanas from './Pestanas.jsx'
import '../../styles/piezas/barra-negocio.css'

const PESTANAS = [
  { id: 'panel', etiqueta: 'Panel inicial' },
  { id: 'configuracion', etiqueta: 'Configuración' },
]

// Barra del vendedor con el negocio abierto.
// variante: panel (foto + nombre + pestañas) | detalle (Volver + nombre)
// activa: 'panel' | 'configuracion' · alVolver: función (solo detalle; por defecto va al panel)
export default function BarraNegocio({ negocio, variante = 'panel', activa = 'panel', alVolver }) {
  const navegar = useNavigate()
  const base = `/mi-negocio/${negocio.id_negocio}`

  // Al llegar a «Mi perfil» el negocio abierto se cierra (lo hace MiPerfil)
  function salirDelNegocio() {
    navegar('/perfil')
  }

  const salir = (
    <button type="button" className="barra-negocio__enlace" onClick={salirDelNegocio}>
      <Icono nombre="salir" /> Salir del negocio
    </button>
  )

  const identidad = (
    <div className="barra-negocio__identidad">
      <FotoNegocio foto={negocio.foto_negocio} tamano="chico" />
      <span className="barra-negocio__nombre">{negocio.nombre}</span>
    </div>
  )

  if (variante === 'detalle') {
    return (
      <header className="barra-negocio">
        <button
          type="button"
          className="barra-negocio__enlace"
          onClick={() => (alVolver ? alVolver() : navegar(base))}
        >
          <Icono nombre="atras" /> Volver
        </button>
        {identidad}
        {salir}
      </header>
    )
  }

  return (
    <header className="barra-negocio">
      {identidad}
      <div className="barra-negocio__pestanas">
        <Pestanas
          pestanas={PESTANAS}
          activa={activa}
          alElegir={(id) => navegar(id === 'panel' ? base : `${base}/configuracion`)}
          etiqueta="Secciones del negocio"
        />
      </div>
      {salir}
    </header>
  )
}
