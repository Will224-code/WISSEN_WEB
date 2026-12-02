# Día 5 · Plan detallado · Persona B (público y negocio)

> Precisa y **manda sobre** [03-persona-B](03-persona-B-publico-y-negocio.md) si hay diferencias. Antes lee [07-cobertura-y-pruebas](07-cobertura-y-pruebas.md).
> Rama: `b-publico`. Plantilla de página: `src/pages/IniciarSesion.jsx` (estados, `obtenerMensaje`, `Alerta`). Referencia visual: el [boceto](../../../boceto-refinado.html).

**Nombres de campo reales** (vienen de la base; úsalos tal cual):
- `publicacion`: `id_publicacion`, `nombre`, `precio`, `tipo`, `descripcion`, `fecha_creacion`, `imagen_publicacion[{ url_imagen, orden }]`, `negocio{ id_negocio, id_usuario, nombre, telefono, foto_negocio, categoria{ nombre }, red_social_negocio[{ red, enlace }] }` (el detalle trae todo; la lista trae el negocio sin teléfono ni redes).
- `negocio`: `id_negocio`, `id_usuario`, `nombre`, `telefono`, `descripcion`, `foto_negocio`, `id_categoria`, `categoria{ nombre }`, `red_social_negocio[{ red, enlace }]`.
- `comentario`: viene con `autor{ id_usuario, nombre, apellido_paterno, foto_perfil }` o `null`, y `fecha`. **Revisa en `services/comentarios.js` (líneas 72–105) cómo se llama la columna del texto** antes de pintarlo.
- Calificaciones: **revisa lo que devuelven** `obtenerPromedioPublicacion` y `obtenerMiCalificacion` (`services/calificaciones.js`) antes de usarlas.

---

## Fase 0 · Primer PR (≈ 90 min). **Lo esperan A y S**

| # | Pieza | Detalle | Hecho cuando |
|:-:|---|---|---|
| 0.1 | `Etiqueta` | Dato corto con variantes `categoria` y `tipo` | Se ve como el boceto |
| 0.2 | `Precio` | Precio en círculo rojo, formato `$120` | Idem |
| 0.3 | `TarjetaPublicacion` | Props: `publicacion`, `alPulsar`, `nueva`. Imagen principal (la de `orden` menor), cinta, nombre, precio, negocio. Sin imagen → ícono `imagen` | Con datos reales se ve bien |
| 0.4 | `EncabezadoSeccion` | Título con marcatextos + apoyo + acción opcional. La usan **A y S** | Idem |
| 0.5 | `Estrellas` | `modo="lectura"` (pinta `valor`, admite medias) y `modo="seleccion"` (`alElegir(n)`, teclado y `aria-label`) | Se puede elegir 1–5 |
| 0.6 | `Comentario` | Avatar, nombre del autor (si `autor` es `null`: «Usuario»), fecha legible, texto. Variantes `propio` (con «Eliminar») y `administrador` (botón de baja). Props de acción opcionales | Idem |

> Avisa en el grupo cuando esté en `main`. **A y S usan `EncabezadoSeccion` y `TarjetaPublicacion`; si aún no llegan, ellos hacen una versión mínima y la cambian después.**

## Fase 1 · Catálogo y detalle

### 1.1 `Buscador` y `BarraFiltros`
- `Buscador`: cuadro con ícono `buscar`, **controlado**, con *debounce* de ~300 ms para no llamar a Supabase por cada tecla.
- `BarraFiltros`: Buscador + lista de categorías (`listarCategorias`, opción «Todas») + lista de tipo («Todos / Producto / Servicio») + contador «n resultados» + «Limpiar». **Reutilizable en `ListadoNegocios`** (sin tipo, prop `conTipo={false}`) y en el panel de S.

### 1.2 `Catalogo` · `/` · todos
- **Barra:** `BarraSuperior variante="catalogo" activa="catalogo"`. **Servicios:** `listarPublicaciones({ texto, idCategoria, tipo, pagina })`.
- **Comportamiento:** al cambiar cualquier filtro se vuelve a la página 1 y se reemplaza la lista; «Ver más» añade la siguiente página **solo si la anterior trajo 10**. Cargando mientras pide.
- **Estados:** cargando · `VAC-01` (no hay publicaciones, sin filtros) · `VAC-02` (con filtros y sin resultados) · error con `SIS-01` y botón «Reintentar».
- **Contador:** muestra cuántas hay **cargadas**.
- **Hecho cuando:** visitante y usuario ven el catálogo; buscar «brownie» filtra; categoría + tipo combinados funcionan; «Ver más» agrega sin duplicar.

### 1.3 `DetallePublicacion` · `/publicacion/:id` (y modo administrador)
- **Barra:** `BarraSuperior variante="detalle"`. **Servicios:** `obtenerPublicacion`, `listarComentarios({ idPublicacion, orden })`, `obtenerPromedioPublicacion`, `obtenerMiCalificacion` (solo con sesión), `calificarPublicacion`, `crearComentario`, `registrarVistaPublicacion` (opcional).
- **Piezas tuyas:** `Hoja`, `Galeria` (imagen grande + contador «1/3» + miniaturas + flechas `atras`/`siguiente`), `DatoContacto` (ícono + dato; variante botón para WhatsApp), `Ordenar` («Más recientes / Más antiguos»), `FormularioComentario`, `Ruta` (migas: Catálogo › nombre).
- **Muestra:** galería, nombre, `Precio`, `Etiqueta` de categoría y tipo, descripción, «Vendido por» (nombre del negocio → `/negocio/:id`), contacto: teléfono y **WhatsApp** (`https://wa.me/<teléfono solo dígitos>`; añade el código de país **52** si el número tiene 10 dígitos), redes (solo la **primera** de cada red, decisión 9.1), promedio de estrellas.
- **Visitante:** el formulario aparece **bloqueado con candado**; al tocar estrellas, el cuadro o «Comentar» → `VentanaConfirmacion` (ícono `usuario`, tono azul): «Regístrate para calificar y comentar» con «Registrarse» (→ `/registro`) y «Cancelar».
- **Usuario:** puede calificar (1–5; si ya calificó se ve su calificación y se puede cambiar) y comentar. Comentario vacío → `COM-01`. Al publicar: recargar lista y limpiar el cuadro. **No** mostrar el formulario de comentar al dueño del negocio solo si es sencillo (no obligatorio).
- **Orden de comentarios:** `Ordenar` cambia el parámetro `orden` (`recientes` / `antiguos`).
- **Estados:** cargando · publicación inexistente → `NoEncontrada codigo="SIS-03"` · sin comentarios (texto «Aún no hay comentarios» simple) · error de guardado `SIS-05`.
- **Modo administrador (prop `modoAdministrador`):** **no lo hagas tú, lo agrega S**. Solo deja la página lista: que las partes de comentar y la «zona de baja» sean fáciles de ocultar (un `{!modoAdministrador && …}`) y avísale. Acuerden la prop hoy.
- **Contadores (opcional):** `registrarVistaPublicacion` al cargar (una vez) y `registrarClicPublicacion` al pulsar WhatsApp.
- **Hecho cuando:** pruebas 1, 2 y 3 del plan; en celular se ve bien.

## Fase 2 · Negocios

### 2.1 `ListadoNegocios` · `/negocios`
- **Barra:** `variante="catalogo" activa="negocios"`. **Servicios:** `listarNegocios({ texto, idCategoria })`. **Piezas:** `TarjetaNegocio` (foto o ícono `tienda`, nombre, categoría, `Etiqueta`), `FotoNegocio`, `BarraFiltros` sin tipo.
- **Estados:** cargando · `VAC-03` (con búsqueda) · sin negocios (texto simple) · error. Orden: el de registro (ya lo da el servicio).

### 2.2 `PerfilNegocio` · `/negocio/:id` (y modo administrador)
- **Barra:** `variante="catalogo"` (con «Volver»). **Servicios:** `obtenerNegocio`, `listarPublicaciones({ idNegocio, pagina })`.
- **Muestra:** `Credencial` (foto, nombre, categoría, teléfono, descripción o «Este negocio aún no tiene descripción.», redes o «Sin redes sociales»; solo la primera de cada red, con `BotonRed`) + rejilla de `TarjetaPublicacion` + «Ver más».
- **Estados:** `VAC-06` · inexistente → `SIS-03`.
- **Modo administrador:** igual que el detalle: lo agrega S con la prop `modoAdministrador`.

## Fase 3 · Dentro del negocio (necesitas el flujo de A)

> Dependen de que A suba `IngresoNegocio` y `BarraNegocio`. **Haz estas al final** y pruébalas entrando de verdad con contraseña. **Guardia común:** `negocioAbierto.id_negocio` debe ser igual al `:id` de la ruta; si no, `navegar('/mi-negocio/' + id + '/entrar')`.

### 3.1 `DetallePublicacionNegocio` · `/mi-negocio/:id/publicacion/:pid`
- **Barra:** `BarraNegocio` (de A). **Reutiliza** `Hoja`, `Galeria`, `Precio`, `Etiqueta`, `Estrellas` (lectura), `Comentario`, `Ordenar`. **Sin** formulario de comentar.
- **Muestra además:** fecha de creación y el promedio de estrellas con el número de calificaciones.
- **Botón «Opciones»** → `VentanaOpciones` (de A: ver abajo) con «Modificar» (→ `…/editar`), «Eliminar» y «Cancelar». «Eliminar» → `VentanaConfirmacion` (peligro) → `eliminarPublicacion({ idPublicacion })` → volver a `/mi-negocio/:id`. Error de permiso: `SIS-04`.
- **«Salir»:** `cerrarNegocio()` y `navegar('/perfil')`.
- **VentanaOpciones:** si A no la hizo, usa una `Ventana` con tres `Boton`.

### 3.2 `ConfiguracionNegocio` · `/mi-negocio/:id/configuracion`
- **Barra:** `BarraNegocio`. **Servicios:** `obtenerNegocio`.
- **Muestra:** `Avatar`/foto, nombre, `Etiqueta` de categoría, teléfono, descripción, redes (`BotonRed`, solo la primera de cada red).
- **Botones:** «Salir del negocio» → `VentanaConfirmacion` → `cerrarNegocio()` → `/perfil`. «Editar negocio» → **ocúltalo** (`EditarNegocio` está recortada).

## Piezas que construyes (checklist)
`Etiqueta` · `Precio` · `TarjetaPublicacion` · `EncabezadoSeccion` · `Estrellas` · `Comentario` · `Buscador` · `BarraFiltros` · `Hoja` · `Galeria` · `DatoContacto` · `Ordenar` · `FormularioComentario` · `Ruta` · `TarjetaNegocio` · `FotoNegocio` · `Credencial` · `BotonRed`. **Un `.jsx` + un `.css` en `styles/piezas/` por cada una**, y un `.css` por página en `styles/paginas/`.

## Orden de PR
`PR-0` (fase 0) → `PR-1` (`Buscador`, `BarraFiltros`, `Catalogo`) → `PR-2` (`DetallePublicacion`) → `PR-3` (`ListadoNegocios`, `PerfilNegocio`) → `PR-4` (`DetallePublicacionNegocio`, `ConfiguracionNegocio`). En cada PR cambia **solo tu línea** de `AppRutas.jsx`.

## Tu lista de verificación final (antes del congelamiento)
- [ ] `npm run build` y `npm run lint` sin errores.
- [ ] Todas con estados: cargando, vacío y error.
- [ ] Ningún texto de mensaje escrito a mano si existe en `mensajes.js`.
- [ ] Probado a 375 px (celular).
- [ ] Pruebas 1, 2, 3 y 11 del [plan](../01-plan-de-desarrollo.md#7-lista-de-pruebas-antes-de-entregar) hechas en la versión de Vercel.
- [ ] Recargar `/publicacion/:id` y `/negocio/:id` directamente funciona (depende del `vercel.json` de S).
