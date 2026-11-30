/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';


/////// Configuraciones ///////
const dominioCorreoAlumno = '@alumnos.uady.yuc'; 
const esAdminMaestro = false; 

/////// Funcion para registrar un usuario en la base de datos con supabase ///////
export async function registrarUsuario({ 
    nombre, 
    apellidoPaterno, 
    apellidoMaterno, 
    matricula, 
    edad, 
    licenciatura, 
    semestre, 
    contrasena, 
}) {
    // creamos el usuario en auth en la base de datos con supabase
    const { data: crearCuenta , error: errorCrearCuenta } = await supabase.auth.signUp({
        email: `${matricula}${dominioCorreoAlumno}`,
        password: contrasena
    })

    // Verificamos si hubo un error al crear el usuario en supabase auth
    if (errorCrearCuenta) {
        if (errorCrearCuenta.message.includes('already registered')) {
        return { datos: null, error: obtenerMensaje('ACC-02') }
        }
        return { datos: null, error: obtenerMensaje('SIS-05') }
    }
 
    // Si no hay error, se crea el usuario en la tabla de usuarios en supabase
  const { error: errorPerfil } = await supabase.from('usuario').insert({
    id_usuario: crearCuenta.user.id,
    nombre: nombre,
    apellido_paterno: apellidoPaterno,
    apellido_materno: apellidoMaterno,
    matricula: matricula,
    edad: edad,
    foto_perfil: '',
    licenciatura : licenciatura,
    semestre: semestre,
    rol: 'usuario',
    es_maestro: esAdminMaestro
  })

  // Verificamos si se envio los datos correctamente a la tabla de usuarios
  if (errorPerfil){
    return {datos: null, error: obtenerMensaje('SIS-05') };
  }

  // Si no hay error se crea la tabla de usuarios en supabase
  return {datos: crearCuenta.user, error:null}

}

/////// Funcion para entar a la pagian con cuenta registrada
export async function entrarUsuario({
  matricula, 
  contrasena
}){

  const { 
    data: verificarUsuario, 
    error: errorVerificarUsuario 
  } = await supabase.auth.signInWithPassword({
      email: `${matricula}${dominioCorreoAlumno}`,
      password: contrasena
  })

  // Si existe algun error con la contraseña
  if( errorVerificarUsuario ){
      if (errorVerificarUsuario.message.includes('Invalid login credentials')) {
          return { datos: null, error: obtenerMensaje('ACC-01') }
      }
    return { datos: null, error: obtenerMensaje('SIS-01') }
  }

  // Si todo sale bien
  return { datos: verificarUsuario.user, error: null }
}

/////// Funcion para cerrar sesion ///////
export async function salirUsuario() {
  const { error: errorSalir } = await supabase.auth.signOut()

  if (errorSalir) {
    return { datos: null, error: obtenerMensaje('SIS-05') }
  }

  return { datos: null, error: null }
}

/////// Funcion para saber quien tiene la sesion abierta ///////
export async function usuarioActual() {
  // Preguntar quien tiene la sesion abierta
  const { data: sesionAbiertaUsuario } = await supabase.auth.getUser()

  // Si nadie ha entrado, devolver vacio
  if (!sesionAbiertaUsuario.user) {
    return { datos: null, error: null }
  }

  // Buscar sus datos personales en la tabla usuario
  const { data: perfilUsuario, error: errorPerfilUsuario } = await supabase
    .from('usuario')
    .select('*')
    .eq('id_usuario', sesionAbiertaUsuario.user.id)
    .single()

  if (errorPerfilUsuario) {
    return { datos: null, error: obtenerMensaje('SIS-05') }
  }

  // Todo bien
  return { datos: perfilUsuario, error: null }
}