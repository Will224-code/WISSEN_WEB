//Conexion de supabase para usar en toda la aplicacion
import { createClient } from '@supabase/supabase-js'

// Obtenemos las credenciales de supabase en el archivo .env
const url = import.meta.env.VITE_SUPABASE_URL
const clave = import.meta.env.VITE_SUPABASE_ANON_KEY

// Verificamos si las credenciales existen o estan bien puestas
if (!url || !clave) {
    throw new Error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en el .env')
}

// crear una instacia con las credenciales de supabase
export const supabase = createClient(url, clave)
