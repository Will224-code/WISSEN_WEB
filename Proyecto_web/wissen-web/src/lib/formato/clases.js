// Junta nombres de clases CSS separados por un espacio e ignora lo que no sea texto (false, null, undefined).
// armarClases(['boton', esChico && 'boton--chico', className]) → 'boton boton--chico'
export function armarClases(listaClases) {
    const clasesConValor = []

    for (const clase of listaClases) {
        if (clase) {
            clasesConValor.push(clase)
        }
    }

    return clasesConValor.join(' ')
}
