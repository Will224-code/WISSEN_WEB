// Constantes que comparten páginas y componentes. Las de los servicios se exportan desde ellos.

// Roles de la tabla usuario, y el de quien no ha entrado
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

// Variantes de un comentario según quien lo ve
export const varianteComentarioNormal = 'normal'
export const varianteComentarioPropio = 'propio'
export const varianteComentarioAdministrador = 'administrador'

// Largo máximo de un comentario
export const maximoCaracteresComentario = 200

// Reportes: meses que se pueden elegir y publicaciones que salen en la gráfica de más clics
export const cantidadMesesReporte = 4
export const cantidadTopPublicaciones = 5

// Matrícula del administrador maestro, no se puede dar de baja (SUG-05)
export const matriculaAdministradorMaestro = '00000001'
