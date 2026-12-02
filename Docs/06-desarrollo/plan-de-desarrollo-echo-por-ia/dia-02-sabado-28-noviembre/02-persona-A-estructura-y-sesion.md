# Día 2 · Persona A · Estructura de página y sesión

**Hoy:** las estructuras de página, el contexto de sesión, las rutas protegidas y las páginas **Inicio de sesión** y **Registro**.
**Antes de empezar:** `git pull` (ya están en `main` `lib/mensajes.js`, `lib/supabaseClient.js` y `services/auth.js`). Lee el [documento de desarrollo](../00-documento-de-desarrollo.md) (secciones 3, 4, 5, 6 y 7), las [reglas de CSS](../../../05-vista/04-reglas-css.md) y el [contrato del plan](../01-plan-de-desarrollo.md#4-contrato-entre-frontend-y-supabase). Referencia visual: [boceto refinado](../../../boceto-refinado.html) (pantallas 1 y 3).

> Meta del día: que se pueda **registrar, entrar y salir** desde la interfaz, y que las rutas se protejan según el rol.

---

## Lo que ya existe (no se rehace)

| Qué | Dónde |
|---|---|
| Variables, base y estructura (`.pagina`, `.pagina--portada`, `.pagina__contenido`, `.fila-campos`, rejillas) | `src/styles/00`, `01`, `02` |
| `Boton`, `Campo`, `Tarjeta`, `Alerta`, `Icono` | `src/components/` y `src/styles/piezas/` |
| Textos de error y aviso con su código | `src/lib/mensajes.js` → `obtenerMensaje('ACC-01')` |
| Servicios de sesión | `src/services/auth.js` |
| `react-router-dom`, `lucide-react` | ya instalados |

## Cómo responden los servicios (importante)

Todas devuelven `{ datos, error }`. **`error` ya es el texto listo** (viene de `obtenerMensaje`), así que se pasa directo a `Alerta`:

```jsx
const { datos, error } = await entrarUsuario({ matricula, contrasena })
if (error) setError(error)   // <Alerta mensaje={error} />
```

| Función | Recibe | `datos` si sale bien | Errores posibles |
|---|---|---|---|
| `registrarUsuario` | `{ nombre, apellidoPaterno, apellidoMaterno, matricula, edad, licenciatura, semestre, contrasena }` | el usuario de Supabase Auth | `ACC-02` (ya registrado), `SIS-05` |
| `entrarUsuario` | `{ matricula, contrasena }` | el usuario de Supabase Auth | `ACC-01` (credenciales), `SIS-01` |
| `salirUsuario` | — | `null` | `SIS-05` |
| `usuarioActual` | — | la fila de la tabla `usuario` (con `rol` y `es_maestro`), o `null` si nadie entró | `SIS-05` |

> El servicio pide `licenciatura`; el boceto y el documento dicen «Carrera». **En pantalla se muestra «Carrera»** (decisión 3 de la sección 9); al servicio se le pasa como `licenciatura`. Si luego se renombra el campo, solo cambia el servicio.
> Los campos vacíos **no** los valida el servicio: la validación `FRM-01` («Falta llenar el campo {campo}.») la hace la página **antes** de llamar, con `obtenerMensaje('FRM-01', { campo: 'Matrícula' })`.

---

## Tareas, en orden

### 1. Estructuras de página (1.5 h)
Van en `src/components/estructura/`, cada una con su `.jsx` y su `.css` en `src/styles/piezas/` (regla: un `.css` por pieza).

- [ ] `Marca`: logo de libreta + «Wissen». Variante `--tinta` (sobre papel). Usa `Icono nombre="libreta"`.
- [ ] `Pagina`: envuelve `.pagina` y `.pagina__contenido`; prop `portada` para `.pagina--portada`. (Los estilos ya están en `02-estructura.css`; solo falta el componente.)
- [ ] `Pestanas`: variantes `separador` (cuelgan de la barra azul: amarillo, menta y rosa) y `administrador` (sobre la barra morada, con contador). Estado `es-activa`; botones con `aria-selected`.
- [ ] `BarraSuperior`: variantes `catalogo`, `detalle`, `perfil` (las de negocio y administrador se hacen cuando se necesiten). La variante `catalogo` muestra «Iniciar sesión» si no hay sesión, o «Mi perfil» con `Avatar` si la hay.
- [ ] `Avatar` (chico, normal, grande) y `Cargando` (se detiene con `prefers-reduced-motion`): los pide la barra y las rutas.

### 2. Ventana (1 h)
- [ ] `Ventana` (velo oscuro + recuadro): se cierra con **Escape** y pulsando el velo. Variante `confirmacion` (ícono + título + texto + 2 botones) lista; las demás variantes (campo, opciones, elección, foto, cámara) se agregan cuando haga falta.
- [ ] La primera que se usa es la **22 «Aviso de registro»** (Registrarse / Cancelar), pero aparece en el catálogo (mañana). Basta con que `Ventana` funcione hoy.

### 3. Sesión y rutas (1.5 h)
- [ ] `context/AuthContext.jsx`: guarda el `usuario` (la fila de `usuarioActual()`), el `rol`, un estado `cargando`, y las funciones `entrar`, `registrar` y `salir` que llaman a los servicios. Al montarse llama a `usuarioActual()` para recuperar la sesión.
  - El «negocio abierto» (vendedor) también vive aquí, **solo en memoria** (no `localStorage`); se completa el domingo y lunes. Déjalo previsto como `negocioAbierto` / `abrirNegocio` / `cerrarNegocio`.
- [ ] `main.jsx` o `App.jsx`: envolver todo en `BrowserRouter` y `AuthContext`.
- [ ] `routes/RutaProtegida.jsx`: recibe el nivel que se exige: `visitante` (solo sin sesión), `usuario`, `vendedor` (negocio abierto), `administrador`. Mientras `cargando`, muestra `Cargando`. Si no cumple: sin sesión → `/entrar`; con sesión pero sin permiso → `NoEncontrada` o `SIS-04`.
- [ ] `routes/` con las rutas de la sección 3 del documento. Las páginas que aún no existen apuntan a un marcador temporal; por ahora solo `/entrar` y `/registro` son reales.

### 4. Inicio de sesión (1.5 h)
Ruta `/entrar` · solo visitante · pantalla 1.

- [ ] `pages/IniciarSesion.jsx` con la estructura `Pagina portada` y la **libreta** (pieza de una sola página; puede vivir dentro de la página y de su `paginas/iniciar-sesion.css`).
  - Hoja izquierda: `Marca --tinta` + frase de bienvenida. Espiral (`aria-hidden`), oculta en móvil. Formulario a la derecha.
  - Campos: **Matrícula** y **Contraseña** (`Campo tipo="contrasena"`).
  - Botones: «Iniciar sesión» (primario), «Invitado» (secundario, va al catálogo sin sesión) y «Crear cuenta» (contorno, ancho, va a `/registro`).
  - Error: `Alerta` con lo que devuelva `entrarUsuario` (`ACC-01`). Si falta algún campo, `FRM-01` con el nombre del campo.
  - Al entrar bien: ir al catálogo (`/`).

### 5. Registro (1.5 h)
Ruta `/registro` · solo visitante · pantalla 3.

- [ ] `pages/Registro.jsx`: `Pagina` con una `Tarjeta` centrada.
  - Campos: Nombre(s), Apellido paterno, Apellido materno (`.fila-campos`), Matrícula, Edad (número), **Carrera** (lista de 5 opciones: Enfermería, Educación, Software, Veterinaria, Contaduría), Semestre (número), Contraseña.
  - Botones: «Crear cuenta» (primario) y «Cancelar» (contorno-peligro; vuelve a `/entrar`, o al lugar de donde vino).
  - Errores en línea con `Alerta`: `FRM-01` por campo vacío (el primero que falte), `ACC-02` si la matrícula ya existe, `SIS-05` si falla el guardado.
  - Al registrar bien: iniciar sesión solo y mandar al catálogo.

---

## Pull Request de hoy
Rama `a-estructura-sesion` (o la que acuerden) → `main`.
- [ ] `npm run build` sin errores · [ ] `npm run lint` sin errores.
- [ ] Probado a mano: registrar una cuenta, salir, entrar con ella, entrar con contraseña mala (sale `ACC-01`), intentar `/registro` con sesión abierta (redirige).
- [ ] Probado en 375 px (móvil) y 1024 px (escritorio).
- [ ] Otra persona lo revisa y se une. Todos hacen `git pull`.

## Listo cuando…
- [ ] Se puede **registrar, entrar y salir** con una matrícula real en Supabase.
- [ ] `RutaProtegida` redirige a quien no tiene permiso.
- [ ] Ninguna página tiene colores, tamaños o estilos sueltos: todo viene de variables y de las piezas.
- [ ] B puede importar `Pagina`, `BarraSuperior`, `Pestanas` y `Avatar` para el catálogo de mañana.

## Qué bloquea a quién hoy
- **A → B:** `Pagina`, `BarraSuperior` y `Pestanas` son lo que B necesita para armar `Catalogo`. Súbelos primero, aunque el resto no esté.
- **S → A:** Registro e Inicio de sesión necesitan que la tabla `usuario` y la autenticación (sin confirmar correo) estén activas. Si no están, avanza con las estructuras y `AuthContext` y deja las páginas para cuando S avise.

## Mañana (dom 29)
`MiPerfil`, `EditarPerfil`, `NoEncontrada`, mensajes y alertas de los formularios.
