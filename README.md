# Threadline

An embeddable comment thread in plain HTML, CSS and JavaScript. No framework, no
build step, no backend — three files you can drop into any page.

**Demo:** https://kudomo-abasi.github.io/threadline/

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/preview-thread-v2-dark.png">
  <img src="docs/preview-thread-v2-light.png" alt="Threadline comment thread: a long comment clamped to four lines with a Read more button, and three replies joined to their parent by a thread line that curves into each avatar">
</picture>

Threadline is an original component: its layout, wording, icons, design tokens
and code were written for this project. It takes structural inspiration from the
patterns people already understand in comment threads (a top-level comment with
one level of replies, a small action row, a menu per comment) without copying
another product's code, assets, names or visual design.

## What it does

- Top-level comments with one level of nested replies
- Long comments clamp to four lines with **Read more** / **Show less**, replies included
- Replies joined to their parent by a thread line that branches from the parent avatar and curves into each reply avatar
- Like / dislike with counts and pressed states
- Inline reply composer with a "Replying to" chip
- Collapsible replies with "View 3 replies" and "Show 3 more replies"
- Sort by **Top** or **Newest**
- Post a comment, reply, edit-free delete with a tombstone that keeps replies
- Per-comment menu: copy link, report, delete your own
- Reporting hides the comment for the viewer with a six-second Undo
- Five top-level comments per page with "Show more comments"
- Relative timestamps that refresh every minute
- Deep links (`#threadline-c-<id>`) expand the thread and flash the comment
- Light and dark themes, following the OS by default
- Everything escaped on render; links are `nofollow noopener ugc`
- Optional `localStorage` persistence so a demo survives a reload
- Keyboard: `Cmd/Ctrl + Enter` posts, `Esc` closes menus and dialogs, dialogs
  trap focus, toasts announce through `aria-live`

## Use it

```html
<link rel="stylesheet" href="threadline.css">

<div id="comments"></div>

<script src="threadline.js"></script>
<script>
  Threadline.create(document.getElementById('comments'), {
    viewer: { id: 'u-42', name: 'Ada' },
    comments: myComments
  });
</script>
```

That is the whole integration. `comments` is an array of comment objects; see
the shape below. There is no fetch and no hidden markup — the component builds
its own DOM under the root element.

### Options

| Option | Default | Meaning |
| --- | --- | --- |
| `viewer` | `{ id: 'viewer', name: 'You' }` | The signed-in person. Comments with this `id` get Delete. |
| `comments` | `[]` | Seed data. Ignored when a stored session exists and `persist` is on. |
| `persist` | `false` | Save comments, votes, deletions and sort order in `localStorage`. |
| `storageKey` | `'threadline'` | Storage namespace. Theme uses `<key>.theme`. |
| `pageSize` | `5` | Top-level comments per page. |
| `maxLength` | `1000` | Composer limit; a counter appears near the cap. |
| `applyThemeToDocument` | `false` | Mirror the resolved theme onto `<html data-tl-theme="dark|light">`. |
| `strings` | English | Override any label, including `title`, `post`, `reply`, `cancel`. |

`Threadline.create()` returns an instance with `destroy()` for cleanup
(clears timers and listeners, empties the root).

### Comment shape

```js
{
  id: 'c1',
  author: { id: 'u-7', name: 'Grace Mensah' }, // optional color: '#3f6b56'
  text: 'Plain text with\nline breaks and https://links',
  createdAt: '2026-12-02T08:12:00.000Z',
  likes: 12,
  liked: false,
  disliked: false,
  edited: false,
  deleted: false,
  replyToName: undefined,                       // replies only, optional
  replies: [ /* same shape, one level */ ]
}
```

`replies` must stay one level deep. A deleted comment renders as
"Comment deleted" and keeps its replies; deleting a reply leaves the same
tombstone inside the thread. Author initials and colours are derived from the
name unless `author.color` is set.

## Data and persistence

This is a frontend component. Nothing is validated on a server and nothing is
private. With `persist: true` the full comment array — including any comments
the viewer posts — is written to `localStorage` under `storageKey`. For real
use, treat that as an optimistic cache: render from your API's response, and
send posts, votes and deletions to your backend. The demo's **Reset demo**
button clears both keys.

Reporting is deliberately local: the comment is hidden for this browser only
and the Undo restores it. Wiring a real moderation queue means replacing the
`onConfirm` in `openReport`.

## Theming

Every colour is a CSS custom property on `.tl-root`, with a `[data-theme="dark"]`
block. Override them after the stylesheet:

```css
.tl-root {
  --tl-accent: #6a4a8a;
  --tl-accent-soft: #f0ebf6;
  --tl-radius: 16px;
}
```

The theme button toggles light/dark and, with `persist: true`, stores the choice
under `<storageKey>.theme`. The initial value is `auto` (the OS preference).
With `applyThemeToDocument: true`, the demo page mirrors the resolved theme onto
`<html>` so the page around the thread can follow it too.

## Accessibility notes

- The list is a `<ul>`; each comment is an `<li>` with a stable id.
- Reply toggles set `aria-expanded`; like/dislike are `aria-pressed` buttons.
- The overflow menu is `role="menu"` with `role="menuitem"` buttons, closes on
  outside click, scroll, resize and `Esc`, and returns focus to its trigger.
- Dialogs are `role="dialog" aria-modal="true"`, labelled by their title, close
  on scrim click and `Esc`, and trap Tab.
- Toasts use `role="status" aria-live="polite"`.
- All controls have visible `:focus-visible` outlines and 30–38px targets.
- Motion is reduced under `prefers-reduced-motion`.

Not included on purpose: arrow-key navigation inside the menu, an emoji picker,
comment editing, and nested replies beyond one level. Add them if a product
needs them; the component is small enough to extend rather than configure.

## Browser support

Current Chrome, Safari, Firefox and Edge. Uses `Element.closest`,
`Element.replaceWith`, CSS custom properties and `Intl`-free relative dates.
No build step, no polyfills.

## Files

| File | Purpose |
| --- | --- |
| `threadline.js` | The component (IIFE, exposes `window.Threadline`) |
| `threadline.css` | Tokens and all component styles |
| `demo-data.js` | Fictional sample discussion |
| `index.html` | Demo page with the article context |

## License

MIT — see [LICENSE](LICENSE).
