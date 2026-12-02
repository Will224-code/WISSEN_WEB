// Nombres de personas

// Junta los textos que sí tienen valor, separados por un espacio
export function unirTextos(listaTextos) {
    const textosConValor = []

    for (const texto of listaTextos) {
        if (texto) {
            textosConValor.push(texto)
        }
    }

    return textosConValor.join(' ')
}

// Nombre y apellido paterno, sin huecos. Vacío si no hay persona.
export function obtenerNombreCorto(persona) {
    if (!persona) {
        return ''
    }

    return unirTextos([persona.nombre, persona.apellido_paterno])
}

// Nombre y los dos apellidos, sin huecos. Vacío si no hay persona.
export function obtenerNombreCompleto(persona) {
    if (!persona) {
        return ''
    }

    return unirTextos([persona.nombre, persona.apellido_paterno, persona.apellido_materno])
}
