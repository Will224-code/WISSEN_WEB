// Da formato de pesos a un precio: $120 si es entero, $120.50 si tiene centavos.
// Si el valor no es un número, devuelve texto vacío.
const formatoEntero = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
})

const formatoDecimal = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
})

export function formatearPrecio(valor) {
    // Sin valor no hay nada que mostrar (Number('') daría 0, por eso se revisa antes)
    if (valor === null || valor === undefined || valor === '') {
        return ''
    }

    const numero = Number(valor)
    if (!Number.isFinite(numero)) {
        return ''
    }

    if (Number.isInteger(numero)) {
        return formatoEntero.format(numero)
    }

    return formatoDecimal.format(numero)
}
