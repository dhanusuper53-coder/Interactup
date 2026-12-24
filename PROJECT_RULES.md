# Project Rules — InteractUp Redesign

## Shared architecture
- React + Vite + JavaScript (JSX).
- One application and one shared design system.
- Six role experiences; do not create six separate projects.
- Shared UI belongs in `src/components` (create subfolders as the project grows).
- Role-specific screens should remain separated by role.
- Keep demo data in `src/data.js` or move it into role-specific data modules.

## Design direction
- Editorial community-magazine aesthetic.
- Warm paper background, forest-green structure, terracotta actions, muted gold accents.
- Use real, permission-approved community photography.
- Avoid generic AI gradients, excessive glassmorphism, repetitive cards and decorative glow.
- Prioritise hierarchy, readable typography, purposeful whitespace and responsive behaviour.

## Code conventions
- Functional React components and hooks.
- Reuse components for repeated patterns.
- No direct DOM manipulation.
- Every visible button must perform a clear action or be labelled as a prototype.
- Clearly identify sample content and simulated workflows.
- Never put secret keys in frontend code.
- Use semantic HTML and accessible labels.
- Check desktop and mobile layouts before merging.

## Git workflow
- `main` is the integrated branch.
- Each member works in their own feature branch.
- Do not edit shared routing, app shell, global CSS or package.json concurrently.
- Open pull requests and test the integrated app before merging.
