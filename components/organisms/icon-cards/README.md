# Icon Cards

A grid of cards from two lists: the titles and their texts. It prints one [Icon Text Card](../card-icon-text/README.md) for each item, so a layout may show a field with any number of values.

## Bootstrap reference

> [Bootstrap 5.3 — Columns](https://getbootstrap.com/docs/5.3/layout/grid/#row-columns)
> [Bootstrap 5.3 — Cards](https://getbootstrap.com/docs/5.3/components/card/)

## Files

- `icon-cards.component.yml` — component schema and props
- `icon-cards.twig` — component template
- `README.md` — usage notes and examples
- `icon-cards.mdx` — Storybook docs page
- `icon-cards.stories.json` — Storybook story configuration
- `icon-cards.stories.twig` — Storybook story templates

## Props overview

- `titles`: the title of each card, in order
- `texts`: the text of each card, in the same order

## Slots

- N/A

## Example

```twig
{{ include('vartheme_bs5_horizonaid:icon-cards', {
  titles: ['First title', 'Second title', 'Third title', 'Fourth title'],
  texts: ['First text', 'Second text', 'Third text', 'Fourth text'],
}, with_context = false) }}
```

## Notes

- Two cards in a row. The icon and the color follow the place of the card: people, check, handshake, search, then again from the start.
- The icons are decoration, so their `alt` text is empty.
- Empty lists print nothing.
