# Día 5 · Persona S · Despliegue, panel de administrador y permisos

**Hoy:** la base ya está, así que pasas a ser el **tercer frontend**. Tienes tres encargos: (1) poner la app en Vercel, (2) construir el panel de administrador y (3) comprobar que los permisos funcionan con cuentas reales.
**Antes:** lee [00-para-los-tres.md](00-para-los-tres.md). Tu rama: `s-admin`.

---

## 1. Despliegue en Vercel (primera hora, **antes que todo lo demás**)

Se hace primero porque todos prueban sobre la versión publicada y porque, si falla, hay que enterarse hoy, no mañana.

- [ ] En Vercel: importar el repositorio. **Directorio raíz:** `Proyecto_web/wissen-web`. Preset: Vite. Comando `npm run build`, salida `dist`.
- [ ] Variables de entorno (Settings → Environment Variables): `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. **Nunca** la `service_role key` ([ADR-007](../../../03-arquitectura/decisiones/ADR-007-despliegue-y-entornos.md)).
- [ ] **Recarga de rutas:** como es una SPA, hay que crear `Proyecto_web/wissen-web/vercel.json` con la reescritura a `index.html`; si no, recargar `/perfil` da 404:
  ```json
  { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
  ```
- [ ] En Supabase → Authentication → URL Configuration: poner la dirección de Vercel como *Site URL* y en las redirecciones permitidas.
- [ ] Comprobar en la dirección pública: se abre, se puede **registrar e iniciar sesión**, y recargar en `/entrar` no da 404.
- [ ] Pasar la dirección al grupo. **Cada Pull Request unido a `main` se despliega solo**; ahí prueban.

## 2. Panel de administrador (el grueso del día)

Una sola página, `src/pages/PanelAdministrador.jsx`, ruta `/admin/:seccion`, con pestañas (ver [documento de desarrollo, secciones 3 y 4](../00-documento-de-desarrollo.md)). Solo entra el administrador (`RutaProtegida` ya lo cubre).

**Orden de trabajo** (de lo más importante a lo recortable):

| # | Sección | Servicio y funciones | Notas |
|:-:|---|---|---|
| 1 | **Publicaciones** | `listarPublicaciones`, `darBajaPublicacion` | Lista con buscador y filtros; al pulsar una fila se abre el detalle en modo administrador |
| 2 | **Negocios** | `listarNegocios`, `darBajaNegocio` | Igual |
| 3 | **Usuarios** | `listarUsuarios`, `darBajaUsuario` | Menú ⋮ por fila |
| 4 | **Categorías** | `listarCategorias`, `crearCategoria`, `modificarCategoria`, `eliminarCategoria` | Ventanas «Agregar» y «Editar» (`VentanaCampo`); «Otro» no se edita ni se elimina |
| 5 | Administradores | `listarAdministradores`, `agregarAdministrador`, `darBajaAdministrador` | El maestro no se puede dar de baja (`SUG-05`) |
| 6 | Bitácora | `listarBitacora` | Solo lectura |
| — | ~~Reportes~~ | — | **Recortado** |

**Piezas que construyes tú** (un `.jsx` + un `.css` en `piezas/` por cada una): `FilaLista`, `Sugerencia` (textos `SUG-01` a `SUG-05`), `Aviso` (éxito que desaparece, `AVI-01` a `AVI-05`), `ZonaBaja`, `VentanaConfirmacion` y `VentanaCampo` (sobre la `Ventana` que ya existe).
**Usas de otros:** `EstadoVacio` y `MenuOpciones` (de A), `Buscador`, `BarraFiltros` y `Etiqueta` (de B). Mientras llegan, usa un `<input>` y un `<button>` simples.

**Reglas:**
- Cada baja: ventana de confirmación → servicio → `Aviso` «Baja registrada en la bitácora» (`AVI-02`).
- Si el servicio devuelve `error`, se muestra con `Alerta`; si no, se refresca la lista.
- La barra morada de administrador y la pestaña «Salir del panel»: variante `administrador` de `BarraSuperior`. **Tú agregas esa variante** (avisa a A, que es dueña de ese archivo).

## 3. Modo administrador en el detalle y perfil (cuando B termine)

Cuando B suba `DetallePublicacion` y `PerfilNegocio` (mediodía/media tarde), tú agregas lo de administrador: barra morada con «Volver», `ZonaBaja` («Eliminar»), botón «Eliminar» en cada comentario (`darBajaComentario`) y sin formulario de comentar. Las rutas `/admin/publicacion/:id` y `/admin/negocio/:id` ya están. **Acuerda con B** cómo (una prop `modoAdministrador` en la misma página) antes de tocar su archivo.

## 4. Permisos y pruebas (tu trabajo de la noche)

Eres la única persona que conoce las políticas (RLS). Hoy comprueba **en la versión de Vercel**:

- [ ] Crear cuentas de prueba: visitante (sin sesión), usuario, vendedor (usuario con negocio) y administrador.
- [ ] Un usuario **no puede** entrar a `/admin/...` ni a `/mi-negocio/...` de otro. Un visitante no puede calificar ni comentar.
- [ ] Un vendedor **no puede** editar ni borrar la publicación de otro negocio (recuerda: sin permiso, Supabase *no da error*; revisa que el servicio devuelva `SIS-04`).
- [ ] La contraseña del negocio **no se puede leer** desde el cliente (`credencial_negocio`).
- [ ] La vista `usuario_publico` existe (para el nombre del autor de comentarios) — ver [guía 03, sección 2](../03-lo-que-llaman-los-servicios.md).
- [ ] Dar de baja una publicación borra sus imágenes y comentarios y deja una fila en la bitácora.
- [ ] Una categoría eliminada pasa sus negocios a «Otro».
- [ ] Lista de pruebas completa del [plan, sección 7](../01-plan-de-desarrollo.md#7-lista-de-pruebas-antes-de-entregar), en el celular (375 px) también.

Todo lo que falle se anota en una lista con dueño, y se avisa en el grupo en el momento.

## 5. Reloj

| Hora | Meta |
|---|---|
| +1 h | Vercel funcionando |
| Mediodía | Panel con **Publicaciones** y **Negocios** (con baja) unido a `main` |
| Media tarde | **Usuarios**, **Categorías** y **Administradores** |
| ~21:00 | Modo administrador en detalle/perfil; Bitácora si hay tiempo. **Congelamiento** |
| Noche | Pruebas de permisos y de la lista del plan |

## Listo cuando…
- [ ] La dirección de Vercel abre, se puede iniciar sesión y recargar cualquier ruta.
- [ ] El administrador da de baja una publicación, un negocio y un usuario, y se ve en la bitácora.
- [ ] Se agrega, edita y elimina una categoría.
- [ ] Un usuario común no puede abrir `/admin/...`.
