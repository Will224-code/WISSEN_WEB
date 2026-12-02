# 30 de noviembre de 2026 · Estructuras de página, sesión, rutas, inicio de sesión y registro

**Persona:** A (Kevin Jesus Canul Coba) · **Rama:** `a-base` (se reutilizó la del día 1; ya estaba dentro de `main`) · **Guía que se siguió:** [02-persona-A-estructura-y-sesion.md](../plan-de-desarrollo-echo-por-ia/dia-02-sabado-28-noviembre/02-persona-A-estructura-y-sesion.md)

**Qué se hizo:** se construyeron las estructuras de página, la ventana emergente, el contexto de sesión, las rutas protegidas y las páginas **Inicio de sesión** y **Registro**. Todo funciona con una base de datos simulada. **El registro contra Supabase real no se pudo completar** por un error 403 al guardar en la tabla `usuario`; está en el [reporte para S](../dia-02-sabado-28-noviembre/03-reporte-errores-y-pendientes-para-S.md).

---

## 1. Resumen en cifras

| Qué | Cantidad |
|---|---|
| Archivos nuevos | 24 |
| Archivos modificados | 2 (`App.jsx`, `02-estructura.css`) |
| Componentes nuevos | 8 (`Marca`, `Pagina`, `Pestanas`, `BarraSuperior`, `Avatar`, `Cargando`, `Ventana`, más el proveedor `AuthProvider`) |
| Páginas reales | 2 (`IniciarSesion`, `Registro`) |
| Páginas temporales | 2 (`Marcador`, `NoEncontrada` mínima) |
| Rutas definidas | 23, las de la sección 3 del documento de desarrollo |
| Piezas de estilo nuevas | 6 archivos en `styles/piezas/` + 2 en `styles/paginas/` |

---

## 2. Qué se añadió

### 2.1 Estructuras de página y piezas (`src/components/`)

| Archivo | Para qué sirve |
|---|---|
| `estructura/Marca.jsx` | Logo de libreta y «Wissen». Variante `tinta` para fondo de papel. |
| `estructura/Pagina.jsx` | Papel cuadriculado con ancho máximo. Prop `portada` para el fondo azul de Inicio de sesión. |
| `estructura/Pestanas.jsx` | Variantes `separador` (cuelgan de la barra azul: amarillo, menta y rosa) y `administrador` (sobre la barra morada, con contador). Estado `es-activa` y `aria-selected`. |
| `estructura/BarraSuperior.jsx` | Variantes `catalogo` (marca, pestañas y sesión), `detalle` (Volver, logo y sesión) y `perfil`. Muestra «Iniciar sesión» o «Mi perfil» con avatar; el botón del panel de administrador solo para el rol `administrador`. |
| `Avatar.jsx` | Tamaños chico (32), normal (40) y grande (112). Es botón si recibe `alPulsar`; si no, una figura. |
| `Cargando.jsx` | Indicador de carga. Se detiene con `prefers-reduced-motion`. Variante `pantalla`. |
| `Ventana.jsx` | Ventana emergente con velo oscuro. Variante `confirmacion` (ícono, título, texto y botones). Se cierra con Escape o pulsando el velo; el foco vuelve al botón que la abrió. |

### 2.2 Sesión y rutas

| Archivo | Para qué sirve |
|---|---|
| `context/contexto.js` | Crea el objeto de contexto. |
| `context/AuthContext.jsx` | `AuthProvider`: guarda el `usuario` (fila de la tabla `usuario`), el `rol`, `cargando` y el negocio abierto (`negocioAbierto`, `abrirNegocio`, `cerrarNegocio`, solo en memoria). Funciones `entrar`, `registrar` y `salir`. Al abrir la app recupera la sesión. |
| `context/useAuth.js` | Hook `useAuth()` para usar la sesión desde cualquier componente. |
| `routes/RutaProtegida.jsx` | Niveles `visitante`, `usuario`, `vendedor` y `administrador`. Sin sesión envía a `/entrar` (y recuerda de dónde venía); con sesión pero sin permiso muestra `SIS-04`. |
| `routes/AppRutas.jsx` | Todas las rutas de la sección 3 del [documento de desarrollo](../plan-de-desarrollo-echo-por-ia/00-documento-de-desarrollo.md). Solo `/entrar` y `/registro` son reales. |
| `App.jsx` (modificado) | Envuelve todo en `BrowserRouter` y `AuthProvider`. |

### 2.3 Páginas

| Página | Ruta | Quién entra | Qué hace |
|---|---|---|---|
| `IniciarSesion.jsx` | `/entrar` | Solo visitante | Libreta con espiral (oculta en celular). Campos Matrícula y Contraseña. Botones «Iniciar sesión», «Invitado» (va al catálogo) y «Crear cuenta». Errores `FRM-01` y `ACC-01`. |
| `Registro.jsx` | `/registro` | Solo visitante | Nombre(s), apellidos, matrícula, edad, **Carrera** (lista de 5), semestre y contraseña. En pantalla se llama «Carrera»; al servicio se le pasa como `licenciatura`. Errores `FRM-01` (primer campo vacío), `ACC-02` y `SIS-05`. Al registrar debe iniciar sesión sola y llevar al catálogo. |
| `Marcador.jsx` | varias | — | **Temporal.** Sustituye a las páginas que aún no existen. En `/perfil` trae un botón «Cerrar sesión» temporal. |
| `NoEncontrada.jsx` | `*` y permisos | Todos | **Versión mínima.** Muestra `SIS-03` o `SIS-04`. Se completa con `EstadoVacio`. |

### 2.4 Estilos (`src/styles/`)

| Archivo | Contenido |
|---|---|
| `piezas/marca.css`, `pestanas.css`, `barra-superior.css`, `avatar.css`, `cargando.css`, `ventana.css` | Un `.css` por pieza, escritos de móvil hacia arriba (puntos de quiebre en 600 px). Sin valores sueltos: todo sale de variables. |
| `paginas/iniciar-sesion.css` | La libreta (pieza de una sola página). |
| `paginas/registro.css` | Coloca la tarjeta centrada y ancha de 560 px. |
| `02-estructura.css` (modificado) | `.pagina--portada` ahora lleva relleno de 16 px, para que la libreta no toque los bordes en celular. |

---

## 3. Qué se modificó o se quitó

- `src/App.jsx`: pasó de `return null` a incluir `BrowserRouter`, `AuthProvider` y `AppRutas`.
- `src/styles/02-estructura.css`: se agregó el relleno de `.pagina--portada`.
- Se quitaron los `.gitkeep` de `components/estructura/`, `context/`, `routes/`, `pages/` y `styles/paginas/`, porque esas carpetas ya tienen archivos.

---

## 4. Decisiones que se tomaron

| Decisión | Motivo |
|---|---|
| Rama `a-base` reutilizada en vez de una nueva | Para no confundir al equipo; `a-base` no tenía cambios propios. |
| `AuthContext` partido en 3 archivos (`contexto.js`, `AuthContext.jsx`, `useAuth.js`) | Para que `npm run lint` no avise de exportar componentes y funciones juntos. |
| El hook `useAuth` falla con un mensaje claro si se usa fuera de `AuthProvider` | Evita errores confusos. |
| Después de registrarse se llama a `entrarUsuario` | Así la sesión queda abierta aunque Supabase no la abra solo. |
| `Pestanas` en la barra usa `role="tab"` y `aria-selected` | Lo pide la guía del día; ojo: son enlaces de navegación, se puede revisar con accesibilidad. |
| `Ventana` renderiza en `document.body` (portal) | El velo cubre toda la pantalla sin depender del contenedor. |
| El correo interno sigue siendo `matricula@alumnos.uady.yuc` | Viene de `services/auth.js`; no se tocó. |

---

## 5. Cómo se verificó

| Prueba | Resultado |
|---|---|
| `npm run build` | Sin errores |
| `npm run lint` | Sin errores ni avisos |
| 21 comprobaciones de flujo, a 375 px y a 1024 px, con una base de datos **simulada** | Todas correctas: registro que entra solo, salida, entrada con la cuenta creada, `ACC-01`, `ACC-02`, `FRM-01`, `/entrar` con sesión que redirige, `SIS-04`, `SIS-03` y recarga con sesión |
| `Ventana` (Escape, velo, Cancelar, foco) | Correcta |
| Desborde horizontal en 375 px | Sin desborde |
| **Registro contra Supabase real** | **Falla:** `POST /rest/v1/usuario` devuelve 403. Ver [reporte para S](../dia-02-sabado-28-noviembre/03-reporte-errores-y-pendientes-para-S.md) |

---

## 6. Qué queda pendiente

- Que S arregle el 403 y se pruebe el registro y la entrada con Supabase real.
- Quitar `Marcador.jsx` y el botón «Cerrar sesión» temporal cuando exista `MiPerfil`.
- Completar `NoEncontrada` con `EstadoVacio`.
- Variantes que faltan: `BarraSuperior` de negocio y de administrador, `Pestanas` en segmento, y las demás variantes de `Ventana` (campo, opciones, elección, foto, cámara).
- Mañana: `MiPerfil`, `EditarPerfil`, `NoEncontrada` y los mensajes de los formularios.
