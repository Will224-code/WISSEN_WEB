# 00 · Documentación de Wissen Web

> **Para qué sirve este documento:** es la entrada al proyecto. Explica qué es Wissen Web, quiénes lo hicimos, dónde está cada documento, cómo correr la aplicación y qué falta. Última actualización: 2 de diciembre de 2026.

Wissen Web es una página web de publicaciones de ventas para estudiantes emprendedores de la UMT. Los usuarios navegan el catálogo de productos y servicios, y contactan al vendedor por WhatsApp. Los vendedores suben, editan y eliminan sus publicaciones y ven reportes mensuales. El administrador supervisa el contenido.

---

## 1. Integrantes y responsabilidades

| Integrante | De qué se encargó |
|---|---|
| **William Enrique Caamal Caamal** | Guió al equipo y organizó el trabajo. Conexión entre Supabase y el proyecto web. Documentación en general. |
| **Kevin Jesus Canul Coba** | Diseño y frontend del proyecto. Documentación de la vista ([05-vista](05-vista/)). |
| **Edwin Roberto Cauich Aguilar** | Supabase. Documentación de la base de datos ([04-analisis de base de datos](04-analisis%20de%20base%20de%20datos/README.md)). |

### Trabajo en equipo

| Parte | Quién participó |
|---|---|
| [01-producto](01-producto/) y [02-tecnologias](02-tecnologias/) | Lo hicimos entre todos |
| [03-arquitectura](03-arquitectura/) | Todos opinamos sobre la arquitectura |
| [06-desarrollo](06-desarrollo/README.md), reportes y errores | Todos |

Cada uno se especializó en algo, pero también apoyamos al compañero para entender lo que hace.

### Apoyo de inteligencia artificial

Usamos la IA como apoyo en:

- Detectar *bad smells* en el código.
- Ayudar con algoritmos.
- Ayudar en las decisiones de arquitectura.

---

## 2. Índice

| Carpeta | Contenido |
|---|---|
| [01-producto](01-producto/) | **Qué** se va a hacer: idea inicial, glosario, objetivos, alcance, usuarios, casos de uso, especificación de requerimientos y manual de usuario |
| [02-tecnologias](02-tecnologias/) | **Con qué** se hace: tecnologías, herramientas y el PDF de referencia sobre Supabase |
| [03-arquitectura](03-arquitectura/) | **Cómo** está armado el sistema: [documento de arquitectura](03-arquitectura/00-documento-de-arquitectura.md), decisiones de arquitectura (ADR) y [diagramas](#diagramas) |
| [04-analisis de base de datos](04-analisis%20de%20base%20de%20datos/README.md) | Análisis de requerimientos, normalización, diagrama de tablas, scripts SQL, permisos y roles |
| [05-vista](05-vista/) | **Cómo se ve** y se recorre la aplicación: componentes, navegación, bases del diseño, reglas de CSS y bocetos |
| [06-desarrollo](06-desarrollo/README.md) | **Cómo se construyó**: plan de desarrollo, bitácoras, reportes y corrección de errores |

### Documentos principales

| Documento | Contenido |
|---|---|
| [Entrega de la tarea de arquitectura](03-arquitectura/Entrega-tarea-arquitectura.md) | Dónde está cada punto pedido |
| [Exposición del equipo](<Wissen Web · Exposición del equipo.html>) | Presentación del equipo (se abre en el navegador) |
| [Documento de arquitectura](03-arquitectura/00-documento-de-arquitectura.md) | ASR, atributos de calidad priorizados, diagramas y ADR |
| [Especificación de requerimientos](01-producto/05_Documnento_de_especificaciones_de_requerimiento_Wissen_Web.pdf) | Requerimientos del sistema |
| [Manual de usuario](01-producto/06-Manual-de-usuario-Wissen_Web.pdf) | Cómo se usa la aplicación |
| [Bases del diseño](05-vista/03-bases-del-diseno.md) | Diseño «Cuaderno»: colores, tipografía, espacios, estados y accesibilidad |
| [Reglas de CSS](05-vista/04-reglas-css.md) | Piezas, nombres y archivos de estilo |
| [Boceto refinado](05-vista/boceto-refinado/boceto-refinado.html) | Maqueta navegable de 44 pantallas que sirvió de guía. El [primer boceto](05-vista/02-boceto-no-refinado.html) se conserva solo como referencia |
| [Scripts SQL de Supabase](04-analisis%20de%20base%20de%20datos/04-supabase/scripts/00_Scripts_SQL_Supabase.pdf) | Scripts de la base de datos y el orden en que se corren |
| [Plan de desarrollo](06-desarrollo/plan-de-desarrollo-echo-por-ia/01-plan-de-desarrollo.md) | Calendario del 27 de noviembre al 2 de diciembre (hecho con apoyo de IA) |
| [Reporte de ubicación de errores](06-desarrollo/bitacora-de-correccion-de-errores/2026-12-02-ubicacion-de-errores.md) | Qué errores se corrigieron y cuáles faltan |

### Orden de lectura recomendado

1. [Idea inicial](01-producto/00-idea-inicial.md)
2. [Glosario](01-producto/01-glosario.md)
3. [Descripción y objetivos](01-producto/02-descripcion-objetivos.md)
4. [Alcance](01-producto/03-alcance.md)
5. [Usuarios](01-producto/04-usuarios.md)
6. [Tecnologías](02-tecnologias/01-tecnologias.md)
7. [Decisiones de arquitectura](#4-decisiones-de-arquitectura-adr)
8. [Base de datos](04-analisis%20de%20base%20de%20datos/README.md)
9. [Desarrollo](06-desarrollo/README.md)

---

## 3. La aplicación

El código está en [`Proyecto_web/wissen-web`](../Proyecto_web/wissen-web/).

### Tecnologías

| Tecnología | Uso |
|---|---|
| React y Vite | Interfaz por componentes y empaquetado |
| React Router | Navegación y rutas protegidas |
| CSS | Estilos propios, pensados primero para el celular |
| Supabase | Autenticación, base de datos PostgreSQL, permisos (RLS) y almacenamiento de imágenes |
| lucide-react | Íconos |
| Oxlint y Prettier | Revisión y formato del código |
| Vercel | Publicación de la página |

### Qué hace cada rol

| Rol | Puede |
|---|---|
| **Visitante** | Ver el catálogo, las publicaciones, los negocios y el contacto del vendedor |
| **Usuario registrado** | Además, calificar, comentar, editar o eliminar sus comentarios, editar su perfil y crear un negocio |
| **Vendedor** | Además, publicar y administrar sus productos o servicios, configurar su negocio y ver sus reportes |
| **Administrador** | Además, dar de baja contenido y cuentas, gestionar categorías y administradores, ver la bitácora y los reportes de todo el sistema |

El detalle de los permisos está en [Usuarios](01-producto/04-usuarios.md).

### Organización del código

```
Proyecto_web/wissen-web/src/
├── pages/        vistas, separadas en usuario, negocio y administrador
├── components/   piezas reutilizables, por tema
├── context/      sesión y rol actuales
├── hooks/        lógica que comparten las páginas
├── services/     funciones que hablan con Supabase
├── routes/       rutas y RutaProtegida
├── lib/          cliente de Supabase, formatos, validaciones y mensajes
└── styles/       CSS: base, componentes y páginas
```

### Cómo correr el proyecto

Se necesita Node.js y los datos del proyecto de Supabase.

1. Entrar a la carpeta de la aplicación e instalar:

```
cd Proyecto_web/wissen-web
npm install
```

2. Crear en esa carpeta un archivo `.env` con estas dos variables (no se sube a Git):

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

3. Iniciar el servidor de desarrollo:

```
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm run build` | Genera la versión para publicar |
| `npm run preview` | Muestra en local la versión generada |
| `npm run lint` | Revisa el código |
| `npm run format` | Da formato al código (no toca `services/`) |

---

## 4. Decisiones de arquitectura (ADR)

Cada ADR registra una decisión, las opciones que se compararon y por qué se eligió una.

| ADR | Decisión | Estado |
|---|---|---|
| [ADR-001](03-arquitectura/decisiones/ADR-001-estilo-de-arquitectura.md) | SPA con React y Supabase como backend (BaaS) | Implementada |
| [ADR-002](03-arquitectura/decisiones/ADR-002-organizacion-del-frontend.md) | Organización del frontend por capas | Implementada |
| [ADR-003](03-arquitectura/decisiones/ADR-003-seguridad-y-permisos.md) | Seguridad y permisos en dos capas (rutas protegidas y RLS) | Implementada |
| [ADR-004](03-arquitectura/decisiones/ADR-004-almacenamiento-de-imagenes.md) | Imágenes en Supabase Storage, con validación y compresión en el frontend | Implementada |
| [ADR-005](03-arquitectura/decisiones/ADR-005-verificacion-de-identidad.md) | Verificación de identidad de los usuarios | **Rechazada**: alargaría el proyecto y añadiría complejidad |
| [ADR-006](03-arquitectura/decisiones/ADR-006-reportes-con-contadores.md) | Reportes con contadores por día, sin identificar a nadie | Implementada |
| [ADR-007](03-arquitectura/decisiones/ADR-007-despliegue-y-entornos.md) | Despliegue en Vercel, backend en Supabase y variables en `.env` | Implementada |

> Los ADR describen reglas y principios, **no definen tablas ni columnas**. El modelo de datos está en el análisis de base de datos.

### Diagramas

| N.º | Diagrama | Qué muestra |
|---|---|---|
| 01 | [Casos de uso](01-producto/diagramas/01-casos-de-uso.png) | Qué puede hacer cada actor |
| 02 | [Contexto](03-arquitectura/diagramas/contexto/02-contexto.png) | Actores y servicios externos |
| 03a | [Componentes: vista general](03-arquitectura/diagramas/componentes/03a-componentes-vista-general.png) | La SPA, Vercel y Supabase |
| 03b | [Componentes: servicios](03-arquitectura/diagramas/componentes/03b-componentes-servicios.png) | Qué parte de Supabase usa cada servicio |
| 04 | [Despliegue](03-arquitectura/diagramas/despliegue/04-despliegue.png) | Dónde se ejecuta y cómo se publica |
| 05 | [Paquetes](03-arquitectura/diagramas/paquetes/05-paquetes.png) | Capas de `src/` |
| 06 | [Secuencia: registro e inicio de sesión](03-arquitectura/diagramas/secuencias/06-secuencia-registro-y-sesion.png) | Creación de la cuenta y entrada |
| 07 | [Secuencia: crear una publicación](03-arquitectura/diagramas/secuencias/07-secuencia-publicar.png) | Subida de imágenes y guardado |
| 08 | [Secuencia: entrar al negocio](03-arquitectura/diagramas/secuencias/08-secuencia-entrar-al-negocio.png) | Verificación de la contraseña |
| 09 | [Secuencia: contadores y reporte](03-arquitectura/diagramas/secuencias/09-secuencia-contadores-y-reporte.png) | Vistas, clics y resumen del mes |
| 10 | [Secuencia: dar de baja](03-arquitectura/diagramas/secuencias/10-secuencia-dar-de-baja.png) | Permiso, bitácora y borrado |
| 11 | [Estados de acceso](03-arquitectura/diagramas/estados/11-estados-de-acceso.png) | Visitante, sesión, negocio abierto y administrador |
| 12 | [Entidad-relación](04-analisis%20de%20base%20de%20datos/03-diagramas/12-entidad-relacion.png) | Tablas y cardinalidades |

Para el recorrido entre pantallas está [Secuencias y navegación](05-vista/01-Secuencias-y-navegacion.pdf).

---

## 5. Estado del proyecto

| Parte | Estado |
|---|---|
| Producto y tecnologías | Listo |
| Arquitectura | ADR y [diagramas](#diagramas) listos |
| Base de datos | Análisis actualizado, tablas implementadas en Supabase y scripts documentados |
| Vista | Bases del diseño, reglas de CSS y boceto entregados |
| Catálogo, cuentas, vendedor y administrador | Implementado |
| Reportes y edición de comentarios | Implementado en el frontend; falta confirmar las pruebas con datos reales |
| Errores | Hay pendientes en código y en Supabase (ver abajo) |

### Pendientes

Según el [reporte del 2 de diciembre](06-desarrollo/bitacora-de-correccion-de-errores/2026-12-02-ubicacion-de-errores.md):

| Tipo | Total | Corregidos | Pendientes |
|---|---|---|---|
| Código | 13 | 4 | 9 |
| Base de datos | 8 | 1 | 7 |

Los más importantes:

- El registro de cuentas devolvía error 403 (D-01).
- La tabla `usuario` se puede leer sin iniciar sesión (D-02).
- Confirmar en Supabase las funciones y vistas que llama el código (D-06).
- Revisar en Vercel la rama y la carpeta que se publican (C-02).
