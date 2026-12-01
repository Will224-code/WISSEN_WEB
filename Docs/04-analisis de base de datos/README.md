# 04 · Análisis de base de datos

Todo lo que explica cómo se diseñó la base de datos de Wissen Web y cómo quedó configurada en Supabase.

| Carpeta | Contenido | Estado |
|---|---|---|
| [00-referencia](00-referencia/) | PDF de referencia sobre la arquitectura de Supabase y la gestión de imágenes | Referencia |
| [01-primer-analisis](01-primer-analisis/) | Primera versión del análisis de requerimientos y de la normalización (1FN, 2FN, 3FN) | Histórico: se conserva solo como referencia |
| [02-revision](02-revision/) | Análisis de requerimientos y normalización **actualizados** | **Vigente** |
| [03-diagramas](03-diagramas/) | Gráfica de las tablas tal como quedaron implementadas en Supabase | Vigente |
| [04-indicaciones](04-indicaciones/) | Manual de diseño de la base, guía de diagramas, relaciones entre tablas y bocetos | Vigente |
| [05-supabase](05-supabase/) | Cómo se configuró Supabase: scripts SQL, configuración y roles | Vigente (ver abajo) |

## 05-supabase

| Archivo | Qué explica |
|---|---|
| [scripts/04_Scripts_SQL_Supabase.pdf](05-supabase/scripts/04_Scripts_SQL_Supabase.pdf) | Los scripts SQL, en qué orden se corren y consultas útiles. **Es el documento que manda.** |
| [configuracion/01_Configuracion_Supabase_Tablas_y_Permisos.pdf](05-supabase/configuracion/01_Configuracion_Supabase_Tablas_y_Permisos.pdf) | Reglas de las tablas y permisos (RLS) |
| [configuracion/02_Configuracion_Supabase_Registro_e_Imagenes.pdf](05-supabase/configuracion/02_Configuracion_Supabase_Registro_e_Imagenes.pdf) | Registro de cuentas y almacenamiento de imágenes |
| [configuracion/03_Configuracion_Supabase_Funciones_Servicios.pdf](05-supabase/configuracion/03_Configuracion_Supabase_Funciones_Servicios.pdf) | Funciones que llaman los servicios del frontend |
| [configuracion/05_Asignacion_de_roles.pdf](05-supabase/configuracion/05_Asignacion_de_roles.pdf) | Cómo se asigna cada rol |

> Si un documento de configuración difiere de lo que hay en Supabase o de `06-desarrollo/03-lo-que-llaman-los-servicios.md`, prevalece lo que está en Supabase y el PDF de scripts.
