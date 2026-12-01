/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';


/////// Configuraciones ///////
const dominioCorreoAlumno = '@alumnos.uady.yuc';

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
    // Se crea la cuenta en Supabase Auth. Los datos personales viajan en options.data:
    // un trigger de la base crea solo la fila de la tabla usuario (siempre con rol 'usuario'),
    // por eso aqui ya no se inserta nada en la tabla ni se manda el rol.
    const { data: crearCuenta, error: errorCrearCuenta } = await supabase.auth.signUp({
        email: `${matricula}${dominioCorreoAlumno}`,
        password: contrasena,
        options: {
            data: {
                nombre: nombre,
                apellido_paterno: apellidoPaterno,
                apellido_materno: apellidoMaterno,
                matricula: matricula,
                edad: edad,
                licenciatura: licenciatura,
                semestre: semestre,
            },
        },
    })

    // Verificamos si hubo un error al crear la cuenta
    // (una matricula repetida llega como "User already registered")
    if (errorCrearCuenta) {
        // Supabase responde 422 cuando la matricula ya existe o la contrasena no cumple las reglas
        if (errorCrearCuenta.code === 'user_already_exists' || errorCrearCuenta.message.includes('already registered')) {
            return { datos: null, error: obtenerMensaje('ACC-02') }
        }
        if (errorCrearCuenta.code === 'weak_password') {
            return { datos: null, error: obtenerMensaje('ACC-03') }
        }
        return { datos: null, error: obtenerMensaje('SIS-05') }
    }

    return { datos: crearCuenta.user, error: null }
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