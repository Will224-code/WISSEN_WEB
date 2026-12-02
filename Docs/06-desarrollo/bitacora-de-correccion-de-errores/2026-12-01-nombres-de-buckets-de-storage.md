# 1 de diciembre de 2026 · Corrección · Nombres de los buckets de Storage

**Responsable:** William Enrique Caamal Caamal · **Rama:** `rama-will-services` · **Archivo:** `src/services/imagenes.js`

El servicio de imágenes pedía a Supabase Storage buckets con nombres distintos a los que tienen en Supabase y a los que dicen la [guía 02](../plan-de-desarrollo-echo-por-ia/02-guia-supabase-funciones-y-permisos.md) y el [documento 03](../plan-de-desarrollo-echo-por-ia/03-lo-que-llaman-los-servicios.md). Con esos nombres, subir una foto de perfil, de negocio o de publicación iba a fallar porque el bucket no existía.

---

## 1. Qué se cambió

En la constante `BUCKETS` (líneas 13 a 15):

| Para qué se usa | Antes | Ahora |
|---|---|---|
| Foto de perfil | `fotos_perfil` | `foto_perfil` |
| Foto de negocio | `fotos_negocio` | `foto_negocios` |
| Imágenes de una publicación | `imagenes_publicacion` | `imagen_productos` |

El cambio fue solo de esos tres textos. Las funciones `subirImagen` y `eliminarImagen` no se modificaron.

## 2. Qué se revisó y no se cambió

- **Tabla de imágenes de las publicaciones:** se llama `imagen_publicacion` en Supabase, igual que en el código. No lleva cambios. El nombre `imagen_productos` es el del bucket, no el de la tabla.
- **Documentos:** ya decían `foto_perfil`, `foto_negocios` e `imagen_productos`, así que tampoco se tocaron.
- El código ya no tiene ningún `fotos_perfil` ni `fotos_negocio`.

## 3. Cómo se comprobó

- `npm run lint` y `npm run build` pasan.
- **Todavía no se probó la subida de imágenes**, porque necesita una cuenta con sesión.

## 4. Pendientes

- Con una cuenta, subir una foto de perfil, una foto de negocio y una imagen de publicación, y comprobar que aparecen en su bucket.
- Si algún bucket responde con un error de «bucket no encontrado», revisar el nombre exacto en Supabase y corregirlo en `BUCKETS`.
