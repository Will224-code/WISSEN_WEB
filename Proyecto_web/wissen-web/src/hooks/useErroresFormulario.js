import { useState } from 'react'

// Maneja el error de un formulario y el campo que se marca como invalido.
// Devuelve:
//   mensajeError          texto del error (vacio si no hay)
//   campoConError         nombre del campo marcado (vacio si ninguno)
//   marcarError(texto, campo)  guarda el error y marca el campo (sin campo: error general)
//   limpiarErrores()      quita el error y la marca
//   obtenerAriaInvalido(campo) 'true' si ese campo esta marcado, para aria-invalid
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
