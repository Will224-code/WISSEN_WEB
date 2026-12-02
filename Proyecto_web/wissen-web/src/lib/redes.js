// Primer enlace de cada red (Facebook, Instagram, Twitter), en ese orden.
export function primeraDeCadaRed(redes = []) {
    return ['facebook', 'instagram', 'twitter']
        .map((red) =>
            (redes ?? []).find((redNegocio) => String(redNegocio.red).toLowerCase() === red && redNegocio.enlace),
        )
        .filter(Boolean)
}

// Redes que se pueden editar en un negocio
export const redesDisponibles = [
    { red: 'facebook', nombre: 'Facebook' },
    { red: 'instagram', nombre: 'Instagram' },
    { red: 'twitter', nombre: 'Twitter' },
]

// Enlaces de cada red. Si no tiene ninguno deja un campo vacío para escribir.
export function crearEnlacesIniciales(redesGuardadas = []) {
    const enlacesPorRed = {}
    for (const { red } of redesDisponibles) {
        const enlaces = redesGuardadas
            .filter((redGuardada) => redGuardada.red?.toLowerCase() === red && redGuardada.enlace)
            .map((redGuardada) => redGuardada.enlace)
        enlacesPorRed[red] = enlaces.length > 0 ? enlaces : ['']
    }
    return enlacesPorRed
}

// Solo los enlaces escritos, uno por fila de red social
export function armarRedesSociales(enlacesPorRed) {
    return redesDisponibles.flatMap(({ red }) =>
        enlacesPorRed[red]
            .map((enlace) => enlace.trim())
            .filter(Boolean)
            .map((enlace) => ({ red, enlace })),
    )
}
