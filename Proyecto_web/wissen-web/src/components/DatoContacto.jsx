import Icono from './Icono'
import '../styles/piezas/dato-contacto.css'

// Muestra (solo lectura) el teléfono del negocio, que es el contacto de la publicación.
export default function DatoContacto({ telefono, nota = 'El contacto se toma del teléfono del negocio' }) {
  return (
    <div className="dato-contacto">
      <span className="dato-contacto__icono">
        <Icono nombre="telefono" />
      </span>
      <span>
        <span className="dato-contacto__nota">{nota}</span>
        <strong className="dato-contacto__valor">{telefono || '—'}</strong>
      </span>
    </div>
  )
}
