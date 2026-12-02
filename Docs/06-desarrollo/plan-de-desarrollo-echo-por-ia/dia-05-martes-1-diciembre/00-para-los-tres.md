# Día 5 · Martes 1 de diciembre · Integración (y casi todo el frontend)

**Entrega:** mañana, miércoles 2 de diciembre. **Hoy es el último día para construir.** Mañana solo se corrige y se prueba.
Leen primero este archivo y después el suyo: [S](01-persona-S-despliegue-y-administrador.md) · [A](02-persona-A-cuenta-y-vendedor.md) · [B](03-persona-B-publico-y-negocio.md).

---

> **Plan detallado (manda sobre los resúmenes de los archivos 01–03):** [S](04-plan-detallado-S.md) · [A](05-plan-detallado-A.md) · [B](06-plan-detallado-B.md) · [Cobertura y pruebas](07-cobertura-y-pruebas.md). **Léanlo antes de empezar:** trae los hallazgos del repositorio que cambian el reparto (por ejemplo, quién hace `VentanaConfirmacion`).

## 1. Dónde estamos (revisado en el repositorio)

| Ya está | Falta |
|---|---|
| Base de datos de Supabase lista | **Todas las páginas, menos 3** |
| Los 10 servicios en `src/services/` **ya hablan con Supabase** (no son simulados) | `Catalogo`, `DetallePublicacion`, `ListadoNegocios`, `PerfilNegocio` |
| `AuthContext`, `RutaProtegida`, `BarraSuperior`, `Pestanas`, `Pagina`, `Ventana` | `MiPerfil`, `EditarPerfil`, `AnadirNegocio`, `IngresoNegocio` |
| `Boton`, `Campo`, `Tarjeta`, `Alerta`, `Avatar`, `Cargando`, `Icono` | `PanelNegocio`, `FormularioPublicacion`, `DetallePublicacionNegocio`, `ConfiguracionNegocio` |
| `IniciarSesion`, `Registro`, `NoEncontrada` | `PanelAdministrador` y **despliegue en Vercel** |

Todas las rutas ya existen en `src/routes/AppRutas.jsx`, pero apuntan a `<Marcador />`. **Cada página nueva se hace en `src/pages/` y se cambia el `<Marcador>` por la página real en esa línea.**

> Como la base de datos ya está, **S pasa a ser el tercer frontend.** Son tres personas construyendo páginas.

## 2. Recortes (decididos hoy, no se discuten)

Con un día no entra todo. Se **recorta ya** lo de menor prioridad, para no gastar tiempo en ello:

| Se recorta | Motivo |
|---|---|
| Todos los **reportes** (negocio, publicación, administrador) y la sección «Reportes» del panel | P3 |
| La **cámara** (ventana «Tomar foto») | P3. Solo «Elegir foto» |
| `EditarNegocio` y `EditarPerfil` **si no alcanza** | Se hacen al final, solo si sobra tiempo |
| Pulido visual fino | Primero que **funcione**; el detalle visual, si sobra |

Los **contadores de vistas y clics** (`registrarVistaPublicacion`, `registrarClicPublicacion`) son una línea cada uno: B los pone en el detalle si le da tiempo, pero no son obligatorios.

## 3. Cómo se trabaja hoy

1. **Primero que funcione, después que se vea bonito.** Una página que carga datos reales, aunque sea sencilla, vale más que una bonita sin datos.
2. **Cada quien toca solo sus archivos.** Cada persona tiene sus páginas y piezas (en su archivo). **Si necesitas algo de otro, pídelo en el grupo; no lo copies ni lo cambies.**
3. **El único archivo compartido es `src/routes/AppRutas.jsx`** (todos cambian líneas distintas). Para evitar choques: cambia **solo la línea de tu página**, y haz `git pull` justo antes de subir.
4. **Ramas:** una por persona (`s-admin`, `a-cuenta`, `b-publico`). **Se une a `main` varias veces al día**, no una sola al final: cada página terminada → Pull Request pequeño. `main` siempre compila (`npm run build`).
5. **Los servicios no se cambian.** Si a alguien le falta una función o devuelve algo raro, avisa a S, que conoce la base. Los nombres y parámetros están en [la bitácora de servicios](../../bitacora-de-actualizaciones/2026-11-30-lib-y-services.md); todos devuelven `{ datos, error }`, con `error` ya como texto listo para mostrar.
6. **Los textos salen de `src/lib/mensajes.js`** (por código). No escribas mensajes a mano.
7. **Los estilos:** un `.css` por pieza en `styles/piezas/` y uno por página en `styles/paginas/`. Colores y tamaños siempre con las variables de `00-variables.css`.

## 4. Reloj del día

| Hora (sugerida) | Qué pasa |
|---|---|
| **Arranque (15 min)** | Los tres leen esto, se reparten (ya está hecho), cada quien crea su rama y hace `git pull` |
| **+1 h** | **S sube el despliegue en Vercel** (la app ya en internet, aunque sea con marcadores). A sube `EstadoVacio` y `MenuOpciones` |
| **Mediodía** | **Primer corte:** Catálogo y Detalle (B) · AnadirNegocio e IngresoNegocio (A) · Panel admin: Publicaciones y Negocios (S). Todo unido a `main` |
| **Media tarde** | **Segundo corte:** Perfil de negocio y listado (B) · Panel del negocio y formulario de publicación (A) · Usuarios, Categorías y Administradores (S) |
| **Noche, ~21:00** | **Congelamiento:** ya no se empiezan páginas nuevas. Solo se corrige |
| **Noche, hasta cerrar** | **Pruebas con la lista del plan** ([sección 7](../01-plan-de-desarrollo.md#7-lista-de-pruebas-antes-de-entregar)) en la versión de Vercel, con una cuenta de cada rol |

## 5. Quién necesita qué de quién (para no frenarse)

```
S  → Vercel primero (todos lo prueban ahí)
A  → IngresoNegocio primero  ──▶ habilita las rutas del vendedor (B las usa para Configuración)
A  → EstadoVacio y MenuOpciones ──▶ B y S los usan
B  → TarjetaPublicacion, Estrellas, Comentario ──▶ S las reutiliza en el modo administrador
B  → Catalogo/Detalle/PerfilNegocio ──▶ S les agrega el «modo administrador» (barra morada y zona de baja)
```

Mientras esperan una pieza de otro, **construyan lo suyo sin ella** (un botón o texto simple) y cámbienla cuando llegue.

## 6. Si algo no alcanza (orden de recorte, además de lo de arriba)

1. `EditarNegocio`.
2. `EditarPerfil`.
3. Secciones del panel de administrador: primero **Bitácora**, luego **Administradores**. (Se mantienen Publicaciones, Negocios, Usuarios y Categorías).
4. Modo administrador de `PerfilNegocio` (queda la baja desde el panel).

**No se recorta nunca:** inicio de sesión y registro · catálogo y detalle · calificar y comentar · añadir negocio, entrar al negocio, crear y modificar publicaciones · permisos por rol · despliegue.

## 7. Cierre del día (los tres juntos)

- [ ] `main` compila y arranca; la versión de Vercel funciona.
- [ ] Se probó la lista del plan con visitante, usuario, vendedor y administrador.
- [ ] Una lista escrita de **lo que falla**, ordenada, con dueño. Mañana solo se arregla eso.
- [ ] Nadie dejó nada sin subir.
