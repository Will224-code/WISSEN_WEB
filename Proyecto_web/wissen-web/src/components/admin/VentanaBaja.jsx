import { useState } from 'react'
import Alerta from '../Alerta'
import VentanaConfirmacion from '../VentanaConfirmacion'

// Confirmación de una baja del administrador (ventana 35). Siempre en tono rojo.
// ejecutar() es async y devuelve { error }. Si falla, el error sale dentro de la ventana;
// si sale bien, se llama alTerminar() (quien la usa cierra, recarga y muestra el aviso).
export default function VentanaBaja({ titulo, texto, textoConfirmar = 'Dar de baja', ejecutar, alTerminar, alCancelar }) {
  const [error, setError] = useState('')

  async function confirmar() {
    setError('')
    const { error: errorBaja } = await ejecutar()
    if (errorBaja) {
      setError(errorBaja)
      return
    }
    alTerminar?.()
  }

  return (
    <VentanaConfirmacion
      icono="basura"
      tono="rojo"
      peligro
      titulo={titulo}
      texto={texto}
      textoConfirmar={textoConfirmar}
      alConfirmar={confirmar}
      alCancelar={alCancelar}
      contenido={error ? <Alerta mensaje={error} /> : null}
    />
  )
}
