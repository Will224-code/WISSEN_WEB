import { cantidadMesesReporte } from '../constantes'

// Los meses de los reportes se manejan como texto AAAA-MM, por ejemplo '2026-12'.

const formatoMesLargo = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' })

// Convierte una fecha en texto AAAA-MM. Los meses de un dígito llevan cero: 3 pasa a '03'.
function convertirFechaAMes(fecha) {
    const anio = fecha.getFullYear()
    // getMonth() cuenta desde 0 (enero = 0), por eso se suma 1
    const numeroMes = String(fecha.getMonth() + 1).padStart(2, '0')

    return `${anio}-${numeroMes}`
}

// Separa '2026-11' en { anio: 2026, numeroMes: 11 }. Devuelve null si el formato no es válido.
function leerMes(mes) {
    if (!mes) {
        return null
    }

    // 4 dígitos, un guion y un mes del 01 al 12
    const partes = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(mes)
    if (!partes) {
        return null
    }

    return { anio: Number(partes[1]), numeroMes: Number(partes[2]) }
}

// Mes de hoy, por ejemplo '2026-12'
export function obtenerMesActual() {
    return convertirFechaAMes(new Date())
}

// Los últimos meses (el actual primero): ['2026-12', '2026-11', '2026-10', '2026-09']
export function obtenerUltimosMeses(cantidad = cantidadMesesReporte) {
    const hoy = new Date()
    const meses = []

    for (let mesesAtras = 0; mesesAtras < cantidad; mesesAtras++) {
        // JavaScript acomoda solo los meses negativos: el mes -1 de 2026 es diciembre de 2025
        const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - mesesAtras, 1)
        meses.push(convertirFechaAMes(fecha))
    }

    return meses
}

// '2026-11' → 'Noviembre de 2026'. Si el formato no es válido devuelve texto vacío.
export function obtenerEtiquetaMes(mes) {
    const mesLeido = leerMes(mes)
    if (!mesLeido) {
        return ''
    }

    const fecha = new Date(mesLeido.anio, mesLeido.numeroMes - 1, 1)
    const texto = formatoMesLargo.format(fecha)

    // El formato devuelve el mes en minúscula, se pone la primera letra en mayúscula
    return texto.charAt(0).toUpperCase() + texto.slice(1)
}

// Cuántos días tiene el mes '2026-11' (30). Si el formato no es válido devuelve 0.
export function obtenerDiasDelMes(mes) {
    const mesLeido = leerMes(mes)
    if (!mesLeido) {
        return 0
    }

    // El día 0 del mes siguiente es el último día de este mes
    return new Date(mesLeido.anio, mesLeido.numeroMes, 0).getDate()
}
