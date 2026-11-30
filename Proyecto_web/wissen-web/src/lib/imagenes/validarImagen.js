/////// Configuraciones ///////

// Tipos de archivo que se aceptan (ADR-004)
const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp']


/////// Validar que un archivo sea una imagen permitida ///////
// Devuelve true si el archivo es JPEG, PNG o WebP; false en cualquier otro caso.
// No habla con Supabase: solo revisa el archivo.
export function esImagenPermitida(archivo) {
    if (!archivo) {
        return false
    }

    return tiposPermitidos.includes(archivo.type)
}
