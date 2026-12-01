# Día 5 · Plan detallado · Persona S (despliegue, administrador y permisos)

> Precisa y **manda sobre** [01-persona-S](01-persona-S-despliegue-y-administrador.md) si hay diferencias. Antes lee [07-cobertura-y-pruebas](07-cobertura-y-pruebas.md).
> Rama: `s-admin`. Eres quien conoce la base: además de tu panel, **respondes dudas de servicios** de A y B.

---
 
## Fase 0 · Despliegue en Vercel (primera hora; no empieces nada más antes)

| # | Tarea | Detalle exacto |
|:-:|---|---|
| 0.1 | Importar el repositorio en Vercel | Directorio raíz `Proyecto_web/wissen-web` · Framework Vite · build `npm run build` · salida `dist` |
| 0.2 | Variables de entorno | `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (Production **y** Preview). **Nunca** la `service_role` |
| 0.3 | `vercel.json` | En `Proyecto_web/wissen-web/`: `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`. Sin esto, recargar `/perfil` da 404 |
| 0.4 | Supabase → Authentication → URL Configuration | *Site URL* = la dirección de Vercel; agrega también `http://localhost:5173` en las redirecciones |
| 0.5 | Comprobar | Abre la dirección; registra un usuario; entra; recarga en `/entrar` y en `/perfil`; revisa que **«Confirm email» siga desactivado** |
| 0.6 | Avisar | Pasa la dirección al grupo. Cada PR unido a `main` se despliega solo |

## Fase 1 · Antes de que A y B te necesiten (mientras esperas piezas)

Revisa en Supabase y **avisa en el grupo con ✔/✘** (esto evita que A y B pierdan horas buscando un fallo que es de la base):

- [ ] Existe la vista **`usuario_publico`** (si no, los comentarios salen sin autor): [guía 03, sección 2](../03-lo-que-llaman-los-servicios.md).
- [ ] Existen las funciones: `dar_de_baja_usuario`, `dar_de_baja_negocio`, `dar_de_baja_publicacion`, `dar_de_baja_comentario`, `eliminar_negocio`, `verificar_contrasena_negocio`, `eliminar_categoria`, `registrar_interaccion`, `agregar_administrador`, `dar_de_baja_administrador` (nombres de [la guía 03](../03-lo-que-llaman-los-servicios.md)).
- [ ] `verificar_contrasena_negocio` devuelve `boolean`; **dile a A cómo llega** (`datos: true/false` o error).
- [ ] Hay **datos de prueba**: 3+ negocios, 8+ publicaciones con imágenes, comentarios, una cuenta de cada rol (usuario, vendedor, administrador) y el maestro `00000001`.
- [ ] **`eliminarImagen` está sin escribir** (`services/imagenes.js`, devuelve `null`). Si sobra tiempo: separar bucket y ruta con `separarUrlImagen` (`lib/imagenes/rutasImagen.js`) y llamar `supabase.storage.from(bucket).remove([ruta])`. No bloquea la entrega.

## Fase 2 · Panel de administrador · `/admin/:seccion`

### 2.1 Estructura (primer PR tuyo)
- **`BarraAdministrador`** (archivo **nuevo** `components/estructura/BarraAdministrador.jsx`, **no edites** `BarraSuperior.jsx`): barra morada «Modo administrador», `Pestanas variante="administrador"` con las secciones y **contador**, y «Salir del panel» (→ `/`). Una segunda variante `detalle` (Volver + título + «Salir del panel») para las páginas de detalle.
- **Pestañas:** `publicaciones`, `negocios`, `usuarios`, `categorias`, `administradores`, `bitacora` (**sin «Reportes»**). `alElegir(id)` → `navegar('/admin/' + id)`. Sección desconocida → `NoEncontrada`.
- **Piezas tuyas:** `FilaLista` (fila con avatar/ícono, título, dato secundario, `Etiqueta`, menú ⋮; variante `abre` que se pulsa entera), `Sugerencia` (recuadro morado con ícono `idea`, textos `SUG-01`…`SUG-05`), `ZonaBaja` (recuadro rojo «Eliminar» para el detalle), `VentanaCampo` (sobre `Ventana` con `contenido` y `Campo`, que **A** agrega en su PR 0).
- **Usas de otros:** `Aviso`, `EstadoVacio`, `MenuOpciones`, `VentanaConfirmacion` (todas de A), `Buscador`/`BarraFiltros`/`Etiqueta`/`EncabezadoSeccion` (de B).

### 2.2 Secciones, una por una

| # | Sección | Servicios | Qué muestra y hace | Estados y mensajes |
|:-:|---|---|---|---|
| 1 | **Publicaciones** | `listarPublicaciones({ texto, pagina })`, `darBajaPublicacion({ idPublicacion })` | Buscador, `Sugerencia` `SUG-01`, `FilaLista` (nombre, negocio, tipo). Fila → `/admin/publicacion/:id`. «Ver más» si llegaron 10. Baja desde ⋮ o desde el detalle | `VAC-11` sin publicaciones · `VAC-02` sin resultados · `AVI-02` tras la baja |
| 2 | **Negocios** | `listarNegocios({ texto })`, `darBajaNegocio({ idNegocio })` | Buscador, `SUG-02`, `FilaLista` (nombre, categoría, dueño no necesario). Fila → `/admin/negocio/:id` | `VAC-12` · `VAC-03` · `AVI-02` |
| 3 | **Usuarios** | `listarUsuarios()`, `darBajaUsuario({ idUsuario })` | Buscador **en el cliente** (nombre o matrícula), `SUG-03`, filas con `Avatar`, nombre, matrícula, `Etiqueta` de rol. ⋮ → «Dar de baja». **No** mostrar ⋮ en tu propia fila ni en el maestro | `VAC-13` · `AVI-02` |
| 4 | **Categorías** | `listarCategorias()`, `crearCategoria({ nombreCategoria })`, `modificarCategoria({ idCategoria, nombreCategoria })`, `eliminarCategoria({ idCategoria })` | `SUG-04`, botón «Agregar categoría» → `VentanaCampo`; ⋮ por fila: «Editar» (`VentanaCampo`) y «Eliminar» (`VentanaConfirmacion`). **«Otro» no tiene ⋮** | Vacío `CAT-01` (campo vacío) · `CAT-02` (repetida) dentro de la ventana con `Alerta` · `AVI-03` al crear · `AVI-04` al editar · `AVI-02` al eliminar |
| 5 | **Administradores** | `listarAdministradores()`, `agregarAdministrador({ matricula })`, `darBajaAdministrador({ idUsuario })` | `SUG-05`, «Agregar administrador» → `VentanaCampo` (matrícula). Maestro **sin ⋮** (el servicio igual responde `SIS-04`) | `ADM-01` · `ADM-02` · `ADM-03` en la ventana · `AVI-05` con el `nombre` que devuelve el servicio · `AVI-02` |
| 6 | **Bitácora** | `listarBitacora()` | Tabla de solo lectura: fecha, tipo de baja (`tipo_baja`), dato (`dato_identificador`), quién (`administrador`). **No hay buscador** | `VAC-14` si no hay bajas |

**Reglas de todo el panel:**
- Cada baja: `VentanaConfirmacion` (texto según qué se da de baja; tono rojo) → servicio → si `error`, `Alerta` dentro de la ventana; si no, cerrar, recargar la lista y mostrar `Aviso` (`AVI-02`).
- La **ventana no se cierra** mientras `enviando`; los botones se desactivan.
- Contadores de pestañas: solo donde la lista se carga completa (negocios, usuarios, categorías, administradores, bitácora). En publicaciones no pongas contador.
- Al cambiar de sección se vuelve a cargar y se limpia el buscador.

### 2.3 Modo administrador en detalle y perfil (cuando B suba sus páginas)
1. **Acuerda con B** la prop `modoAdministrador` en `DetallePublicacion` y `PerfilNegocio` (hoy, no al final).
2. En `AppRutas.jsx` cambia las rutas `/admin/publicacion/:id` y `/admin/negocio/:id` para que rendericen esas páginas con `modoAdministrador`.
3. En esos modos: barra `BarraAdministrador variante="detalle"`; **sin** formulario de comentar ni estrellas seleccionables; `ZonaBaja` («Eliminar publicación» / «Eliminar negocio» → baja → `Aviso` y volver a la lista); en el detalle, botón «Eliminar» en **cada comentario** (`darBajaComentario({ idComentario })`, `VentanaConfirmacion`, `AVI-02`).

## Fase 3 · Permisos y pruebas (la noche; **solo tú tienes el contexto de las políticas**)

Haz esto **en la versión de Vercel**, con cuentas reales:

| # | Comprobación | Resultado esperado |
|:-:|---|---|
| 1 | Visitante intenta calificar/comentar | Bloqueado en la interfaz **y** en la base (probar `supabase.from('comentario').insert` sin sesión) |
| 2 | Usuario entra a `/admin/usuarios` por la dirección | `NoEncontrada` con `SIS-04` |
| 3 | Visitante entra a `/perfil` o `/mi-negocio/1` | Lo manda a `/entrar` |
| 4 | Vendedor A intenta `modificarPublicacion`/`eliminarPublicacion` de un negocio de **otro** | `SIS-04` (recuerda: Supabase no da error, el servicio lo detecta) |
| 5 | Leer `credencial_negocio` desde el cliente | Sin permiso |
| 6 | `verificarContrasenaNegocio` de un negocio ajeno | `false` |
| 7 | Baja de una publicación | Se borran imágenes y comentarios; una fila en bitácora |
| 8 | Eliminar categoría con negocios | Sus negocios pasan a «Otro» |
| 9 | Dar de baja al maestro | Rechazado (`SIS-04`) |
| 10 | Un usuario califica dos veces | Una sola fila (se actualiza) |
| 11 | Las vistas del dueño no suman | `contador_interaccion` no cambia al abrir su propia publicación |

Después corre la **lista de 12 pruebas** completa ([07-cobertura-y-pruebas](07-cobertura-y-pruebas.md)) y escribe **todo lo que falle** en una lista con dueño.

## Orden de PR
`PR-0` (`vercel.json`; **ya sube la app**) → `PR-1` (`BarraAdministrador`, `PanelAdministrador` con Publicaciones y Negocios) → `PR-2` (Usuarios, Categorías) → `PR-3` (Administradores, Bitácora) → `PR-4` (modo administrador en detalle/perfil). En cada PR cambia **solo tu línea** de `AppRutas.jsx`.

## Tu lista de verificación final
- [ ] La dirección de Vercel funciona y recargar cualquier ruta no da 404.
- [ ] Cada una de las 6 secciones carga datos reales, con los tres estados.
- [ ] Las 11 comprobaciones de permisos de arriba hechas.
- [ ] `npm run build` y `npm run lint` sin errores.
