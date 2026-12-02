import { obtenerMensaje } from '../mensajes'

// Validación de los campos de los formularios de perfil

// Campos que solo aceptan números enteros
const idsCamposEnteros = ['edad', 'semestre']

// Revisa los campos en orden y devuelve el primer problema, o null si todo está bien.
// Falta un campo (FRM-01) o edad y semestre no son enteros (FRM-02).
export function buscarErrorCamposPerfil(listaCampos, valores) {
    const campoFaltante = listaCampos.find((campo) => !String(valores[campo.id]).trim())
    if (campoFaltante) {
        return { textoError: obtenerMensaje('FRM-01', { campo: campoFaltante.nombre }), idCampo: campoFaltante.id }
    }

    const campoNoEntero = listaCampos.find(
        (campo) => idsCamposEnteros.includes(campo.id) && !/^\d+$/.test(String(valores[campo.id]).trim()),
    )
    if (campoNoEntero) {
        return { textoError: obtenerMensaje('FRM-02', { campo: campoNoEntero.nombre }), idCampo: campoNoEntero.id }
    }

    return null
}
