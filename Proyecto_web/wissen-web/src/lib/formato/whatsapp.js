// Arma el enlace de WhatsApp de un teléfono: https://wa.me/<solo dígitos>.
// Si el número tiene 10 dígitos (número de México sin lada de país), se le agrega el 52.
export function enlaceWhatsApp(telefono) {
    const digitos = String(telefono ?? '').replace(/\D/g, '')
    if (!digitos) return ''
    const conPais = digitos.length === 10 ? '52' + digitos : digitos
    return `https://wa.me/${conPais}`
}
