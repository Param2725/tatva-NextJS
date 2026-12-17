# Design

The look of the original Tatva Consultancy site. New pages should match it. Colours and animations are defined in `src/app/globals.css`.

## Colours

| Token | Value | Used for |
|---|---|---|
| `navy` | `#03045e` | Headings, header, footer, dark gradients |
| `blue-deep` | `#023e8a` | End of navy gradients |
| `blue` | `#0077b6` | Links, icons, highlighted words |
| `cyan` | `#00b4d8` | Service form button, accents |
| `aqua` | `#48cae4` | Figures and icons on navy |
| `ice` | `#f0f9ff` | Pale section background |
| `orange` | `#f77f00` | Main buttons, highlighted words, step numbers |
| `orange-deep` | `#d65a00` | Orange buttons on hover |

Body text is `gray-700` or `gray-600`. Small notes are `gray-500`. Section backgrounds alternate between white and `ice` on the homepage, and between white and `gray-50` on other pages.

## Type

Inter throughout. Section headings are navy, bold or extra bold, and centred above an optional grey intro. The wordmark is a serif (`Logo.tsx`).

## Shapes

- Cards: `rounded-2xl`, a thin pale border and a soft shadow that deepens on hover.
- Buttons: `rounded-xl`. Orange for the main action, translucent white beside it on dark backgrounds.
- Page banner: navy to deep blue gradient with a faint dot pattern (`PageHero.tsx`).
- Icons: Lucide, usually in a tinted rounded square.

## Not used

- Pill labels above headings or on cards
- The orange dash under headings
- Long dashes in copy
- Emoji as icons
- Business figures that cannot be shown to be true
