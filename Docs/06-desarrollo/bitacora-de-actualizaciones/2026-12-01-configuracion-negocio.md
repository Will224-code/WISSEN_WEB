# 2026-12-01 · Configuración del negocio

**Persona:** B (público y negocio) · **Rama:** `b-publico` · **PR-4**

## Qué se hizo

**Pantalla 16 · `/mi-negocio/:id/configuracion` (ConfiguracionNegocio):** el vendedor, con su negocio abierto, ve los datos de su negocio:

- Foto (o ícono de tienda), nombre, dueño y teléfono.
- Categoría con `Etiqueta`.
- Descripción (si no tiene: «Este negocio aún no tiene descripción.»).
- Redes sociales con `BotonRed`, solo el primer enlace de cada red (si no tiene: «Sin redes sociales»).
- Botón **«Salir del negocio»**: abre una `VentanaConfirmacion` («¿Quieres salir del negocio?»). Al confirmar va a `/perfil` y cierra el negocio (`cerrarNegocio()`).
- El botón «Modificar / Editar negocio» **no se muestra** (la pantalla 17 está recortada).

`DetallePublicacionNegocio` (pantalla 12) la hizo A, por eso este PR solo trae la configuración.

## Archivos nuevos

| Archivo | Para qué sirve |
|---|---|
| `pages/ConfiguracionNegocio.jsx` | Pantalla 16 |
| `styles/paginas/configuracion-negocio.css` | Estilos de la pantalla |

Usa piezas de A: `BarraNegocio` (pestaña «Configuración» activa), `useNegocioAbierto`, `useCarga`, `FotoNegocio`. Y de B: `BotonRed`, `Etiqueta`.

## Estados

| Situación | Qué se ve |
|---|---|
| Cargando | Indicador de carga |
| Error al cargar | SIS-01 + «Reintentar» |
| El negocio de la ruta no es el abierto (p. ej. al recargar) | Manda a `/mi-negocio/:id/entrar` (lo hace `useNegocioAbierto` de A) |

## Cambio en `AppRutas.jsx` (solo la línea de B)

```jsx
import ConfiguracionNegocio from '../pages/ConfiguracionNegocio'

element={protegida('vendedor', <ConfiguracionNegocio />)}   // ruta /mi-negocio/:id/configuracion
```

## Pruebas

- `npm run build` ✔ · `npm run lint` 0 errores, 0 avisos (probado sobre la rama de A).
- Pruebas automáticas (3): datos y redes sin botón «Modificar»; «Salir del negocio» confirma, cierra el negocio y va a `/perfil`; error con «Reintentar» y redirección a «entrar» si el negocio no está abierto.
- Revisado en escritorio (1200 px) y celular (375 px).

**Depende de:** que el PR de A (`a-base`) esté unido a `main`.
