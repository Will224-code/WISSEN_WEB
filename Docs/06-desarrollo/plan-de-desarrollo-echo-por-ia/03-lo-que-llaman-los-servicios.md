# 03 · Lo que ya llaman los servicios del frontend (para Supabase)

**Para:** la persona de Supabase · **Complementa a:** [02 · Guía de Supabase](02-guia-supabase-funciones-y-permisos.md)
**Dónde está el código:** `Proyecto_web/wissen-web/src/services/` (los nombres de las funciones están declarados como constantes al inicio de cada archivo).

> **Regla:** si ya creaste una función o vista con otro nombre, **respeta el tuyo** y avisa cuál es; el frontend lo cambia en **una sola línea** (la constante de arriba del archivo). Si no existe, usa el nombre de esta lista.
> **Los `id` de `negocio`, `publicacion`, `comentario` y `categoria` son `int8`:** los parámetros deben ser **`bigint`**, no `uuid`. Solo `usuario` usa `uuid`.

---

## 1. Funciones (rpc) que el frontend llama

Cuando una función rechace algo, debe **lanzar el código como mensaje** (`raise exception 'NEG-02';`). El frontend lo lee y muestra el texto que corresponde.

| Función | Parámetros | Devuelve | Códigos que puede lanzar | La llama | Estado |
|---|---|---|---|---|---|
| `dar_de_baja_usuario` | `p_id_usuario uuid` | nada | `SIS-04` | `usuarios.js` | |
| `agregar_administrador` | `p_matricula text` | nada | `ADM-02`, `ADM-03`, `SIS-04` | `administracion.js` | ✔ ya existe |
| `dar_de_baja_administrador` | `p_id_usuario uuid` | nada | `SIS-04` | `administracion.js` | ✔ ya existe |
| `establecer_contrasena_negocio` | `p_id_negocio bigint`, `p_contrasena text` | nada | `SIS-04` | `negocios.js` | |
| `verificar_contrasena_negocio` | `p_id_negocio bigint`, `p_contrasena text` | **`boolean`** (`true` / `false`) | — | `negocios.js` | |
| `eliminar_negocio` | `p_id_negocio bigint`, `p_contrasena text` | nada | `NEG-02`, `SIS-04` | `negocios.js` | |
| `dar_de_baja_negocio` | `p_id_negocio bigint` | nada | `SIS-04` | `negocios.js` | |
| `dar_de_baja_publicacion` | `p_id_publicacion bigint` | nada | `SIS-04` | `publicaciones.js` | |
| `dar_de_baja_comentario` | `p_id_comentario bigint` | nada | `SIS-04` | `comentarios.js` | |
| `eliminar_categoria` | `p_id_categoria bigint` | nada | `SIS-04` (no admin, o es «Otro») | `categorias.js` | |
| `registrar_interaccion` | `p_id_publicacion bigint`, `p_tipo text` (`'vista'` o `'clic_whatsapp'`) | nada | — | `reportes.js` | |
| `resumen_negocio` | `p_id_negocio bigint`, `p_mes date` | *(ver abajo)* | `SIS-04` | `reportes.js` | P3 |
| `resumen_publicacion` | `p_id_publicacion bigint`, `p_mes date` | *(ver abajo)* | `SIS-04` | `reportes.js` | P3 |
| `resumen_general` | `p_mes date` | *(ver abajo)* | `SIS-04` | `reportes.js` | P3 |

**Notas por función**

- **`verificar_contrasena_negocio`:** solo el dueño del negocio. Para cualquier otro devuelve `false`.
- **`registrar_interaccion`:** la pueden llamar también los **visitantes** (`grant execute ... to anon, authenticated`). Si quien llama es el dueño del negocio, **no suma**. `p_mes` llega como el primer día del mes (`2026-11-01`).
- **Bajas (`dar_de_baja_*`):** comprobar `es_admin()`, escribir en `bitacora_baja` y borrar. Las columnas reales de la bitácora son `tipo_baja`, `dato_identificador`, `administrador` y `fecha` (la guía 02 las llamaba distinto; usa las reales).
- **Reportes (P3):** **avisa qué columnas devuelve cada resumen** (por ejemplo, vistas y clics totales, y por publicación o por día) para que el frontend las pinte. Si no alcanza el tiempo, estas tres no se hacen (ver sección 2 del plan).

---

## 2. Una vista que hace falta: `usuario_publico`

La tabla `usuario` solo se puede leer **la fila propia** (o todas si es administrador). Pero los comentarios deben mostrar **el nombre y la foto del autor**, que es otra persona. Para eso se necesita una vista con **solo los datos públicos**:

```sql
create or replace view public.usuario_publico as
  select id_usuario, nombre, apellido_paterno, foto_perfil
  from public.usuario;

grant select on public.usuario_publico to anon, authenticated;
```

> Si la vista usa permisos del dueño (el comportamiento por defecto), cualquiera puede leer esas **cuatro columnas** de todos los usuarios, y nada más. **No** incluir matrícula, edad, rol ni licenciatura.
> Sin esta vista, los comentarios llegan, pero **sin nombre de autor** (el frontend lo tolera, pero se verá vacío).

---

## 3. Restricciones y relaciones que el código da por hechas

**Restricciones únicas**

| Tabla | Columnas | Por qué |
|---|---|---|
| `calificacion` | `(id_publicacion, id_usuario)` | `calificarPublicacion` usa *upsert*: sin esta restricción **falla** |
| `categoria` | `nombre` | El error `23505` se traduce a «Esa categoría ya existe» (`CAT-02`) |
| `contador_interaccion` | `(id_publicacion, tipo, dia)` | Para sumar con `on conflict` |
| `usuario` | `matricula` | Ya existe |

**Llaves foráneas** (las consultas piden datos relacionados en una sola llamada; sin estas relaciones fallan):

| Desde | Hacia |
|---|---|
| `negocio.id_categoria` | `categoria.id_categoria` |
| `publicacion.id_negocio` | `negocio.id_negocio` |
| `imagen_publicacion.id_publicacion` | `publicacion.id_publicacion` |
| `red_social_negocio.id_negocio` | `negocio.id_negocio` |
| `comentario.id_publicacion` | `publicacion.id_publicacion` |
| `calificacion.id_publicacion` | `publicacion.id_publicacion` |

**Borrado en cascada (`on delete cascade`)**

`negocio` → sus `publicacion`, `red_social_negocio` y `credencial_negocio` · `publicacion` → sus `imagen_publicacion`, `comentario`, `calificacion` y `contador_interaccion`.

---

## 4. Permisos que usan los servicios (resumen)

Detalle completo en la [sección 5 de la guía 02](02-guia-supabase-funciones-y-permisos.md#5-permisos-por-tabla-rls). Lo que el código **da por hecho**:

| Servicio | Lee | Escribe |
|---|---|---|
| `categorias` | Cualquiera (también visitantes) | Solo administrador (el borrado, por función) |
| `negocios` | Cualquiera | Crear: usuario con sesión con `id_usuario = auth.uid()`. Editar y borrar sus **redes**: solo el dueño |
| `publicaciones` | Cualquiera | Crear, editar y borrar: solo el dueño del negocio. Las **imágenes** (`imagen_publicacion`): igual |
| `calificaciones` | Cualquiera | Crear y **actualizar** la propia (el *upsert* necesita las dos políticas: `INSERT` y `UPDATE`) |
| `comentarios` | Cualquiera | Crear con `id_usuario = auth.uid()`; editar y borrar solo el propio |
| `administracion` | Solo administrador | Por funciones |
| `bitacora_baja` | Solo administrador | Solo desde las funciones |
| Storage (`foto_perfil`, `foto_negocios`, `imagen_productos`) | Público | Cada usuario en **su carpeta** (`<id del usuario>/archivo.webp`) |

> **Recordatorio:** `delete` y `update` sin permiso **no dan error** en Supabase: afectan 0 filas y responden que todo salió bien. El frontend ya lo detecta pidiendo de vuelta las filas afectadas.

---

## 5. Cómo avisar

Una línea por cosa en el grupo:

```
✔ verificar_contrasena_negocio(p_id_negocio bigint, p_contrasena text) → boolean
✔ vista usuario_publico
~ eliminar_negocio: la llamé borrar_negocio(p_id, p_clave)   ← así la nombré yo
✘ resumen_general — no alcanzó, se recorta
```
