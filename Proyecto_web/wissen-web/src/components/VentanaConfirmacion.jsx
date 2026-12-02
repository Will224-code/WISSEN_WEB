import { useState } from 'react'
import Boton from './Boton'
import Ventana from './Ventana'

// Ventana para confirmar una acción. La ventana no se cierra mientras se envía.
// alConfirmar puede ser async: mientras espera, los botones quedan desactivados.
// contenido: algo extra entre el texto y los botones (un Campo, una Alerta)
export default function VentanaConfirmacion({
    icono = 'alerta',
    tono = 'rojo',
    titulo,
    texto,
    textoConfirmar = 'Confirmar',
    textoCancelar = 'Cancelar',
    peligro = false,
    alConfirmar,
    alCancelar,
    contenido,
}) {
    const [enviando, setEnviando] = useState(false)

    async function confirmar() {
        setEnviando(true)
        try {
            await alConfirmar?.()
        } finally {
            setEnviando(false)
        }
    }

    return (
        <Ventana
            icono={icono}
            tono={tono}
            titulo={titulo}
            texto={texto}
            contenido={contenido}
            alCerrar={enviando ? undefined : alCancelar}
        >
            <Boton variante={peligro ? 'peligro' : 'primario'} onClick={confirmar} disabled={enviando}>
                {enviando ? 'Guardando…' : textoConfirmar}
            </Boton>
            <Boton variante="contorno" onClick={alCancelar} disabled={enviando}>
                {textoCancelar}
            </Boton>
        </Ventana>
    )
}
