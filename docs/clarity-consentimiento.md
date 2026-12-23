# Consentimiento de Microsoft Clarity

La [issue #140](https://github.com/NexarSistemas/nexarsistemas.github.io/issues/140) registra la auditoría del 23/12/2026: sesiones recibidas, detección de bots activa, enmascarado Balanced y ausencia de reglas personalizadas visibles. El cambio a Strict sigue un flujo administrativo separado.

## Motivo de la suspensión

En el código público del SDK, `consentv2` denegado puede llamar a `clarity.stop()` y programar un reinicio sin cookies. `upload.stop()` llama a `upload(true)`, que puede despachar el lote final mediante `sendBeacon` o XHR. Una recarga también puede activar el envío de salida. El código público describe ese mecanismo, sin identificar la versión exacta servida por la etiqueta del proyecto.

- [Cambio de consentimiento en el SDK](https://github.com/microsoft/clarity/blob/90dcebe670924a1d845917a4aea191129c6f2302/packages/clarity-js/src/data/metadata.ts)
- [Envío de salida en el SDK](https://github.com/microsoft/clarity/blob/90dcebe670924a1d845917a4aea191129c6f2302/packages/clarity-js/src/data/upload.ts)

El gestor conserva la elección local y retira las cookies propias `_clck` y `_clsk` de la raíz del host actual y del dominio base. Las pestañas del mismo origen comparten la preferencia mediante `localStorage`. El dominio base y el host con `www` tienen almacenamientos independientes. Los documentos servidos por este cambio carecen de la etiqueta de Clarity. Las pestañas que ya tenían cargada una versión anterior mantienen ese código hasta volver a navegar. Los datos enviados y las solicitudes ya despachadas quedan fuera del alcance de la revocación.

## Condiciones para reactivar la medición

La aceptación se guarda como preferencia y la medición sigue pendiente. Antes de reactivar Clarity, hace falta un mecanismo verificable que descarte la cola y bloquee nuevas solicitudes, incluso las de salida y las de otras pestañas. Una alternativa es obtener del proveedor un mecanismo soportado para detener la captura sin enviar ni reiniciar. Otra es evaluar un control de transporte que pueda bloquear los envíos independientemente del SDK, también durante la revocación y en pestañas concurrentes.

La reactivación requiere una lista explícita de rutas públicas, una decisión afirmativa y la exclusión de rutas privadas y de confirmación. Debe contemplar URL, parámetros, fragmentos y datos de formularios. Las marcas de enmascarado cubren los formularios de inicio con sus mensajes de estado y los bloques de confirmación y retorno. El enmascarado del DOM por sí solo no cubre los datos incluidos en la URL.
