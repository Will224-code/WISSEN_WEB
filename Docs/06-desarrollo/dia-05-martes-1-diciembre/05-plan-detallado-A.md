# Día 5 · Plan detallado · Persona A (cuenta y vendedor)

> Precisa y **manda sobre** [02-persona-A](02-persona-A-cuenta-y-vendedor.md) si hay diferencias. Antes lee [07-cobertura-y-pruebas](07-cobertura-y-pruebas.md) (los hallazgos del repositorio que cambian cosas).
> Rama: `a-cuenta`. **Plantilla para todas tus páginas de formulario:** copia el patrón de `src/pages/IniciarSesion.jsx` (estado por campo, `FRM-01` al primer campo vacío, `Alerta`, botón deshabilitado mientras envía, `obtenerMensaje`).

---

## Fase 0 · Primer PR (≈ 60–75 min). **Lo esperan B y S**

Sube todo esto junto en un solo PR pequeño y avisa en el grupo.

| # | Qué | Detalle exacto | Hecho cuando |
|:-:|---|---|---|
| 0.1 | **`mensajes.js`: agregar `VAC-01`…`VAC-14` y `SUG-01`…`SUG-06`** | Textos exactos de las secciones 6.3 y 6.4 del [documento de desarrollo](../00-documento-de-desarrollo.md). Hoy **no existen**. Eres la única que toca este archivo; si falta otro código, te lo piden | `obtenerMensaje('VAC-04')` devuelve el texto |
| 0.2 | **`Ventana`: ranura `contenido`** | Hoy `Ventana` solo tiene ícono, título, texto y botones. Agrega una prop `contenido` (se dibuja entre el texto y los botones) para meter un `Campo` | Una ventana puede llevar un campo |
| 0.3 | **`VentanaConfirmacion`** | Sobre `Ventana`: props `icono`, `tono`, `titulo`, `texto`, `textoConfirmar`, `textoCancelar`, `peligro`, `alConfirmar`, `alCancelar`, `contenido`. Estado `enviando` desactiva botones. La usan **los tres** (bajas, eliminar publicación/negocio, aviso de registro, salir del negocio) | Se abre, se cierra con Escape, confirma |
| 0.4 | **`EstadoVacio`** | Ícono `bandeja`, texto, botón opcional. Props `mensaje` (código `VAC-xx`) o `texto`, y `accion={{ etiqueta, alPulsar }}` | Se ve como el boceto |
| 0.5 | **`MenuOpciones`** | Botón ⋮ (`opciones`) que abre un menú flotante; se cierra al pulsar fuera o con Escape. Props: `opciones=[{ etiqueta, alPulsar, peligro }]` | Se abre y cierra bien |
| 0.6 | **`Aviso`** | Mensaje de éxito que desaparece a los ~4 s (`role="status"`). Props `mensaje` y `alCerrar`. Lo usan A y S | Aparece y se va solo |

## Fase 1 · Cuenta

### 1.1 `MiPerfil` · `/perfil` · usuario
- **Barra:** `BarraSuperior variante="perfil"`. **Servicios:** `listarMisNegocios`, `eliminarNegocio`, `salir` (de `useAuth`).
- **Muestra:** `Avatar grande`, nombre completo, matrícula, licenciatura, semestre y edad (todo de `usuario` en `useAuth()`; no hace falta llamar `obtenerUsuario`).
- **Botones:** «Editar perfil» → `/perfil/editar` (**ocúltalo si `EditarPerfil` no se hace**), «Cerrar sesión» (`salir()` y luego `navegar('/entrar')`).
- **Mis negocios:** `FilaNegocio` (foto o ícono `tienda`, nombre, categoría). Al pulsar → `/mi-negocio/:id/entrar`.
- **Menú ⋮ (`MenuOpciones`):** «Añadir un negocio» → `/negocio/nuevo`; «Eliminar un negocio» (solo si tiene negocios).
- **Eliminar un negocio** (flujo del boceto 18 → 19):
  1. `VentanaEleccion`: lista con `Opcion` (radio) de sus negocios + «Continuar».
  2. `VentanaConfirmacion` con `Campo` contraseña (`contenido`), tono rojo.
  3. `eliminarNegocio({ idNegocio, contrasenaNegocio })`. Error `NEG-02` dentro de la ventana, con `Alerta`.
  4. Éxito: cerrar, `Aviso` `AVI-01`, recargar la lista. Si no quedan negocios: `VAC-04`.
- **Estados:** cargando (`Cargando`) · vacío `VAC-04` con botón «Añadir un negocio» · error de carga (`Alerta` + «Reintentar», `SIS-01`/`SIS-06`).
- **Hecho cuando:** con y sin negocios se ve bien; eliminar un negocio con contraseña buena lo borra y con mala muestra `NEG-02`.

### 1.2 `AnadirNegocio` · `/negocio/nuevo` · usuario
- **Estructura:** `Pagina` + `Tarjeta` centrada (sin barra). **Servicios:** `listarCategorias`, `crearNegocio`.
- **Campos (en este orden):** Nombre · Teléfono (texto, con lada) · Descripción (opcional, `area`) · Categoría (`Campo tipo="lista"`, marcador «Elige una categoría») · Contraseña del negocio (`contrasena`).
- **Validación (antes de enviar, un error a la vez):** `FRM-01` con el nombre del campo vacío; categoría vacía → `NEG-01`. El servicio vuelve a validar.
- **Botones:** «Guardar negocio» y «Cancelar» (→ `/perfil`).
- **Éxito:** `navegar('/perfil')` (el negocio ya aparece en la lista).
- **Estados:** categorías cargando; si `listarCategorias` falla, `Alerta` y botón desactivado.
- **Hecho cuando:** se crea el negocio con categoría «Otro» y con otra; sin categoría muestra `NEG-01`.

### 1.3 `IngresoNegocio` · `/mi-negocio/:id/entrar` · usuario dueño — **hazla ANTES que el panel**
- **Estructura:** `Pagina` + `Tarjeta` centrada. **Servicios:** `obtenerNegocio`, `listarMisNegocios` (para comprobar que es suyo), `verificarContrasenaNegocio`.
- **Muestra:** foto o ícono `tienda`, nombre del negocio, `Campo` contraseña, «Entrar», «Volver» (→ `/perfil`).
- **Flujo:** si el negocio **no es del usuario** → `NoEncontrada codigo="SIS-04"`. Si acierta: `abrirNegocio(negocio)` (de `useAuth`) y `navegar('/mi-negocio/' + id)`. Si falla: `NEG-02`.
- ⚠️ **Revisa qué devuelve `verificarContrasenaNegocio`** (líneas 321–349 de `services/negocios.js`): confirma si el acierto viene como `datos: true` o como ausencia de `error`, y usa eso.
- **Hecho cuando:** contraseña buena → llega al panel; mala → `NEG-02`; **recargar dentro del panel regresa aquí**.

> **En cuanto esté:** PR a `main` y avisa a B (sus páginas de vendedor se prueban con este flujo).

## Fase 2 · Vendedor

**Regla común:** en todas las páginas `/mi-negocio/:id/...` compara `negocioAbierto.id_negocio` con el `:id` de la ruta; si no coincide, `navegar('/mi-negocio/' + id + '/entrar')`. (`RutaProtegida` solo mira que haya *algún* negocio abierto.)

### 2.1 `BarraNegocio` (estructura nueva, archivo propio)
Archivo nuevo `components/estructura/BarraNegocio.jsx` (**no edites `BarraSuperior.jsx`**, para no chocar con S). Foto y nombre del negocio + `Pestanas` («Panel inicial» → `/mi-negocio/:id`, «Configuración» → `…/configuracion`). **Sin pestaña «Reportes»** (recortada). La usan tus páginas y las de B (`DetallePublicacionNegocio`, `ConfiguracionNegocio`): avísale.

### 2.2 `PanelNegocio` · `/mi-negocio/:id`
- **Servicios:** `listarPublicaciones({ idNegocio, pagina })`.
- **Muestra:** `BarraNegocio`, `EncabezadoSeccion` (de B; si no está, un `h2`) «Mis publicaciones» con botón «Agregar publicación» (→ `…/publicar`), rejilla de `TarjetaPublicacion` (de B) → `…/publicacion/:pid`. «Ver más» si llegaron 10.
- **Estados:** cargando · vacío `VAC-05` · error con «Reintentar».
- **Hecho cuando:** salen solo las publicaciones de **ese** negocio y la nueva aparece al volver del formulario.

### 2.3 `FormularioPublicacion` · `…/publicar` y `…/publicacion/:pid/editar`
Una sola página; si hay `:pid` es modificar.
- **Piezas tuyas:** `SelectorImagenes` (añadir con `<input type="file" accept="image/jpeg,image/png,image/webp" multiple>`, miniaturas con `URL.createObjectURL`, botón ✕ por imagen, contador «n/10», la primera marcada como principal), `Opcion` (radio Producto / Servicio), `DatoContacto` (muestra el teléfono del negocio, solo lectura; **B** lo crea).
- **Campos:** Nombre · Tipo (`Opcion`) · Precio (`numero`, ≥ 0) · Descripción (`area`) · Imágenes.
- **Al elegir archivos:** más de 10 en total → `PUB-01`; si `esImagenPermitida` falla → `PUB-03` (usa `lib/imagenes/validarImagen`).
- **Al guardar (crear):** 1) validar (todo lleno y ≥ 1 imagen → si no, `PUB-02`); 2) `subirImagen({ archivo, destino: 'producto' })` por cada archivo (en orden); si una falla, mostrar su error y **no seguir**; 3) `crearPublicacion({ idNegocio, nombrePublicacion, tipoPublicacion, descripcionPublicacion, precioPublicacion, urlsImagenes })`; 4) éxito → `navegar('/mi-negocio/' + id)`.
- **Al guardar (modificar):** cargar con `obtenerPublicacion` y precargar campos e imágenes (las existentes son URLs, las nuevas son `File`); subir solo las nuevas; mandar `urlsImagenes` **completo y en orden** (reemplaza todo); `modificarPublicacion`. Éxito → volver al detalle del negocio.
- **Estados:** cargando (modo editar) · enviando (botón desactivado, «Guardando…») · errores con `Alerta`.
- ⚠️ **Imágenes quitadas al modificar:** `eliminarImagen` está sin escribir (devuelve `null`); quedan huérfanas en Storage. **No bloquea la entrega.** S la completa si le sobra tiempo.
- **Hecho cuando:** crear con 1 y con 10 imágenes; modificar cambiando nombre, precio y una imagen; 11 imágenes → `PUB-01`.

## Fase 3 · Solo si sobra tiempo (en este orden)
1. **`EditarPerfil`** `/perfil/editar`: campos nombre, apellidos, edad, licenciatura (`LICENCIATURAS` de `lib/licenciaturas.js`), semestre; `FotoEditable` (menú: Ver foto / Elegir foto; **sin cámara**); `modificarUsuario`; foto con `subirImagen({ destino: 'perfil' })`; error `ACC-02`/`FRM-01`. Después de guardar, `refrescar()` no está expuesto en `useAuth`: **recarga el usuario con `usuarioActual()`**, o pide a S/B no tocar el contexto: la forma más simple es `window.location.assign('/perfil')`.
2. **`EditarNegocio`** (recortada por defecto).

## Entregables y orden de PR
`PR-0` (fase 0) → `PR-1` (MiPerfil, AnadirNegocio, IngresoNegocio) → `PR-2` (BarraNegocio, PanelNegocio) → `PR-3` (FormularioPublicacion) → `PR-4` (EditarPerfil). **Al subir cada uno:** cambia **solo tu línea** de `AppRutas.jsx` (de `<Marcador/>` a tu página) y borra su `import Marcador` solo si ya nadie lo usa.

## Tu lista de verificación final (antes del congelamiento)
- [ ] `npm run build` y `npm run lint` sin errores.
- [ ] Ninguna página tuya tiene texto escrito a mano que exista en `mensajes.js`.
- [ ] Todas con estados: cargando, vacío y error.
- [ ] Probado a 375 px (celular): nada se sale ni hay scroll horizontal.
- [ ] Pruebas 3 (parte de registro), 4, 5 y 12 del [plan](../01-plan-de-desarrollo.md#7-lista-de-pruebas-antes-de-entregar) hechas en la versión de Vercel.
