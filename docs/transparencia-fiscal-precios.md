# Exhibición fiscal de precios — #130

El titular confirmó en la solicitud de esta PR adoptar el monotributo como criterio fiscal y establecer los 13 netos iguales a los finales, bajo el supuesto de que no inciden otros impuestos nacionales indirectos. El alta sigue en trámite y no se verificó documentalmente. Revisar el criterio si cambia la condición fiscal o los tributos aplicables.

## Fuentes oficiales y alcance

- [Ley 24.977, anexo art. 6 (texto actualizado)](https://www.argentina.gob.ar/normativa/nacional/norma-51609/actualizacion): establece un impuesto integrado sustitutivo de ganancias y del IVA para las operaciones comprendidas de pequeños contribuyentes adheridos. Es el fundamento del criterio adoptado; no acredita el alta ni demuestra por sí sola la ausencia de otros impuestos.
- [Ley 27.743, art. 99, Biblioteca ARCA (estado vigente)](https://biblioteca.afip.gob.ar/dcp/LEY_C_027743_2024_06_27): exige precio final y neto de IVA y demás impuestos nacionales indirectos en publicaciones a consumidores finales. El texto legal usa la leyenda abreviada; la presentación sigue la leyenda completa reglamentaria.
- [Resolución 4/2025, arts. 1, 2 b/c, 3 y 7](https://www.argentina.gob.ar/normativa/nacional/resolucion-4-2025-408455/texto): la leyenda completa es «PRECIO SIN IMPUESTOS NACIONALES», con importe neto en tipografía menor, legible, accesible antes de comprar. Incluye publicidad por cualquier medio; aplicación desde 01/04/2025.
- [Modificaciones/complementos oficiales de Res. 4/2025](https://www.argentina.gob.ar/normativa/nacional/resolucion-4-2025-408455/normas-modifican): la consulta identifica la [Resolución Conjunta 2/2025](https://www.argentina.gob.ar/normativa/nacional/norma-411312), relativa a farmacias y medicamentos bajo receta; no modifica el patrón para software/servicios web. No se identificó modificación del inciso 2 c en las fuentes consultadas. Revalidar antes de publicar si transcurre tiempo.
- [RG ARCA 5614/2024](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-5614-2024-407183/texto) y [explicación oficial del alcance para responsables inscriptos](https://www.argentina.gob.ar/noticias/transparencia-fiscal-arca-reglamenta-el-regimen-que-obliga-discriminar-el-iva-en-las): regulan comprobantes. No trasladar automáticamente esas reglas a exhibición ni inferir IVA de una inscripción pendiente.
- [ARCA: monotributo unificado](https://www.arca.gob.ar/monotributo/ayuda/monotributo-unificado.asp): cuota fija que integra componentes nacionales, provinciales y eventualmente municipales, con San Juan entre las jurisdicciones. No prorratear la cuota ni deducir Ingresos Brutos provincial como impuesto nacional.

La obligación legal citada refiere a destinatarios/consumidores finales; una compra empresarial
para consumo final no se excluye por la etiqueta B2B. Este sitio no segmenta por condición fiscal
del comprador. Se aplica además la decisión comercial uniforme del titular, sin afirmar que
la norma alcanza del mismo modo operaciones B2B que no sean de consumo final.
La igualdad de neto y final responde a la confirmación del titular y al supuesto indicado; no implica verificar documentalmente el alta.

## Inventario de superficies

| Superficie | Ocurrencias | Contenido |
| --- | ---: | --- |
| `nexar-comercio.html` | 4 | Básica, Pro, Full fundador y precio tachado/futuro |
| `nexar-finanzas.html` | 3 | Básica, Pro y Full |
| `desarrollo-web.html` | 6 | Tres implementaciones y tres mantenimientos, todos «Desde» |
| `seo.html` | 6 | Implementación y abono mensual de tres planes, todos «Desde» |
| `nexar-kit.html` | 31 | Folletos, feed, stories, valor futuro, copy sugerido y dos listas del documento comercial |
| `vendedores/material-comercial.html` | 12 | Dos listas por producto; se cubre aunque el portal requiera sesión |
| **Total** | **62** | Todos con leyenda estática y neto igual al final |

| Clave central | Precio final ARS | Condición original |
| --- | ---: | --- |
| comercio-49900 | $49.900 | Básica, pago único |
| comercio-9900 | $9.900 | Pro, mensual |
| comercio-19900 | $19.900 | Full, mensual, fundador |
| comercio-29900 | $29.900 | Referencia tachada / valor futuro previsto, mensual |
| finanzas-34900 | $34.900 | Básica, pago único |
| finanzas-6900 | $6.900 | Pro, mensual |
| finanzas-11900 | $11.900 | Full, mensual |
| web-250000 | Desde $250.000 | Presencia Web, implementación |
| web-450000 | Desde $450.000 | Web Profesional, implementación |
| web-590000 | Desde $590.000 | Web Empresa, implementación |
| web-20000 | Desde $20.000/mes | Mantenimiento Básico |
| web-35000 | Desde $35.000/mes | Mantenimiento Profesional |
| web-60000 | Desde $60.000/mes | Mantenimiento Empresarial |
| seo-esencial-implementacion | Desde $149.900 | Esencial, implementación |
| seo-esencial-mensual | Desde $79.900 | Esencial, mensual |
| seo-profesional-implementacion | Desde $249.900 | Profesional, implementación |
| seo-profesional-mensual | Desde $149.900 | Profesional, mensual |
| seo-avanzado-implementacion | Desde $399.900 | Avanzado, implementación |
| seo-avanzado-mensual | Desde $249.900 | Avanzado, mensual |

Se revisaron HTML, JSON, SVG y referencias de importes: no hay ofertas con precios en JSON-LD;
el JSON-LD de Inicio describe la organización. Inicio, Soluciones, Fidelización, comparativas,
aliases históricos y retornos no publican importes comerciales adicionales. «Solicitar
presupuesto», demos sin cargo y porcentajes de comisión no son importes de venta a transformar.
`docs/servicios-web.md` es documentación técnica de la oferta, no una página comercial;
sus valores permanecen alineados con los finales. SEO #129 está incorporado al inventario.

## Patrón estático y actualización central

No se agrega una dependencia de ejecución ni se reemplazan los precios finales. Cada importe
conserva su texto original dentro de `.fiscal-final`, seguido de un `small.fiscal-note` con
`data-fiscal-key`. El conjunto `.fiscal-price` asegura proximidad. El CSS compartido reutiliza
tipografía y colores del contexto, reduce el tamaño de la nota y permite salto de línea.
La leyenda existe en HTML para lectores, impresión, selección/copia y navegación sin JS.
Los lienzos sociales con precios crecen verticalmente para evitar recortes: sus proporciones
de exportación deben revisarse antes de producir piezas 1:1 o 9:16.

`data/fiscal-prices.json` contiene finales en centavos **solo para verificar**, netos explícitos
y evidencia de aprobación. El JSON no altera cobros ni facturación. No existe cálculo de IVA
ni una alícuota predeterminada: registrar los netos en centavos que apruebe el titular/contador.
Las claves distinguen producto e importe; separar claves si dos ofertas de igual importe
tienen distinto tratamiento. La referencia futura está incluida en la confirmación del titular.

1. Ante cambios de régimen, impuestos, ofertas o precios, confirmar el criterio aplicable con el titular o contador y registrar evidencia no sensible en `evidence`. No incorporar documentación privada.
2. Actualizar `finalCents` y `netCents` por oferta, manteniendo `status: "confirmed"` solo con criterio aprobado. Ejecutar `node scripts/fiscal-prices.js` para regenerar los HTML estáticos.
3. Ejecutar `node scripts/fiscal-prices.js --check --release`, pruebas focalizadas y `git diff --check`. El control de publicación es manual, no está integrado al hosting. Verificar piezas del Kit antes de exportarlas.

SEO utiliza claves separadas por plan y concepto (implementación/abono) y figura en `pages`
del generador. Cada entrada SEO usa `from: true` para mantener «Desde» en la leyenda fiscal;
el HTML mantiene «Desde» en el precio final y distingue la periodicidad. Al agregar superficies,
actualizar `pages` y el inventario/test. No reutilizar un neto por coincidencia de importe entre
productos ni inferir una tasa a partir de precios orientativos.

## Validación

Pruebas focalizadas: `node --test tests/fiscal-prices.test.js tests/web-services.test.js`.
Suite completa: `node --test tests/*.test.js tests/*.test.mjs` (una ejecución al finalizar).
Además: `node scripts/fiscal-prices.js --check`, `git diff --check` y `git status`.
La verificación visual usa Chromium a 1440 y 390 px, sin JS ni peticiones externas, con todos
los paneles del Kit visibles por separado; se revisan tamaño menor, legibilidad y recortes.

Resultado de la implementación fiscal original: 10 pruebas focalizadas y 104 pruebas de la suite completa
aprobadas (una ejecución completa). Los 18 escenarios visuales no presentan desbordamiento
horizontal ni leyendas recortadas, y mantienen la nota menor que el importe final. Se verificó
además contra `origin/main` que, retirando únicamente el nuevo marcado fiscal y su enlace CSS,
el contenido original de las cinco páginas coincide exactamente. La prueba local se realizó
con archivos estáticos (`file://`), sin comprobar un despliegue ni servicios externos.
