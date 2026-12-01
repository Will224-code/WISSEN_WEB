# Día 5 · Informe de la entrega de Persona A (cuenta y vendedor)

Fecha: martes 1 de diciembre de 2026 · Rama: `a-base` · Plan: `05-plan-detallado-A.md`

## 1. Resumen
Se construyó todo el flujo del vendedor: perfil del usuario, alta y baja de negocios, ingreso al negocio con contraseña, panel de publicaciones y alta, modificación y baja de publicaciones. La Fase 0 (ventanas, `EstadoVacio`, `MenuOpciones`, `Aviso`, mensajes VAC/SUG) ya estaba en `main` y no se tocó.

## 2. Páginas nuevas
| Ruta | Archivo | Qué hace |
|---|---|---|
| `/mi-negocio/:id/entrar` | `pages/IngresoNegocio.jsx` | Pide la contraseña del negocio. Si el negocio no es del usuario: SIS-04. Error de contraseña: NEG-02. |
| `/perfil` | `pages/MiPerfil.jsx` | Datos del usuario, «Cerrar sesión», lista «Mis negocios», menú ⋮ (añadir / eliminar negocio). Estados: cargando, VAC-04, error con «Reintentar». Eliminar: elegir negocio → contraseña → AVI-01. |
| `/negocio/nuevo` | `pages/AnadirNegocio.jsx` | Formulario con FRM-01 por campo y NEG-01 para la categoría. Si fallan las categorías, alerta y botón desactivado. |
| `/mi-negocio/:id` | `pages/PanelNegocio.jsx` | Lista de publicaciones (10 por página, «Ver más»), VAC-05, «Reintentar». |
| `/mi-negocio/:id/publicar` y `/…/publicacion/:pid/editar` | `pages/FormularioPublicacion.jsx` | Crear y modificar. Hasta 10 imágenes, PUB-01/02/03. Al modificar solo se suben las imágenes nuevas. |
| `/mi-negocio/:id/publicacion/:pid` | `pages/DetallePublicacionNegocio.jsx` | Detalle con galería, fecha, contacto, «Opciones» (modificar / eliminar). |

## 3. Piezas nuevas (cada una con su `.css` en `styles/piezas/`)
`FotoNegocio`, `FilaNegocio`, `Opcion`, `VentanaEleccion`, `VentanaOpciones`, `SelectorImagenes`, `DatoContacto`, `PublicacionPanel` y `estructura/BarraNegocio` (foto y nombre del negocio, pestañas «Panel inicial» y «Configuración», «Salir del negocio»; variante `detalle` con «Volver»).

## 4. Utilidades nuevas
- `lib/useCarga.js`: copia propia del hook de carga (devuelve `datos, error, cargando, recargar`), para no depender de `pages/admin/apoyo`. `cargar` debe ser estable.
- `lib/useNegocioAbierto.js`: guardia de las páginas `/mi-negocio/:id/...`. Si el negocio abierto no coincide con el de la ruta (por ejemplo tras recargar), manda a `/mi-negocio/:id/entrar`.

## 5. Archivo modificado
`routes/AppRutas.jsx`: solo las líneas propias. Perfil, añadir negocio, ingreso, panel, detalle, publicar y editar dejan de usar `Marcador`. Las rutas del panel, detalle, publicar y editar pasaron de nivel `vendedor` a `usuario` porque la guardia vive en cada página; así, al recargar, se vuelve al ingreso en lugar de ver SIS-04. `Marcador` sigue importado porque otras rutas lo usan.

## 6. Decisiones
- Al entrar a `/perfil` se cierra el negocio abierto (`cerrarNegocio()`), y «Salir del negocio» solo navega a `/perfil`. Hacerlo al revés provocaba que la guardia redirigiera al ingreso.
- Los textos salen de `lib/mensajes.js` cuando existe un código; solo las etiquetas de interfaz van directas.
- Las imágenes no se borran de Storage si el usuario las quita antes de guardar (no se habían subido todavía); las imágenes viejas las limpia el servicio.

## 7. Pruebas realizadas
`npm run build` y `npm run lint` sin errores ni avisos. Playwright con Supabase simulado, a 1024 y 375 px, sin desborde horizontal ni errores de consola. Se verificó: datos del perfil, solo mis negocios, ingreso con contraseña buena y mala, recarga dentro del panel, negocio ajeno (SIS-04), crear publicación con 2 imágenes (cambio de principal), PUB-01/02/03, modificar (datos e imágenes precargadas, solo se sube la nueva), eliminar publicación, añadir negocio con cada validación, eliminar negocio (contraseña mala y buena, AVI-01), VAC-04, categorías que fallan y cerrar sesión.
**No** se probó contra el Supabase real porque el registro sigue bloqueado (ver informe para S).

## 8. Pendiente de Persona A
- `EditarPerfil` (`/perfil/editar`) y el botón «Editar perfil» en `MiPerfil` (aún no existe).
- `EditarNegocio` y `/mi-negocio/:id/configuracion` (siguen con `Marcador`; la pestaña «Configuración» de `BarraNegocio` ya apunta ahí).
- Foto del negocio y redes sociales al añadir negocio (hoy se crea sin foto ni redes).
- Prueba manual con datos reales en cuanto S arregle el backend.
