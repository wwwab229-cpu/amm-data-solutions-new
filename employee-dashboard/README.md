# AMM Data Intelligence — Employee Dashboard

Production demo: https://amm-employee-dashboard.vercel.app

A standalone browser dashboard in the AMM website repository. The main AMM website is unchanged.

## Client experience — hybrid workflow
1. Client opens the demo URL.
2. Client can choose **Upload Excel** to select an `.xlsx`, `.xls`, or `.xlsm` file directly from their device. No Microsoft sign-in or Entra app registration is needed for this route.
3. Or the client chooses **OneDrive** or **SharePoint**, connects through Microsoft's secure sign-in, and selects a workbook.
4. Client selects a worksheet.
5. The dashboard builds KPIs, charts and a searchable table from that worksheet.

The client never shares their Microsoft password with AMM. The app uses delegated, read-only Microsoft Graph access. Workbook data is parsed in the browser; it is not uploaded to AMM.

## One-time AMM setup — required before real sign-in works

The deployed `config.js` currently contains a placeholder. Direct Excel upload works without Microsoft configuration. OneDrive and SharePoint sign-in will not work until AMM creates an Entra app registration and enters its Application (client) ID.

1. Open Microsoft Entra admin center: https://entra.microsoft.com/
2. Go to **App registrations → New registration**.
3. Name: `AMM Data Intelligence`.
4. Supported account types: **Accounts in any organizational directory and personal Microsoft accounts**.
5. Register the app and copy its **Application (client) ID**.
6. Open **Authentication → Add a platform → Single-page application (SPA)**.
7. Add this exact redirect URI:
   `https://amm-employee-dashboard.vercel.app`
8. Under **API permissions → Add a permission → Microsoft Graph → Delegated permissions**, add:
   - `User.Read`
   - `Files.Read` (OneDrive)
   - `Sites.Read.All` (SharePoint site and library discovery)
9. If the client's Microsoft 365 tenant requires administrator approval for `Sites.Read.All`, that tenant's admin must grant consent. Tenant policies can also block user consent.
10. Edit `config.js` and replace `PASTE_ENTRA_APP_CLIENT_ID` with the Application (client) ID.
11. Redeploy the Vercel app.

## Permission behaviour
- OneDrive requests `User.Read` + `Files.Read`.
- SharePoint requests `User.Read` + `Sites.Read.All`.
- These are delegated permissions: the app acts as the signed-in user and cannot read files that user cannot access.
- No client secret belongs in this browser app. Do not ask a client for their password.

## Important
- Personal Microsoft accounts can use OneDrive. SharePoint sites require a work/school Microsoft 365 account with access to the site.
- First-time sign-in includes Microsoft's permission-consent screen. A client's organization may require IT/admin approval; therefore, a universal one-click sign-in cannot be guaranteed across every tenant.
- Excel workbook must be in the root of the selected OneDrive folder or document library in this initial demo.
- The app reads workbooks only; it does not edit, upload, or delete them.
