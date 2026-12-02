// Nombres de personas

// Nombre y apellido paterno, sin huecos. Vacío si no hay persona.
export function obtenerNombreCorto(persona) {
    return [persona?.nombre, persona?.apellido_paterno].filter(Boolean).join(' ')
}

// Nombre y los dos apellidos, sin huecos. Vacío si no hay persona.
export function obtenerNombreCompleto(persona) {
    return [persona?.nombre, persona?.apellido_paterno, persona?.apellido_materno].filter(Boolean).join(' ')
}
