# Wildcats repository instructions

## Typography

Use the design-system typography in `packages/design-system/tailwind.css` for the public app, shared components, and design-system preview.

- Use role utilities such as `text-body`, `text-small`, and `text-caption` when you want the complete type style.
- Use the corresponding `text-ds-*` utility when a component needs the role’s font size and line height with its own weight. For example, use `text-ds-body` for a bold button label.
- Use the design system for font sizes even inside responsive or state variants. Add a shared typography style when the existing roles do not cover a genuine need.
- Run `npm run check:typography` after changing typography. Tailwind’s spacing, colour, and font-weight utilities are allowed.
- Use the standard text colour by default. Use muted text only when explicitly requested.
