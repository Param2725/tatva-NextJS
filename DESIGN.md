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

## Accessibility

- Keyboard focus shows a 2 px outline: `orange-deep` on light backgrounds and white on dark ones. Navy gradients get this by themselves. Mark any other dark area with `data-dark`.
- Small controls keep their look and get a larger tap area with an invisible `after:` layer.
- White on orange (2.6:1) and cyan on white (2.5:1) are below the 4.5:1 that WCAG asks for small text. They are the brand's original colours and were kept on purpose. Use neither pair for new small text.

## Blog posts

- Text is left aligned, in the `.article` styles of `globals.css`. The admin editor uses the same ones, so writing looks like the finished page.
- Posts without a cover show the navy dot pattern of the page banner.
- Categories are plain links with an orange underline on the current one, never pills.

## Admin

The admin uses the same colours and type, but is quieter, because people work in it. Shared button, input and status styles are in `src/components/admin/styles.ts`.

- Frame: navy column on the left from 1024 px, a navy bar with a menu button below that. Pages sit on `gray-50`.
- Headings: navy, bold and left aligned, `text-2xl` for the page and `text-lg` for its parts.
- Panels: white, `rounded-xl`, a thin grey border and no shadow. Only the save bar and dialogs have one.
- Buttons: `rounded-lg`, 14 px. Blue for the main action, white with a border for others, red only for permanent deletion. Orange is left to the public site, except for the draft dot.
- Status: a coloured dot with the word beside it, never a pill.
- Dashboard: visitors are blue and WhatsApp clicks are `orange-deep`, because `orange` is too pale on white for a chart. The period before is grey. Each measure has its own scale, never two on one chart.
- Dashboard text is never in a chart colour. Green and red are only for up and down, always with an arrow and words.
- Removing something offers Undo. Only permanent deletion asks for confirmation.

## Not used

- Pill labels above headings or on cards
- The orange dash under headings
- Long dashes in copy
- Emoji as icons
- Business figures that cannot be shown to be true
