// Solo el primer enlace de cada red (decisión 9.1), en orden Facebook, Instagram, Twitter.
// redes: lista de red_social_negocio ({ red, enlace })
export function primeraDeCadaRed(redes = []) {
    return ['facebook', 'instagram', 'twitter']
        .map((red) => (redes ?? []).find((r) => String(r.red).toLowerCase() === red && r.enlace))
        .filter(Boolean)
}
