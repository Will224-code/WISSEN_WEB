# ADR-006 · Reportes: contadores de interacciones, sin identificar a nadie

- **Estado:** Implementada
- **Fecha:** 2026-11-23 (actualizado 2026-12-02: se ajusta a lo implementado; la base de datos descarta las interacciones del dueño y agrupa el mes con las funciones de resumen)
- **Relacionada con:** [ADR-002](ADR-002-organizacion-del-frontend.md), [ADR-003](ADR-003-seguridad-y-permisos.md)

> Este ADR describe **reglas y principios**, no el diseño de tablas. La estructura de la base de datos la define el análisis de base de datos.

## Contexto

El [alcance](../../01-producto/03-alcance.md) incluye reportes por mes para el dueño de cada negocio y para el administrador. Muestran:

- **Vistas** del detalle de cada publicación.
- **Clics en el teléfono** (WhatsApp).
- **Calificación promedio** y **comentarios nuevos** (estos salen de datos que ya existen, con su fecha).

Hay una vista general y una vista por publicación, con detalle día por día. No se miden ventas ni pedidos, porque la compra se coordina por WhatsApp fuera de la aplicación.

El equipo pidió **no complicar más el negocio**: la idea es un **contador** que vaya contando cada interacción para usarlo después en el reporte. Solo se muestran **cantidades**, no quién vio o quién hizo clic.

## Opciones consideradas

| Opción | Descripción | Resultado |
|---|---|---|
| A. Un solo contador total por publicación | Una cifra que sube con cada interacción | Descartada: no permite reportes por mes ni día por día |
| **B. Un contador por publicación, tipo de interacción y día** | Cada interacción suma 1 al contador de ese día | **Elegida** |
| C. Un registro por cada interacción | Guardar cada vista o clic como una fila con su fecha | Descartada: crece sin parar y guarda más de lo necesario |
| D. Registrar también quién | Guardar la cuenta de quien interactuó | Descartada: complica el negocio y no hace falta para mostrar cantidades |
| E. Herramienta externa de analítica | Un servicio de terceros | Descartada: añade una cuenta y una pieza más (ADR-001) |

## Decisión

Cada interacción medida **suma 1 a un contador**. Hay un contador por **publicación**, por **tipo de interacción** (vista del detalle o clic en WhatsApp) y por **día**. El día sirve para armar después el reporte por mes y el detalle día por día.

Los reportes **solo muestran cantidades**: la base de datos entrega las cifras del mes agrupadas por publicación o por día, y el navegador calcula con ellas los totales y los promedios.

### Reglas

1. **Sin identidad:** el contador no guarda quién interactuó, ni su matrícula, ni ningún dato que lo identifique.
2. **La base de datos suma:** el navegador avisa que ocurrió una interacción y una función de la base de datos suma 1 al contador del día (si ese día todavía no tiene contador, empieza en 1). La suma la hace la base de datos y no el navegador, para que no se pierdan cuentas si dos personas interactúan al mismo tiempo.
3. **Las interacciones del propio dueño no cuentan:** el navegador avisa siempre (al abrir el detalle público y al pulsar WhatsApp), también si es el dueño o un visitante sin sesión. La función `registrar_interaccion` comprueba quién llama y, si es el dueño del negocio, no suma. Si el aviso falla, no se interrumpe a quien navega.
4. **El reporte se arma entre la base de datos y el navegador:**
   - **Base de datos:** `resumen_negocio` y `resumen_general` devuelven las cifras del mes por publicación, y `resumen_publicacion` las devuelve por día. Cada función comprueba el permiso de quien la llama.
   - **Navegador:** suma los totales, calcula el promedio de estrellas (suma de estrellas entre número de calificaciones), elige las 5 publicaciones con más clics, completa con ceros los días sin datos y filtra por negocio en el reporte del administrador. Los cálculos están en `lib/reportes/`; `services/reportes.js` solo llama a las funciones.
5. **Quién ve qué (ADR-003):** el vendedor ve solo los contadores de sus publicaciones y el administrador ve todos. Cualquiera puede sumar a un contador, pero solo mediante la función; nadie puede editarlos ni borrarlos desde la aplicación.
6. **Calificaciones y comentarios:** no necesitan contador; las funciones de resumen los cuentan con la fecha que ya tienen.

## Consecuencias

**A favor**

- Poco que programar: una función para sumar al contador y tres para consultar los resúmenes.
- Crece poco: una fila por publicación, tipo y día, sin importar cuánta gente entre.
- No se guardan datos personales de quien navega.
- Permite los reportes por mes y por día que pide el alcance.

**En contra y cómo se atiende**

| Desventaja | Cómo se atiende |
|---|---|
| No se puede saber a qué hora ocurrió, ni quién | Es lo que se quiere: el reporte solo necesita cantidades por día |
| Una vez sumado, un conteo no se puede deshacer | Aceptable: las cantidades son informativas y no afectan permisos ni ventas |
| Cualquiera, incluso sin sesión, puede llamar a la función de suma muchas veces e inflar los contadores | Aceptable en un proyecto escolar: los números no afectan permisos ni ventas |
