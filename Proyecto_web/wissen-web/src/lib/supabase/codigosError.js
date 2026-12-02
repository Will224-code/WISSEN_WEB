// Códigos que devuelve Supabase cuando una consulta falla

// 23505: el valor ya existe en una columna única
export const codigoValorRepetido = '23505'

// PGRST116: no hay ninguna fila que se pueda ver o modificar (no existe o no hay permiso)
export const codigoSinFilaEncontrada = 'PGRST116'

// Busca un código dentro del error de una función de la base, que lanza el código como mensaje
// (raise exception NEG-02).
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
