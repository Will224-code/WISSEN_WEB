# Bitácora de actualizaciones

Aquí se anota, por fecha, lo que se fue haciendo en el proyecto. Lo más reciente va arriba. Cada entrada es un archivo con la fecha en el nombre.

---

## 30 de noviembre de 2026 · Servicios y `lib/`

**Responsable:** William Enrique Caamal Caamal (persona S)

**Qué se hizo:** se escribieron los servicios que hablan con Supabase (`src/services/`) y se ordenó la carpeta de herramientas de apoyo (`src/lib/`). Rama: `rama-will-services`.

### 1. `src/services/`: los servicios

Cada archivo agrupa lo que el frontend necesita pedirle a Supabase sobre un tema. Las funciones siguen el [Plan de desarrollo](../plan-de-desarrollo-echo-por-ia/01-plan-de-desarrollo.md#4-contrato-entre-frontend-y-supabase), con nombres largos y claros.

| Servicio | Funciones | Quién la usa |
|---|---|---|
| `auth.js` | `registrarUsuario`, `entrarUsuario`, `salirUsuario`, `usuarioActual` | Inicio de sesión, registro, barra superior |
| `usuarios.js` | `obtenerUsuario`, `modificarUsuario`, `listarUsuarios`, `darBajaUsuario` | Mi perfil, editar perfil, administrador |
| `categorias.js` | `crearCategoria`, `listarCategorias`, `modificarCategoria`, `eliminarCategoria` | Filtros, administrador |
| `imagenes.js` | `subirImagen`, `eliminarImagen` | Fotos de perfil, de negocio y de publicaciones |
| `negocios.js` | `listarNegocios`, `obtenerNegocio`, `listarMisNegocios`, `crearNegocio`, `modificarNegocio`, `verificarContrasenaNegocio`, `eliminarNegocio`, `darBajaNegocio` | Negocios, panel del vendedor |
| `publicaciones.js` | `listarPublicaciones`, `obtenerPublicacion`, `crearPublicacion`, `modificarPublicacion`, `eliminarPublicacion`, `darBajaPublicacion` | Catálogo, detalle, panel del vendedor |
| `calificaciones.js` | `calificarPublicacion`, `obtenerMiCalificacion`, `obtenerPromedioPublicacion` | Detalle de publicación |
| `comentarios.js` | `listarComentarios`, `crearComentario`, `modificarComentario`, `eliminarComentario`, `darBajaComentario` | Detalle de publicación, administrador |
| `administracion.js` | `agregarAdministrador`, `listarAdministradores`, `darBajaAdministrador`, `listarBitacora` | Panel de administrador |
| `reportes.js` | `registrarVistaPublicacion`, `registrarClicPublicacion`, `obtenerResumenNegocio`, `obtenerResumenPublicacion`, `obtenerResumenGeneral` | Reportes (P3) |

**Reglas que siguen todos los servicios**

- **Resultado:** siempre `{ datos, error }`. Si todo sale bien, `error` es `null`; si falla, `datos` es `null` y `error` trae el mensaje ya listo (`obtenerMensaje('SIS-06')`).
- **Parámetros:** un solo objeto con nombres claros. Ejemplo: `crearComentario({ idPublicacion, textoComentario })`.
- **Validar antes de llamar a la base:** los datos obligatorios se revisan primero, para no hacer peticiones sin sentido.
- **Quién es el usuario sale de la sesión**, nunca se recibe de fuera (así nadie crea cosas a nombre de otro).
- **Crear es «todo o nada»:** si un paso falla, se deshace lo anterior (por ejemplo, un negocio sin contraseña se borra).
- **Detectar la falta de permiso:** al borrar o editar sin permiso, Supabase no da error, solo no cambia nada. Los servicios lo detectan y devuelven «No tienes permiso» (`SIS-04`).
- **Nombres de las funciones de la base de datos** declarados como constantes al inicio de cada archivo, para cambiarlos en un solo lugar si en Supabase se llaman distinto.

### 2. `src/lib/`: herramientas de apoyo

```
src/lib/
├── supabaseClient.js        Conexión a Supabase (la usa todo el equipo)
├── mensajes.js              Todos los textos de la aplicación, por código (ACC-01, SIS-04...)
├── supabase/
│   ├── sesionUsuario.js     El id del usuario que tiene la sesión abierta
│   └── codigosError.js      Códigos de error de la base y búsqueda de códigos en sus errores
└── imagenes/
    ├── comprimirImagen.js   Reduce la imagen a 1200 px y la convierte a WebP, en el navegador
    ├── validarImagen.js     Revisa que el archivo sea JPEG, PNG o WebP
    └── rutasImagen.js       Arma la ruta donde se guarda y separa la URL en bucket y ruta
```

- **Se quedaron en la raíz** `supabaseClient.js` y `mensajes.js` porque todo el equipo los usa y la documentación ya los menciona con esa ruta.
- **Se agruparon en carpetas** las piezas que solo usan los servicios, separando lo que no habla con Supabase (`imagenes/`) de las ayudas para consultar (`supabase/`).
- **Criterio:** el servicio se queda con lo que habla con Supabase; lo demás (validar, comprimir, armar rutas) sale a `lib/`, donde se puede probar sin conexión.

### 3. Cómo quedó verificado

| Qué | Resultado |
|---|---|
| Linter (`oxlint`) y `npm run build` | Sin errores |
| Carga de los 10 servicios con las rutas nuevas | Los 10 cargan |
| 84 pruebas contra una **simulación** de Supabase (validaciones, orden de las llamadas, paginación, deshacer si algo falla, promedio, comentarios con autor) | Todas bien |
| `auth.js` y `usuarios.js` contra Supabase real | Probados en la consola del navegador |

**Pendiente de probar con Supabase real:** `categorias`, `imagenes`, `negocios`, `publicaciones`, `calificaciones`, `comentarios`, `administracion` y `reportes`. La simulación comprueba la lógica, pero no detecta una política que falte o una relación entre tablas sin crear.

### 4. Lo que depende de Supabase

Los servicios nuevos llaman a funciones, vistas y restricciones que debe crear la persona de Supabase. Está todo, con nombres y parámetros exactos, en [03 · Lo que ya llaman los servicios](../plan-de-desarrollo-echo-por-ia/03-lo-que-llaman-los-servicios.md). Lo principal:

- **Funciones (rpc):** `establecer_contrasena_negocio`, `verificar_contrasena_negocio`, `eliminar_negocio`, `dar_de_baja_negocio`, `dar_de_baja_publicacion`, `dar_de_baja_comentario`, `dar_de_baja_usuario`, `eliminar_categoria`, `registrar_interaccion` y los tres `resumen_*`.
- **Una vista:** `usuario_publico` (nombre y foto de los autores de comentarios).
- **Restricción única** en `calificacion (id_publicacion, id_usuario)`.
- **Políticas de Storage** para los tres buckets de imágenes.

Los `id` de negocio, publicación, comentario y categoría son `int8`, así que los parámetros de esas funciones deben ser `bigint`.

### 5. Pendientes

- [ ] Probar cada servicio contra Supabase real a medida que existan sus funciones y permisos.

### 6. Documentos actualizados el mismo día

- [01 · Plan de desarrollo](../plan-de-desarrollo-echo-por-ia/01-plan-de-desarrollo.md): la tabla de funciones (sección 4) usa los nombres que tienen en el código, y las partes que hablaban de servicios simulados ahora dicen que se prueba con Supabase real.
- [02 · Guía de Supabase](../plan-de-desarrollo-echo-por-ia/02-guia-supabase-funciones-y-permisos.md): mismos nombres de funciones, los `id` de negocio, publicación, comentario y categoría como `bigint`, las columnas reales de la bitácora y de la contraseña del negocio, y los tres buckets de imágenes.
