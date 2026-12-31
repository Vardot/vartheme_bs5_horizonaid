# Figures

A row of figures from two lists: the numbers and their descriptions. It prints one [Figure](../../molecules/figure/README.md) for each item, so a layout may show a field with any number of values.

## Bootstrap reference

> [Bootstrap 5.3 — Columns](https://getbootstrap.com/docs/5.3/layout/grid/#row-columns)

## Files

- `figures.component.yml` — component schema and props
- `figures.twig` — component template
- `README.md` — usage notes and examples
- `figures.mdx` — Storybook docs page
- `figures.stories.json` — Storybook story configuration
- `figures.stories.twig` — Storybook story templates

## Props overview

- `numbers`: the number of each figure, in order
- `descriptions`: the description of each figure, in the same order
- `padded`: adds space around each figure; defaults to `true`
- `align`: `text-start`, `text-center` or `text-end`; defaults to `text-start`
- `number_size`: Bootstrap `display-*` utility for the numbers; defaults to `display-numbers`
- `number_color`: Bootstrap text color utility for the numbers; defaults to `text-secondary`

## Slots

- N/A

## Example

```twig
{{ include('vartheme_bs5_horizonaid:figures', {
  numbers: ['48K+', '2.9M', '99%'],
  descriptions: ['First description', 'Second description', 'Third description'],
  padded: true,
  align: 'text-center',
  number_size: 'display-3',
  number_color: 'text-secondary',
}, with_context = false) }}
```

## Notes

- The longer list sets the number of figures, up to three in a row.
- Empty lists print nothing.
