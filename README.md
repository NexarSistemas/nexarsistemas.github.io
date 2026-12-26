# Nexar Sistemas

Sitio público estático de Nexar Sistemas, compatible con GitHub Pages y Netlify.

- Dominio canónico: `https://nexarsistemas.com.ar`
- Espejo GitHub Pages: `https://nexarsistemas.github.io`
- Stack público: HTML, CSS y JavaScript sin proceso de build
- Functions del portal: Netlify Functions
- Datos públicos: Supabase REST/RPC con `anon key` y RLS

## Sistema visual

El patrón de exhibición fiscal, inventario de precios y criterio confirmado se documentan
en [Transparencia fiscal de precios](docs/transparencia-fiscal-precios.md). El criterio fiscal debe revisarse ante cambios de régimen o tributos aplicables.

El sitio público utiliza una arquitectura estática basada en HTML, CSS y JavaScript, sin framework ni proceso de build. El sistema visual vigente se centraliza en `css/site.css` y se reutiliza en las páginas públicas para mantener consistencia y reducir dependencias innecesarias.

La versión anterior al rediseño está respaldada, local y remotamente, en:

`backup/landing-before-chatgpt-site`

## Páginas públicas vigentes

- `index.html`: marca, productos, soluciones y contacto
- `soluciones.html`: soluciones digitales para empresas, comercios y profesionales
- `nexar-comercio.html`: producto, funciones, rubros y planes confirmados
- `nexar-finanzas.html`: producto, funciones y planes confirmados
- `nexar-fidelizacion.html`: producto de fidelización para comercios y marcas
- `desarrollo-web.html`: servicio de desarrollo web y procesos digitales
- `seo.html`: servicio de SEO técnico, editorial y local
- `juegos/`: catálogo estático Nexar Play de juegos publicados
- `mercadopago-exito.html`: retorno aprobado
- `mercadopago-pendiente.html`: retorno pendiente
- `mercadopago-fallo.html`: retorno rechazado, fallido, cancelado o con error
- `mercadopago-suscripcion.html`: agradecimiento posterior a una adhesión, sin afirmar que el primer cobro esté acreditado
- `confirmar-novedades.html`: confirmación explícita de altas y bajas de Novedades Nexar mediante un enlace seguro
- `vendedores/index.html`: punto de entrada público para vendedores, con acceso al portal y solicitud de incorporación
- `vendedores/login.html`: acceso al portal
- `vendedores/recuperar.html`: solicitud de recuperación
- `vendedores/dashboard.html`: dashboard autenticado
- `vendedores/perfil.html`: perfil y cambio de contraseña

`css/site.css` centraliza el sistema visual público. `vendedores/css/portal-vendedor.css` agrega únicamente los componentes específicos del portal.

La [matriz de navegación corporativa](docs/navegacion-corporativa.md) documenta las páginas, sus destinos y las excepciones. Para actualizar los enlaces compartidos, editar `scripts/sync-corporate-navigation.cjs` y ejecutarlo con Node.

Para incorporar una aplicación pública futura se agrega una tarjeta siguiendo el patrón `.product-card` y una página de producto que reutilice header, tokens, botones, secciones y footer. No se requiere un CMS ni otro framework.

## Contactos oficiales

- Ventas: `ventas@nexarsistemas.com.ar`
- Soporte: `soporte@nexarsistemas.com.ar`
- Portal y vendedores: `vendedores@nexarsistemas.com.ar`
- Teléfono, WhatsApp y referencia para Telegram: `+5492646616948`

No se publica un enlace de Telegram porque no existe un nombre de usuario oficial verificable. No debe inventarse.

## Ejecución local

```bash
python3 -m http.server 8000
```

Abrir:

`http://localhost:8000/`

No es necesario instalar dependencias para la landing. Las pruebas existentes se ejecutan con Node:

```bash
node --test tests/portal-vendedor-session.test.js
node tests/public-site.test.js
```

## GitHub Pages, Netlify y dominio

- El frontend público se sirve mediante GitHub Pages y usa `nexarsistemas.com.ar` como dominio personalizado.
- La zona DNS continúa administrada desde Netlify.
- `CNAME` debe conservarse en el repositorio para asociar GitHub Pages con `nexarsistemas.com.ar`.
- Netlify se conserva exclusivamente como backend de Functions.
- `nexarsistemas.github.io` ya puede consumir las Functions mediante una URL absoluta de backend centralizada en `assets/js/runtime-config.js`.
- El portal de vendedores ya no redirige forzosamente desde GitHub Pages al dominio canónico.
- Las URLs públicas compatibles con GitHub Pages se mantienen, incluyendo `/`, `/juegos/`, `/vendedores/` y las páginas públicas de Mercado Pago. Nexar Play enlaza solo a juegos publicados desde su catálogo.
- `robots.txt` y `sitemap.xml` continúan usando `nexarsistemas.com.ar` como host canónico.
- `docs/indexnow.md` documenta la notificación post-despliegue de URLs canónicas modificadas a IndexNow.
- `_redirects` queda reservado para el host de Netlify. Nexar Play no mantiene rutas históricas de juegos en este repositorio.
- `netlify.toml` define el directorio de Functions y evita deploys innecesarios de Netlify cuando solo cambia frontend.
- En esta etapa no se modifican DNS, variables remotas ni configuración externa de Netlify o GitHub Pages.

## Solicitudes de contacto, vendedores y novedades con Supabase

El formulario público registra solicitudes en `public.solicitudes_demo` o `public.solicitudes_soporte`, según el tipo de consulta, mediante `assets/js/solicitud-demo.js`. La navegación corporativa oculta temporalmente el acceso a Vendedores durante su migración. El formulario fue reubicado, no eliminado: desde `vendedores/index.html` se puede ingresar al portal existente o enviar una solicitud para convertirse en vendedor. La postulación se realiza desde `vendedores/index.html`, mientras la suscripción a novedades continúa en la home; ambos envían sus datos a `https://nexarsistemas.netlify.app/.netlify/functions/home-form-submissions` como contingencia por el certificado TLS vencido de `api.nexarsistemas.com.ar`. La reparación definitiva del certificado API queda pendiente; la configuración global del backend permanece intacta. La Netlify Function valida el payload, aplica rate limiting nativo de Netlify y, con credenciales solo server-side, consulta `public.find_home_submission_by_email` para identificar emails de forma exacta y case-insensitive antes de insertar o renovar consentimiento en `public.solicitudes_vendedores` y `public.suscripciones_novedades`.

El frontend usa únicamente:

- `SUPABASE_URL` pública
- `SUPABASE_ANON_KEY` pública

La seguridad de las tablas públicas depende de RLS:

- permitir solo los `INSERT` públicos necesarios para los flujos que sí los requieren;
- no habilitar `SELECT` público;
- nunca exponer `SUPABASE_SERVICE_ROLE_KEY` en HTML, CSS, JavaScript o documentación pública.

Configuración pública versionada:

```js
window.NEXAR_SUPABASE_CONFIG = {
  url: "https://TU-PROYECTO.supabase.co",
  anonKey: "TU_SUPABASE_ANON_KEY_AQUI"
};
```

Documentación relacionada:

- `docs/solicitudes-demo.md`
- `docs/supabase_solicitudes_demo.sql`
- `docs/contrato_nexar_admin_solicitudes_demo.md`
- `docs/supabase_home_vendedores_novedades.sql`

`private.notify_admin_email()` entrega los eventos de estas dos tablas a la Edge Function `notify-admin`: las postulaciones se notifican a `admin@nexarsistemas.com.ar` y las suscripciones se agregan de forma idempotente al segmento Resend `Novedades Nexar`. La clave de Resend sigue siendo un secreto de Supabase y no existe en el frontend.

La Function requiere en Netlify `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`. Ambas credenciales son exclusivamente server-side y nunca deben incorporarse al frontend. Para estos dos formularios, aplicar el SQL documentado: revoca cualquier `INSERT` o policy de `anon`, crea la RPC `public.find_home_submission_by_email` con ejecución solo para `service_role` y configura los triggers de notificación. El formulario de contacto conserva su acceso público existente.

Nexar Admin consume estas solicitudes desde un backend seguro. El contrato de tablas y estados no se modifica desde la landing.

## Retornos de Mercado Pago

Se mantienen tres retornos de pagos y un retorno específico para adhesiones:

- `mercadopago-exito.html`
- `mercadopago-pendiente.html`
- `mercadopago-fallo.html`
- `mercadopago-suscripcion.html`

`js/mercadopago-success.js` conserva los parámetros y aliases existentes:

- `status` / `collection_status`
- `payment_id` / `collection_id`
- `merchant_order_id`
- `external_reference`
- `preference_id`

La presentación de pagos distingue aprobado, pendiente, rechazado, fallido, cancelado y error técnico. Si no llegan identificadores, se muestra una advertencia visual sin reemplazar el estado predeterminado de la URL de retorno.

`mercadopago-suscripcion.html` se usa como sitio de redireccionamiento al completar una adhesión. Agradece la suscripción, aclara que la activación queda sujeta a validación y vuelve automáticamente al inicio después de 15 segundos. No interpreta el regreso como confirmación de que el primer cobro esté acreditado.

No se modifican webhooks ni contratos server-side con `nexar-pagos`.

## Portal de vendedores

`vendedores/index.html` es el punto de entrada público del circuito de vendedores. Ofrece el ingreso al portal autenticado mediante `vendedores/login.html` y el formulario para enviar una solicitud de incorporación. El punto de entrada sigue disponible mediante su URL directa.

El frontend autenticado usa Supabase Auth y el contrato `auth.users → perfiles → vendedor_id → RLS`.
El login usa email y contraseña de Auth; dashboard, perfil, licencias y comisiones se consultan con la sesión autenticada y los permisos de RLS. El perfil solo solicita los campos permitidos por M06.5 y actualiza directamente email de contacto, teléfono y alias/CBU.

Las Functions, sesiones, RPC y columnas de contraseña del Portal Vendedor legacy se conservan durante la transición. El frontend usa Supabase Auth para el flujo de vendedores. El [procedimiento de retirada](docs/retiro-legacy-vendedores.md) describe las comprobaciones y el corte pendiente.

La recuperación usa el email de acceso y `supabase.auth.resetPasswordForEmail()`. Para producción debe estar autorizada en Supabase la URL de redirección de perfil del dominio publicado, por ejemplo `https://nexarsistemas.com.ar/vendedores/perfil.html?recovery=1`; la configuración remota no se versiona aquí.

Variables server-side requeridas por las Functions legacy:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `PORTAL_VENDOR_RPC_SECRET`
- `SUPABASE_SERVICE_ROLE_KEY`

`SUPABASE_SERVICE_ROLE_KEY` se usa únicamente dentro de Netlify Functions. Nunca debe copiarse al frontend.

## Validación automatizada

`tests/public-site.test.js` comprueba:

- existencia de las páginas principales;
- uso del CSS visual compartido;
- enlaces internos esenciales;
- contactos oficiales;
- ausencia de teléfonos anteriores conocidos;
- parámetros contractuales y retornos de Mercado Pago;
- redirección del retorno de suscripción;
- IDs funcionales del portal.

`tests/github-pages-netlify-backend.test.js` cubre:

- resolución del backend absoluto por host;
- CORS permitido para producción, GitHub Pages, loopback local y previews estrictos de Netlify;
- rechazo de orígenes externos no permitidos;
- manejo de `OPTIONS`;
- existencia exclusiva de las cinco Functions públicas.

El formulario de alta de vendedores y la suscripción de novedades usan Functions y su contrato server-side documentado. Para validarlos, ejecutar:

```bash
node --check assets/js/home-forms.js
node --check netlify/functions/home-form-submissions.mjs
node --test tests/home-form-submissions.test.mjs
node tests/public-site.test.js
netlify dev
git diff --check
```

`netlify dev` permite verificar localmente la integración de la Function con las variables server-side configuradas, sin exponerlas en el bundle público.
