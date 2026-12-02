# Día 5 · Cobertura total y pruebas

**Para qué sirve:** que **nada se omita**. Aquí está cada página, pieza, ventana, mensaje y prueba con su dueño. Al final del día se marca todo y lo que quede sin marcar se anota como pendiente.
Planes por persona: [S](04-plan-detallado-S.md) · [A](05-plan-detallado-A.md) · [B](06-plan-detallado-B.md).

---

## 1. Hallazgos del repositorio (cambian el plan; léelos primero)

| # | Hallazgo | Qué se hace | Dueño |
|:-:|---|---|:-:|
| 1 | `BarraSuperior` solo tenía 3 variantes (`catalogo`, `detalle`, `perfil`) | **Resuelto:** `BarraSuperior` tiene ahora las 6 variantes del catálogo de piezas (`negocio`, `administrador` y `administrador-detalle` se agregaron). Los archivos `BarraNegocio.jsx` y `BarraAdministrador.jsx` se eliminaron | A y S |
| 2 | `Ventana` no deja meter un campo (solo ícono, título, texto y botones) | A agrega la ranura `contenido` en su primer PR | A |
| 3 | `mensajes.js` **no tiene** `VAC-xx` ni `SUG-xx` | A los agrega en su primer PR. **Solo A toca ese archivo**; el resto pide cambios en el grupo | A |
| 4 | ~~`eliminarImagen` sin escribir~~ | **Resuelto:** ya está escrita en `services/imagenes.js` | S |
| 5 | `RutaProtegida('vendedor')` solo comprueba que haya *algún* negocio abierto, no que sea el de la ruta | **Decisión tomada:** las rutas `/mi-negocio/:id/...` (salvo editar negocio y reportes, recortadas) usan el nivel `usuario` y cada página llama a `useNegocioAbierto` (`lib/useNegocioAbierto.js`), que compara `negocioAbierto.id_negocio` con `:id` y, si no coincide (por ejemplo al recargar), manda a `/mi-negocio/:id/entrar` | A y B |
| 6 | `useAuth()` **no expone** una función para recargar el usuario (`refrescar` es interna) | Tras editar el perfil, se recarga la página (`window.location.assign`) o se pide agregarla al contexto (solo A) | A |
| 7 | `listarPublicaciones` y `listarNegocios` traen **todo el listado sin buscar por nombre del dueño** y paginan solo publicaciones (10) | El panel de administrador filtra por texto con lo que ya acepta el servicio | S |
| 8 | Falta la vista `usuario_publico` si no se creó | Sin ella los comentarios salen sin autor. S la verifica en la fase 1 | S |
| 9 | `darBajaUsuario` devuelve siempre `SIS-06` ante cualquier error | Se muestra tal cual; no hay mensaje específico | S |
| 10 | Rutas: `/admin/publicacion/:id` y `/admin/negocio/:id` están **antes** de `/admin/:seccion` | Correcto; no cambiar el orden en `AppRutas.jsx` | todos |

## 2. Páginas (19) · dueño y estado

| # | Página | Ruta | Dueño | Reparto | ✔ |
|:-:|---|---|:-:|---|:-:|
| 1 | `IniciarSesion` | `/entrar` | — | Ya hecha | ✔ |
| 2 | `Registro` | `/registro` | — | Ya hecha | ✔ |
| 3 | `Catalogo` | `/` | B | Fase 1 | ☐ |
| 4 | `DetallePublicacion` | `/publicacion/:id` · `/admin/publicacion/:id` | B (+S modo admin) | Fase 1 y 2.3 | ☐ |
| 5 | `ListadoNegocios` | `/negocios` | B | Fase 2 | ☐ |
| 6 | `PerfilNegocio` | `/negocio/:id` · `/admin/negocio/:id` | B (+S modo admin) | Fase 2 y 2.3 | ☐ |
| 7 | `MiPerfil` | `/perfil` | A | Fase 1 | ☐ |
| 8 | `EditarPerfil` | `/perfil/editar` | S | Hecha (1-dic) | ✔ |
| 9 | `AnadirNegocio` | `/negocio/nuevo` | A | Fase 1 | ☐ |
| 10 | `IngresoNegocio` | `/mi-negocio/:id/entrar` | A | Fase 1 (primero) | ☐ |
| 11 | `PanelNegocio` | `/mi-negocio/:id` | A | Fase 2 | ☐ |
| 12 | `DetallePublicacionNegocio` | `/mi-negocio/:id/publicacion/:pid` | B | Fase 3 | ☐ |
| 13 | `FormularioPublicacion` | `…/publicar` · `…/publicacion/:pid/editar` | A | Fase 2 | ☐ |
| 14 | `ConfiguracionNegocio` | `/mi-negocio/:id/configuracion` | B | Fase 3 | ☐ |
| 15 | `EditarNegocio` | `/mi-negocio/:id/configuracion/editar` | S | Hecha (1-dic) | ✔ |
| 16 | `ReportesNegocio` | `/mi-negocio/:id/reportes` | — | **Recortada** | ✘ |
| 17 | `ReportePublicacion` | `…/reportes/:pid` · `/admin/reportes/:pid` | — | **Recortada** | ✘ |
| 18 | `PanelAdministrador` | `/admin/:seccion` | S | 6 de 7 secciones | ☐ |
| 19 | `NoEncontrada` | `*` | — | Ya hecha | ✔ |

> Al terminar, **sustituir las rutas recortadas** (15, 16, 17 y la sección Reportes) por `NoEncontrada` o un aviso «Próximamente», para que el vendedor o el administrador no caigan en un marcador roto. Dueño: el último en subir su PR.
> Después **borrar `Marcador.jsx`** y su `import` en `AppRutas.jsx` si ya nada lo usa.

## 3. Piezas (reparto)

| Dueño | Piezas |
|:-:|---|
| **Ya existen** | `Pagina`, `BarraSuperior` (3 variantes), `Marca`, `Pestanas`, `Boton`, `Campo`, `Tarjeta`, `Alerta`, `Avatar`, `Icono`, `Cargando`, `Ventana`, `Libreta` (dentro de `IniciarSesion`) |
| **A** | `VentanaConfirmacion`, `EstadoVacio`, `MenuOpciones`, `Aviso`, `Opcion`, `SelectorImagenes`, `FilaNegocio`, `VentanaEleccion`, `VentanaOpciones` |
| **B** | `Etiqueta`, `Precio`, `TarjetaPublicacion`, `EncabezadoSeccion`, `Estrellas`, `Comentario`, `Buscador`, `BarraFiltros`, `Hoja`, `Galeria`, `DatoContacto`, `Ordenar`, `FormularioComentario`, `Ruta`, `TarjetaNegocio`, `FotoNegocio`, `Credencial`, `BotonRed` |
| **S** | `FilaLista`, `Sugerencia`, `ZonaBaja`, `VentanaCampo`, `VentanaBaja` (las barras son variantes de `BarraSuperior`) |
| **S (fotos y redes)** | `FotoEditable` (con la ventana «Ver foto»), `VentanaCamara`, `BloqueRed` |
| **Recortadas** | `SelectorMes`, `Indicador`, `GraficaBarras`, `GraficaDias`, `TablaReporte`, `BarraVolver` (solo si algo la necesita: la hace quien la use) |

## 4. Ventanas (12 del boceto) · qué se hace

| Pantalla | Ventana | Dueño | ¿Entra hoy? |
|:-:|---|:-:|:-:|
| 13 | Modificar o eliminar (`VentanaOpciones`) | A (la usa B) | Sí |
| 14 | Confirmar eliminación de publicación | B con `VentanaConfirmacion` | Sí |
| 18 | Elegir negocio a eliminar (`VentanaEleccion`) | A | Sí |
| 19 | Confirmar eliminación del negocio (con contraseña) | A | Sí |
| 22 | Aviso de registro (visitante) | B | Sí |
| 23 | Salir del negocio | B | Sí |
| 25 | Ver foto | S (`FotoEditable`) | Sí |
| 26 | Tomar foto (cámara) | S (`VentanaCamara`) | Sí |
| 35 | Confirmar baja | S | Sí |
| 36 | Agregar categoría | S | Sí |
| 37 | Agregar administrador | S | Sí |
| 40 | Editar categoría | S | Sí |

## 5. Mensajes · quién los usa

| Grupo | Códigos | Dónde |
|---|---|---|
| Acceso y formularios | `ACC-01`, `ACC-02`, `ACC-03`, `FRM-01`, `FRM-02` | Inicio de sesión y registro (hechos) · A (`AnadirNegocio`, `EditarPerfil`) |
| Comentarios | `COM-01` | B (`FormularioComentario`) |
| Negocios | `NEG-01` (A: `AnadirNegocio`) · `NEG-02` (A: `IngresoNegocio` y eliminar negocio) · `NEG-03` (S: `EditarNegocio`) | |
| Publicaciones | `PUB-01`, `PUB-02`, `PUB-03` | A (`FormularioPublicacion`, `SelectorImagenes`) |
| Categorías y administradores | `CAT-01`, `CAT-02`, `ADM-01`, `ADM-02`, `ADM-03` | S |
| Sistema | `SIS-01` (conexión) · `SIS-02` (sesión terminó) · `SIS-03` (no encontrada) · `SIS-04` (sin permiso) · `SIS-05` (no se pudo guardar) · `SIS-06` (acción fallida) | Todos: cada página muestra el `error` que devuelve el servicio |
| Cámara | `FOT-01` | Recortada |
| Éxito | `AVI-01` (A) · `AVI-02` (S) · `AVI-03`, `AVI-04`, `AVI-05` (S) | |
| Vacíos | `VAC-01`, `VAC-02` (B: catálogo) · `VAC-03` (B: negocios; S: panel) · `VAC-04` (A) · `VAC-05` (A) · `VAC-06` (B) · `VAC-07` (S: comentarios en modo administrador) · `VAC-08`, `VAC-09`, `VAC-10` (reportes, recortados) · `VAC-11`, `VAC-12`, `VAC-13`, `VAC-14` (S) | |
| Sugerencias | `SUG-01`…`SUG-05` (S) · `SUG-06` (reportes, recortada) | |

> Si una página muestra un texto que **no** sale de `mensajes.js`, es un error: se corrige.

## 6. Estados que **toda** página con datos debe tener

1. **Cargando** (`Cargando`) mientras espera.
2. **Vacío** (`EstadoVacio` con su código).
3. **Error de carga** con «Reintentar» (`SIS-01`/`SIS-06`).
4. **Enviando** en formularios: botón desactivado y texto «Guardando…».
5. **Éxito**: `Aviso` o navegación.
6. **Sin permiso / no existe:** `NoEncontrada` con `SIS-04` o `SIS-03`.

## 7. Pruebas de la noche (los tres, en la versión de **Vercel**)

Cada prueba la hace **alguien distinto** de quien construyó la página. Se marca ✔ o se anota el fallo con dueño.

| # | Prueba | Rol | Quién la hace | ✔ |
|:-:|---|---|:-:|:-:|
| 1 | Entrar como invitado, ver catálogo, buscar y filtrar por categoría y tipo | Visitante | A | ☐ |
| 2 | Abrir una publicación; intentar calificar y ver la invitación a registrarse | Visitante | S | ☐ |
| 3 | Registrarse y entrar; calificar y comentar; cambiar la calificación | Usuario | S | ☐ |
| 4 | Añadir un negocio, entrar con su contraseña, crear una publicación con imágenes | Vendedor | B | ☐ |
| 5 | Modificar y eliminar la publicación; salir del negocio | Vendedor | B | ☐ |
| 6 | ~~Reportes del negocio~~ | — | Recortada | ✘ |
| 7 | Entrar a `/admin/...` por la dirección siendo usuario y siendo visitante | Usuario y visitante | A | ☐ |
| 8 | Dar de baja una publicación, un comentario, un usuario; ver la bitácora | Administrador | A | ☐ |
| 9 | Agregar, editar y eliminar una categoría; los negocios pasan a «Otro» | Administrador | B | ☐ |
| 10 | Agregar un administrador; el maestro no se puede eliminar | Administrador | B | ☐ |
| 11 | Abrir en el celular (375 px) y repetir 1, 3 y 4 | Todos | A, B, S | ☐ |
| 12 | Recargar dentro de un negocio y comprobar que vuelve a pedir contraseña | Vendedor | S | ☐ |

**Pruebas extra** (las del plan no las cubren):

| # | Prueba | ✔ |
|:-:|---|:-:|
| 13 | Recargar directamente `/publicacion/:id`, `/negocio/:id`, `/perfil` y `/admin/usuarios` en Vercel (sin 404) | ☐ |
| 14 | Cerrar sesión desde `MiPerfil` y comprobar que ya no entra a `/perfil` | ☐ |
| 15 | Registrar una matrícula repetida → `ACC-02`; contraseña mala → `ACC-01` | ☐ |
| 16 | Crear publicación con 11 imágenes → `PUB-01`; con un archivo no imagen → `PUB-03`; con campos vacíos → `PUB-02` | ☐ |
| 17 | Eliminar un negocio con contraseña mala → `NEG-02`; con la buena → `AVI-01` | ☐ |
| 18 | Catálogo con más de 10 publicaciones: «Ver más» agrega sin duplicar | ☐ |
| 19 | Comentario vacío → `COM-01`; comentario con autor visible (nombre y foto) | ☐ |
| 20 | Apagar el internet en el navegador y abrir el catálogo → mensaje de conexión con «Reintentar» | ☐ |
| 21 | Ninguna ruta lleva a una página «todavía no está hecha» (marcador) | ☐ |
| 22 | `npm run build` y `npm run lint` sin errores en `main` | ☐ |

## 8. Cierre del día (los tres)

- [ ] Todas las pruebas de arriba hechas y anotadas.
- [ ] Lista de **fallos con dueño**, ordenada por gravedad. Mañana solo se arreglan esos.
- [ ] Rutas recortadas sin marcadores sueltos; `Marcador.jsx` borrado.
- [ ] `main` es la versión que está en Vercel.
- [ ] Nadie tiene trabajo sin subir.
- [ ] **Limitaciones conocidas** escritas en el README para la entrega: sin reportes y sin recuperación de contraseña. La matrícula no se puede cambiar desde «Editar información» (el servicio no la modifica).
