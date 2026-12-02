import { cantidadMesesReporte } from '../constantes'

// Los meses de los reportes se manejan como texto AAAA-MM, por ejemplo '2026-12'.

const formatoMesLargo = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' })

// Mes de hoy, por ejemplo '2026-12'
export function obtenerMesActual() {
    const hoy = new Date()
    return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`
}

// Los últimos meses (el actual primero): ['2026-12', '2026-11', '2026-10', '2026-09']
export function obtenerUltimosMeses(cantidad = cantidadMesesReporte) {
    const hoy = new Date()
    const meses = []

    for (let atras = 0; atras < cantidad; atras++) {
        const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - atras, 1)
        meses.push(`${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`)
    }

    return meses
}

// '2026-11' → 'Noviembre de 2026'. Si el formato no es válido devuelve texto vacío.
export function obtenerEtiquetaMes(mes) {
    const partes = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(mes ?? '')
    if (!partes) return ''

    const texto = formatoMesLargo.format(new Date(Number(partes[1]), Number(partes[2]) - 1, 1))
    return texto.charAt(0).toUpperCase() + texto.slice(1)
}

// Cuántos días tiene el mes '2026-11' (30). Si el formato no es válido devuelve 0.
export function obtenerDiasDelMes(mes) {
    const partes = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(mes ?? '')
    if (!partes) return 0

    return new Date(Number(partes[1]), Number(partes[2]), 0).getDate()
}
