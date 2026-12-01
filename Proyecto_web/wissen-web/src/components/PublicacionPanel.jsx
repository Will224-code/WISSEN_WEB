import Icono from './Icono'
import '../styles/piezas/publicacion-panel.css'

const formatoPrecio = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 })

// Ficha de una publicación en el panel del negocio (si B publica TarjetaPublicacion, se puede cambiar por esa).
export default function PublicacionPanel({ publicacion, alPulsar }) {
  const imagenes = [...(publicacion.imagen_publicacion ?? [])].sort((a, b) => a.orden - b.orden)
  const portada = imagenes[0]?.url_imagen

  return (
    <button type="button" className="publicacion-panel" onClick={alPulsar}>
      <span className="publicacion-panel__imagen">
        {portada ? <img src={portada} alt="" loading="lazy" /> : <Icono nombre="imagen" tamano="grande" />}
      </span>
      <span className="publicacion-panel__nombre">{publicacion.nombre}</span>
      <span className="publicacion-panel__precio">{formatoPrecio.format(publicacion.precio)}</span>
    </button>
  )
}
