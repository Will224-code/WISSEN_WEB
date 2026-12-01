/////// Licenciaturas permitidas ///////
// Son las cinco que fija la universidad. La base de datos las guarda en minusculas
// (un trigger las convierte), pero en pantalla se muestran con mayuscula inicial.
export const LICENCIATURAS = ['Enfermería', 'Educación', 'Software', 'Veterinaria', 'Contaduría']


/////// Buscar la licenciatura sin importar mayusculas ///////
// Sirve para preseleccionar la opcion en un formulario con lo que devuelve la base.
// Ejemplo: buscarLicenciatura('software') → 'Software' (o '' si no coincide)
export function buscarLicenciatura(valor) {

    if (!valor) {
        return ''
    }

    const buscada = valor.trim().toLowerCase()
    return LICENCIATURAS.find((licenciatura) => licenciatura.toLowerCase() === buscada) || ''
}
