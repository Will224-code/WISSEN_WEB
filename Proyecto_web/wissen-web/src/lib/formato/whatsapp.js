// Arma el enlace de WhatsApp de un teléfono: https://wa.me/<solo dígitos>.
// Si el número tiene 10 dígitos (número de México sin lada de país), se le agrega el 52.
export function enlaceWhatsApp(telefono) {
    if (telefono === null || telefono === undefined) {
        return ''
    }

    // \D es cualquier caracter que no sea un dígito: espacios, guiones, paréntesis, +
    const soloDigitos = String(telefono).replace(/\D/g, '')
    if (soloDigitos === '') {
        return ''
    }

    let numeroConPais = soloDigitos
    if (soloDigitos.length === 10) {
        numeroConPais = '52' + soloDigitos
    }

    return `https://wa.me/${numeroConPais}`
}
