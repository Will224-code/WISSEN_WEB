/////// Formato de fechas ///////
const formatoFechaLarga = new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
})

// Da formato a una fecha: "1 de diciembre de 2026".
// Si no hay fecha o no es valida, devuelve texto vacio.
export function formatearFecha(fecha) {
    if (!fecha) return ''
    const fechaComoDato = new Date(fecha)
    return Number.isNaN(fechaComoDato.getTime()) ? '' : formatoFechaLarga.format(fechaComoDato)
}
