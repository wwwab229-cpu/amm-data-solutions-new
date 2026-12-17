# AMM Universal Digital Asset Library

**One central source. Add once. Reuse across approved projects.**

This library is the central catalogue and distribution point for digital assets used by AMM Data Solutions, its clients, and personal projects. Assets can be added over time and reused in separate websites, apps, social channels, presentations, and other digital work.

## How it works

1. Add an asset to the correct folder under `/asset-library/`.
2. Record its purpose, source/owner, licence or permission, allowed scope, and status.
3. Verify that the file opens and its URL works.
4. Reuse it in any approved project through a repository-relative path or verified raw GitHub URL.
5. Pin important production uses to a release tag or commit so future library changes do not unexpectedly alter a live project.

**Add once, document once, verify once, reuse wherever permission and technical compatibility allow.**

## Folder structure

```text
asset-library/
├── README.md
├── universal/
│   ├── images/
│   ├── backgrounds/
│   ├── icons/
│   ├── illustrations/
│   ├── 3d-models/
│   ├── animations/
│   ├── video/
│   ├── audio/
│   ├── fonts/
│   ├── mockups/
│   ├── templates/
│   └── ai-generated/
├── brands/
│   ├── amm/
│   ├── clients/CLIENT-NAME/
│   └── personal/
├── projects/
│   ├── amm/PROJECT-NAME/
│   ├── clients/CLIENT-NAME/PROJECT-NAME/
│   └── personal/PROJECT-NAME/
└── documentation/
    ├── ASSET-REGISTER.md
    ├── LICENSING.md
    └── INTEGRATION-GUIDE.md
```

Create category folders when needed. Keep this library separate from the existing production folders.

## What belongs where

- `universal/`: assets that can legally and appropriately be reused across multiple projects.
- `brands/amm/`: official AMM logos, identity files, and approved brand material.
- `brands/clients/`: client-owned or client-approved brand files, isolated by client.
- `brands/personal/`: personal identity assets.
- `projects/`: project-specific source files, exports, and working materials.
- `documentation/`: registers, licence notes, and integration instructions.

Never put a client's private or exclusive asset in `universal/`. Promote a client asset to universal only with explicit written permission for cross-client reuse.

## Add and name assets

- Use descriptive lowercase, hyphen-separated names, e.g. `hero-background-blue.webp` or `amm-logo-black-yellow.svg`.
- Avoid vague names such as `final.png`, `new2.png`, or `latest-final-final.png`.
- Keep original source files where practical; store optimised derivatives separately or in an `optimized/` subfolder.
- Keep related source files, exports, previews, and usage notes together.
- Prefer SVG for suitable vector logos/icons, WebP or AVIF for web images, PNG for transparency, GLB/GLTF for web 3D, and WOFF2 for web fonts.
- Do not upload credentials, passwords, API keys, personal records, confidential client data, or files without permission.

## Asset register

For every important asset, record:

| Field | Required information |
|---|---|
| Asset name | Exact filename |
| Library path | Full path from repository root |
| Type/category | Image, icon, 3D, font, video, etc. |
| Purpose | Intended use |
| Owner/source | AMM, client, personal, creator, or source URL |
| Rights | Licence, permission, attribution, restrictions |
| Allowed scope | Universal, AMM-only, named-client-only, or personal-only |
| Variants | Source, dimensions, format, colour/theme |
| Status | Review, approved, deprecated |
| Version/date | Version or commit and last update |

Do not label an asset universal or approved until its rights and usage scope are checked.

## Reuse in other projects

### Within this repository

Use a repository-relative path, for example:

```html
<img src="/asset-library/universal/images/sample-image.webp" alt="Descriptive text">
```

### From another repository or platform

Use the verified raw GitHub URL:

```text
https://raw.githubusercontent.com/wwwab229-cpu/amm-data-solutions-new/main/asset-library/universal/images/EXACT-FILENAME.webp
```

This is a URL pattern; replace the path with the exact uploaded filename and verify it exists before use. For production, prefer a release tag or commit-pinned URL instead of `main` when stability matters. A raw URL is a public distribution link, not access control.

### Reuse examples

- Websites/apps: reference the approved image, icon, font, animation, or 3D file by its verified URL.
- Social posts/presentations: use the approved export within its licence and brand rules.
- Design tools: import the source where supported and retain the original.
- AI/design workflows: process assets only when ownership, consent, and usage rights allow it.

## Privacy, access, and rights

This repository may be publicly accessible. Treat every committed file and raw URL as potentially public and shareable.

- Only store public-safe, distributable assets here.
- Keep confidential, unreleased, personal, and client-restricted files in appropriately access-controlled storage.
- Record only a safe reference for private assets; do not upload the private file itself.
- Respect licences, attribution, consent, and client agreements. Never assume that finding an asset online makes it reusable.

## Quality checks before reuse

- Confirm the file exists, opens, and the URL works from the destination project.
- Check resolution, aspect ratio, transparency, colour profile, and file size.
- Test mobile and desktop rendering for web assets.
- Add meaningful alt text for informative images; use empty alt text for decorative images.
- Check font licences and attribution requirements.
- Check 3D model scale, textures, format, and performance.
- Confirm the destination project is within the asset's allowed scope.

## Protect existing production files

These existing folders are not part of the new library and must remain intact:

- `/assets/`: existing AMM website CSS/JS and production assets.
- `/logos/`: existing AMM logo files.
- `/resources/`: existing website resource pages and guides.

Do not move these folders into `/asset-library/` or change their existing references during routine library additions.

## Maintenance and change control

- Add new files without disturbing existing assets.
- Update the relevant register or README when an asset is added, changed, restricted, or deprecated.
- Prefer a new versioned filename over silently replacing an asset already used by live projects.
- Before deleting or replacing an asset, search known project references and check for live dependencies.
- Keep major changes documented and verify important links after each addition.

**Core rule:** one central library, clear permissions, stable links, and controlled reuse across every approved destination.
