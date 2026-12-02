# 2 de diciembre de 2026 · Reporte de ubicación de errores

**Origen:** `Informe-revision-Wissen.docx` (1 de diciembre de 2026) · **Rama revisada:** `arreglo-bad-smell`

El informe de revisión se hizo sobre la rama `main` (commit `0af4e92`). Después, el código se reorganizó: las páginas, los componentes, los hooks y los estilos cambiaron de carpeta y de nombre. Por eso varias rutas del informe ya no existen. Este documento dice **dónde está ahora cada error** y si ya se corrigió.

Las rutas empiezan en `Proyecto_web/wissen-web/src/`, salvo que se diga otra cosa. Los números de línea son los de hoy y pueden moverse si se edita el archivo.

---

## 1. Resumen

| Tipo | Total | Corregidos | Pendientes |
|---|---|---|---|
| Código (C-01 a C-13) | 13 | 4 (C-01, C-03 en el código, C-04, C-11) | 9 |
| Base de datos (D-01 a D-08) | 8 | 1 (D-05, en el código) | 7 |

Los pendientes de base de datos se resuelven en Supabase, no en el código. Varios (C-02, C-13, D-01) tampoco se arreglan editando archivos del repositorio.

## 2. Errores del código

Gravedad: **Alta** rompe algo que ve el usuario, **Media** falla en ciertos casos o es un riesgo, **Baja** es una mejora.

| # | Gravedad | Dónde está ahora | Qué pasa | Estado |
|---|---|---|---|---|
| C-01 | Alta | `vercel.json` en la raíz de `Proyecto_web/wissen-web` | Al recargar una ruta interna (`/negocios`, `/negocio/5`) Vercel da 404 | **Corregido.** Se creó el archivo. Falta desplegar |
| C-02 | Media | Configuración de Vercel (no está en el código) | El sitio desplegado parece venir de otra rama o de otra carpeta | Pendiente. Revisar «Production Branch» y la carpeta raíz en Vercel |
| C-03 | Media | `components/negocio/ComponenteBotonRed.jsx:9` · `services/negocios.js:50-56, 221, 307` · `lib/formularios/redes.js:30` | Los enlaces de redes sociales no se validan. Se acepta `javascript:…` o un enlace sin `https://` | **Corregido en el código.** El formulario rechaza enlaces sin `http(s)://` (mensaje NEG-04, `lib/mensajes.js`) y las páginas solo muestran los válidos (`esEnlaceSeguro` en `lib/formularios/redes.js`). Falta validarlo también en `services/negocios.js` |
| C-04 | Media | `services/auth.js:54` (`entrarUsuario`) · `context/AuthContext.jsx:33-40` (`entrar`) | Si falla la lectura del usuario después de iniciar sesión, la sesión de Supabase queda abierta y la app se ve como visitante | **Corregido.** `entrar` cierra la sesión si no puede leer al usuario (`context/AuthContext.jsx`) |
| C-05 | Media | `services/publicaciones.js:65-99` (`reemplazarImagenesPublicacion`) | Guarda las imágenes nuevas antes de borrar las viejas y no revisa el borrado | Pendiente |
| C-06 | Media | `context/AuthContext.jsx:27` (`refrescar`) y `:66` (`rol`) · `pages/usuario/PaginaAnadirNegocio.jsx:39` | El rol no se actualiza cuando el usuario crea su primer negocio | Pendiente |
| C-07 | Media | `components/negocio/ComponenteFormularioPublicacion.jsx:66, 84-85` · `hooks/useFoto.js:40` · `components/negocio/ComponenteFormularioEdicionNegocio.jsx:87` · `components/perfil/ComponenteFormularioEdicionPerfil.jsx:61` · `services/imagenes.js:92` | Las fotos se suben a Storage antes de guardar. Si el guardado falla, el archivo queda huérfano | Pendiente |
| C-08 | Baja | `lib/formularios/validacionCampos.js:6, 17` · `pages/usuario/PaginaRegistro.jsx:24, 48` | Se acepta edad 0 y semestre 0, y la contraseña no tiene mínimo en pantalla. La misma validación la usa `ComponenteFormularioEdicionPerfil` | Pendiente |
| C-09 | Baja | `components/publicacion/ComponenteTarjetaPublicacion.jsx:35, 49` · `pages/usuario/PaginaListadoNegocios.jsx:73` · `components/publicacion/ComponenteSeccionInformacionPublicacion.jsx:31, 76` · `index.html:7` | Las tarjetas son `<button>` y no enlaces. Las imágenes llevan `alt=""`. El título de la pestaña es siempre «Wissen» | Pendiente |
| C-10 | Baja | `services/publicaciones.js:120` · `services/negocios.js:85` | Al buscar, `%` y `_` funcionan como comodines | Pendiente |
| C-11 | Baja | `routes/AppRutas.jsx` | El build generaba un solo archivo de 604 kB | **Corregido.** Las páginas se cargan con `React.lazy`; el archivo principal pasó a 245 kB |
| C-12 | Baja | `services/usuarios.js:83-93` (`darBajaUsuario`) · `services/categorias.js:85-100` (`eliminarCategoria`) · `services/administracion.js:95` | Solo distinguen algunos códigos de error. El resto sale como «No se pudo hacer esta acción» | Pendiente |
| C-13 | Baja | Datos de la base (no es código). Para el tope de precio: `services/publicaciones.js:190-196` y `components/negocio/ComponenteFormularioPublicacion.jsx:17-21` | Hay datos de prueba visibles y el precio no tiene máximo | Pendiente |

## 3. Errores de la base de datos y dónde los usa el código

| # | Gravedad | Dónde lo usa el código | Qué revisar en Supabase | Estado |
|---|---|---|---|---|
| D-01 | Alta | `services/auth.js:10` (`registrarUsuario`, que solo llama a `signUp`) | El registro devuelve 403. Revisar el trigger `crear_usuario_al_registrarse` y que «Confirm email» esté apagado | Pendiente |
| D-02 | Media | `services/auth.js:103` · `services/usuarios.js:10, 72` · `services/administracion.js:68, 112` (todos con `select('*')`) | La tabla `usuario` se puede leer con el rol anónimo. Limitar la lectura y dejar lo público en `usuario_publico` | Pendiente |
| D-03 | Media | `services/publicaciones.js:65-99` | Valores únicos en `imagen_publicacion` (`id_publicacion`, `orden`) harían fallar la edición de imágenes | Pendiente |
| D-04 | Media | `services/negocios.js:62, 150` (`deshacerCreacionNegocio`, `crearNegocio`) · `services/publicaciones.js:57, 65, 172` | Operaciones de varios pasos sin transacción. Pasarlas a funciones `rpc` | Pendiente |
| D-05 | Media | `services/imagenes.js:13-15` | Los nombres de los buckets del código no coincidían con los de la guía | **Corregido en el código.** Ahora son `foto_perfil`, `foto_negocios` e `imagen_productos`. Falta que la base deje un solo grupo de buckets en sus permisos. Ver [la corrección de buckets](2026-12-01-nombres-de-buckets-de-storage.md) |
| D-06 | Media | Ver la tabla de funciones de abajo | Cada función debe existir y tener los parámetros exactos | Pendiente |
| D-07 | Baja | `services/calificaciones.js:91-110` (`obtenerPromedioPublicacion`) | Descarga todas las calificaciones para promediar. Usar una vista con `avg()` y `count()` | Pendiente |
| D-08 | Baja | `services/imagenes.js:20` (`subirImagen`) · `lib/imagenes/validarImagen.js:4, 12` · `components/formularios/ComponenteSelectorImagenes.jsx:22, 47` · `services/publicaciones.js:15` | El límite de 10 imágenes y los tipos permitidos solo se validan en el navegador. Poner límite de tamaño y tipos en el bucket | Pendiente |

### Funciones y vistas que llama el código (D-06)

| Nombre en Supabase | Se define en | Se llama en |
|---|---|---|
| `establecer_contrasena_negocio` | `services/negocios.js:18` | `services/negocios.js:207` |
| `verificar_contrasena_negocio` | `services/negocios.js:22` | `services/negocios.js:331` |
| `eliminar_negocio` | `services/negocios.js:25` | `services/negocios.js:64, 360` |
| `dar_de_baja_negocio` | `services/negocios.js:28` | `services/negocios.js:387` |
| `dar_de_baja_usuario` | `services/usuarios.js:87` | `services/usuarios.js:86` |
| `dar_de_baja_publicacion` | `services/publicaciones.js:22` | `services/publicaciones.js:358` |
| `dar_de_baja_comentario` | `services/comentarios.js:15` | `services/comentarios.js:167` |
| `dar_de_baja_administrador` | `services/administracion.js:22` | `services/administracion.js:89` |
| `agregar_administrador` | `services/administracion.js:18` | `services/administracion.js:36` |
| `eliminar_categoria` | `services/categorias.js:92` | `services/categorias.js:91` |
| `registrar_interaccion`, `resumen_negocio`, `resumen_publicacion`, `resumen_general` | `services/reportes.js:19-28` | `services/reportes.js:57, 75` |
| Vista `usuario_publico` | `services/comentarios.js:11` | `services/comentarios.js:48` |

## 4. Dónde quedó lo que nombra el informe

El informe usa los nombres de antes de la reorganización.

| En el informe | Ahora |
|---|---|
| `components/BotonRed.jsx` | `components/negocio/ComponenteBotonRed.jsx` |
| `pages/EditarNegocio.jsx` | `pages/negocio/PaginaEditarNegocio.jsx` y `components/negocio/ComponenteFormularioEdicionNegocio.jsx` |
| `pages/Registro.jsx` | `pages/usuario/PaginaRegistro.jsx` |
| Páginas de alta (negocio, publicación) | `pages/usuario/PaginaAnadirNegocio.jsx` y `components/negocio/ComponenteFormularioPublicacion.jsx` |
| Tarjetas de publicación y de negocio | `components/publicacion/ComponenteTarjetaPublicacion.jsx` y la tarjeta que ahora vive dentro de `pages/usuario/PaginaListadoNegocios.jsx` |
| `context/AuthContext.jsx` | Sin cambio de ruta |
| `services/*` | Sin cambio de ruta |

## 5. Qué sigue

El orden sugerido del informe no cambia, y C-01 y C-11 ya están listos:

1. Desplegar y comprobar C-01 (recargar `/negocios`, `/entrar` y `/publicacion/1`) y revisar C-02 en Vercel.
2. D-01 y C-04, que desbloquean las pruebas con datos reales.
3. D-02, D-03 y D-06, que son de seguridad y de funciones.
4. C-03, C-05, C-06, C-07 y C-08.
5. El resto, según el tiempo.

El informe no probó el registro ni ninguna acción con sesión (vendedor, administrador), y tampoco leyó todo `services/reportes.js`. Esas partes siguen sin revisar.
