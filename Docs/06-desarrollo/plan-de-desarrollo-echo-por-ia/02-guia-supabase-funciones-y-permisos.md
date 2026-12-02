# 02 · Guía de Supabase: funciones, permisos y nombres

**Para:** la persona de Supabase · **Fecha:** lunes 30 de noviembre de 2026 · **Entrega:** miércoles 2 de diciembre
**Se basa en:** [contrato de servicios](01-plan-de-desarrollo.md#4-contrato-entre-frontend-y-supabase), [ADR-003](../../03-arquitectura/decisiones/ADR-003-seguridad-y-permisos.md), [ADR-004](../../03-arquitectura/decisiones/ADR-004-almacenamiento-de-imagenes.md), [ADR-006](../../03-arquitectura/decisiones/ADR-006-reportes-con-contadores.md) y el [manual de base de datos](../04-analisis%20de%20base%20de%20datos/04-indicaciones/00-manual-de-diseno-de-base-de-datos.md).

> **Para qué sirve este documento:** que el frontend y Supabase hablen el mismo idioma y nadie espere a nadie. Aquí está **qué necesita cada función del frontend**, **cómo hacerlo en Supabase** y **con qué nombre**.

---

## 0. Cómo usar este documento (léelo primero)

1. **Si ya creaste una función, política o tabla con otro nombre, respeta el tuyo.** No la renombres por este documento. Solo **escribe tu nombre en la columna «Tu nombre»** de las tablas de abajo (o mándalo por el grupo) y el frontend se ajusta. Lo que importa es que **ambos lados usen el mismo nombre**.
2. **Si no existe, usa el nombre sugerido.** Así el frontend ya lo tiene escrito y solo prueba.
3. **Los nombres de tablas y columnas de los ejemplos SQL son los del manual** (`negocio`, `id_negocio`…). Si las tuyas se llaman distinto, **cambia el SQL a tus nombres**; el SQL es una guía, no algo que haya que copiar tal cual.
4. **Cuando termines algo, avisa en el grupo** con una línea: `✔ verificar_contrasena_negocio(p_id_negocio, p_contrasena) → boolean`. Con eso el frontend lo conecta y lo prueba.
5. **Si algo no se puede hacer o no tienes tiempo, avisa antes de la noche.** El plan permite recortar (sección 2 del plan), pero hay que saberlo.

---

## 1. Reglas generales de nombres y errores

| Qué | Regla | Ejemplo |
|---|---|---|
| Funciones | `snake_case`, en español, verbo primero | `dar_de_baja_usuario` |
| Parámetros | Empiezan con `p_` | `p_id_usuario`, `p_contrasena` |
| Tablas y columnas | Las del manual, `snake_case`, **sin tildes ni ñ** | `apellido_paterno` |
| Funciones con permisos elevados | `security definer` **y** `set search_path = public` | ver plantilla |
| Quién puede llamarlas | `revoke ... from public, anon;` y luego `grant ... to authenticated;` (solo las de lectura pública y las de contadores van a `anon`) | ver plantilla |

### Errores de negocio: usa el **código** como mensaje

El frontend trabaja con códigos (`ACC-02`, `SIS-04`…) y los traduce a texto. Para que no haya que adivinar, **cuando una función rechace algo, lanza el error con el código como mensaje**:

```sql
raise exception 'SIS-04';   -- no tienes permiso
raise exception 'ADM-02';   -- no existe un usuario con esa matrícula
raise exception 'NEG-02';   -- contraseña incorrecta
```

El frontend lee `error.message` y ya tiene el código. Códigos disponibles: `SIS-04` (sin permiso), `NEG-02`, `CAT-02`, `ADM-02`, `ADM-03`. La lista completa está en la sección 6 del [documento de desarrollo](00-documento-de-desarrollo.md).

### Plantilla de función (cópiala y cambia el cuerpo)

```sql
create or replace function public.nombre_de_la_funcion(p_algo uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  -- 1. comprobar quién llama
  -- 2. hacer el trabajo
end;
$$;

revoke execute on function public.nombre_de_la_funcion(uuid) from public, anon;
grant  execute on function public.nombre_de_la_funcion(uuid) to authenticated;
```

> **Por qué `security definer`:** la función corre con tus permisos y puede tocar cosas que el usuario no puede (por ejemplo, borrar de `auth.users` o escribir en la bitácora). Por eso **siempre** debe comprobar adentro quién la llama. Sin esa comprobación, cualquiera podría usarla.

---

## 2. Lo primero: seguridad básica (30 min, antes de todo lo demás)

Esto es lo que se encontró durante las pruebas del registro. Ya hay un perfil que se crea desde el navegador, así que hay que cerrar lo siguiente.

### 2.1 Función auxiliar `es_admin()` (se usa en casi todas las políticas)

```sql
create or replace function public.es_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.usuario
    where id_usuario = auth.uid() and rol = 'administrador'
  );
$$;

grant execute on function public.es_admin() to anon, authenticated;
```

> **Confirma el valor exacto del rol del administrador** (`'administrador'` o `'admin'`) y úsalo igual en todo. El frontend registra a los usuarios con `rol = 'usuario'`.

### 2.2 ⚠️ Cualquiera se puede registrar como administrador

La política actual de `INSERT` en `usuario` solo comprueba `id_usuario = auth.uid()`. El registro manda los datos desde el navegador, así que **cualquier persona podría mandar `rol: 'administrador'` o `es_maestro: true`** y quedar como admin. Corrígela:

```sql
drop policy if exists "usuario crea su propio perfil" on public.usuario;

create policy "usuario crea su propio perfil"
  on public.usuario for insert
  to authenticated
  with check (
    id_usuario = auth.uid()
    and rol = 'usuario'
    and coalesce(es_maestro, false) = false
  );
```

### 2.3 Permisos básicos de la tabla `usuario`

```sql
-- Quitar lo que ningún rol de la aplicación necesita
revoke truncate, references, trigger on public.usuario from anon, authenticated;

-- Editar perfil: solo ciertas columnas (NUNCA rol, es_maestro ni matricula)
revoke update on public.usuario from authenticated;
grant update (nombre, apellido_paterno, apellido_materno, edad, licenciatura,
              semestre, foto_perfil)
  on public.usuario to authenticated;

-- Leer: cada quien su perfil; el administrador, el de todos
drop policy if exists "usuario lee su propio perfil" on public.usuario;
create policy "usuario lee su perfil o admin lee todos"
  on public.usuario for select
  to authenticated
  using (id_usuario = auth.uid() or public.es_admin());

-- Editar: solo el propio perfil
create policy "usuario edita su propio perfil"
  on public.usuario for update
  to authenticated
  using (id_usuario = auth.uid())
  with check (id_usuario = auth.uid());
```

> **Sin política de `DELETE` en `usuario` a propósito:** las bajas se hacen con la función `dar_de_baja_usuario` (sección 4).
>
> **Por qué no se puede editar la matrícula:** el correo de acceso se arma con la matrícula. Si se cambia, el usuario ya no podría entrar. Se decidió dejarla fija.

### 2.4 Configuración de Authentication (verifica que siga así)

- [ ] **Email** provider: **encendido**.
- [ ] **Confirm email**: **apagado** (si no, no hay sesión después de registrarse y el perfil no se guarda).
- [ ] **El dominio del correo interno** lo define `src/services/auth.js` (hoy: `const dominioCorreoAlumno`). **Pregunta cuál es el actual** y úsalo para crear el administrador maestro: el correo es `matrícula + dominio`.

---

## 3. Mapa completo: función del frontend → qué necesita Supabase

Leyenda: **Política** = se resuelve con permisos de tabla (RLS), sin función. **RPC** = se necesita una función en la base (el frontend la llama con `supabase.rpc('nombre', {...})`). **Nada** = ya está o no se necesita.

Escribe tu nombre en la última columna si ya tenías algo.

Los nombres de la primera columna son **los que tienen las funciones en el código** (`src/services/`). Los nombres de las funciones de la base de datos (columna «Nombre sugerido») son los que el código llama.

### 3.1 `auth` (A)

| Función del frontend | Qué necesita | Tipo | Nombre sugerido | Tu nombre |
|---|---|---|---|---|
| `registrarUsuario` | Cuenta en Auth + fila en `usuario` | Política | (2.2) | |
| `entrarUsuario` | Nada | Nada | — | |
| `salirUsuario` | Nada | Nada | — | |
| `usuarioActual` | Leer su propia fila de `usuario` | Política | (2.3) | |

### 3.2 `usuarios` (A, C)

| Función del frontend | Qué necesita | Tipo | Nombre sugerido | Tu nombre |
|---|---|---|---|---|
| `obtenerUsuario({ idUsuario })` | Ver el propio perfil, o cualquiera si es administrador | Política | (2.3) | |
| `modificarUsuario({ idUsuario, ... })` | Editar solo el propio, solo las columnas permitidas | Política | (2.3) | |
| `listarUsuarios()` (administrador) | Leer a todos si es administrador | Política | (2.3) | |
| `darBajaUsuario({ idUsuario })` (administrador) | Borrar cuenta + perfil + bitácora | **RPC** | `dar_de_baja_usuario(p_id_usuario uuid)` | |

### 3.3 `negocios` (A, B, C)

| Función del frontend | Qué necesita | Tipo | Nombre sugerido | Tu nombre |
|---|---|---|---|---|
| `listarNegocios({ texto, idCategoria })` | Lectura pública de `negocio` y de su categoría | Política | (sección 5) | |
| `obtenerNegocio({ idNegocio })` | Lectura pública del negocio y de sus redes sociales | Política | (sección 5) | |
| `listarMisNegocios()` | Los negocios cuyo dueño soy yo | Política | (sección 5) | |
| `crearNegocio({ ... })` | Insertar el negocio con `id_usuario = auth.uid()` y sus redes sociales | Política | (sección 5) | |
| — contraseña del negocio (la llama `crearNegocio`) | Guardarla **con hash** (nunca texto) | **RPC** | `establecer_contrasena_negocio(p_id_negocio bigint, p_contrasena text)` | |
| `modificarNegocio({ idNegocio, ... })` | Solo el dueño (también sus redes sociales) | Política | (sección 5) | |
| `verificarContrasenaNegocio({ idNegocio, contrasenaNegocio })` | Comparar con el hash, solo el dueño | **RPC** | `verificar_contrasena_negocio(p_id_negocio bigint, p_contrasena text)` → `boolean` | |
| `eliminarNegocio({ idNegocio, contrasenaNegocio })` | Verificar contraseña y borrar (en cascada) | **RPC** | `eliminar_negocio(p_id_negocio bigint, p_contrasena text)` | |
| `darBajaNegocio({ idNegocio })` (administrador) | Borrar + bitácora | **RPC** | `dar_de_baja_negocio(p_id_negocio bigint)` | |

### 3.4 `categorias` (B, C)

| Función del frontend | Qué necesita | Tipo | Nombre sugerido | Tu nombre |
|---|---|---|---|---|
| `listarCategorias()` | Lectura pública | Política | (sección 5) | |
| `crearCategoria({ nombreCategoria })` | Solo administrador; nombre único (`CAT-02`) | Política | (sección 5) | |
| `modificarCategoria({ idCategoria, nombreCategoria })` | Solo administrador; «Otro» no se edita | Política | (sección 5) | |
| `eliminarCategoria({ idCategoria })` | Negocios de esa categoría pasan a «Otro»; «Otro» no se borra; bitácora | **RPC** | `eliminar_categoria(p_id_categoria bigint)` | |

### 3.5 `publicaciones` (B, C)

| Función del frontend | Qué necesita | Tipo | Nombre sugerido | Tu nombre |
|---|---|---|---|---|
| `listarPublicaciones({ texto, idCategoria, tipo, idNegocio, pagina })` | Lectura pública de publicaciones + imágenes + negocio. Los filtros y el paginado (10) los arma el frontend con la API | Política | (sección 5) | |
| `obtenerPublicacion({ idPublicacion })` | Lectura pública | Política | (sección 5) | |
| `crearPublicacion` / `modificarPublicacion` / `eliminarPublicacion` | Solo el dueño del negocio (también sus imágenes) | Política | (sección 5) | |
| `darBajaPublicacion({ idPublicacion })` (administrador) | Borrar (cascada a imágenes y comentarios) + bitácora | **RPC** | `dar_de_baja_publicacion(p_id_publicacion bigint)` | |

### 3.6 `imagenes` (A, C)

| Función del frontend | Qué necesita | Tipo | Nombre sugerido | Tu nombre |
|---|---|---|---|---|
| `subirImagen({ archivo, destino })` / `eliminarImagen({ urlImagen })` | Buckets públicos para leer, escritura solo con sesión | Storage | buckets `foto_perfil`, `foto_negocios` e `imagen_productos` (sección 6) | |

### 3.7 `calificaciones` y `comentarios` (B, C)

| Función del frontend | Qué necesita | Tipo | Nombre sugerido | Tu nombre |
|---|---|---|---|---|
| `calificarPublicacion({ idPublicacion, estrellas })` | Insertar o **actualizar** la propia (única por usuario + publicación) | Política | (sección 5) | |
| `obtenerMiCalificacion({ idPublicacion })` | Leer la propia | Política | (sección 5) | |
| `obtenerPromedioPublicacion({ idPublicacion })` | Leer las calificaciones de la publicación (el promedio lo calcula el frontend) | Política | (sección 5) | |
| `listarComentarios({ idPublicacion, orden })` | Lectura pública, y una vista con el nombre y la foto de quien comentó | Política + vista | (sección 5) y vista `usuario_publico` (ver [03](03-lo-que-llaman-los-servicios.md)) | |
| `crearComentario` / `modificarComentario` / `eliminarComentario` | Solo el propio comentario | Política | (sección 5) | |
| `darBajaComentario({ idComentario })` (administrador) | Borrar el de cualquiera + bitácora | **RPC** | `dar_de_baja_comentario(p_id_comentario bigint)` | |

### 3.8 `administracion` (C)

| Función del frontend | Qué necesita | Tipo | Nombre sugerido | Tu nombre |
|---|---|---|---|---|
| `agregarAdministrador({ matricula })` | Buscar al usuario, poner `rol = 'administrador'` | **RPC** | `agregar_administrador(p_matricula text)` | |
| `listarAdministradores()` | Leer usuarios con ese rol (solo administrador) | Política | (2.3) | |
| `darBajaAdministrador({ idUsuario })` | Quitar el rol; el maestro no se puede | **RPC** | `dar_de_baja_administrador(p_id_usuario uuid)` | |
| `listarBitacora()` | Solo el administrador lee | Política | (sección 5) | |

### 3.9 `reportes` (B registra, C consulta) — prioridad P3

| Función del frontend | Qué necesita | Tipo | Nombre sugerido | Tu nombre |
|---|---|---|---|---|
| `registrarVistaPublicacion({ idPublicacion })` | Sumar 1 al contador del día; **ignorar si quien ve es el dueño** | **RPC** (la llaman también los visitantes) | `registrar_interaccion(p_id_publicacion bigint, p_tipo text)` con `'vista'` o `'clic_whatsapp'` | |
| `registrarClicPublicacion({ idPublicacion })` | Lo mismo con el otro tipo | **RPC** | la misma función | |
| `obtenerResumenNegocio({ idNegocio, mes })` | Totales y por publicación del mes (solo dueño) | **RPC** | `resumen_negocio(p_id_negocio bigint, p_mes date)` | |
| `obtenerResumenPublicacion({ idPublicacion, mes })` | Día por día | **RPC** | `resumen_publicacion(p_id_publicacion bigint, p_mes date)` | |
| `obtenerResumenGeneral({ mes })` (administrador) | Totales de todo | **RPC** | `resumen_general(p_mes date)` | |

---

## 4. Las funciones (RPC), con SQL de ejemplo

> Los nombres de tablas y columnas son los del manual. **Adáptalos a los tuyos.** Si algún paso (por ejemplo, la bitácora) ya lo resolviste distinto, déjalo como lo tienes.

### 4.1 Contraseña del negocio (hash)

La contraseña **nunca** se guarda ni se lee en texto. Usa `pgcrypto` (viene con Supabase; en el esquema `extensions`).

```sql
-- Guardar: la llama el frontend justo después de crear el negocio
create or replace function public.establecer_contrasena_negocio(
  p_id_negocio bigint, p_contrasena text)
returns void language plpgsql security definer
set search_path = public, extensions as $$
begin
  -- solo el dueño del negocio
  if not exists (select 1 from negocio
                 where id_negocio = p_id_negocio and id_usuario = auth.uid()) then
    raise exception 'SIS-04';
  end if;

  insert into credencial_negocio (id_negocio, contrasena_cifrada)
  values (p_id_negocio, crypt(p_contrasena, gen_salt('bf')))
  on conflict (id_negocio) do update set contrasena_cifrada = excluded.contrasena_cifrada;
end; $$;

-- Verificar: devuelve true / false
create or replace function public.verificar_contrasena_negocio(
  p_id_negocio bigint, p_contrasena text)
returns boolean language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not exists (select 1 from negocio
                 where id_negocio = p_id_negocio and id_usuario = auth.uid()) then
    return false;
  end if;

  return exists (select 1 from credencial_negocio
                 where id_negocio = p_id_negocio
                   and contrasena_cifrada = crypt(p_contrasena, contrasena_cifrada));
end; $$;
```

Y **sin permisos directos** sobre `credencial_negocio`:

```sql
alter table public.credencial_negocio enable row level security;
revoke all on public.credencial_negocio from anon, authenticated;   -- solo se toca con las funciones
```

### 4.2 Eliminar un negocio (lo hace su dueño)

```sql
create or replace function public.eliminar_negocio(
  p_id_negocio bigint, p_contrasena text)
returns void language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.verificar_contrasena_negocio(p_id_negocio, p_contrasena) then
    raise exception 'NEG-02';
  end if;

  delete from negocio where id_negocio = p_id_negocio;   -- el resto cae por cascada
end; $$;
```

> Para que el borrado en cascada funcione, las llaves foráneas deben llevar `on delete cascade`: negocio → publicaciones → imágenes, comentarios, calificaciones y contadores; negocio → credencial y redes.

### 4.3 Bajas del administrador (la misma plantilla para las cinco)

Cada baja: **comprobar que es admin → guardar en la bitácora → borrar.** Las columnas de `bitacora_baja` son `tipo_baja`, `dato_identificador` (texto), `administrador` (texto) y `fecha`. **Sin llaves foráneas**, para que sobreviva a lo borrado.

```sql
create or replace function public.dar_de_baja_usuario(p_id_usuario uuid)
returns void language plpgsql security definer
set search_path = public as $$
declare v_matricula text;
begin
  if not public.es_admin() then raise exception 'SIS-04'; end if;

  if exists (select 1 from usuario where id_usuario = p_id_usuario and es_maestro) then
    raise exception 'SIS-04';        -- el administrador maestro no se puede eliminar
  end if;

  select matricula into v_matricula from usuario where id_usuario = p_id_usuario;

  insert into bitacora_baja (tipo_baja, dato_identificador, administrador, fecha)
  values ('usuario', v_matricula,
          (select matricula from usuario where id_usuario = auth.uid()), now());

  -- borrar la cuenta de Authentication; el perfil cae por cascada
  delete from auth.users where id = p_id_usuario;
end; $$;
```

> **Importante:** `usuario.id_usuario` debe ser **llave foránea de `auth.users(id)` con `on delete cascade`**. Si no, al borrar la cuenta el perfil queda huérfano. Si ya la tienes de otra forma, déjala.
>
> **Por qué se borra en `auth.users`:** si solo se borra la fila de `usuario`, la cuenta de acceso sigue viva (la persona podría entrar sin perfil, y esa matrícula no se podría volver a registrar). Desde el navegador no se puede borrar de `auth.users`: por eso es una función.

Repite la misma estructura para:

| Función | Qué borra | Qué guarda en la bitácora |
|---|---|---|
| `dar_de_baja_negocio(p_id_negocio)` | `negocio` (cascada) | nombre del negocio |
| `dar_de_baja_publicacion(p_id_publicacion)` | `publicacion` (cascada a imágenes y comentarios) | nombre de la publicación |
| `dar_de_baja_comentario(p_id_comentario)` | `comentario` | resumen del texto |
| `dar_de_baja_administrador(p_id_usuario)` | **no borra la cuenta**: pone `rol = 'usuario'` (decide tú si prefieres borrarla). **El maestro no se puede.** | matrícula |

### 4.4 Eliminar una categoría

```sql
create or replace function public.eliminar_categoria(p_id_categoria bigint)
returns void language plpgsql security definer
set search_path = public as $$
declare v_otro bigint; v_nombre text;
begin
  if not public.es_admin() then raise exception 'SIS-04'; end if;

  select id_categoria into v_otro from categoria where nombre = 'Otro';
  if p_id_categoria = v_otro then raise exception 'SIS-04'; end if;   -- «Otro» no se elimina

  select nombre into v_nombre from categoria where id_categoria = p_id_categoria;

  update negocio set id_categoria = v_otro where id_categoria = p_id_categoria;

  insert into bitacora_baja (tipo_baja, dato_identificador, administrador, fecha)
  values ('categoria', v_nombre,
          (select matricula from usuario where id_usuario = auth.uid()), now());

  delete from categoria where id_categoria = p_id_categoria;
end; $$;
```

### 4.5 Agregar administrador

```sql
create or replace function public.agregar_administrador(p_matricula text)
returns void language plpgsql security definer
set search_path = public as $$
declare v_id uuid; v_rol text;
begin
  if not public.es_admin() then raise exception 'SIS-04'; end if;

  select id_usuario, rol into v_id, v_rol from usuario where matricula = p_matricula;

  if v_id is null then raise exception 'ADM-02'; end if;          -- no existe
  if v_rol = 'administrador' then raise exception 'ADM-03'; end if; -- ya es administrador

  update usuario set rol = 'administrador' where id_usuario = v_id;
end; $$;
```

### 4.6 Contadores (reportes)

```sql
create or replace function public.registrar_interaccion(
  p_id_publicacion bigint, p_tipo text)
returns void language plpgsql security definer
set search_path = public as $$
begin
  if p_tipo not in ('vista', 'clic_whatsapp') then return; end if;

  -- las vistas y clics del propio dueño no cuentan
  if exists (
    select 1 from publicacion p join negocio n on n.id_negocio = p.id_negocio
    where p.id_publicacion = p_id_publicacion and n.id_usuario = auth.uid()
  ) then return; end if;

  insert into contador_interaccion (id_publicacion, tipo, dia, cantidad)
  values (p_id_publicacion, p_tipo, current_date, 1)
  on conflict (id_publicacion, tipo, dia)
  do update set cantidad = contador_interaccion.cantidad + 1;
end; $$;

-- esta SÍ la pueden llamar los visitantes
grant execute on function public.registrar_interaccion(bigint, text) to anon, authenticated;
```

> Necesita una restricción **única** en `(id_publicacion, tipo, dia)`. El contador **no guarda quién** (ni matrícula ni cuenta).

Las funciones `resumen_negocio`, `resumen_publicacion` y `resumen_general` son **consultas que suman los contadores del mes** y comprueban quién llama (dueño o admin). **Antes de escribirlas, mándale al frontend la forma de lo que devuelven** (columnas) para que lo pinte. Son P3: si el tiempo aprieta, **no se hacen** (ver sección 7).

---

## 5. Permisos por tabla (RLS)

Para **cada tabla**: `alter table ... enable row level security;`, quitar los `grant` que sobren y crear las políticas. Regla de oro: **si no hay política, no hay acceso.**

| Tabla | Visitante (`anon`) | Usuario con sesión | Dueño del negocio | Administrador |
|---|---|---|---|---|
| `usuario` | ✗ | Lee y edita **su** fila (columnas limitadas) | igual | Lee todos |
| `categoria` | Lee | Lee | Lee | Lee y escribe |
| `negocio` | Lee | Lee; **crea** con `id_usuario = auth.uid()` | Edita y borra el suyo | Baja por función |
| `credencial_negocio` | ✗ | ✗ | ✗ (solo por función) | ✗ |
| `red_social_negocio` | Lee | Lee | Escribe en las de **su** negocio | — |
| `publicacion` | Lee | Lee | Crea, edita y borra las de **su** negocio | Baja por función |
| `imagen_publicacion` | Lee | Lee | Escribe en las de **su** negocio | — |
| `comentario` | Lee | **Crea** (`id_usuario = auth.uid()`), edita y borra **el suyo** | — | Baja por función |
| `calificacion` | Lee (o por vista) | Crea y actualiza **la suya** | — | — |
| `contador_interaccion` | ✗ directo | ✗ directo | ✗ directo (solo por función) | ✗ directo |
| `bitacora_baja` | ✗ | ✗ | ✗ | **Solo lee** (se escribe desde las funciones) |

Ejemplo de política «solo el dueño del negocio» (se repite en publicaciones, redes e imágenes cambiando la tabla):

```sql
create policy "dueno gestiona sus publicaciones"
  on public.publicacion for all
  to authenticated
  using (exists (select 1 from negocio n
                 where n.id_negocio = publicacion.id_negocio
                   and n.id_usuario = auth.uid()))
  with check (exists (select 1 from negocio n
                      where n.id_negocio = publicacion.id_negocio
                        and n.id_usuario = auth.uid()));

create policy "todos leen publicaciones"
  on public.publicacion for select
  to anon, authenticated
  using (true);
```

Y recuerda dar los `grant` que correspondan: por ejemplo `grant select on public.publicacion to anon, authenticated;` y `grant insert, update, delete ... to authenticated;`. **Sin `grant` no hay acceso aunque exista la política** (es el error `permission denied` que se vio con `usuario`).

> **Ojo con RLS y `delete`:** si una política no permite borrar, Supabase **no da error**: borra 0 filas y responde que todo salió bien. Por eso los borrados importantes son funciones, que sí lanzan error.

---

## 6. Imágenes (Storage)

1. Crear **tres buckets**, marcados como **públicos** (cualquiera puede ver las URL): `foto_perfil`, `foto_negocios` e `imagen_productos`. **Corrige el nombre del de productos**: hoy aparece como `amagen_productos` (falta la «i»).
2. En las opciones de cada bucket, aceptar solo imágenes **JPEG, PNG y WebP**.
3. Escritura solo con sesión, y cada quien en **su carpeta** (`<id del usuario>/archivo.webp`):

```sql
create policy "subir a mi carpeta"
  on storage.objects for insert
  to authenticated
  with check (bucket_id in ('foto_perfil', 'foto_negocios', 'imagen_productos')
              and (storage.foldername(name))[1] = auth.uid()::text);

create policy "borrar de mi carpeta"
  on storage.objects for delete
  to authenticated
  using (bucket_id in ('foto_perfil', 'foto_negocios', 'imagen_productos')
         and (storage.foldername(name))[1] = auth.uid()::text);
```

4. Dile al frontend **el nombre exacto de cada bucket**. Está en una lista al inicio de `src/services/imagenes.js` y se cambia ahí. El frontend comprime la imagen y la sube a `<id del usuario>/<nombre>`.

---

## 7. Orden de trabajo y qué se recorta

Hoy es lunes: el plan marca para Supabase contadores, bitácora, funciones del administrador, contraseña del negocio, bajas en cascada y categoría eliminada → «Otro». En este orden:

| Bloque | Qué | Prioridad | Si no alcanza |
|:-:|---|:-:|---|
| **1** | Seguridad básica (sección 2): `es_admin()`, política de `INSERT`, `grant`s, política de lectura y edición de `usuario` | P1 | **No se recorta**: es un hueco de seguridad |
| **2** | Políticas de lectura pública y de dueño (sección 5), buckets de imágenes (sección 6) | P1 | No se recorta |
| **3** | Contraseña del negocio: `establecer_contrasena_negocio`, `verificar_contrasena_negocio`, `eliminar_negocio` | P1 | No se recorta |
| **4** | Panel del administrador: `dar_de_baja_*`, `eliminar_categoria`, `agregar_administrador`, bitácora | P2 | Se entrega con menos secciones |
| **5** | Calificaciones y administrador maestro con datos de prueba | P1/P2 | — |
| **6** | `registrar_interaccion` y los `resumen_*` | P3 | Se recorta primero el reporte día por día; luego reportes del administrador; luego los del negocio |

### Administrador maestro y datos de prueba

- Crear **a mano** la cuenta del maestro: matrícula `00000001` (correo = `00000001` + el dominio actual), registrarla desde la aplicación o el panel, y luego:

```sql
update usuario set rol = 'administrador', es_maestro = true
where matricula = '00000001';
```

- Cargar categorías (las 15 + «Otro») y datos de prueba iguales a los del boceto (Dulces Sofi, Brownies de chocolate…), para que el frontend vea datos al probar con Supabase.

---

## 8. Lista de verificación y cómo avisar

Cuando termines un bloque, **pruébalo con cuentas de cada rol** (visitante, usuario, dueño, administrador) y marca:

- [ ] Un visitante **no puede** escribir en nada ni leer `usuario`.
- [ ] Un usuario **no puede** darse el rol de administrador (ni al registrarse ni editando).
- [ ] Un usuario **no puede** editar ni borrar el negocio o la publicación de otro.
- [ ] `credencial_negocio` **no se puede leer** desde el navegador.
- [ ] `verificar_contrasena_negocio` devuelve `false` con contraseña incorrecta y con un usuario que no es el dueño.
- [ ] El administrador maestro **no se puede dar de baja**.
- [ ] Cada baja deja su fila en `bitacora_baja`.
- [ ] Eliminar una categoría deja a sus negocios en «Otro»; «Otro» no se puede eliminar.
- [ ] Las vistas del dueño **no** suman al contador.

**Formato del aviso en el grupo** (una línea por cosa):

```
✔ dar_de_baja_usuario(p_id_usuario uuid)
✔ verificar_contrasena_negocio(p_id_negocio bigint, p_contrasena text) → boolean
✘ resumen_general — no alcanzó, se recorta
~ eliminar_negocio: la llamé borrar_negocio(p_id, p_clave)   ← así la nombré yo
```

El último caso es el importante: **si usaste otro nombre, ponlo así** y el frontend lo respeta.
