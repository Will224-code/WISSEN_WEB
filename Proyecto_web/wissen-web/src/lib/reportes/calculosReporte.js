import { cantidadTopPublicaciones } from '../constantes'
import { obtenerDiasDelMes } from './meses'

// Cálculos de los reportes. Las filas vienen de las funciones resumen_* de la base de datos
// con las columnas: vistas, clics_whatsapp, num_calificaciones, suma_estrellas y comentarios_nuevos.

// Convierte un valor a número. Si viene vacío o no es número devuelve 0.
function aNumero(valor) {
    const numero = Number(valor)

    if (Number.isNaN(numero)) {
        return 0
    }

    return numero
}

// Promedio de estrellas. Si nadie calificó devuelve null (la pantalla muestra [—]).
export function calcularPromedio(sumaEstrellas, cantidadCalificaciones) {
    if (!cantidadCalificaciones) {
        return null
    }

    return sumaEstrellas / cantidadCalificaciones
}

// Suma las filas. El promedio se calcula con la suma total entre el total de calificaciones,
// no con el promedio de los promedios.
export function sumarTotales(filas) {
    const listaFilas = filas || []

    let vistas = 0
    let clics = 0
    let calificaciones = 0
    let sumaEstrellas = 0
    let comentarios = 0

    for (const fila of listaFilas) {
        vistas += aNumero(fila.vistas)
        clics += aNumero(fila.clics_whatsapp)
        calificaciones += aNumero(fila.num_calificaciones)
        sumaEstrellas += aNumero(fila.suma_estrellas)
        comentarios += aNumero(fila.comentarios_nuevos)
    }

    return {
        vistas,
        clics,
        comentarios,
        promedio: calcularPromedio(sumaEstrellas, calificaciones),
    }
}

// Las publicaciones con más clics de WhatsApp (de mayor a menor). Las que tienen 0 no salen.
export function obtenerMasClics(filas, cantidad = cantidadTopPublicaciones) {
    const listaFilas = filas || []

    // Solo las que tienen al menos un clic
    const filasConClics = []
    for (const fila of listaFilas) {
        if (aNumero(fila.clics_whatsapp) > 0) {
            filasConClics.push(fila)
        }
    }

    // De mayor a menor: si el resultado es positivo, la fila B va antes que la A
    filasConClics.sort((filaA, filaB) => aNumero(filaB.clics_whatsapp) - aNumero(filaA.clics_whatsapp))

    // Se queda con las primeras
    return filasConClics.slice(0, cantidad)
}

// Una fila por cada día del mes, con ceros en los días sin actividad.
// Devuelve [{ dia: 1, vistas, clics }, …]
export function completarDiasDelMes(filas, mes) {
    const listaFilas = filas || []

    // Primero se guarda cada fila según su número de día
    const filaPorDia = {}
    for (const fila of listaFilas) {
        // dia llega como '2026-12-05'; se toma el número del día sin convertir a fecha (evita desfases de zona horaria)
        const numeroDia = Number(String(fila.dia).slice(8, 10))
        filaPorDia[numeroDia] = fila
    }

    // Después se recorre el mes completo
    const dias = []
    const totalDias = obtenerDiasDelMes(mes)

    for (let dia = 1; dia <= totalDias; dia++) {
        const fila = filaPorDia[dia]

        if (fila) {
            dias.push({ dia, vistas: aNumero(fila.vistas), clics: aNumero(fila.clics_whatsapp) })
        } else {
            dias.push({ dia, vistas: 0, clics: 0 })
        }
    }

    return dias
}
