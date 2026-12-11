# AMM Data Intelligence — Employee Dashboard

A standalone browser dashboard inside the AMM website repository. The main website remains unchanged; this app lives in `/employee-dashboard`.

## Included
- Demo mode with fictional employee records
- Microsoft sign-in using MSAL Browser
- OneDrive Excel workbook discovery
- SharePoint site and document-library discovery (work/school accounts with consent)
- Worksheet selection and automatic KPI/chart/table rendering
- Read-only Microsoft Graph access; workbook data is processed in the browser

## Microsoft setup required before live sign-in
This app uses a public-client SPA flow. **Do not add a client secret to this repository or browser code.**

1. In Microsoft Entra admin center, create an App Registration.
2. Supported account types: accounts in any organizational directory and personal Microsoft accounts.
3. Under Authentication, add a **Single-page application (SPA)** redirect URI equal to the deployed dashboard origin, for example:
   `https://YOUR-VERCEL-DOMAIN`
4. Under API permissions, add delegated Microsoft Graph permissions:
   - `User.Read`
   - `Files.Read.All`
   - `Sites.Read.All` (for SharePoint site/library discovery)
5. Grant admin consent if the tenant requires it.
6. Copy the Application (client) ID into `config.js` as the `clientId` value.
7. Redeploy the Vercel project after the configuration is updated.

The app requests read-only access. It does not upload, edit, or delete client files.

## Deploy on Vercel
Create a Vercel Git project linked to this repository with **Root Directory** set to `employee-dashboard`. The app is static HTML and needs no build command or framework preset. The preview/demo dashboard works before Microsoft is configured.

## Current limitations
- Excel workbooks must be in the root of the selected OneDrive folder or document library.
- SharePoint site discovery depends on the signed-in account and tenant permissions.
- Microsoft sign-in will remain unavailable until a real Entra Application (client) ID and matching redirect URI are configured.
