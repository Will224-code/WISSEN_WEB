# Día 5 · Persona B · Lo público y el negocio

**Hoy:** todo lo que ve el visitante y el usuario: el catálogo, el detalle con calificaciones y comentarios, los negocios, y después la vista de la publicación y configuración dentro del negocio.
**Antes:** lee [00-para-los-tres.md](00-para-los-tres.md). Tu rama: `b-publico`. Referencia visual: el [boceto](../../../boceto-refinado.html). Páginas y piezas: [documento de desarrollo, secciones 3 y 7](../00-documento-de-desarrollo.md).

---

## 1. Orden de trabajo

| # | Página | Ruta | Servicios | Notas |
|:-:|---|---|---|---|
| 1 | **`Catalogo`** | `/` | `listarPublicaciones` (10 por página), `listarCategorias` | Buscador, filtros (categoría y tipo), `TarjetaPublicacion`, `Cargando`, `VAC-01`/`VAC-02`, «ver más» al bajar |
| 2 | **`DetallePublicacion`** | `/publicacion/:id` | `obtenerPublicacion`, `listarComentarios`, `obtenerPromedioPublicacion`, `obtenerMiCalificacion`, `calificarPublicacion`, `crearComentario` | `Galeria`, `Precio`, datos de contacto (WhatsApp). Visitante: formulario bloqueado con aviso de registro (`VentanaConfirmacion`); usuario: califica y comenta (`COM-01`) |
| 3 | **`ListadoNegocios`** | `/negocios` | `listarNegocios`, `listarCategorias` | Orden de registro; `VAC-03` |
| 4 | **`PerfilNegocio`** | `/negocio/:id` | `obtenerNegocio`, `listarPublicaciones` (del negocio) | Credencial del negocio + sus publicaciones; `VAC-06` |
| 5 | **`DetallePublicacionNegocio`** | `/mi-negocio/:id/publicacion/:pid` | igual que el 2 | Es el detalle **sin formulario**, con la fecha, «Opciones» (modificar/eliminar) y «Salir». **Reutiliza** las piezas del 2 |
| 6 | **`ConfiguracionNegocio`** | `/mi-negocio/:id/configuracion` | `obtenerNegocio` | Datos del negocio, botón «Salir del negocio». El botón «Editar negocio» queda **sin hacer** (recortado) |

**Piezas que construyes** (un `.jsx` + un `.css` en `piezas/`): `Buscador`, `BarraFiltros`, `TarjetaPublicacion`, `Galeria`, `Precio`, `Etiqueta`, `DatoContacto`, `Estrellas` (lectura y selección), `Comentario`, `FormularioComentario`, `Ordenar` (más recientes / más antiguos), `Hoja` (hoja de cuaderno del detalle), `FotoNegocio`, `Credencial`, y los textos «Todavía no…» con la `EstadoVacio` de A.

> **Sube pronto** `TarjetaPublicacion`, `Estrellas` y `Comentario`: A y S los reutilizan.

## 2. Cosas a cuidar

- **Estrellas:** una por usuario y publicación; si cambia, se actualiza (el servicio ya hace el *upsert*). Muestra el promedio y la propia.
- **Visitante vs usuario:** `useAuth()` te dice si hay sesión. Visitante → al tocar estrellas o comentar sale la ventana de registro (`22` del boceto).
- **Autor del comentario:** los comentarios traen nombre y foto del autor por la vista `usuario_publico`. Si se ve vacío, avisa a S.
- **WhatsApp:** el contacto sale del **negocio**, no de la publicación. El enlace es `https://wa.me/<telefono>`.
- **Contadores (opcional):** si te da tiempo, al abrir el detalle llama `registrarVistaPublicacion`, y al pulsar WhatsApp `registrarClicPublicacion` (una línea cada una; no son obligatorios).
- **Modo administrador:** S agregará la barra morada y la «Zona de baja» a `DetallePublicacion` y `PerfilNegocio` con una prop `modoAdministrador`. **Déjale el espacio** y avísale cuando los termines; no lo hagas tú.
- **Páginas de vendedor** (5 y 6): dependen de que A suba `IngresoNegocio` (mediodía). Hazlas **al final** y pruébalas con ese flujo. Hasta entonces, trabaja con el negocio abierto simulado a mano si hace falta.

## 3. Reloj

| Hora | Meta |
|---|---|
| +1 h | `TarjetaPublicacion`, `Estrellas` y `Comentario` en `main` |
| Mediodía | **`Catalogo` y `DetallePublicacion`** funcionando y unidos a `main` |
| Media tarde | `ListadoNegocios` y `PerfilNegocio` |
| ~21:00 | `DetallePublicacionNegocio` y `ConfiguracionNegocio`. **Congelamiento** |
| Noche | Pruebas 1, 2, 3 y 11 de la lista del plan (visitante, usuario, celular de 375 px) |

## Listo cuando…
- [ ] Un visitante abre el catálogo, busca, filtra por categoría y tipo, y abre una publicación.
- [ ] Un usuario califica (y cambia la calificación) y comenta; el visitante ve la invitación a registrarse.
- [ ] Los negocios se listan y su perfil muestra sus publicaciones.
- [ ] Todo se ve bien en el celular (375 px).
- [ ] `npm run build` sin errores.
