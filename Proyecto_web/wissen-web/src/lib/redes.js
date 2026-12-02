// Solo el primer enlace de cada red (decisión 9.1), en orden Facebook, Instagram, Twitter.
// redes: lista de red_social_negocio ({ red, enlace })
export function primeraDeCadaRed(redes = []) {
    return ['facebook', 'instagram', 'twitter']
        .map((red) =>
            (redes ?? []).find((redNegocio) => String(redNegocio.red).toLowerCase() === red && redNegocio.enlace),
        )
        .filter(Boolean)
}

/////// Redes sociales que se pueden editar en un negocio ///////
export const redesDisponibles = [
    { red: 'facebook', nombre: 'Facebook' },
    { red: 'instagram', nombre: 'Instagram' },
    { red: 'twitter', nombre: 'Twitter' },
]

// Los enlaces que ya tiene cada red; si no tiene ninguno, queda un campo vacio para escribir.
// Devuelve { facebook: [...], instagram: [...], twitter: [...] }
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

// Solo los enlaces escritos; cada uno es una fila de red social: [{ red, enlace }]
export function armarRedesSociales(enlacesPorRed) {
    return redesDisponibles.flatMap(({ red }) =>
        enlacesPorRed[red]
            .map((enlace) => enlace.trim())
            .filter(Boolean)
            .map((enlace) => ({ red, enlace })),
    )
}
