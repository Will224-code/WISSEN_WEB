// Configuración

// La URL pública de Storage tiene la forma https://xxx.supabase.co/storage/v1/object/public/<bucket>/<ruta>
const separadorUrlPublica = '/object/public/'

// Ruta donde se guarda una imagen: <id del usuario>/<nombre único>.webp
// La carpeta lleva el id del usuario para que Storage deje escribir a cada quien solo en la suya.
export function crearRutaImagen(idUsuario) {
    return `${idUsuario}/${crypto.randomUUID()}.webp`
}

// Separa una URL pública en bucket y ruta. Devuelve null si no tiene la forma esperada.
export function separarUrlImagen(urlImagen) {
    if (!urlImagen) {
        return null
    }

    const posicion = urlImagen.indexOf(separadorUrlPublica)
    if (posicion === -1) {
        return null
    }

    // Lo que queda después del separador es <bucket>/<ruta>
    const bucketYRuta = urlImagen.slice(posicion + separadorUrlPublica.length)
    const primeraDiagonal = bucketYRuta.indexOf('/')
    if (primeraDiagonal === -1) {
        return null
    }

    return {
        bucket: bucketYRuta.slice(0, primeraDiagonal),
        ruta: bucketYRuta.slice(primeraDiagonal + 1),
    }
}
