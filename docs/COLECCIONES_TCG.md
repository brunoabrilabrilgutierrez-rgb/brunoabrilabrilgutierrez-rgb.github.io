# Colecciones Pokémon TCG

## Fuente y carga

El catálogo público se consulta en [TCGdex](https://www.tcgdex.net/) mediante
sus endpoints `/v2/{idioma}/sets`, `/series` y `/cards`. Las colecciones se
cargan en páginas de hasta 250 resultados y las cartas en páginas de 12; se
solicita el detalle de cada carta de la página para obtener rareza, Pokémon
asociados y variantes. El idioma se envía al proveedor y no se sustituyen
automáticamente resultados ausentes por datos en inglés. La cobertura varía
por expansión e idioma; si falta una ficha, la interfaz informa que el recurso
no está disponible en ese idioma.
La interfaz ofrece inglés, español, francés, alemán, italiano, portugués,
neerlandés, polaco, ruso, indonesio y tailandés, pero no todas las expansiones
tienen cartas individuales traducidas en cada idioma. Como las búsquedas
filtradas no proporcionan un total fiable, la paginación comprueba si existe
una página siguiente en vez de inventar un total exacto.

TCGdex publica contadores del set (`official`, `total`, etc.) y datos de
variantes (`variants` y `variants_detailed`). Esos datos no garantizan por sí
solos un checklist oficial exhaustivo de acabados, promos relacionadas o
versiones de Master Set. El progreso Master cuenta las variantes que TCGdex
documenta en las cartas cargadas, además de las variantes verificadas de un
catálogo importado; el porcentaje parcial puede cambiar al cargar más cartas.
La aplicación no presenta un Master Set como completo salvo que el catálogo
importado lo declare; esa declaración no se verifica independientemente.

Las imágenes se muestran desde los servidores de TCGdex, sin copiarlas al
repositorio, y se cachean temporalmente en el Service Worker. TCGdex es un
servicio externo; verifica sus condiciones y los derechos de Pokémon antes de
redistribuir imágenes o datos.

## Posesión

El estado se almacena en `chronotrack.tcg.progress` mediante el `StorageAdapter`
existente. Cada registro representa una impresión, variante e idioma, y guarda
la cantidad y la fecha de modificación. Una cantidad de cero elimina el
registro; cantidades mayores que uno representan duplicados. La lista de
deseos guarda una instantánea de la carta, variante e idioma seleccionados para
que siga visible aunque el catálogo remoto no esté disponible. El progreso y la
lista de deseos se exportan e importan con la copia de seguridad general de
Ajustes.

Esta versión no tiene autenticación ni backend. Los datos son locales a un
navegador/dispositivo; importar una copia de seguridad es la única forma actual
de moverlos a otro dispositivo.

## Importación local de catálogo

En **Ajustes → Importar catálogo de cartas TCG** se acepta un JSON de forma:

```json
{
  "format": "chronotrack-tcg",
  "version": 1,
  "sets": [
    {
      "id": "set-id",
      "name": "Nombre oficial",
      "series": "Serie",
      "releaseDate": "2024/01/01",
      "printedTotal": 100,
      "total": 110,
      "images": {
        "logo": "https://example.org/logo.png",
        "symbol": "https://example.org/symbol.png"
      },
      "masterSetComplete": false
    }
  ],
  "cards": [
    {
      "id": "set-id-1",
      "name": "Nombre de carta",
      "set": {
        "id": "set-id",
        "name": "Nombre oficial",
        "series": "Serie",
        "printedTotal": 100,
        "total": 110
      },
      "number": "1",
      "rarity": "Rare",
      "supertype": "Pokemon",
      "subtypes": ["Basic"],
      "types": ["Fire"],
      "nationalPokedexNumbers": [25],
      "language": "en",
      "images": {
        "small": "https://example.org/card.png",
        "large": "https://example.org/card-large.png"
      },
      "variants": [
        {
          "id": "reverse-holo",
          "label": "Reverse holo",
          "language": "en",
          "verified": true,
          "source": "URL o referencia de la lista oficial consultada"
        }
      ],
      "catalogType": "base",
      "relatedSetIds": []
    }
  ]
}
```

Los valores `catalogType` admitidos son `base`, `secret`, `promo` y `unknown`.
`relatedSetIds` permite asociar una promo a un set sin duplicar la carta. Una
variante se cuenta en el Master Set solo cuando `verified` es `true` y debe
incluir una fuente no vacía. La aplicación valida la forma del JSON, pero no
comprueba la veracidad de las fuentes ni de `masterSetComplete`; esos campos
son declaraciones del catálogo importado. La importación solo afecta al
dispositivo actual y reemplaza el catálogo importado previamente. Al consultar,
los registros importados prevalecen sobre los de TCGdex si comparten
identificador e idioma; el archivo no se combina con importaciones anteriores.
