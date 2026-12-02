import { cantidadTopPublicaciones } from '../constantes'
import { obtenerDiasDelMes } from './meses'

// Cálculos de los reportes. Las filas vienen de las funciones resumen_* de la base de datos
// con las columnas: vistas, clics_whatsapp, num_calificaciones, suma_estrellas y comentarios_nuevos.

// Promedio de estrellas. Si nadie calificó devuelve null (la pantalla muestra [—]).
export function calcularPromedio(sumaEstrellas, cantidadCalificaciones) {
    if (!cantidadCalificaciones) return null
    return sumaEstrellas / cantidadCalificaciones
}

// Suma las filas. El promedio se calcula con la suma total entre el total de calificaciones,
// no con el promedio de los promedios.
export function sumarTotales(filas = []) {
    const totales = { vistas: 0, clics: 0, calificaciones: 0, sumaEstrellas: 0, comentarios: 0 }

    for (const fila of filas) {
        totales.vistas += Number(fila.vistas) || 0
        totales.clics += Number(fila.clics_whatsapp) || 0
        totales.calificaciones += Number(fila.num_calificaciones) || 0
        totales.sumaEstrellas += Number(fila.suma_estrellas) || 0
        totales.comentarios += Number(fila.comentarios_nuevos) || 0
    }

    return {
        vistas: totales.vistas,
        clics: totales.clics,
        comentarios: totales.comentarios,
        promedio: calcularPromedio(totales.sumaEstrellas, totales.calificaciones),
    }
}

// Las publicaciones con más clics de WhatsApp (de mayor a menor). Las que tienen 0 no salen.
export function obtenerMasClics(filas = [], cantidad = cantidadTopPublicaciones) {
    return [...filas]
        .filter((fila) => Number(fila.clics_whatsapp) > 0)
        .sort((filaA, filaB) => Number(filaB.clics_whatsapp) - Number(filaA.clics_whatsapp))
        .slice(0, cantidad)
}

// Una fila por cada día del mes, con ceros en los días sin actividad.
// Devuelve [{ dia: 1, vistas, clics }, …]
export function completarDiasDelMes(filas = [], mes) {
    const porDia = {}
    for (const fila of filas) {
        // dia llega como '2026-12-05'; se toma el número del día sin convertir a fecha (evita desfases de zona horaria)
        const numeroDia = Number(String(fila.dia).slice(8, 10))
        porDia[numeroDia] = fila
    }

    const dias = []
    for (let dia = 1; dia <= obtenerDiasDelMes(mes); dia++) {
        dias.push({
            dia,
            vistas: Number(porDia[dia]?.vistas) || 0,
            clics: Number(porDia[dia]?.clics_whatsapp) || 0,
        })
    }

    return dias
}
