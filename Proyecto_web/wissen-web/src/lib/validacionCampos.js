import { obtenerMensaje } from './mensajes'

/////// Validacion de los campos de los formularios de perfil ///////

// Campos que solo aceptan numeros enteros
const idsCamposEnteros = ['edad', 'semestre']

// Revisa los campos en el orden de la lista y devuelve el primer problema, o null si todo esta bien.
// listaCampos: [{ id, nombre }] en el orden del formulario
// valores: { [id]: texto escrito }
// Devuelve { textoError, idCampo }:
//   FRM-01  el primer campo que falte
//   FRM-02  edad y semestre deben ser numeros enteros (no 18.5 ni -3)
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
