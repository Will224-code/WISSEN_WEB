/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';

/////// Configuraciones ///////
const errorNombreExistente = '23505' // 23505 = el nombre ya existe (la columna nombre es unica)
const errorNoSeEncontroFila =  'PGRST116' // PGRST116 = no se encontro ninguna fila que se pueda modificar (no existe, es "Otro" o no hay permiso)

/////// Crear categoria (solo administrador) ///////
export async function crearCategoria({ nombreCategoria }) {

    // El nombre es obligatorio
    if (!nombreCategoria || nombreCategoria.trim() === '') {
        return { datos: null, error: obtenerMensaje('CAT-01') }
    }

    const { data: categoriaCreada, error: errorCrearCategoria } = await supabase
        .from('categoria')
        .insert({
            nombre: nombreCategoria.trim(),
            es_especial: false
        })
        .select()
        .single()

    if (errorCrearCategoria) {
        if (errorCrearCategoria.code === errorNombreExistente) {
            return { datos: null, error: obtenerMensaje('CAT-02') }
        }
        return { datos: null, error: obtenerMensaje('SIS-05') }
    }

    return { datos: categoriaCreada, error: null }
}

/////// Listar categorias (publico) ///////
export async function listarCategorias() {

    const { data: listaCategorias, error: errorListarCategorias } = await supabase
        .from('categoria')
        .select('*')
        .order('nombre', { ascending: true })

    if (errorListarCategorias) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: listaCategorias, error: null }
}

///////  Modificar el nombre de una categoria (solo administrador) ///////
export async function modificarCategoria({ idCategoria, nombreCategoria }) {

    // El id y el nombre son obligatorios
    if (!idCategoria) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    if (!nombreCategoria || nombreCategoria.trim() === '') {
        return { datos: null, error: obtenerMensaje('CAT-01') }
    }

    // .eq('es_especial', false): la categoria especial "Otro" no se edita
    const { data: categoriaModificada, error: errorModificarCategoria } = await supabase
        .from('categoria')
        .update({ nombre: nombreCategoria.trim() })
        .eq('id_categoria', idCategoria)
        .eq('es_especial', false)
        .select()
        .single()

    if (errorModificarCategoria) {
        if (errorModificarCategoria.code === errorNombreExistente) {
            return { datos: null, error: obtenerMensaje('CAT-02') }
        }
        
        if (errorModificarCategoria.code === errorNoSeEncontroFila) {
            return { datos: null, error: obtenerMensaje('SIS-04') }
        }
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: categoriaModificada, error: null }
}

/////// Eliminar una categoria (solo administrador) ///////
export async function eliminarCategoria({ idCategoria }) {

    if (!idCategoria) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const { error: errorEliminarCategoria } = await supabase.rpc(
        'eliminar_categoria', {
            p_id_categoria: idCategoria,
        })

    if (errorEliminarCategoria) {
        if (errorEliminarCategoria.message.includes('SIS-04')) {
            return { datos: null, error: obtenerMensaje('SIS-04') }
        }
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: null, error: null }
}
