# Retirada del acceso legacy de vendedores

El sitio público usa Supabase Auth para el ingreso por email, la edición del perfil, el cambio de contraseña y la recuperación. El vínculo autorizado es `auth.users → perfiles → vendedor_id → RLS`. La bandeja de recuperaciones de Nexar Admin Flask conserva sus registros y su acceso de servidor.

## Condiciones previas al corte

1. Confirmar con el responsable del vendedor activo el email de acceso y el flujo que usa hoy. El último inventario de producción encontró un vendedor activo y ningún perfil activo con rol `vendedor`. La habilitación o vinculación de su identidad requiere autorización aparte. Validar acceso y recuperación con el vendedor antes de retirar su vía anterior.
2. Identificar consumidores de las cuatro rutas Netlify, incluidos clientes externos, automatizaciones y deploys alternativos. Revisar la telemetría con sus responsables. La ventana observada de 24 horas solo contenía sondas de auditoría y no acredita que las rutas estén en desuso.
3. Comprobar el destino de recuperación autorizado en Supabase Auth y ejecutar la matriz con identidades de prueba. Confirmar en el repositorio Nexar Portal el alcance de [la retirada legacy](https://github.com/NexarSistemas/nexar-portal/issues/34). Registrar la revisión del cambio y obtener autorización separada para el corte.

## Secuencia propuesta

1. Preparar un deploy de Netlify que retire `portal-login-vendedor`, `portal-update-profile`, `portal-change-password` y `portal-password-recovery`. Validar que `home-form-submissions` y el sitio sigan disponibles. Revisar las URLs de deploys alternativos para que las funciones retiradas tampoco queden operativas allí.
2. En Supabase, confirmar el proyecto y que `anon` ya no necesita acceso a `public.vendedores`. Revisar grants directos y heredados por `PUBLIC` u otros roles. Ejecutar solo con autorización la siguiente propuesta, fuera de migraciones automáticas. El bloque aborta si el rol todavía hereda acceso relevante.

   ```sql
   begin;

   drop policy portal_secret_select_vendedores on public.vendedores;
   drop policy portal_secret_update_vendedores on public.vendedores;
   revoke all privileges on table public.vendedores from anon;

   do $$
   begin
     if has_any_column_privilege('anon', 'public.vendedores', 'SELECT')
       or has_any_column_privilege('anon', 'public.vendedores', 'INSERT')
       or has_any_column_privilege('anon', 'public.vendedores', 'UPDATE')
       or has_table_privilege('anon', 'public.vendedores', 'DELETE')
     then
       raise exception 'anon conserva acceso efectivo a vendedores';
     end if;
   end;
   $$;

   commit;
   ```

   PostgreSQL revoca también los privilegios correspondientes concedidos directamente por columna al revocar el privilegio de tabla. Un grant heredado se revisa por separado. [Referencia de REVOKE](https://www.postgresql.org/docs/current/sql-revoke.html)

3. Activar el deploy preparado y verificar los rechazos del acceso legacy. Retirar la variable compartida solo después de confirmar que no queda ningún consumidor en los contextos afectados. La revocación del valor comprometido ocurre al confirmar la transacción.

Si aparece un consumidor imprescindible, detener su retiro y validar su migración a Auth o una rotación coordinada con una credencial nueva, sin aceptar simultáneamente el valor anterior. Después del corte, recuperar el flujo con Auth o con una versión que use la credencial nueva. Mantener revocado el valor anterior al restaurar cualquier artefacto.

## Sesiones y recuperación pendientes de análisis

- `portal_vendedor_sessions` tiene políticas legacy de lectura, inserción y borrado por cabecera. Auditar cada operación y sus consumidores, incluidos accesos de servidor, antes de retirar sus políticas o grants.
- `portal_password_recovery_requests` tiene una política de inserción por cabecera y una política anónima independiente. Relevar ambas por separado. Mantener la tabla, el historial y el acceso de Flask a su bandeja de recuperaciones.
- El corte propuesto se limita a `public.vendedores`. Mantener los permisos autenticados, las políticas de identidad y propiedad, las RPC actuales y todos los objetos y flujos de Fidelización.

## Matriz de comprobación

| Contrato | Prueba previa y posterior |
|---|---|
| Acceso del vendedor | Login válido e inválido. Rechazar un usuario autenticado sin perfil habilitado. Verificar el ingreso del vendedor activo con autorización. |
| Perfil | Consultar y editar email de contacto, teléfono y alias/CBU. Con dos identidades controladas, comprobar que cada una accede solo a su perfil y que RLS deniega lectura y escritura cruzadas. |
| Contraseña | Cambiar con contraseña actual válida. Rechazar la contraseña actual inválida. Solicitar recuperación, comprobar el retorno y completar el cambio con una sesión de recuperación de Auth. |
| Flask | Ingresar a administración, consultar y editar un vendedor de prueba y verificar que la bandeja conserva sus registros y permite gestionar solicitudes autorizadas. |
| Corte | Confirmar permisos efectivos de `anon`, estado de las cuatro funciones retiradas y funcionamiento de `home-form-submissions`. |
| Fidelización | Verificar Auth de cliente y comercio y consultar saldo, recompensas y movimientos con identidades de prueba. |

Preparar las identidades, correos de prueba y verificación de RLS en un entorno controlado. Las pruebas con cuentas reales y los cambios en producción requieren autorización aparte.
