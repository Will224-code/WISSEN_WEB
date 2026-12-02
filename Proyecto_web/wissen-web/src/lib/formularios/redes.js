// Redes que se pueden editar en un negocio
export const redesDisponibles = [
    { red: 'facebook', nombre: 'Facebook' },
    { red: 'instagram', nombre: 'Instagram' },
    { red: 'twitter', nombre: 'Twitter' },
]

// Un enlace de red social solo es válido si empieza con https:// o http://.
// Así se evita guardar o mostrar cosas como [javascript:...] o un enlace sin protocolo.
export function esEnlaceSeguro(enlace) {
    try {
        const url = new URL(enlace)
        return url.protocol === 'https:' || url.protocol === 'http:'
    } catch {
        // new URL lanza un error si el texto no es un enlace
        return false
    }
}

// Primer enlace válido de cada red (Facebook, Instagram, Twitter), en ese orden.
export function primeraDeCadaRed(redes) {
    const redesDelNegocio = redes || []
    const primerasRedes = []

    for (const redDisponible of redesDisponibles) {
        for (const redNegocio of redesDelNegocio) {
            const esLaMismaRed = String(redNegocio.red).toLowerCase() === redDisponible.red

            if (esLaMismaRed && redNegocio.enlace && esEnlaceSeguro(redNegocio.enlace)) {
                primerasRedes.push(redNegocio)
                // Ya se encontró la de esta red, se sigue con la siguiente red
                break
            }
        }
    }

    return primerasRedes
}

// Enlaces de cada red. Si no tiene ninguno deja un campo vacío para escribir.
export function crearEnlacesIniciales(redesGuardadas) {
    const redesDelNegocio = redesGuardadas || []
    const enlacesPorRed = {}

    for (const redDisponible of redesDisponibles) {
        const enlaces = []

        for (const redGuardada of redesDelNegocio) {
            const esLaMismaRed = redGuardada.red && redGuardada.red.toLowerCase() === redDisponible.red

            if (esLaMismaRed && redGuardada.enlace) {
                enlaces.push(redGuardada.enlace)
            }
        }

        if (enlaces.length === 0) {
            enlaces.push('')
        }

        enlacesPorRed[redDisponible.red] = enlaces
    }

    return enlacesPorRed
}

// Solo los enlaces escritos, uno por fila de red social
export function armarRedesSociales(enlacesPorRed) {
    const redesSociales = []

    for (const redDisponible of redesDisponibles) {
        for (const enlace of enlacesPorRed[redDisponible.red]) {
            const enlaceLimpio = enlace.trim()

            if (enlaceLimpio !== '') {
                redesSociales.push({ red: redDisponible.red, enlace: enlaceLimpio })
            }
        }
    }

    return redesSociales
}
