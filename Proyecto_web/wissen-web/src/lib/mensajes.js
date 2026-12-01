/* Mensajes de error y exito para la aplicacion 
*  Este archivo contiene los mensaje usando este formato:
*  codigo: mensaje
*  Los codigos son los siguientes:
*/

// diccionario de mensajes
export const MENSAJES = { 
  // Errores de acceso y formularios
  'ACC-01': 'La matrícula o la contraseña son incorrectas.',
  'ACC-02': 'Este usuario ya está registrado. Ingresa otra matrícula.',
  'ACC-03': 'La contraseña es muy débil. Usa al menos 6 caracteres.',
  'FRM-01': 'Falta llenar el campo {campo}.',
  'FRM-02': 'El campo {campo} solo acepta números enteros.',

  // Comentarios, negocios y publicaciones
  'COM-01': 'Escribe un comentario antes de publicarlo.',
  'NEG-01': 'Elige la categoría de tu negocio.',
  'NEG-02': 'Contraseña incorrecta. Inténtalo de nuevo.',
  'NEG-03': 'Solo puedes agregar hasta 3 enlaces por red social.',
  'PUB-01': 'Solo puedes subir hasta 10 imágenes.',
  'PUB-02': 'Completa todos los campos y agrega al menos una imagen.',
  'PUB-03': 'Ese archivo no es una imagen. Elige una foto JPG, PNG o WebP.',

  // Administrador
  'CAT-01': 'Escribe el nombre de la categoría.',
  'CAT-02': 'Esa categoría ya existe.',
  'ADM-01': 'Escribe la matrícula del usuario.',
  'ADM-02': 'No existe un usuario con esa matrícula.',
  'ADM-03': 'Esa cuenta ya es administrador.',

  // Sistema
  'SIS-01': 'No hay conexión. Revisa tu internet e inténtalo de nuevo.',
  'SIS-02': 'Tu sesión terminó. Inicia sesión de nuevo.',
  'SIS-03': 'No encontramos esta página.',
  'SIS-04': 'No tienes permiso para hacer esto.',
  'SIS-05': 'No se pudo guardar. Inténtalo de nuevo.',
  'SIS-06': 'No se pudo hacer esta acción. Inténtalo de nuevo.',
  'FOT-01': 'No pudimos usar la cámara. Revisa el permiso o sube una foto.',

  // Avisos de éxito
  'AVI-01': 'Negocio eliminado.',
  'AVI-02': 'Baja registrada en la bitácora.',
  'AVI-03': 'Categoría agregada.',
  'AVI-04': 'Categoría actualizada.',
  'AVI-05': '{nombre} ahora es administrador.',
}

// Función para obtener los mensajes de error y exito de la aplicación
export function obtenerMensaje( codigoMensaje, datoMensaje = {}){

    let textoMensaje = MENSAJES[codigoMensaje];
    
    if (!textoMensaje){
        textoMensaje = 'Ocurrió un error, intente de nuevo.';
    }

    // Reemplaza los {campos} en el mensaje con los valores de datoMensaje
    for (const campo in datoMensaje){
        textoMensaje = textoMensaje.replace(`{${campo}}`, datoMensaje[campo]);
    }

    return textoMensaje;
}