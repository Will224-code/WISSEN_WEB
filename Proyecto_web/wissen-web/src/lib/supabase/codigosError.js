/////// Codigos de error de la base de datos ///////
// Son los codigos que devuelve Supabase cuando una consulta falla.

// 23505 = el valor ya existe (una columna unica se repite)
export const codigoValorRepetido = '23505'

// PGRST116 = la consulta no encontro ninguna fila que se pueda ver o modificar
// (no existe, o no hay permiso)
export const codigoSinFilaEncontrada = 'PGRST116'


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
