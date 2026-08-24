# Project Context

## Project

This project is a headless migration of an existing WordPress website to Next.js.

The existing WordPress installation remains the CMS/backend.

Frontend:

- Next.js
- React
- TypeScript
- App Router
- Sass / SCSS Modules

Backend:

- WordPress
- WPGraphQL
- Advanced Custom Fields (ACF)

GraphQL endpoint:

https://iota.lizaland.de/graphql

## Architecture

WordPress is the CMS and backend.

GraphQL is the API layer between WordPress and Next.js.

Next.js is the frontend.

Do not move CMS logic into Next.js unless explicitly requested.

## WordPress Pages

The WordPress website contains both:

1. Regular WordPress pages using standard WordPress content.
2. Pages using the "Block page" template.

The Block page template is:

Template_BlockPage

Its ACF data is available through:

template
-> Template_BlockPage
-> layoutBlocks
-> layoutBlocks
-> interface layout types

## ACF Layout Blocks

Known block types include:

- Header
- Hero
- Layout
- Events
- Gallery
- Infoblock
- Team
- Board
- Timeline
- Alumniblock
- Accordion
- Formblock
- Footer
- Image
- FeaturedProjects
- ArtistsList
- EventsList
- Blog

Use GraphQL __typename to determine the block type.

## Component Architecture

Reusable small elements belong in:

components/ui/

Large ACF content blocks belong in:

components/blocks/

Page-level layout components belong in:

components/layout/

Each block should normally have:

Component.tsx
Component.module.scss

## Styling

Use Sass/SCSS.

Use CSS Modules (`*.module.scss`) for all block-specific and component-specific styles.

Use global Sass only for styles and Sass utilities that are shared across the entire project:

- global Sass variables
- Sass mixins
- Sass functions
- design tokens
- reset / normalize
- global typography
- global utility classes
- global grid and container system
- shared layout styles
- shared reusable styles

Global Sass variables, mixins, functions, and design tokens may be imported and used inside CSS Modules.

Do not put block-specific selectors or block-specific styling into `globals.scss` or other global style files.

Keep global Sass utilities generic and reusable. Do not create global mixins or utility classes that only exist for one specific block.

## Bootstrap / Grid

The original WordPress site uses Bootstrap-style grid classes.

Do not automatically recreate Bootstrap classes inside every component.

The project should have one shared global grid/container implementation if Bootstrap behavior is required.

## TypeScript

Use strict TypeScript.

Do not use `any` unless there is a specific technical reason.

Prefer discriminated unions for ACF layout block types.

Use GraphQL __typename as the discriminator.

## GraphQL

Do not invent GraphQL fields.

Before implementing a new block:

1. Inspect the GraphQL type.
2. Inspect nested object types if necessary.
3. Create the correct query fragment.
4. Type the returned data.

Do not modify WordPress unless explicitly requested.

## Migration Rules

Do not redesign the website.

The goal is to reproduce the existing website in Next.js.

Existing WordPress behavior, structure, responsive behavior and visual design should be preserved unless explicitly requested otherwise.

Do not modify unrelated blocks when implementing a specific block.

## AI Workflow

For each block:

1. Provide screenshots/reference images showing the intended visual result.
2. Provide the ACF/GraphQL data structure and available fields.
3. Describe the expected interaction and responsive behavior.
4. Provide relevant legacy JavaScript only when the original block contains behavior that must be reproduced.
5. Use the existing WordPress implementation only as a reference for behavior and content structure when necessary.
6. Do not copy the legacy HTML/CSS structure directly into the new component.
7. Implement the block as a React/TypeScript component using the project's component architecture.
8. Create a dedicated `*.module.scss` file for block-specific styling.
9. Recreate the visual appearance from the reference screenshots rather than copying legacy selectors or class names.
10. Reuse global project utilities, design tokens, grid/container system, and shared UI components where appropriate.
11. Connect the component to the existing GraphQL data.
12. Check TypeScript and fix related errors.
13. Verify the component visually in the browser against the provided reference screenshots.
14. Do not modify unrelated blocks or components.

## Visual Implementation

Screenshots are the primary visual reference for migrated components.

The AI should infer and implement:

- layout
- spacing
- typography
- sizing
- colors
- borders
- positioning
- responsive behavior
- hover/focus/active states
- animations when visible or described

The AI should not copy legacy WordPress CSS selectors or Bootstrap markup unless explicitly instructed to preserve them.

The resulting implementation should use the project's current Next.js/React architecture a

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
