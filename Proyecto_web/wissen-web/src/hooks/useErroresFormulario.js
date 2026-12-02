import { useState } from 'react'

// Guarda el error de un formulario y el campo que se marca como inválido.
export function useErroresFormulario() {
    const [mensajeError, setMensajeError] = useState('')
    const [campoConError, setCampoConError] = useState('')

    function marcarError(textoError, campo = '') {
        setMensajeError(textoError)
        setCampoConError(campo)
    }

    function limpiarErrores() {
        marcarError('', '')
    }

    function obtenerAriaInvalido(campo) {
        return campoConError === campo ? 'true' : undefined
    }

    return { mensajeError, campoConError, marcarError, limpiarErrores, obtenerAriaInvalido }
}
