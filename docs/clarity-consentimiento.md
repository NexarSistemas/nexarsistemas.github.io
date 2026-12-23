# Consentimiento de Microsoft Clarity

La [issue #140](https://github.com/NexarSistemas/nexarsistemas.github.io/issues/140) registra sesiones recibidas antes de este cambio, con detección de bots activa y enmascarado Balanced. Strict sigue pendiente de confirmación administrativa.

## Carga y protección de datos

El gestor solicita la etiqueta oficial tras aceptar. Puede volver a cargarla en una visita a otra página habilitada si la aceptación sigue vigente. La lista explícita incluye inicio, soluciones, productos, servicios y el catálogo Nexar Play. La página legal conserva el acceso a preferencias. Vendedores, sus accesos y portal, devoluciones de pagos y confirmación de novedades quedan fuera de la medición.

Las visitas con parámetros o fragmentos quedan fuera de la carga inicial. También se filtra el referente porque Clarity registra `document.referrer` por separado. Los formularios completos, sus estados y las confirmaciones tienen marcas de enmascarado, y los formularios de inicio declaran POST para evitar que sus campos terminen en la URL en un envío nativo. Las marcas del DOM complementan las exclusiones de URL y de páginas. La señal V2 mantiene el almacenamiento publicitario denegado.

## Revocación y consulta pendiente

El gestor guarda el rechazo antes de notificar al SDK mediante Consent API v2. Retira las cookies propias `_clck` y `_clsk` de la raíz del host actual y del dominio base. Las pestañas de un mismo origen sincronizan la decisión al recibir el evento de almacenamiento. Si la etiqueta llegó a solicitarse, se recarga el documento para que la siguiente carga arranque sin Clarity. Si falla la escritura de la decisión, la preferencia se conserva en memoria para ese documento y se omite la recarga para evitar recuperar una aceptación anterior. El dominio base y `www` tienen almacenamientos independientes.

En el código público del SDK, denegar el almacenamiento de analítica puede detener la captura, enviar el lote final mediante beacon o XHR y programar un reinicio sin cookies. La salida de página también invoca la detención. El lote final puede ser un envío nuevo. Es distinto de solicitudes despachadas antes de revocar, que pueden seguir en curso. La señal y la recarga admiten estos límites y no establecen un corte absoluto de transmisiones ni borran datos ya enviados.

- [Consent API v2](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-consent-api-v2)
- [Revocación en el código público del SDK](https://github.com/microsoft/clarity/blob/90dcebe670924a1d845917a4aea191129c6f2302/packages/clarity-js/src/data/metadata.ts#L192-L201)
- [Detención y último lote](https://github.com/microsoft/clarity/blob/90dcebe670924a1d845917a4aea191129c6f2302/packages/clarity-js/src/data/upload.ts#L109-L120)
- [Manejador de salida](https://github.com/microsoft/clarity/blob/90dcebe670924a1d845917a4aea191129c6f2302/packages/clarity-js/src/interaction/unload.ts#L10-L18)

Queda pendiente que Microsoft confirme si la etiqueta alojada ofrece una revocación sin último lote ni reinicio. La política pública conserva el texto publicado y su compatibilidad con este comportamiento debe resolverse antes de fusionar o desplegar.
