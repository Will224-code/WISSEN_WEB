// Matrícula del administrador maestro: no se puede dar de baja (SUG-05)
export const MATRICULA_MAESTRO = '00000001'

// «Nombre Apellido Paterno Apellido Materno», sin huecos si falta alguno
export function nombreCompleto(usuario) {
    return [usuario.nombre, usuario.apellido_paterno, usuario.apellido_materno].filter(Boolean).join(' ')
}
