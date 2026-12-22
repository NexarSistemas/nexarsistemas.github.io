# Solicitudes de Demo con Supabase

## Resumen

La landing envia solicitudes del formulario de contacto a `public.solicitudes_demo` o `public.solicitudes_soporte` en Supabase usando `fetch` contra la REST API. El frontend usa solo la URL publica del proyecto y la `anon key` publica.

La seguridad depende de:

- RLS habilitado en la tabla.
- Una policy que permita solo `INSERT` para `anon`.
- Esa policy debe aplicar a `public.solicitudes_demo`.
- No exponer `SUPABASE_SERVICE_ROLE_KEY` en frontend.
- No habilitar `SELECT` publico sobre `solicitudes_demo`.

## Archivos involucrados

- `index.html`
- `assets/js/supabase-config.js`
- `assets/js/supabase-config.example.js`
- `assets/js/solicitud-demo.js`
- `docs/supabase_solicitudes_demo.sql`

## Paso 1: ejecutar SQL en Supabase

1. Abri el proyecto en Supabase.
2. Entra a `SQL Editor`.
3. Ejecuta el contenido de `docs/supabase_solicitudes_demo.sql`.

Ese script:

- crea la tabla `public.solicitudes_demo`
- habilita RLS
- crea la policy de `INSERT` para `anon`
- crea indices utiles

## Paso 2: configurar frontend para GitHub Pages

La landing publica necesita que `assets/js/supabase-config.js` exista en produccion, por eso este repositorio usa la opcion recomendada para GitHub Pages: **archivo versionado con URL publica y anon key publica**.

Usa solo:

- `SUPABASE_URL` publica
- `SUPABASE_ANON_KEY` publica

Nunca uses:

- `SUPABASE_SERVICE_ROLE_KEY`
- `service_role` ni `serviceRoleKey`

Edita `assets/js/supabase-config.js` y reemplaza los placeholders:

```js
window.NEXAR_SUPABASE_CONFIG = {
  url: "https://TU-PROYECTO.supabase.co",
  anonKey: "TU_ANON_PUBLIC_KEY"
};
```

## Paso 3: probar local

```bash
python -m http.server 8000
```

Luego abre `http://localhost:8000`.

## Paso 4: probar extremo a extremo

1. Abri la landing en un entorno de prueba autorizado.
2. Completa nombre, email, producto, tipo de consulta y mensaje. Para este ejemplo, elegi `Nexar Comercio` y `Solicitar licencia`.
3. Envia la solicitud.
4. Verifica en Supabase que aparezca una fila en `solicitudes_demo`.
5. Confirma que los valores por defecto sean:
   - `estado = 'pendiente'`
   - `origen = 'web'`
   - `leida = false`

## Comportamiento actual del formulario

- espera `DOMContentLoaded`
- no rompe la pagina si el formulario no existe
- valida `nombre`, `email`, `producto`, `plan_interes` y `mensaje` despues de quitar espacios; telefono es opcional
- usa fallbacks por `id` o `name`
- no envia `undefined`
- deshabilita el boton mientras envia
- limpia el formulario solo si el insert fue exitoso
- muestra mensajes de estado en `#solicitud-demo-status`

## Derivacion y campos enviados

La comparacion de producto y tipo de consulta ignora mayusculas, acentos y espacios exteriores. Se usa `solicitudes_soporte` si el producto es `Solicitud de soporte` u `Otro / Consulta general`, o si el tipo de consulta es `Soporte técnico`, `Información general` u `Otra consulta`. Por lo tanto, las consultas generales, incluidas las de sistemas a medida, digitalizacion y automatizacion que usan `Otro / Consulta general`, llegan a soporte. Las demas combinaciones llegan a `solicitudes_demo`.

- A `solicitudes_demo`: `nombre`, `email`, `telefono`, `negocio`, `producto`, `plan_interes`, `mensaje`, `estado` (`pendiente`), `origen` (`web`) y `leida` (`false`).
- A `solicitudes_soporte`: `nombre`, `email`, `whatsapp` (telefono), `negocio`, `producto`, `motivo`, `mensaje`, `plan` (tipo de consulta), `estado` (`pendiente`) y `technical_details` con `origen` (`web`), `telefono` y `plan_interes`.
- En soporte, `motivo` es `otro` para `Otra consulta`, `licencia` para `Solicitar licencia` y `consulta` en los demas casos. Los datos opcionales vacios se envian como `null`; la home no tiene campo de negocio.

## Motivos de soluciones y preselección

Los CTA de Sistemas a medida, Digitalización de procesos, Automatización y SEO reutilizan el formulario de Inicio. Los de la home conservan `#contacto` y agregan `data-contact-reason`; los de `soluciones.html` y `seo.html` enlazan a `./index.html?motivo=<identificador>#contacto`.

| Identificador | Tipo de consulta |
| --- | --- |
| `sistemas-a-medida` | `Sistemas a medida` |
| `digitalizacion` | `Digitalización de procesos` |
| `automatizacion` | `Automatización` |
| `seo` | `Solicitar presupuesto SEO` |

La lista permitida está en las opciones de `#cf-consulta`: cada opción declara `data-contact-reason` y `data-contact-product`. Para agregar un servicio futuro, incorporar su opción y enlazar su identificador siguiendo este patrón, verificando antes su contrato de envío. El script solo aplica opciones existentes y habilitadas cuyo producto también exista. Sin parámetro o con un identificador desconocido no modifica los campos. La selección es editable y nunca reemplaza el mensaje del visitante.

Los cuatro motivos usan `Otro / Consulta general`, por lo que conservan la derivación a `solicitudes_soporte`: `motivo = 'consulta'`, y el texto específico en `plan` y `technical_details.plan_interes`. Si el usuario cambia la selección, se envían los valores actuales del formulario.

Contrato remoto verificado en modo de solo lectura el 22/12/2026: `plan` y `producto` son texto sin enumeraciones; `consulta` está permitido por el CHECK de `motivo` y la policy pública de INSERT admite `estado = 'pendiente'` sin nota administrativa. El trigger `notify_support_insert` llama a `notify_admin_email`; la Edge Function `notify-admin` v26 incluye `plan` bajo «Plan» en el correo a `soporte@nexarsistemas.com.ar`. No se requieren migraciones, cambios en Nexar Admin/Nexar Pagos ni despliegue adicional de Netlify. Esta verificación no equivale a una entrega real de correo: las pruebas de regresión interceptan el envío para evitar crear solicitudes o notificaciones de producción.

Regresiones del formulario: `node --test tests/solicitud-demo.test.js`. Suite completa del repositorio: `node --test`.

## Integracion con Nexar Admin

Nexar Admin no debe leer esta tabla desde frontend. Debe hacerlo desde un backend seguro.

Recomendaciones:

- GitHub Pages usa anon public key
- guardar `SUPABASE_SERVICE_ROLE_KEY` solo en Nexar Admin o backend seguro
- listar solicitudes pendientes
- marcar solicitudes como `leida`
- actualizar `estado` a valores como `contactado` o `demo_agendada`

## Seguridad

- La `anon key` es publica y puede ir en GitHub Pages.
- Eso no reemplaza RLS.
- `RLS` debe permitir solo `INSERT` publico en `solicitudes_demo`.
- La tabla no debe tener `SELECT` publico.
- `service_role` jamas debe aparecer en `.js`, `.html` ni commits del frontend.
- `service_role` jamas debe vivir en este repositorio publico.
