// Las cinco licenciaturas que fija la universidad. En la base van en minúsculas, en pantalla con mayúscula inicial.
export const LICENCIATURAS = ['Enfermería', 'Educación', 'Software', 'Veterinaria', 'Contaduría']

// Busca la licenciatura sin importar mayúsculas, para preseleccionar el formulario. Devuelve vacío si no hay.
export function buscarLicenciatura(valor) {
    if (!valor) {
        return ''
    }

    const buscada = valor.trim().toLowerCase()

    for (const licenciatura of LICENCIATURAS) {
        if (licenciatura.toLowerCase() === buscada) {
            return licenciatura
        }
    }

    return ''
}
