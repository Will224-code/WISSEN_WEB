import { useEffect, useId, useRef, useState } from 'react'
import Icono from './Icono'
import '../styles/piezas/menu-opciones.css'

// Botón ⋮ que abre un menú flotante. Se cierra al pulsar fuera o con Escape.
// opciones: [{ etiqueta, alPulsar, peligro }]
export default function MenuOpciones({ opciones, etiqueta = 'Opciones' }) {
  const [abierto, setAbierto] = useState(false)
  const contenedor = useRef(null)
  const idMenu = useId()

  useEffect(() => {
    if (!abierto) return undefined

    function alPulsarFuera(evento) {
      if (!contenedor.current?.contains(evento.target)) setAbierto(false)
    }
    function alTeclear(evento) {
      if (evento.key === 'Escape') setAbierto(false)
    }
    document.addEventListener('mousedown', alPulsarFuera)
    document.addEventListener('keydown', alTeclear)
    return () => {
      document.removeEventListener('mousedown', alPulsarFuera)
      document.removeEventListener('keydown', alTeclear)
    }
  }, [abierto])

  return (
    <div className="menu-opciones" ref={contenedor}>
      <button
        type="button"
        className="menu-opciones__boton"
        aria-label={etiqueta}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls={abierto ? idMenu : undefined}
        onClick={() => setAbierto((valor) => !valor)}
      >
        <Icono nombre="opciones" />
      </button>
      {abierto && (
        <ul className="menu-opciones__lista" id={idMenu} role="menu">
          {opciones.map((opcion) => (
            <li key={opcion.etiqueta} role="none">
              <button
                type="button"
                role="menuitem"
                className={['menu-opciones__opcion', opcion.peligro && 'es-peligro'].filter(Boolean).join(' ')}
                onClick={() => {
                  setAbierto(false)
                  opcion.alPulsar?.()
                }}
              >
                {opcion.etiqueta}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
