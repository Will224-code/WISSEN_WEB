# Día 5 · Persona B · Fase 0: piezas base (PR-0)

**Fecha:** martes 1 de diciembre de 2026
**Rama:** `b-publico`
**Plan que se sigue:** Día 5 · Plan detallado · Persona B, fase 0

## 1. Qué se hizo

Se construyeron las seis piezas de la fase 0, que **A** y **S** necesitan para sus páginas. Cada pieza tiene su `.jsx` en `src/components/` y su `.css` en `src/styles/piezas/`, con colores, tamaños y espacios tomados de `00-variables.css`. El diseño sigue el boceto refinado.

| # | Pieza | Archivos | Qué hace |
|---|---|---|---|
| 0.1 | Etiqueta | `Etiqueta.jsx` · `etiqueta.css` | Dato corto con forma de *chip*. Variante `categoria` (con ícono de etiqueta) y variante `tipo` (Producto o Servicio). La prop `menta` da el fondo menta de la credencial del negocio |
| 0.2 | Precio | `Precio.jsx` · `precio.css` | Precio dentro de un círculo rojo, con formato `$120`, o `$120.50` si tiene centavos |
| 0.3 | TarjetaPublicacion | `TarjetaPublicacion.jsx` · `tarjeta-publicacion.css` | Ficha con cinta adhesiva: imagen principal, nombre, precio en rojo y nombre del negocio. Si no hay imagen, muestra el ícono `imagen`. Con `nueva`, lleva fondo amarillo y la marca «Nueva» |
| 0.4 | EncabezadoSeccion | `EncabezadoSeccion.jsx` · `encabezado-seccion.css` | Título con marcatextos amarillo, texto de apoyo y una acción opcional a la derecha |
| 0.5 | Estrellas | `Estrellas.jsx` · `estrellas.css` | Modo `lectura`: muestra un valor y admite medias y decimales (por ejemplo 4.3). Modo `seleccion`: el usuario elige de 1 a 5 con el ratón o el teclado |
| 0.6 | Comentario | `Comentario.jsx` · `comentario.css` | Avatar, nombre del autor, fecha legible y texto. Variantes `propio` y `administrador`, con el botón «Eliminar» |

También se agregó `src/lib/formatoPrecio.js`, con la función `formatearPrecio`, que usan `Precio` y `TarjetaPublicacion`.

## 2. Cómo se usan

```jsx
<TarjetaPublicacion
  publicacion={publicacion}
  alPulsar={(p) => navegar('/publicacion/' + p.id_publicacion)}
  nueva
/>

<Estrellas valor={4.3} />
<Estrellas modo="seleccion" valor={miCalificacion} alElegir={(n) => calificar(n)} />

<Comentario comentario={c} />
<Comentario comentario={c} variante="propio" alEliminar={(c) => borrar(c)} />
<Comentario comentario={c} variante="administrador" alDarBaja={(c) => darBaja(c)} />

<EncabezadoSeccion titulo="Catálogo" apoyo="Texto de apoyo" accion={<Boton>…</Boton>} />

<Etiqueta variante="categoria">Postres y repostería</Etiqueta>
<Etiqueta variante="tipo">Producto</Etiqueta>
<Precio valor={120} />
```

### Props de cada pieza

| Pieza | Props |
|---|---|
| Etiqueta | `variante` (`categoria` · `tipo`), `menta`, `className`, `children` |
| Precio | `valor`, `tamano` (`normal` · `chico`), `className` |
| TarjetaPublicacion | `publicacion`, `alPulsar(publicacion)`, `nueva`, `className` |
| EncabezadoSeccion | `titulo`, `apoyo`, `accion`, `className` |
| Estrellas | `modo` (`lectura` · `seleccion`), `valor`, `alElegir(n)`, `deshabilitado`, `etiqueta`, `className` |
| Comentario | `comentario`, `variante` (`normal` · `propio` · `administrador`), `alEliminar(comentario)`, `alDarBaja(comentario)`, `calificacion`, `className` |

## 3. Cumplimiento del plan

| # | Pieza | Lo que pide el plan | Estado |
|---|---|---|---|
| 0.1 | Etiqueta | Variantes `categoria` y `tipo` | ✔ |
| 0.2 | Precio | Círculo rojo, formato `$120` | ✔ |
| 0.3 | TarjetaPublicacion | Props `publicacion`, `alPulsar`, `nueva`; imagen de orden menor; cinta, nombre, precio y negocio; ícono `imagen` si no hay foto | ✔ |
| 0.4 | EncabezadoSeccion | Título con marcatextos, apoyo y acción opcional | ✔ |
| 0.5 | Estrellas | `lectura` con medias; `seleccion` con `alElegir(n)`, teclado y `aria-label` | ✔ |
| 0.6 | Comentario | Avatar, autor («Usuario» si es `null`), fecha legible y texto; variantes `propio` y `administrador`; acciones opcionales | ✔ |

## 4. Decisiones tomadas

- **Nombres de campo reales.** Se usan tal como vienen de la base: `nombre`, `precio`, `imagen_publicacion[{ url_imagen, orden }]` y `negocio.nombre` en las publicaciones; `texto`, `fecha` y `autor{ nombre, apellido_paterno, foto_perfil }` en los comentarios (revisado en `services/comentarios.js`).
- **Imagen principal.** Es la de `orden` menor, aunque lleguen desordenadas.
- **Precio en dos formas.** En la tarjeta, el precio va como texto rojo (`.pcard .pr` del boceto); en el detalle, dentro del círculo rojo (`.precio`).
- **`alPulsar` recibe la publicación.** Así la página que usa la tarjeta no tiene que buscarla otra vez para navegar.
- **Estrellas con decimales.** En modo lectura, cada estrella se pinta según el valor: con 4.3 se llenan 4 estrellas completas y el 30 % de la quinta. Así el promedio que devuelve `obtenerPromedioPublicacion` se ve tal cual.
- **Accesibilidad.** En modo selección, las estrellas son un grupo de opciones (`radiogroup`): se mueven con las flechas, Inicio y Fin, y cada una tiene su `aria-label` («3 estrellas»). La tarjeta con `alPulsar` es un `<button>`, así que se puede abrir con el teclado.
- **Comentario sin estrellas obligatorias.** El boceto muestra las estrellas del autor junto a su nombre, pero `listarComentarios` no trae la calificación. Por eso `calificacion` es una prop opcional.
- **Formato de precio aparte.** `formatearPrecio` vive en `src/lib/formatoPrecio.js`, porque el linter pide que los archivos de componentes solo exporten componentes.

## 5. Verificación

| Prueba | Resultado |
|---|---|
| `npm run lint` | 0 avisos y 0 errores |
| `npm run build` | Compila (✓ built) |
| Revisión con datos de ejemplo: con y sin imagen, marca «Nueva», comentario sin autor, estrellas con 4.3 y selección | Se ve como el boceto |

**Incidente:** al principio, `npm run build` fallaba en `Icono.jsx` y `Avatar.jsx`, piezas que ya existían, porque `lucide-react` estaba dañada en la copia local. La causa fue que el proyecto está dentro de OneDrive, que sincroniza `node_modules`. Se borró `node_modules/lucide-react` y se volvió a instalar con `npm install`. No era un error del código.

## 6. Pendiente

- [ ] Subir la rama: `git push -u origin b-publico`.
- [ ] Abrir el Pull Request de `b-publico` a `main` (PR-0) y avisar en el grupo a **A** y **S**.
- [ ] Siguiente: fase 1, **PR-1** (Buscador, BarraFiltros y Catálogo).