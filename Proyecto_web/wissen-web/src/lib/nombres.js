/////// Nombres de personas ///////

// "Nombre Apellido Paterno", sin huecos si falta alguno. Texto vacio si no hay persona.
export function obtenerNombreCorto(persona) {
    return [persona?.nombre, persona?.apellido_paterno].filter(Boolean).join(' ')
}

// "Nombre Apellido Paterno Apellido Materno", sin huecos si falta alguno. Texto vacio si no hay persona.
export function obtenerNombreCompleto(persona) {
    return [persona?.nombre, persona?.apellido_paterno, persona?.apellido_materno].filter(Boolean).join(' ')
}
