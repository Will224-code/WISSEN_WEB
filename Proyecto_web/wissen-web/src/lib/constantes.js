/////// Constantes compartidas por las paginas y los componentes ///////
// Los valores que tambien usan los servicios (por ejemplo publicacionesPorPagina)
// se exportan desde el servicio correspondiente.

// Roles que guarda la tabla usuario (y rol de quien no ha entrado)
export const rolAdministrador = 'administrador'
export const rolVisitante = 'visitante'

// Niveles que acepta RutaProtegida
export const nivelVisitante = 'visitante'
export const nivelUsuario = 'usuario'
export const nivelVendedor = 'vendedor'
export const nivelAdministrador = 'administrador'

// Orden de los comentarios
export const ordenComentariosRecientes = 'recientes'
export const ordenComentariosAntiguos = 'antiguos'

// Variantes de un comentario segun quien lo ve
export const varianteComentarioNormal = 'normal'
export const varianteComentarioPropio = 'propio'
export const varianteComentarioAdministrador = 'administrador'

// Matricula del administrador maestro: no se puede dar de baja (SUG-05)
export const matriculaAdministradorMaestro = '00000001'
