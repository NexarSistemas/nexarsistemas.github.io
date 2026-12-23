# Navegación y footer corporativos

El menú compartido ofrece Inicio, Productos (Comercio, Finanzas y Fidelización), Soluciones, Servicios (Desarrollo web y Posicionamiento SEO), Casos y Sobre Nexar. El logo lleva a Inicio y el botón Contacto se muestra en escritorio y móvil. Casos y Sobre Nexar llevan a las secciones de Inicio. El footer agrega Nexar Play, ventas, soporte, teléfono, WhatsApp, privacidad, términos y el acceso a las preferencias de cookies en Legal.

## Matriz de páginas

| Página | Navegación y destino de Contacto | Enlaces contextuales y excepciones |
| --- | --- | --- |
| `index.html` | Corporativa, contacto local | Secciones y CTA de Inicio. El enlace del footer a Nexar Play conserva `#nexar-play`. |
| `soluciones.html` | Corporativa, contacto local | Situaciones, soluciones y cómo trabajamos. |
| `desarrollo-web.html` | Corporativa, contacto local | Servicios, precios, enfoque y caso real. |
| `seo.html` | Corporativa, formulario de Inicio | Planes y CTA con motivo SEO preseleccionado. |
| `nexar-comercio.html` | Corporativa, contacto local | Funciones, rubros, planes y preguntas. |
| `nexar-finanzas.html` | Corporativa, contacto local | Funciones, organización, planes y preguntas. |
| `nexar-fidelizacion.html` | Corporativa, contacto local | Producto, caso real, preguntas y descarga de la app. |
| `juegos/index.html` | Corporativa, formulario de Inicio | Catálogo y CTA propio. Las rutas corporativas se resuelven desde `/juegos/`. |
| `404.html` | Compacta, contacto y soporte | Recuperación con enlaces absolutos a Inicio, secciones y Legal, válidos desde rutas inexistentes anidadas. |
| `fidelizacion/descargar/index.html` | Especializada, con Inicio y ayuda | Instalación, descarga y enlaces legales de la app. |
| `legal.html`, `privacy.html`, `terms.html` | Especializada, con Inicio y contacto | Políticas y control de preferencias en `legal.html#cookies`. |
| `privacidad-nexar-fidelizacion.html`, `eliminacion-cuenta-nexar-fidelizacion.html` | Especializada, con Inicio, Legal y contacto | Privacidad, eliminación de cuenta e instrucciones de soporte de la app. |
| `nexar-tienda.html`, `nexar-almacen.html` | Alias con salida a Inicio y contacto | Redirecciones a Comercio y al rubro Almacén. |
| `mercadopago-exito.html`, `mercadopago-pendiente.html`, `mercadopago-fallo.html`, `mercadopago-suscripcion.html` | Compacta, con Inicio, contacto y soporte | Estado y acciones de cada retorno. |
| `confirmar-novedades.html` | Compacta, con Inicio, contacto y soporte | Confirmación de alta o baja. |
| `nexar-kit.html` | Material de marca independiente | Navegación interna e impresión. |
| `vendedores/index.html` | Entrada directa al circuito de Vendedores | Incorporación y acceso al portal durante su migración. |
| `vendedores/login.html`, `vendedores/recuperar.html` | Acceso y recuperación | Navegación de autenticación y soporte del portal. |
| `vendedores/dashboard.html`, `vendedores/perfil.html`, `vendedores/material-comercial.html` | Portal privado | Navegación autenticada y cierre de sesión. |

## Mantenimiento

`node scripts/sync-corporate-navigation.cjs` sincroniza los encabezados y footers estáticos de las páginas corporativas. El comando conserva sus logos, contenido y CTA. GitHub Pages y Netlify sirven directamente el HTML versionado. Los desplegables nativos de la PR #143 funcionan sin JavaScript. El script del navegador añade cierre con Escape y cierre al elegir un enlace.

Ejecutar `node scripts/sync-corporate-navigation.cjs --check` y `node tests/public-site.test.js` para verificar la sincronización, los destinos y la ausencia de accesos públicos al circuito de Vendedores.
