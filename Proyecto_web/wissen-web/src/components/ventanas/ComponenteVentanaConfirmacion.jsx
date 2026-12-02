import { useState } from 'react'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteVentanaBase from './ComponenteVentanaBase'

// Ventana para confirmar una acción. La ventana no se cierra mientras se envía.
// alConfirmar puede ser async: mientras espera, los botones quedan desactivados.
// contenido: algo extra entre el texto y los botones (un Campo, una Alerta)
export default function ComponenteVentanaConfirmacion({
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
        <ComponenteVentanaBase
            icono={icono}
            tono={tono}
            titulo={titulo}
            texto={texto}
            contenido={contenido}
            alCerrar={enviando ? undefined : alCancelar}
        >
            <ComponenteBotonGeneral variante={peligro ? 'peligro' : 'primario'} onClick={confirmar} disabled={enviando}>
                {enviando ? 'Guardando…' : textoConfirmar}
            </ComponenteBotonGeneral>
            <ComponenteBotonGeneral variante="contorno" onClick={alCancelar} disabled={enviando}>
                {textoCancelar}
            </ComponenteBotonGeneral>
        </ComponenteVentanaBase>
    )
}
