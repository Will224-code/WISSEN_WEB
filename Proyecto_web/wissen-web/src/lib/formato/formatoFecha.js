// Formato de fechas
const formatoFechaLarga = new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
})

// Da formato a una fecha, por ejemplo [1 de diciembre de 2026]. Devuelve texto vacío si no es válida.
export function formatearFecha(fecha) {
    if (!fecha) {
        return ''
    }

    const fechaComoDato = new Date(fecha)

    // Si la fecha no se pudo leer, getTime() devuelve NaN
    if (Number.isNaN(fechaComoDato.getTime())) {
        return ''
    }

    return formatoFechaLarga.format(fechaComoDato)
}
