import { enlaceWhatsApp } from '../lib/whatsapp'
import Icono from './Icono'
import '../styles/piezas/contacto-vendedor.css'

const REDES = ['facebook', 'instagram', 'twitter']
const NOMBRE_RED = { facebook: 'Facebook', instagram: 'Instagram', twitter: 'Twitter' }

// Teléfono del negocio con enlace a WhatsApp y sus redes sociales
// (solo el primer enlace de cada red, decisión 9.1).
// alPulsarWhatsApp: opcional, para contar el clic en los reportes
export default function ContactoVendedor({ telefono, redes = [], alPulsarWhatsApp }) {
  const enlace = enlaceWhatsApp(telefono)
  const primeraDeCadaRed = REDES.map((red) => redes.find((r) => r.red?.toLowerCase() === red && r.enlace)).filter(Boolean)

  return (
    <div className="contacto-vendedor">
      <div className="contacto-vendedor__fila">
        <span className="contacto-vendedor__icono">
          <Icono nombre="telefono" />
        </span>
        <div>
          <div className="contacto-vendedor__nota">Contacto del vendedor · pulsa para abrir WhatsApp</div>
          {enlace ? (
            <a className="contacto-vendedor__whatsapp" href={enlace} target="_blank" rel="noreferrer" onClick={alPulsarWhatsApp}>
              {telefono}
            </a>
          ) : (
            <span className="contacto-vendedor__vacio">Sin teléfono</span>
          )}
        </div>
      </div>

      {primeraDeCadaRed.length > 0 && (
        <div className="contacto-vendedor__redes">
          {primeraDeCadaRed.map((r) => (
            <a key={r.red} className="contacto-vendedor__red" href={r.enlace} target="_blank" rel="noreferrer">
              <Icono nombre="enlace" tamano="chico" />
              {NOMBRE_RED[r.red.toLowerCase()]}
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
