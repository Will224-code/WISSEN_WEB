# 04 · Análisis de base de datos

Todo lo que explica cómo se diseñó la base de datos de Wissen Web y cómo quedó configurada en Supabase.

| Carpeta | Contenido | Estado |
|---|---|---|
| [00-referencia](00-referencia/) | PDF de referencia sobre la arquitectura de Supabase y la gestión de imágenes | Referencia |
| [01-primer-analisis](01-primer-analisis/) | Análisis de requerimientos y normalización (1FN, 2FN, 3FN), en su versión **actualizada** | **Vigente** |
| [03-diagramas](03-diagramas/) | Gráfica de las tablas tal como quedaron implementadas en Supabase | Vigente |
| [04-supabase](04-supabase/) | Cómo se configuró Supabase: scripts SQL, configuración y roles | Vigente (ver abajo) |

## 04-supabase

| Archivo | Qué explica |
|---|---|
| [scripts/00_Scripts_SQL_Supabase.pdf](04-supabase/scripts/00_Scripts_SQL_Supabase.pdf) | Los scripts SQL, en qué orden se corren y consultas útiles. **Es el documento que manda.** |
| [configuracion/00_Configuracion_Supabase_Tablas_y_Permisos.pdf](04-supabase/configuracion/00_Configuracion_Supabase_Tablas_y_Permisos.pdf) | Reglas de las tablas y permisos (RLS) |
| [configuracion/01_Configuracion_Supabase_Registro_e_Imagenes.pdf](04-supabase/configuracion/01_Configuracion_Supabase_Registro_e_Imagenes.pdf) | Registro de cuentas y almacenamiento de imágenes |
| [configuracion/02_Configuracion_Supabase_Funciones_Servicios.pdf](04-supabase/configuracion/02_Configuracion_Supabase_Funciones_Servicios.pdf) | Funciones que llaman los servicios del frontend |
| [configuracion/03_Asignacion_de_roles.pdf](04-supabase/configuracion/03_Asignacion_de_roles.pdf) | Cómo se asigna cada rol |

> Si un documento de configuración difiere de lo que hay en Supabase o de `06-desarrollo/plan-de-desarrollo-echo-por-ia/03-lo-que-llaman-los-servicios.md`, prevalece lo que está en Supabase y el PDF de scripts.
