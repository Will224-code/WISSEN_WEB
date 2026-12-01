/////// Codigos de error de la base de datos ///////
// Son los codigos que devuelve Supabase cuando una consulta falla.

// 23505 = el valor ya existe (una columna unica se repite)
export const codigoValorRepetido = '23505'

// PGRST116 = la consulta no encontro ninguna fila que se pueda ver o modificar
// (no existe, o no hay permiso)
export const codigoSinFilaEncontrada = 'PGRST116'


// Codigos propios del proyecto que lanzan las funciones de Supabase (error.code)
export const codigoSesionNoIniciada = 'WS001'        // no hay sesion iniciada
export const codigoContrasenaNegocioIncorrecta = 'WS002' // contrasena del negocio incorrecta (o no es el dueno)
export const codigoNoEsAdministrador = 'WS003'       // quien lo pide no es administrador
export const codigoMatriculaNoExiste = 'WS004'       // no existe un usuario con esa matricula
export const codigoYaEsAdministrador = 'WS005'       // ese usuario ya es administrador
export const codigoCategoriaNoExiste = 'WS006'       // la categoria no existe


/////// Traducir el codigo de una funcion de la base de datos a un codigo de mensaje ///////
// Ejemplo: traducirCodigoFuncion(error, { WS002: 'NEG-02' }) → 'NEG-02' (o null si no esta en la tabla)
export function traducirCodigoFuncion(errorSupabase, tablaCodigos) {

    if (!errorSupabase || !errorSupabase.code) {
        return null
    }

    return tablaCodigos[errorSupabase.code] || null
}


/////// Buscar un codigo de mensaje dentro del error de una funcion de la base de datos ///////
// Las funciones de Supabase (rpc) lanzan el codigo como mensaje: raise exception 'NEG-02'
// Ejemplo: buscarCodigoMensaje(error, ['NEG-02', 'SIS-04']) → 'NEG-02' (o null si no hay ninguno)
export function buscarCodigoMensaje(errorSupabase, codigosPosibles) {

    if (!errorSupabase || !errorSupabase.message) {
        return null
    }

    for (const codigo of codigosPosibles) {
        if (errorSupabase.message.includes(codigo)) {
            return codigo
        }
    }

    return null
}
