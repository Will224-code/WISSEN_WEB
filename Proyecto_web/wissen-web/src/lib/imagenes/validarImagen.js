// Configuración

// Tipos de archivo que se aceptan (ADR-004)
const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp']

// Acepta solo imágenes JPEG, PNG o WebP.
export function esImagenPermitida(archivo) {
    if (!archivo) {
        return false
    }

    return tiposPermitidos.includes(archivo.type)
}
