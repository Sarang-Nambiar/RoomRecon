# Design system

The idea: a **marked-up document**. The product's claim is that the description is the truth, so the interface looks like a document someone has been through with a pen.

## Two rules to keep

1. **Highlighter yellow means "this text came from the listing or contract".** It appears on evidence quotes, on the description's matched phrases, and on contract excerpts that need attention. Never use it as a general accent.
2. **Red means "the tag is wrong".** A contradicted tag is struck through in red. Contract clauses rated unusual also use red.

## Tokens (`app/globals.css`)

| Token | Value | Use |
| --- | --- | --- |
| `paper` | `#edf1ee` | Page background |
| `surface` | `#fbfcfb` | Cards, inputs |
| `ink` | `#10231f` | Text, primary buttons |
| `slate` | `#4f5f5a` | Secondary text |
| `line` | `#c9d4cf` | Borders, dividers |
| `mark` | `#ffdd33` | Highlighter (rule 1) |
| `flag` | `#b92b17` | Contradictions (rule 2) |
| `ok` | `#0f6b5c` | Matches and normal clauses |
| `warn` | `#8a4b00` | "Check" clauses |

## Type

- **Bricolage Grotesque** for the interface and headings. It is the app speaking.
- **Newsreader** (serif) for anything quoted from a listing or contract. It is the document speaking.

Headlines are large with tight leading. Body text stays under about 70 characters a line.

## Shared classes

`.btn`, `.btn-quiet`, `.field`, `.label` and `.quote-mark` live in `@layer components`, so Tailwind utilities can still override them.

## Motion

One moment: on the landing page the red strike-through draws across the wrong tags, then the marker sweeps over the real wording. The house loader animates while something loads. Both stop under `prefers-reduced-motion`. Nothing else animates on its own.

## MRT colors (`lib/mrt.ts`)

Each station gets a filled circle in its line's color, one per line at interchanges.

| Line | Color |
| --- | --- |
| North-South | `#d42e12` red |
| East-West | `#009645` green |
| North East | `#9900aa` purple |
| Circle | `#fa9e0d` orange |
| Downtown | `#005ec4` blue |
| Thomson-East Coast | `#9d5b25` brown |
| LRT | `#748477` grey |

To add a station, add it to `STATIONS` with its line codes. An unknown station shows a plain ring.

## Accessibility

Visible keyboard focus, labelled controls, `aria-live` on search and contract results, ratings carried by shape and text, and reduced motion respected.
