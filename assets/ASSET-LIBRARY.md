# AMM Data Solutions — Shared Asset Library

A central index for reusable assets, design resources, objects, and reference materials used across AMM websites, client projects, presentations, and digital content.

## Purpose

Use this library to keep approved, reusable materials organised in one predictable place. Add files to the relevant category and update this index when a new asset is uploaded.

## Recommended structure

```text
assets/
├── ASSET-LIBRARY.md          # This index and upload guide
├── shared/
│   ├── brand/                # Approved AMM brand assets and brand guidelines
│   ├── logos/                # Logo variants and partner marks
│   ├── images/               # General photos, backgrounds and textures
│   ├── icons/                # SVG/PNG icons
│   ├── illustrations/        # Illustrations and visual elements
│   ├── objects-3d/           # 3D models, renders and object resources
│   ├── fonts/                # Licensed font files and font documentation
│   ├── video/                # Reusable video clips and motion backgrounds
│   ├── audio/                # Licensed sound effects and audio
│   ├── documents/            # PDFs, guides, templates and reference docs
│   └── mockups/              # Device, browser and product mockups
├── website/                  # AMM main website-only assets
└── clients/
    └── CLIENT-NAME/          # Client-approved assets, kept separate by client
```

Create a category folder only when it is first needed. Do not move or rename existing production files as part of adding new library assets.

## Upload rules

1. Upload each file to the most relevant folder above.
2. Use clear, lowercase, hyphen-separated names, e.g. `amm-logo-transparent.png`.
3. Keep original/high-resolution source files when practical; create optimised web versions separately.
4. Prefer SVG for simple vector logos/icons, WebP or AVIF for website photos, PNG for transparency, and GLB/GLTF for web-ready 3D objects.
5. Record the asset name, purpose, source/owner, licence or usage permission, and intended projects in the table below.
6. Keep client materials inside that client's folder. Do not reuse client-owned material for another project without permission.
7. Do not upload passwords, API keys, private credentials, personal records, confidential client data, or any material without permission.
8. Treat files in a website repository as potentially public if deployed. Only put approved, public-safe assets here.

## Asset register

| Asset | Category/path | Purpose | Source/owner | Usage rights | Status |
|---|---|---|---|---|---|
| AMM logo (existing) | `/logos/` | AMM brand identity | AMM Data Solutions | Confirm approved variant before use | Existing |
| Existing website code assets | `/assets/` | Production website styles/scripts | AMM Data Solutions | Project use | Existing |

Add one row for every important new reusable asset. For large collections, add a small README inside the relevant category folder instead of listing every file here.

## Using assets in websites

- Use repository-relative paths where the website and asset are in the same repository, for example `/assets/shared/brand/amm-logo-transparent.png`.
- For assets shared across separate repositories, use the verified raw GitHub URL or a stable hosted asset URL. Do not guess URLs; verify the file exists first.
- Optimise large images and 3D files before production use.
- Check mobile rendering, file size, accessibility text, licensing, and loading behaviour before publishing.

## Existing folders

- `/logos/` — existing AMM logo files.
- `/assets/` — existing website CSS/JS and other production assets. Preserve these files and their current references.
- `/resources/` — existing website resource pages and guides; keep these separate from raw media assets.

## Maintenance

This file is the library's source-of-truth index. Update it whenever the folder structure or an important asset changes. Never replace an existing production asset without checking where it is used first.
