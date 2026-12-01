# 1 de diciembre de 2026 · Panel de administrador

**Persona:** S · **Rama:** `rama-will-services` · **Plan que se siguió:** [04-plan-detallado-S.md](../dia-05-martes-1-diciembre/04-plan-detallado-S.md) (solo la parte de desarrollo; el despliegue en Vercel y las pruebas de permisos se hacen aparte)

**Qué se hizo:** se construyó la página **Panel de administrador** (`/admin/:seccion`) con sus 6 secciones y las piezas que necesita. Está revisada con `npm run lint` y `npm run build`; **falta probarla con una cuenta de administrador**.

---

## 1. Resumen

| Qué | Cantidad |
|---|---|
| Página nueva | 1 (`PanelAdministrador`) |
| Secciones del panel | 6 (Publicaciones, Negocios, Usuarios, Categorías, Administradores y Bitácora) |
| Piezas nuevas | 10 |
| Archivos modificados | 3 (`mensajes.js`, `Ventana.jsx`, `AppRutas.jsx`) |
| Recortado | La sección «Reportes» |

---

## 2. Qué hace cada carpeta

### 2.1 `src/pages/admin/`

| Archivo o carpeta | Para qué sirve |
|---|---|
| `PanelAdministrador.jsx` | La página. Muestra la barra morada, elige la sección según la dirección y muestra los avisos de éxito. |
| `secciones/` | Una archivo por sección. Cada una usa su servicio, muestra la lista y ofrece las bajas o cambios. |
| `apoyo/` | Ayudas que comparten las secciones: cargar una lista, mostrar «Cargando» o el error con «Reintentar», y datos fijos (la matrícula del maestro). |

### 2.2 `src/components/admin/` y `src/components/estructura/`

| Archivo | Para qué sirve |
|---|---|
| `estructura/BarraAdministrador.jsx` | Barra morada con las pestañas y «Salir del panel». Tiene una variante `detalle` para las páginas de detalle. |
| `admin/FilaLista.jsx` | Fila de las listas: foto, título, dato secundario, etiqueta y menú ⋮. |
| `admin/Sugerencia.jsx` | Recuadro morado con un consejo (`SUG-01` a `SUG-05`). |
| `admin/ZonaBaja.jsx` | Recuadro rojo con el botón «Eliminar» para el detalle. Aún no se usa: espera las páginas de B. |
| `admin/VentanaCampo.jsx` | Ventana con un campo, para agregar o editar una categoría y para agregar un administrador. |
| `admin/VentanaBaja.jsx` | Ventana que confirma una baja y muestra el error dentro si el servicio falla. |

### 2.3 `src/components/` (versiones mínimas de piezas de A)

Se hicieron porque el panel las necesita y todavía no llegan. Al llegar las de A se reemplazan.

| Archivo | Para qué sirve |
|---|---|
| `VentanaConfirmacion.jsx` | Ventana de confirmación; los botones se desactivan mientras se envía. |
| `Aviso.jsx` | Mensaje de éxito que desaparece solo a los 4 segundos. |
| `EstadoVacio.jsx` | Ícono y texto cuando no hay datos (`VAC-xx`). |
| `MenuOpciones.jsx` | Botón ⋮ con un menú que se cierra al pulsar fuera o con Escape. |

### 2.4 `src/styles/`

| Carpeta | Contenido |
|---|---|
| `piezas/admin/` | Estilos de `FilaLista`, `Sugerencia`, `ZonaBaja` y `BarraAdministrador`. |
| `piezas/` | Estilos de `Aviso`, `EstadoVacio` y `MenuOpciones`. |
| `paginas/admin/` | Estilos del panel (listas, buscador y tabla de la bitácora). |

---

## 3. Qué hace cada sección

| Sección | Qué permite |
|---|---|
| Publicaciones | Buscar por nombre, ver el detalle y dar de baja. Tiene «Ver más» de 10 en 10. |
| Negocios | Buscar por nombre, ver el perfil y dar de baja. |
| Usuarios | Buscar por nombre o matrícula y dar de baja. Tu cuenta y la del maestro no llevan ⋮. |
| Categorías | Agregar, editar y eliminar. «Otro» no se edita ni se elimina. |
| Administradores | Agregar por matrícula y dar de baja. El maestro y tu cuenta no llevan ⋮. |
| Bitácora | Tabla de solo lectura con las bajas. |

---

## 4. Cambios en archivos que ya existían

| Archivo | Cambio |
|---|---|
| `lib/mensajes.js` | Se agregaron los textos `SUG-01` a `SUG-06` y `VAC-01` a `VAC-14` del documento de desarrollo. |
| `components/Ventana.jsx` | Nueva prop `contenido` para poner un campo entre el texto y los botones. |
| `routes/AppRutas.jsx` | Solo la línea de `/admin/:seccion`, que ahora muestra el panel. |

> `mensajes.js` y `Ventana.jsx` son de A según el plan: hay que avisarle para evitar conflictos al unir.

---

## 5. Pendientes

- Probar el panel con una cuenta de administrador.
- Modo administrador en `DetallePublicacion` y `PerfilNegocio`: espera las páginas de B (las rutas `/admin/publicacion/:id` y `/admin/negocio/:id` siguen siendo marcadores).
- Cambiar las piezas mínimas de A por las suyas cuando lleguen.
- Los contadores de las pestañas solo aparecen en las secciones que ya se abrieron.
