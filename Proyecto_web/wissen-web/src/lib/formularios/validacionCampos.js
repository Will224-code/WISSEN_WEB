import { obtenerMensaje } from '../mensajes'

// Validación de los campos de los formularios de perfil

// Campos que solo aceptan números enteros
const idsCamposEnteros = ['edad', 'semestre']

// Revisa los campos en orden y devuelve el primer problema, o null si todo está bien.
// Falta un campo (FRM-01) o edad y semestre no son enteros (FRM-02).
export function buscarErrorCamposPerfil(listaCampos, valores) {
    // Primero se revisa que ningún campo esté vacío
    for (const campo of listaCampos) {
        const textoCampo = String(valores[campo.id]).trim()

        if (textoCampo === '') {
            return { textoError: obtenerMensaje('FRM-01', { campo: campo.nombre }), idCampo: campo.id }
        }
    }

    // Después se revisa que edad y semestre sean números enteros (^\d+$ = solo dígitos)
    for (const campo of listaCampos) {
        const textoCampo = String(valores[campo.id]).trim()
        const debeSerEntero = idsCamposEnteros.includes(campo.id)

        if (debeSerEntero && !/^\d+$/.test(textoCampo)) {
            return { textoError: obtenerMensaje('FRM-02', { campo: campo.nombre }), idCampo: campo.id }
        }
    }

    return null
}
