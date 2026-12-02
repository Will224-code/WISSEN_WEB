// Solo el primer enlace de cada red (decisión 9.1), en orden Facebook, Instagram, Twitter.
// redes: lista de red_social_negocio ({ red, enlace })
export function primeraDeCadaRed(redes = []) {
    return ['facebook', 'instagram', 'twitter']
        .map((red) => (redes ?? []).find((redNegocio) => String(redNegocio.red).toLowerCase() === red && redNegocio.enlace))
        .filter(Boolean)
}
