# Análisis de desarrollo · Reportes y edición de comentarios

**Fecha:** 2 de diciembre de 2026 · **Rama:** `arreglo-bad-smell`
**Origen:** detalles que pidió el cliente y que faltan en la aplicación: (1) las pantallas de **reportes** y (2) poder **editar un comentario propio**.
**Se basa en:** [alcance](../01-producto/03-alcance.md), [usuarios](../01-producto/04-usuarios.md), [ADR-002](../03-arquitectura/decisiones/ADR-002-organizacion-del-frontend.md), [ADR-003](../03-arquitectura/decisiones/ADR-003-seguridad-y-permisos.md), [ADR-006](../03-arquitectura/decisiones/ADR-006-reportes-con-contadores.md), el [boceto refinado](../05-vista/boceto-refinado/boceto-refinado.html) (pantallas 41, 42, 43 y 44; `commentRow` y `saveEdit`) y el código actual.

> Respeta la estructura de carpetas vigente: `pages/` → `components/<tipo>/` → `hooks/` → `services/` → `lib/` → `styles/` (espejo de `components/` y `pages/`). Las páginas no llaman a Supabase; usan `services/`.

---

## 1. Estado actual (lo que ya existe y lo que falta)

| Pieza | Estado | Dónde |
|---|---|---|
| Contar vistas y clics en WhatsApp | **Hecho** | `services/reportes.js` (`registrarVistaPublicacion`, `registrarClicPublicacion`); se llaman desde `PaginaDetallePublicacion` |
| Consultar resúmenes (3 funciones) | **Servicio hecho, sin pantallas** | `services/reportes.js` (`obtenerResumenNegocio`, `obtenerResumenPublicacion`, `obtenerResumenGeneral`) |
| Pantallas de reportes (negocio y administrador) | **Falta** | Las 3 rutas usan `PaginaMarcador` en `routes/AppRutas.jsx` (`/mi-negocio/:id/reportes`, `/mi-negocio/:id/reportes/:pid`, `/admin/reportes/:pid`); el panel del administrador no tiene la sección «Reportes»; la barra del negocio no tiene la pestaña «Reportes» |
| Funciones SQL `resumen_*` en Supabase | **Sin forma definida** (P3 en la guía 02: «avisa qué columnas devuelve»); `registrar_interaccion` sí está documentada | Supabase (Persona S) |
| Editar comentario: servicio | **Hecho** | `modificarComentario` en `services/comentarios.js` (usa `update` + `.select().single()`; sin fila → `SIS-04`) |
| Editar comentario: pantalla | **Falta** | `ComponenteTarjetaComentario` (en `ComponenteSeccionComentarios.jsx`) solo muestra «Eliminar»; no hay modo edición |

---

## 2. Edición de comentarios

### 2.1 Qué pide el boceto

- En un comentario **propio** aparecen dos acciones: **Editar** (azul) y **Eliminar** (rojo). Hoy solo existe Eliminar.
- Al pulsar **Editar**, el comentario se reemplaza por un cuadro de texto (máx. **200** caracteres) con el texto actual, y los botones **Guardar** (verde) y **Cancelar** (contorno rosa). Solo un comentario se edita a la vez.
- Guardar con el texto vacío no hace nada en el boceto; en la app se muestra `COM-01` («Escribe un comentario antes de publicarlo.»), igual que al crear.
- El administrador sigue viendo solo **Eliminar** (dar de baja); no edita comentarios ajenos.
- Al guardar no cambia la fecha ni la calificación mostrada.

### 2.2 Cambios por archivo

| Archivo | Cambio |
|---|---|
| `components/publicacion/ComponenteSeccionComentarios.jsx` | Nueva prop `alEditar` (async, devuelve `{ error }`). `ComponenteTarjetaComentario` con variante `propio` muestra **Editar** y **Eliminar**. Estado local `editando` (id del comentario abierto) en la sección, para que solo uno se edite a la vez. En modo edición, la tarjeta pinta `textarea` + contador `n/200` + Guardar/Cancelar, con el error (`ComponenteMensajeAlerta`) debajo y el botón en «Guardando…» mientras envía |
| `pages/usuario/PaginaDetallePublicacion.jsx` | Función `editarComentario(comentario, texto)` que llama a `modificarComentario`, y si sale bien llama a `recargarComentarios()`. Se pasa como `alEditar` a la sección. Es la única página con variante `propio` |
| `styles/componentes/publicacion/comentario.css` | Estilos de los dos enlaces de acción (azul y rojo), del `textarea` en modo edición y de la fila Guardar/Cancelar. Reutilizar el estilo del cuadro de `formulario-comentario.css` para que el contador y el `textarea` se vean igual que al comentar |
| `services/comentarios.js` | Rechazar textos de más de 200 caracteres (hoy solo `crearComentario` y `modificarComentario` validan vacío). Código de mensaje: reutilizar `COM-01` o agregar uno nuevo en `lib/mensajes.js` |
| `lib/constantes.js` | Mover `maximoCaracteres = 200` (hoy está dentro de `PaginaDetallePublicacion.jsx`) a una constante compartida |

No hace falta ruta, hook ni página nueva. El administrador (`PaginaDetallePublicacionAdministrador`) no cambia.

### 2.3 Supabase (Persona S)

La guía 02 ya prevé «edita y borra el suyo» en `comentario`. Comprobar que existan:

- `grant update on public.comentario to authenticated;`
- Política de `update` con `using (id_usuario = auth.uid())` **y** `with check (id_usuario = auth.uid())` (sin el `with check`, alguien podría cambiar el autor).
- Que la política no permita modificar `fecha` ni `id_publicacion`. Si no se puede restringir por columna, basta con que el servicio solo envíe `texto` (ya lo hace).

### 2.4 Decisiones tomadas

- **No se marca «(editado)»**: el boceto no lo muestra y no hay columna para ello. Si el cliente lo pide, es una columna `fecha_edicion` más una línea en `ComponenteTarjetaComentario`.
- **La fecha del comentario no cambia al editar**, así el reporte de «comentarios nuevos» del mes no se altera por editar un comentario viejo.

### 2.5 Pruebas

1. Comentar, pulsar Editar, cambiar el texto, Guardar → se ve el texto nuevo y la misma fecha.
2. Editar y Cancelar → el texto no cambia.
3. Guardar vacío → aparece `COM-01` y no se guarda.
4. Con 200 caracteres, no deja escribir más.
5. Abrir un comentario ajeno → no aparece «Editar».
6. Intentar `update` de un comentario ajeno desde la consola → 0 filas / `SIS-04`.
7. Entrar como administrador → solo «Eliminar».

---

## 3. Reportes

### 3.1 Qué pide el alcance y el boceto

Reportes **por mes**, solo en pantalla (sin exportar, sin ventas). Cuatro cifras: **vistas**, **clics en WhatsApp**, **calificación promedio del mes** y **comentarios nuevos** del mes.

| Pantalla (boceto) | Quién | Ruta | Contenido |
|---|---|---|---|
| 41 · General del negocio | Vendedor | `/mi-negocio/:id/reportes` | Selector de mes, 4 indicadores, gráfica de barras horizontales «Las 5 publicaciones con más clics en WhatsApp» |
| 42 · Por publicación | Vendedor | misma ruta, sub-pestaña «Por publicación» | Tabla: publicación (miniatura, nombre, tipo), vistas, clics, calificación, comentarios. Cada fila abre la 43 |
| 43 · Reporte de una publicación | Vendedor y administrador | `/mi-negocio/:id/reportes/:pid` y `/admin/reportes/:pid` | Encabezado con la publicación, selector de mes, 4 indicadores, gráfica de barras **día por día** (vistas y clics), «Volver» y migas de pan |
| 44 · Reportes del administrador | Administrador | `/admin/reportes` (nueva sección del panel) | Filtro por negocio y por mes, la misma tabla con la columna «Negocio». Cada fila abre la 43 |

Estados: sin publicaciones → mensaje vacío («Todavía no tienes publicaciones. Cuando las tengas, aquí verás sus resultados.»); error de carga → alerta + «Reintentar»; cargando → `ComponenteIndicadorCargando`. El selector de mes ofrece **los últimos 4 meses** y empieza en el actual. La sugerencia `SUG-06` («Pulsa una publicación para ver su reporte detallado.») ya existe en `lib/mensajes.js` y es la que usa el administrador.

Reglas de ADR-006 que no se deben romper: el reporte **solo muestra cantidades** (nada de quién), el **navegador suma y promedia**, el vendedor ve solo lo suyo y el administrador todo, y nadie edita contadores.

### 3.2 Contrato de datos (lo que Persona S debe devolver)

Esto es lo que la guía 03 pide («avisa qué columnas devuelve cada resumen»). Propuesta: las tres funciones devuelven **las mismas cuatro métricas**, con distinto nivel de detalle, para que el frontend use un solo cálculo.

| Columna | Tipo | Significado |
|---|---|---|
| `vistas` | int | Suma de `contador_interaccion` tipo `vista` del mes |
| `clics_whatsapp` | int | Ídem tipo `clic_whatsapp` |
| `num_calificaciones` | int | Calificaciones **con fecha dentro del mes** |
| `suma_estrellas` | int | Suma de esas calificaciones (el navegador divide: promedio = suma / num; si num = 0 se muestra «—») |
| `comentarios_nuevos` | int | Comentarios con `fecha` dentro del mes |

| Función | Una fila por… | Columnas extra |
|---|---|---|
| `resumen_negocio(p_id_negocio, p_mes)` | **publicación** del negocio (incluidas las que no tuvieron actividad, con ceros) | `id_publicacion`, `nombre`, `tipo`, `imagen_principal` |
| `resumen_publicacion(p_id_publicacion, p_mes)` | **día** del mes (los 28–31 días, con ceros) | `dia` (date) |
| `resumen_general(p_mes)` | **publicación** de todo el sistema | `id_publicacion`, `nombre`, `tipo`, `imagen_principal`, `id_negocio`, `nombre_negocio` |

- Los totales de las cuatro tarjetas son la suma de las filas; el promedio del mes se calcula con `suma_estrellas / num_calificaciones` (promedio ponderado, igual que `tStats` del boceto, **no** el promedio de promedios).
- Permisos: `resumen_negocio` y `resumen_publicacion` solo para el dueño (o administrador); `resumen_general` solo administrador; cualquier otro → error con el código que `services/reportes.js` ya traduce a `SIS-04`.
- **Zona horaria:** `registrar_interaccion` usa `current_date`, que en Supabase es UTC. En Mérida (UTC−6) los clics después de las 6 p. m. caerían en el día siguiente y el reporte día por día quedaría desfasado. Usar `(now() at time zone 'America/Merida')::date` tanto al registrar como al armar el reporte.
- **Calificaciones cambiadas:** `calificarPublicacion` guarda `fecha: new Date()` al actualizar una calificación. Si alguien cambia su estrella en un mes distinto, la calificación se «mueve» a ese mes. Es aceptable (cada calificación guarda su fecha, según el alcance) pero hay que saberlo al probar.
- Verificar que existan la tabla `contador_interaccion` con restricción única `(id_publicacion, tipo, dia)` y `registrar_interaccion` con `grant execute` a `anon` y `authenticated` (guía 02, sección 4.6).

Con este contrato, `services/reportes.js` **no cambia**: ya envía los parámetros correctos y entrega la lista de filas.

### 3.3 Archivos nuevos y modificados (frontend)

**`lib/`** (cálculos puros, sin React ni Supabase)

| Archivo | Contenido |
|---|---|
| `lib/reportes/meses.js` (nuevo) | `obtenerUltimosMeses(cantidad = 4)` → `['2026-12', '2026-11', …]` en formato `AAAA-MM`; `mesActual()`; `etiquetaMes('2026-11')` → «Noviembre de 2026» |
| `lib/reportes/calculosReporte.js` (nuevo) | `sumarTotales(filas)` → `{ vistas, clics, promedio, comentarios }`; `obtenerMasClics(filas, cantidad = 5)`; `completarDiasDelMes(filas, mes)` (por si faltan días); `calcularPromedio(suma, cantidad)` |
| `lib/constantes.js` | `cantidadMesesReporte = 4`, `cantidadTopPublicaciones = 5`, `maximoCaracteresComentario = 200` |
| `lib/mensajes.js` | Un `VAC-xx` nuevo para «Todavía no tienes publicaciones. Cuando las tengas, aquí verás sus resultados.» (usar el siguiente código libre). `SUG-06` ya existe |

**`hooks/`**

| Archivo | Contenido |
|---|---|
| `hooks/useReporte.js` (nuevo) | Recibe la función del servicio y sus parámetros fijos; guarda el `mes` elegido; llama a `useCarga` y devuelve `{ datos, cargando, error, recargar, mes, cambiarMes }`. Cambia el mes → recarga |

**`components/reportes/`** (carpeta nueva; los nombres vienen de la lista «recortadas» de [07-cobertura-y-pruebas](plan-de-desarrollo-echo-por-ia/dia-05-martes-1-diciembre/07-cobertura-y-pruebas.md))

| Componente | Qué pinta | Reutiliza |
|---|---|---|
| `ComponenteSelectorMes` | Etiqueta «Mes» + `select` con los últimos 4 meses | Estilo de `ordenar` de `ComponenteSeccionComentarios` |
| `ComponenteIndicadorReporte` | Una tarjeta con la cifra grande (`--tam-detalle`, Baloo 2) y su etiqueta con icono. Variante «cuatro indicadores» en una rejilla | `ComponenteIconoSimbolo` (ver, teléfono, estrella, mensaje) |
| `ComponenteGraficaBarras` | Barras horizontales: nombre, pista gris, relleno verde, valor | — |
| `ComponenteGraficaDias` | Barras verticales por día (azul = vistas, verde = clics), «Día 1 / Día N», leyenda, `title` por día | — |
| `ComponenteTablaReporte` | Tabla con miniatura, nombre, tipo, vistas, clics, calificación (con ★), comentarios; prop `mostrarNegocio`; fila clicable (`alPulsarFila`) | `ComponenteImagenNegocio`/imagen de publicación, `ComponenteEtiquetaTexto` |
| `ComponenteEncabezadoReporte` | Título «Reportes», subtítulo y, a la derecha, el selector de mes (y el filtro por negocio en el administrador) | `ComponenteEncabezadoSeccion` |

Las gráficas son **CSS puro** (como el boceto), sin librería nueva (ADR-001: no agregar piezas).

**`pages/`**

| Archivo | Ruta | Notas |
|---|---|---|
| `pages/negocio/PaginaReportesNegocio.jsx` (nuevo) | `/mi-negocio/:id/reportes` | Usa `useNegocioAbierto` (como las demás páginas del vendedor). Dos sub-pestañas internas **General / Por publicación** (con `?vista=publicaciones` en la URL para poder recargar). Llama una sola vez a `obtenerResumenNegocio` y reparte los datos a las dos vistas |
| `pages/negocio/PaginaReportePublicacion.jsx` (nuevo) | `/mi-negocio/:id/reportes/:pid` y `/admin/reportes/:pid` | Una sola página con prop `origen` (`negocio` o `administrador`), como `PaginaFormularioPublicacion` usa `modo`. Cambia solo la barra superior, las migas, el botón «Volver» y a dónde regresa. Carga la publicación (`obtenerPublicacion`) para el encabezado y `obtenerResumenPublicacion` para el mes |
| `components/admin/ComponenteSeccionReportes.jsx` (nuevo) | `/admin/reportes` | Sección nueva del panel (patrón de las otras `ComponenteSeccion…`): filtro por negocio (con `listarNegocios` del servicio de administración), selector de mes y `ComponenteTablaReporte` con la columna «Negocio». El filtro por negocio se aplica **en el navegador** sobre las filas de `resumen_general` |
| `pages/administrador/PaginaPanelAdministrador.jsx` | — | Agregar `{ id: 'reportes', etiqueta: 'Reportes', Componente: ComponenteSeccionReportes, contador: false }` al arreglo `SECCIONES` |
| `components/estructura/ComponenteBarraSuperior.jsx` | — | Agregar `{ id: 'reportes', etiqueta: 'Reportes' }` a `PESTANAS_NEGOCIO` y su ruta (`/mi-negocio/:id/reportes`) en el mapa de rutas del negocio |
| `routes/AppRutas.jsx` | — | Cambiar los 3 `PaginaMarcador` por las páginas nuevas (con `lazy`), y la de `/admin/reportes/:pid` con `origen="administrador"`. La ruta `/admin/reportes/:pid` debe seguir **antes** de `/admin/:seccion`. Dejar `/mi-negocio/:id/reportes*` con `nivelVendedor` |
| `pages/negocio/PaginaPanelNegocio.jsx`, `PaginaConfiguracionNegocio.jsx`, `PaginaEditarNegocio.jsx` | — | Sin cambios de lógica; la barra ya mostrará la pestaña nueva |

**`styles/`** (un CSS por componente/página, con los tokens de [03-bases-del-diseno](../05-vista/03-bases-del-diseno.md) y las reglas de [04-reglas-css](../05-vista/04-reglas-css.md); nada de colores o tamaños sueltos)

- `styles/componentes/reportes/indicador-reporte.css`, `grafica-barras.css`, `grafica-dias.css`, `tabla-reporte.css`, `selector-mes.css`
- `styles/paginas/negocio/reportes-negocio.css`, `styles/paginas/negocio/reporte-publicacion.css`
- Responsivo según el diseño: escritorio con 4 indicadores en una fila; tableta (≈768 px) en 2 columnas; celular en 1 columna, y la tabla dentro de un contenedor con desplazamiento horizontal.
- Barras de clics en `--c-verde`, vistas en azul, pista en `--c-campo`.

**Servicios:** `services/reportes.js` ya está completo. No se agregan servicios.

### 3.4 Flujo de datos (resumen)

```
PaginaReportesNegocio → useReporte(obtenerResumenNegocio, { idNegocio }) → services/reportes.js → rpc resumen_negocio
        │                                                                              (devuelve filas por publicación)
        └─ lib/reportes/calculosReporte.js (totales, promedio, top 5) → ComponenteIndicadorReporte / GraficaBarras / TablaReporte
```

### 3.5 Orden de trabajo sugerido

| Paso | Quién | Qué | Depende de |
|---|---|---|---|
| 1 | S | Confirmar tabla/función de contadores, crear las 3 funciones `resumen_*` con el contrato de 3.2 y la zona horaria; probarlas desde el SQL Editor con datos de ejemplo | — |
| 2 | A/B | `lib/reportes/*`, constantes, mensaje `VAC-xx` (se pueden probar con datos falsos sin esperar a S) | — |
| 3 | A/B | Componentes de `components/reportes/` y sus CSS (con datos falsos) | 2 |
| 4 | A | `useReporte`, `PaginaReportesNegocio` y `PaginaReportePublicacion` (origen negocio); pestaña en la barra; rutas | 1, 3 |
| 5 | S | Sección «Reportes» del administrador y `origen="administrador"`; rutas `/admin/...` | 4 |
| 6 | A | Edición de comentarios (sección 2); es independiente de los reportes y se puede hacer en paralelo | — |
| 7 | Todos | Probar (3.6), actualizar documentación (3.7) | 1–6 |

### 3.6 Pruebas

1. Abrir 3 publicaciones distintas con otra cuenta y pulsar WhatsApp → el reporte del dueño sube vistas y clics en la fila del día correcto.
2. Abrir su propia publicación como dueño → **no** suma.
3. Como visitante sin sesión, abrir una publicación → suma (la función se llama con `anon`).
4. Cambiar el mes → la pantalla recarga y muestra «—» en el promedio si no hubo calificaciones.
5. Un negocio sin publicaciones → mensaje vacío.
6. Vendedor A intenta abrir `/mi-negocio/<id de B>/reportes` → lo manda a ingresar al negocio o `SIS-04`.
7. Usuario sin rol de administrador abre `/admin/reportes` → `RutaProtegida` lo bloquea.
8. Administrador filtra por negocio → la tabla muestra solo sus publicaciones.
9. Clic a las 8 p. m. hora de Mérida → cuenta en el día de hoy (prueba de zona horaria).
10. Pantalla de 375 px: sin desbordes; la tabla se desplaza horizontalmente.
11. `npm run lint` y `npm run build` sin errores.

### 3.7 Documentación a actualizar al terminar

- [`07-cobertura-y-pruebas.md`](plan-de-desarrollo-echo-por-ia/dia-05-martes-1-diciembre/07-cobertura-y-pruebas.md): quitar «Recortada» de `ReportesNegocio` y `ReportePublicacion`, y de los componentes `SelectorMes`, `Indicador`, `GraficaBarras`, `GraficaDias`, `TablaReporte`; y la limitación «sin reportes» de la lista de limitaciones conocidas.
- `Proyecto_web/wissen-web/README.md`: quitar «sin reportes» de las limitaciones.
- [`03-lo-que-llaman-los-servicios.md`](plan-de-desarrollo-echo-por-ia/03-lo-que-llaman-los-servicios.md): reemplazar «(ver abajo)» por las columnas de 3.2.
- ADR-006: pasar de «Propuesta» a «Aceptada» y anotar la zona horaria.
- Una entrada en `bitacora-de-actualizaciones/` por persona, como las anteriores.

---

## 4. Riesgos y puntos abiertos

| # | Riesgo / duda | Propuesta |
|---|---|---|
| 1 | Las funciones `resumen_*` no existen o no tienen forma definida: sin ellas no hay reportes reales | Hacer primero el paso 1 y trabajar el frontend con datos falsos mientras tanto |
| 2 | Zona horaria UTC vs Mérida desfasa los días | Corregirla en la función de registro y en los resúmenes (ver 3.2) |
| 3 | Un negocio con muchas publicaciones haría una tabla larga | Para el alcance escolar basta; si hace falta, paginar la tabla en el navegador |
| 4 | El cliente podría querer ver «(editado)» en los comentarios | Queda fuera; costo bajo si se pide (ver 2.4) |
| 5 | Los contadores ya registrados antes de corregir la zona horaria quedan con el día UTC | Aceptable (son pocos y de pruebas) |
| 6 | Exportar a PDF/Excel | Sigue **fuera de alcance** (03-alcance.md) |

---

## 5. Estado de la implementación (2 de diciembre de 2026)

**Hecho en el frontend** (`npm run build` y el lint pasan sin errores):

- **Edición de comentarios:** botones Editar y Eliminar en el comentario propio, edición en el lugar con Guardar y Cancelar, límite de 200 caracteres en el servicio (`maximoCaracteresComentario` en `lib/constantes.js`).
- **Reportes:** `lib/reportes/` (`meses.js`, `calculosReporte.js`), `hooks/useReporte.js`, `components/reportes/` (selector de mes, indicadores, gráfica de barras, gráfica por día, tabla, sección del reporte de una publicación), páginas `PaginaReportesNegocio`, `PaginaReportePublicacionNegocio` y `PaginaReportePublicacionAdministrador`, sección «Reportes» del panel del administrador, pestaña «Reportes» en la barra del negocio y las tres rutas sin marcador. Estilos en `styles/componentes/reportes/` y `styles/paginas/negocio/`.
- **Cambio frente al plan de 3.3:** el reporte de una publicación se partió en dos páginas delgadas (vendedor y administrador) que comparten `ComponenteSeccionReportePublicacion`, porque `useNegocioAbierto` redirige si no hay negocio abierto y el administrador no lo tiene. Es el mismo patrón que ya usan los detalles de publicación.

**Pendiente (no se puede resolver desde el repositorio):**

- Crear en Supabase las funciones `resumen_negocio`, `resumen_publicacion` y `resumen_general` con las columnas de 3.2 y la zona horaria de Mérida. Hasta entonces las pantallas de reportes mostrarán el error de carga con «Reintentar».
- Confirmar la política de `update` de `comentario` (2.3).
- Pruebas manuales de 2.5 y 3.6, y actualizar la documentación de 3.7.
