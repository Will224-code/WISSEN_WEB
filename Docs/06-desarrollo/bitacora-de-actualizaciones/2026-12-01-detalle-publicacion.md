# Día 5 · Persona B · Fase 1: Detalle de publicación (PR-2)

**Fecha:** martes 1 de diciembre de 2026
**Rama:** `b-publico`
**Plan que se sigue:** Día 5 · Plan detallado · Persona B, fase 1 (1.3)

## 1. Qué se hizo

Se construyó la página **DetallePublicacion** (`/publicacion/:id`, pantallas 20 y 21) y las piezas que usa. La ruta `/publicacion/:id` de `AppRutas.jsx` ya apunta a la página real en lugar de `<Marcador />`.

| Tipo | Nombre | Archivos | Qué hace |
|---|---|---|---|
| Pieza | Hoja | `Hoja.jsx` · `hoja.css` | Hoja de cuaderno cuadriculada con margen rojo |
| Pieza | Galeria | `Galeria.jsx` · `galeria.css` | Foto instantánea con cinta, contador «1 / 3», flechas y miniaturas. Ordena las imágenes por `orden` |
| Pieza | ContactoVendedor | `ContactoVendedor.jsx` · `contacto-vendedor.css` | Teléfono del negocio con enlace a WhatsApp y sus redes (solo la primera de cada red, decisión 9.1) |
| Pieza | Ruta | `Ruta.jsx` · `ruta.css` | Migas de pan: Catálogo › nombre |
| Pieza | Ordenar | `Ordenar.jsx` · `ordenar.css` | «Más recientes / Más antiguos» |
| Pieza | FormularioComentario | `FormularioComentario.jsx` · `formulario-comentario.css` | Cuadro con renglones, contador de 200 caracteres y botón «Comentar». Bloqueado con candado para el visitante |
| Apoyo | whatsapp | `lib/whatsapp.js` | Arma `https://wa.me/<dígitos>` y agrega el 52 si el número tiene 10 dígitos |
| Página | DetallePublicacion | `pages/DetallePublicacion.jsx` · `paginas/detalle-publicacion.css` | La página completa |

**Sobre DatoContacto:** A ya hizo una pieza `DatoContacto` (teléfono de solo lectura) en su rama. Para no chocar con su archivo, el detalle usa una pieza propia, `ContactoVendedor`, con el enlace de WhatsApp y las redes. Más adelante se pueden unir en una sola.

## 2. Cómo funciona

- **Barra:** `BarraSuperior variante="detalle"` (con «Volver»).
- **Servicios:** `obtenerPublicacion`, `obtenerPromedioPublicacion`, `obtenerMiCalificacion` (solo con sesión), `listarComentarios({ idPublicacion, orden })`, `calificarPublicacion`, `crearComentario`, `eliminarComentario`, `registrarVistaPublicacion` y `registrarClicPublicacion`.
- **Muestra:** galería, nombre, precio, tipo y categoría, descripción, «Vendido por» (lleva a `/negocio/:id`), teléfono con WhatsApp, redes, promedio de estrellas y comentarios.
- **Visitante:** el formulario aparece bloqueado con candado. Al tocar las estrellas, el cuadro o «Comentar» se abre `VentanaConfirmacion` (ícono de usuario, tono azul) con «Registrarse» (va a `/registro` y, al cancelar, regresa al detalle) y «Cancelar».
- **Usuario:** califica de 1 a 5. Si ya calificó, ve su calificación y la puede cambiar. Comenta, y con el comentario vacío sale **COM-01**. Al publicar se recarga la lista y se limpia el cuadro. En sus propios comentarios aparece «Eliminar».
- **Dueño del negocio:** no ve calificar ni comentar, para no alterar sus propios números.
- **Contadores:** una vista al abrir la publicación y un clic al pulsar el teléfono de WhatsApp.
- **Modo administrador:** la página recibe `modoAdministrador`. Por ahora solo oculta la barra, la calificación y el formulario, y no cuenta la vista. **S** agrega la barra morada y la «Zona de baja».

### Estados

| Estado | Qué se ve |
|---|---|
| Cargando | `Cargando` |
| Publicación inexistente | `NoEncontrada` con **SIS-03** |
| Sin comentarios | «Aún no hay comentarios» |
| Error al cargar comentarios | **SIS-01** y «Reintentar» |
| Error al guardar | El mensaje del servicio (**SIS-05**) junto al formulario o a las estrellas |

## 3. Cumplimiento del plan

| Lo que pide el plan | Estado |
|---|---|
| Barra `detalle`, Hoja, Galeria con contador, miniaturas y flechas | ✔ |
| Precio, tipo y categoría, descripción y «Vendido por» con enlace | ✔ |
| Teléfono y WhatsApp (`wa.me`, con 52 si son 10 dígitos) | ✔ |
| Redes: solo la primera de cada red | ✔ |
| Promedio de estrellas | ✔ |
| Visitante: formulario con candado y ventana «Regístrate para calificar y comentar» | ✔ |
| Usuario: califica, cambia su calificación y comenta; COM-01 si está vacío | ✔ |
| Ordenar comentarios (recientes / antiguos) | ✔ |
| Estados: cargando, SIS-03, sin comentarios, SIS-05 | ✔ |
| Página lista para el modo administrador de S | ✔ |
| Contadores de vista y clic (opcional) | ✔ |
| No mostrar el formulario al dueño (opcional) | ✔ |
| Probado a 375 px | ✔ |

## 4. Verificación

| Prueba | Resultado |
|---|---|
| `npm run lint` | 0 avisos y 0 errores |
| `npm run build` | Compila |
| Pruebas automáticas con datos simulados: datos y contacto, invitación al visitante, calificar, COM-01, comentar y eliminar, dueño sin formulario, SIS-03 y enlace al negocio | 6 de 6 bien |
| Revisión visual en escritorio y celular | Igual al boceto |

## 5. Pendiente

- [ ] Probar con datos reales de Supabase (pruebas 2 y 3 del plan).
- [ ] Avisar a S que la página recibe `modoAdministrador`.
- [ ] Siguiente: **PR-3**, ListadoNegocios y PerfilNegocio.
