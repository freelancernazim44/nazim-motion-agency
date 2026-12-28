# Nazim Motion Agency — editable portfolio
The original public layout, styles and navigation are preserved. This edition stores attached media as binary assets, uses versioned IndexedDB drafts with stale-tab protection, and exports a self-contained website ZIP. The last verified content.js was restored, including its hero image; missing prior portfolio edits are not invented.

## Edit and publish
1. Open editor.html on your deployed website (or a local HTTP server).
2. Edit the existing sections. Attach PNG/JPG/WebP/GIF images (25 MiB per file) and MP4/WebM videos (250 MiB per file for local backup), or enter hosted URLs.
3. Save local draft; Preview draft. Confirm all work looks correct. A local draft is browser-specific and is not a backup.
4. Export website ZIP and retain the ZIP. It contains content.js, independent media assets, and the complete site. Extract its contents and upload/deploy at the existing website root. Do not upload the unopened ZIP as a website.
5. GitHub Pages: keep Settings > Pages > main / (root). Replace files at the same paths and preserve folders. Verify deployment and test in a private/incognito window. GitHub browser uploads are limited to 25 MiB per file; ordinary Git files up to 100 MiB. For 120–200 MB videos, use a public video host (e.g. YouTube unlisted with embedding allowed) or an authorized direct MP4/WebM hosting URL. Avoid storing private client data in public deployments.
6. Vercel: import the project as a static site. No framework build is needed. Hosting upload limits and plan restrictions still apply; large videos should be hosted separately. Verify usage terms and client permissions.
7. To recover: import the full unmodified ZIP exported by this editor, or use Recover saved draft for an older draft in the same browser. Close duplicate editor tabs. The Import content.js option alone cannot recover absent media files. The ZIP exporter uses uncompressed ZIP storage and supports importing its own ZIPs.
8. Native video controls support fullscreen with original video aspect ratio (no crop). Actual playback depends on browser/codec/hosting.
No backend is included. Save local draft is not remote publishing. The website remains only while its hosting/account stays available. Keep a copy of every successful export.

Vercel Hobby is for personal/non-commercial use; use a suitable commercial plan if this is an agency business website. Official limits: https://vercel.com/docs/limits and https://vercel.com/legal/terms
