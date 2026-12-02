# 03 · Documento de arquitectura: Wissen Web

> **Para qué sirve este documento:** explica cómo está armada la página y por qué. Reúne los requerimientos que más pesan en la arquitectura (ASR), los atributos de calidad por prioridad, los diagramas y las decisiones (ADR).
>
> **Cómo leerlo:** lo que dice «Pendiente» aún falta por confirmar o corregir. Las palabras como *Vendedor*, *Publicación* o *Dar de baja* se usan como las define el [glosario](../01-producto/01-glosario.md).
>
> **Formato:** se basa en la plantilla estándar [arc42](https://arc42.org), reducida a lo que este proyecto necesita.

| Dato | Valor |
|---|---|
| Proyecto | Wissen Web |
| Materia | Arquitectura de software |
| Versión | 1.0 |
| Fecha | 2 de diciembre de 2026 |

| Integrante | De qué se encargó |
|---|---|
| **William Enrique Caamal Caamal** | Guió al equipo y organizó el trabajo. Conexión entre Supabase y el proyecto web. Documentación en general. |
| **Kevin Jesus Canul Coba** | Diseño y frontend del proyecto. Documentación de la vista. |
| **Edwin Roberto Cauich Aguilar** | Supabase. Documentación de la base de datos. |

---

## 1. Introducción y objetivos

Wissen Web es una página web de publicaciones de ventas para estudiantes emprendedores de la UMT. Los usuarios navegan el catálogo de productos y servicios, y contactan al vendedor por WhatsApp. Los vendedores suben, editan y eliminan sus publicaciones y ven reportes mensuales. El administrador supervisa el contenido.

**Objetivos** (ver [descripción y objetivos](../01-producto/02-descripcion-objetivos.md)):

- Facilitar la visibilidad de los emprendimientos estudiantiles dentro de la UMT.
- Facilitar la comunicación entre emprendedor y cliente.
- Dar a los emprendedores datos para saber cómo les va.
- Mantener el control de la página mediante un administrador.

**Interesados**

| Interesado | Qué espera |
|---|---|
| Visitante y Usuario registrado | Encontrar publicaciones y contactar fácilmente al vendedor |
| Vendedor | Publicar sin complicaciones y saber cuánto interés genera cada publicación |
| Administrador | Quitar lo que no corresponda y saber qué se eliminó |
| Equipo de desarrollo | Entregar a tiempo, con algo sencillo de entender y de cambiar |
| Profesor | Que se use la tecnología permitida y que las decisiones estén explicadas |

Los requerimientos completos (39 funcionales y 18 no funcionales) están en la [especificación de requerimientos](../01-producto/05_Documnento_de_especificaciones_de_requerimiento_Wissen_Web.pdf).

---

## 2. Restricciones

Son condiciones que no se pueden cambiar y que limitan las decisiones.

| ID | Restricción |
|---|---|
| R-01 | La interfaz se hace con React, la tecnología permitida por el profesor |
| R-02 | La fecha de entrega es fija: 2 de diciembre de 2026 |
| R-03 | El sistema debe operar sin gastos (planes gratuitos) |
| R-04 | El equipo es estudiantil y sin experiencia en mantener servidores |
| R-05 | La compra se coordina por WhatsApp, fuera de la página: no hay pagos ni envíos |
| R-06 | Solo funciona en navegadores actuales |

**Principio rector del equipo:** facilitar el desarrollo y evitar la complejidad. Entre dos opciones que cumplen, se elige la más simple.

---

## 3. Atributos de calidad priorizados

El orden se armó a partir de los ADR y los requerimientos no funcionales, y el equipo lo confirmó.

| Prioridad | Atributo | Qué significa en Wissen Web | Por qué en este lugar | Importancia / dificultad |
|:-:|---|---|---|:-:|
| 1 | **Seguridad** | Cada quien solo ve y cambia lo que le corresponde | El navegador habla directo con la base de datos y las bajas no se recuperan | Alta / Alta |
| 2 | **Mantenibilidad** (simplicidad) | Es fácil ubicar, corregir y agregar cosas | Equipo estudiantil y fecha fija | Alta / Media |
| 3 | **Usabilidad** | Se usa bien en celular y los errores se entienden | El público llega desde el celular y tiene familiaridad media | Alta / Media |
| 4 | **Rendimiento** y uso eficiente | Las listas y las imágenes cargan sin gastar de más | El plan gratuito tiene cuotas de espacio y de transferencia | Media / Media |
| 5 | **Disponibilidad** | La página está activa cuando se necesita | Se depende de Supabase y Vercel y hay poco que el equipo controle | Media / Baja |

**Cuando dos atributos chocan:**

- La **seguridad** gana a la simplicidad: los permisos se aplican dos veces (en la pantalla y en la base de datos).
- La **simplicidad** gana a la verificación de identidad: se rechazó en el [ADR-005](decisiones/ADR-005-verificacion-de-identidad.md).
- La **simplicidad** gana a la exactitud de los reportes: los contadores se pueden inflar ([ADR-006](decisiones/ADR-006-reportes-con-contadores.md)).

---

## 4. Requerimientos significativos para la arquitectura (ASR)

Son los requerimientos que obligaron a tomar una decisión de arquitectura. Cada uno se escribe como un escenario que se puede comprobar. Los códigos RF, RNF y RN son los de la especificación de requerimientos.

### Resumen

| ASR | Requerimiento | Atributo | Origen | Decisión |
|---|---|---|---|---|
| ASR-01 | Los permisos se aplican en la base de datos | Seguridad | RNF-01, RNF-04, RNF-05 | ADR-003 |
| ASR-02 | Las contraseñas se protegen y se verifican en el servidor | Seguridad | RNF-02, RNF-03 | ADR-003 |
| ASR-03 | Toda baja se confirma y queda registrada | Seguridad (trazabilidad) | RF-38, RNF-09, RN-03 | ADR-003 |
| ASR-04 | Sin servidor propio y con el acceso a datos en un solo lugar | Mantenibilidad | RNF-18, R-03, R-04 | ADR-001, ADR-002 |
| ASR-05 | Se usa bien en celular y avisa cuando algo falla | Usabilidad | RNF-10, RNF-11, RNF-13 | ADR-001, ADR-002 |
| ASR-06 | Las imágenes y las listas no agotan el plan gratuito | Rendimiento | RNF-16, RNF-17, RN-01 | ADR-001, ADR-004 |
| ASR-07 | Se cuentan las interacciones sin identificar a nadie | Seguridad (privacidad) | RNF-08, RN-04, RF-28 a RF-30 | ADR-006 |
| ASR-08 | La página se publica y se puede abrir en cualquier ruta | Disponibilidad | R-02, R-03 | ADR-007 |

### Escenarios

| ASR | Quién y qué hace | Qué debe responder el sistema | Cómo se mide | Estado |
|---|---|---|---|---|
| ASR-01 | Una persona se salta la pantalla y pide a la API cambiar datos de otro | La base de datos rechaza la operación (RLS) | 100 % de los intentos rechazados, probando cada rol | Pendiente: la tabla `usuario` se puede leer sin iniciar sesión (error D-02) |
| ASR-02 | Alguien con una sesión abierta ajena intenta eliminar un negocio | Se pide la contraseña del negocio y la comprueba la base de datos | Con contraseña incorrecta no se ejecuta; ninguna contraseña legible en las tablas | Pendiente: confirmar las funciones en Supabase (D-06) |
| ASR-03 | El Administrador da de baja un usuario, negocio, publicación o comentario | Pide confirmación, elimina y anota qué, quién y cuándo | 100 % de las bajas en la bitácora; nadie la puede editar | Pendiente: confirmar las funciones en Supabase (D-06) |
| ASR-04 | Un integrante necesita cambiar cómo se consulta un dato | El cambio se hace en `services/` | Ninguna página ni componente usa el cliente de Supabase; `build` y `lint` pasan | Comprobado: las páginas y componentes no usan el cliente; `build` y `lint` pasan (lint con advertencias) |
| ASR-05 | Una persona entra desde su celular y pierde la conexión | La página se acomoda a la pantalla, muestra el indicador de carga y el botón «Reintentar» | Funciona desde 375 px de ancho | Pendiente: comprobar en todas las pantallas |
| ASR-06 | Un Vendedor sube una foto de celular de 4 a 8 MB | El navegador la reduce a 1200 px de lado y la convierte a WebP antes de subirla | Meta: 150 a 300 KB por imagen; listas de 10 en 10 | Compresión implementada; pendiente: medir el peso real |
| ASR-07 | Una persona abre una publicación o pulsa WhatsApp | La base de datos suma 1 al contador del día, sin guardar quién fue | No suma si es el dueño; nadie edita los contadores | Pendiente: probar con datos reales |
| ASR-08 | Alguien recarga una ruta interna, por ejemplo `/negocios` | Se carga la página y no un error 404 | Todas las rutas responden después de recargar | `vercel.json` ya está en la rama `main`; pendiente: comprobar el sitio publicado |

---

## 5. Contexto del sistema

![Diagrama de contexto](diagramas/contexto/02-contexto.png)

| Elemento externo | Relación con Wissen Web |
|---|---|
| Supabase | Guarda y entrega cuentas, datos e imágenes |
| Vercel | Publica la página |
| WhatsApp | Se abre el chat con el teléfono del negocio |
| Redes sociales | Se abren los enlaces de cada negocio |

Qué puede hacer cada actor: [casos de uso](../01-producto/diagramas/01-casos-de-uso.png) y [usuarios](../01-producto/04-usuarios.md).

---

## 6. Estrategia de solución

| Necesidad | Cómo se resuelve |
|---|---|
| No mantener un servidor | Aplicación de una sola página (SPA) con React y Supabase como backend |
| Seguridad real | Rutas protegidas para la experiencia y RLS para proteger los datos |
| Código fácil de ubicar | Organización por capas |
| Cuidar el plan gratuito | Comprimir imágenes en el navegador y cargar las listas por partes |
| Reportes sencillos | Contadores por publicación, tipo de interacción y día |

Las tecnologías y el motivo de cada una están en [tecnologías](../02-tecnologias/01-tecnologias.md).

---

## 7. Vista de módulos

Muestra cómo está dividido el código de `Proyecto_web/wissen-web/src/`.

![Diagrama de paquetes](diagramas/paquetes/05-paquetes.png)

| Módulo | Responsabilidad | Usa a |
|---|---|---|
| `routes/` | Decide qué página se ve y quién entra | `pages`, `context` |
| `pages/` | Una vista por pantalla, separadas en usuario, negocio y administrador | `components`, `hooks`, `context`, `services`, `styles` |
| `components/` | Piezas de interfaz reutilizables | `hooks`, `services`, `lib` |
| `context/` | Sesión, rol y negocio abierto | `services` |
| `hooks/` | Lógica que comparten las páginas (carga, paginación, reportes) | `services`, `context` |
| `services/` | Único lugar que consulta y guarda datos | `lib` |
| `lib/` | Cliente de Supabase, formatos, validaciones, imágenes y mensajes | Supabase |
| `styles/` | CSS base, de componentes y de páginas | — |

**Reglas**

1. Las páginas y los componentes no usan el cliente de Supabase: piden los datos a `services/`.
2. El control de acceso por rol está en `RutaProtegida` y se repite en la base de datos.
3. El navegador valida formularios, comprime imágenes y calcula totales. Lo que protege datos se verifica siempre en la base de datos.

El modelo de datos está en el [diagrama entidad-relación](<../04-analisis de base de datos/03-diagramas/12-entidad-relacion.png>).

---

## 8. Vista de componentes

Muestra las piezas que trabajan cuando la página está en uso.

### 8.1 Vista general

![Diagrama de componentes: vista general](diagramas/componentes/03a-componentes-vista-general.png)

| Componente | Qué hace |
|---|---|
| SPA (navegador) | Muestra las pantallas y pide los datos |
| `supabaseClient` | Única conexión con Supabase, con la clave pública |
| Auth | Cuentas y sesiones |
| API | Tablas, vista y funciones `rpc` |
| Storage | Imágenes |
| PostgreSQL | Datos, con permisos por fila (RLS) |

### 8.2 Servicios y Supabase

![Diagrama de componentes: servicios](diagramas/componentes/03b-componentes-servicios.png)

---

## 9. Vista de ejecución

Cómo colaboran los componentes en las operaciones más importantes.

| Escenario | Diagrama | ASR |
|---|---|---|
| Registro e inicio de sesión | [Secuencia 06](diagramas/secuencias/06-secuencia-registro-y-sesion.png) | ASR-01, ASR-02 |
| Crear una publicación | [Secuencia 07](diagramas/secuencias/07-secuencia-publicar.png) | ASR-06 |
| Entrar al negocio | [Secuencia 08](diagramas/secuencias/08-secuencia-entrar-al-negocio.png) | ASR-02 |
| Contadores y reporte | [Secuencia 09](diagramas/secuencias/09-secuencia-contadores-y-reporte.png) | ASR-07 |
| Dar de baja | [Secuencia 10](diagramas/secuencias/10-secuencia-dar-de-baja.png) | ASR-03 |
| Estados de acceso | [Estados 11](diagramas/estados/11-estados-de-acceso.png) | ASR-01 |

---

## 10. Vista de despliegue

![Diagrama de despliegue](diagramas/despliegue/04-despliegue.png)

Hay dos entornos: **local** (servidor de desarrollo de Vite) y **producción** (Vercel). Los dos usan el mismo proyecto de Supabase. Las claves van en variables de entorno y no se suben al repositorio.

---

## 11. Decisiones de arquitectura (ADR)

Aquí va el resumen. Cada archivo tiene el contexto, las opciones comparadas, la decisión y las consecuencias.

| ADR | Decisión | A favor | En contra | Estado |
|---|---|---|---|---|
| [ADR-001](decisiones/ADR-001-estilo-de-arquitectura.md) | SPA con React y Supabase como backend | No hay servidor que mantener | Se depende de Supabase y de su plan gratuito | Implementada |
| [ADR-002](decisiones/ADR-002-organizacion-del-frontend.md) | Frontend organizado por capas | Fácil de ubicar y de explicar | Un cambio toca varias carpetas | Implementada |
| [ADR-003](decisiones/ADR-003-seguridad-y-permisos.md) | Permisos en dos capas: rutas protegidas y RLS | La base de datos niega lo no permitido | Las políticas son difíciles de probar | Implementada |
| [ADR-004](decisiones/ADR-004-almacenamiento-de-imagenes.md) | Imágenes en Storage, comprimidas en el navegador | Se mantiene dentro del plan gratuito | La compresión usa el celular del Vendedor | Implementada |
| [ADR-005](decisiones/ADR-005-verificacion-de-identidad.md) | Verificar la identidad de los usuarios | Evitaría suplantaciones | Alarga el proyecto y añade complejidad | **Rechazada** |
| [ADR-006](decisiones/ADR-006-reportes-con-contadores.md) | Reportes con contadores por día | No guarda datos de quien navega | Los contadores se pueden inflar | Implementada |
| [ADR-007](decisiones/ADR-007-despliegue-y-entornos.md) | Despliegue en Vercel y variables en `.env` | Publicación automática y sin costo | Se depende del plan gratuito | Implementada |

---

## 12. Riesgos y deuda técnica

| Riesgo | Efecto | Cómo se atiende |
|---|---|---|
| El registro de cuentas devolvía error 403 (D-01) | No se pueden crear cuentas | Revisar el disparador de registro en Supabase |
| La tabla `usuario` se puede leer sin iniciar sesión (D-02) | Se exponen datos personales | Limitar la lectura y dejar lo público en `usuario_publico` |
| Funciones y vistas sin confirmar (D-06) | Fallan bajas, reportes o contraseñas de negocio | Comprobar nombres y parámetros en Supabase |
| Operaciones de varios pasos sin transacción (D-04) | Pueden quedar datos a medias | Pasarlas a funciones `rpc` |
| No se verifica la identidad | Alguien puede usar la matrícula de otra persona | Riesgo aceptado; el Administrador da de baja lo que corresponda |
| Supabase pausa el proyecto tras 7 días sin actividad | La página deja de responder | Abrir la aplicación antes de la entrega |

El detalle y el estado de cada error están en el [reporte del 2 de diciembre](../06-desarrollo/bitacora-de-correccion-de-errores/2026-12-02-ubicacion-de-errores.md).
