// Cliente de Supabase para toda la aplicación
import { createClient } from '@supabase/supabase-js'

// Las credenciales salen del archivo .env
const url = import.meta.env.VITE_SUPABASE_URL
const clave = import.meta.env.VITE_SUPABASE_ANON_KEY

// Avisa si faltan o están mal puestas
if (!url || !clave) {
    throw new Error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en el .env')
}

// Crea el cliente con esas credenciales
export const supabase = createClient(url, clave)
