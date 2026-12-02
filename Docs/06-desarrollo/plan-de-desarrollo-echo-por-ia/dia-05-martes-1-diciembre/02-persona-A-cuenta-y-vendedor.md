# Día 5 · Persona A · Cuenta y vendedor

**Hoy:** el camino completo de quien **vende**: ver su perfil, añadir un negocio, entrar con su contraseña, crear y modificar publicaciones.
**Antes:** lee [00-para-los-tres.md](00-para-los-tres.md). Tu rama: `a-cuenta`. Referencia visual: el [boceto](../../../boceto-refinado.html). Páginas y piezas de cada una: [documento de desarrollo, sección 3](../00-documento-de-desarrollo.md).

---

## 0. Primera hora: dos piezas que otros esperan

Sube estas **antes** de empezar tus páginas (PR pequeño a `main`):

- [ ] `EstadoVacio` (con variante con botón) — la usan tú, B y S. Textos `VAC-xx` de `mensajes.js`.
- [ ] `MenuOpciones` (menú flotante ⋮) — la usan tú y S.

## 1. Orden de trabajo

| # | Página / pieza | Ruta | Servicios | Notas |
|:-:|---|---|---|---|
| 1 | **`MiPerfil`** | `/perfil` | `obtenerUsuario`, `listarMisNegocios`, `eliminarNegocio` | Con y sin negocios (`VAC-04`); menú ⋮: «Añadir negocio», «Eliminar un negocio» |
| 2 | **`AnadirNegocio`** | `/negocio/nuevo` | `crearNegocio`, `listarCategorias` | Nombre, teléfono, descripción, categoría, contraseña. Errores `FRM-01`, `NEG-01` |
| 3 | **`IngresoNegocio`** | `/mi-negocio/:id/entrar` | `verificarContrasenaNegocio` | **Es la llave del vendedor:** si acierta, guarda el negocio abierto en `AuthContext` y navega a `/mi-negocio/:id`. Error `NEG-02`. **Hazla pronto: B la necesita** |
| 4 | **`PanelNegocio`** | `/mi-negocio/:id` | `listarPublicaciones` (del negocio) | `BarraSuperior` variante `negocio`; `TarjetaPublicacion` (de B) o tarjetas simples; `VAC-05` |
| 5 | **`FormularioPublicacion`** | `/mi-negocio/:id/publicar` y `…/publicacion/:pid/editar` | `crearPublicacion`, `modificarPublicacion`, `subirImagen` | **La más grande.** Misma página para crear y modificar. Hasta 10 imágenes (`PUB-01`), campos obligatorios (`PUB-02`), tipo Producto/Servicio |
| 6 | `EditarPerfil` | `/perfil/editar` | `modificarUsuario`, `subirImagen` | Solo si sobra tiempo. Sin cámara: solo «Elegir foto» |
| — | ~~`EditarNegocio`~~ | — | — | Primero a recortar |

**Piezas que construyes:** `EstadoVacio`, `MenuOpciones`, `SelectorImagenes` (añadir, ver y quitar hasta 10), `Opcion` (radio Producto/Servicio y la de «elegir negocio a eliminar»), `FotoEditable` (solo si haces `EditarPerfil`), `VentanaConfirmacion` (ya la hace S: **pídesela a S o usa la `Ventana` simple** hasta que llegue; acuerden quién la sube primero).

**Usas de B:** `TarjetaPublicacion`, `Etiqueta`, `Precio`, `Galeria`. Si aún no están, tarjetas simples.

## 2. Cosas a cuidar

- **Negocio abierto en memoria:** vive en `AuthContext` y se pierde al recargar (decisión 1 del documento de desarrollo). Al recargar dentro de `/mi-negocio/…`, `RutaProtegida` debe mandarte a `IngresoNegocio`. Pruébalo.
- **Subir imágenes:** el servicio `subirImagen` ya comprime a WebP; tú solo le pasas el archivo y recibes la URL. Si falla, `PUB-03`/`SIS-05`.
- **Crear publicación = varios pasos** (publicación + imágenes). El servicio ya lo hace «todo o nada»; tú solo muestra el `error` si lo hay.
- **Teléfono** del negocio como texto.
- **Salir del negocio:** botón que borra el negocio abierto del contexto y lleva a `/perfil`.

## 3. Reloj

| Hora | Meta |
|---|---|
| +1 h | `EstadoVacio` y `MenuOpciones` en `main` |
| Mediodía | `MiPerfil`, `AnadirNegocio` e **`IngresoNegocio`** unidos a `main` (para que B pueda probar sus páginas de vendedor) |
| Media tarde | `PanelNegocio` y `FormularioPublicacion` (crear) |
| ~21:00 | `FormularioPublicacion` (modificar) funcionando. **Congelamiento** |
| Noche | Pruebas 4, 5 y 12 de la lista del plan (vendedor; recargar dentro del negocio) |

## Listo cuando…
- [ ] Un usuario nuevo se registra, añade un negocio, **entra con su contraseña**, crea una publicación con imágenes y la ve en el catálogo.
- [ ] Puede modificar y eliminar esa publicación.
- [ ] Recargar dentro del negocio vuelve a pedir la contraseña.
- [ ] `npm run build` sin errores.
