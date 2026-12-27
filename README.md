# Nazim Motion Agency — editable portfolio
A static, responsive, dependency-free portfolio designed for GitHub Pages. All 12 sections are implemented as HTML/JS UI with editable content and cropped artwork assets from the approved design previews, not flattened page screenshots. The exact reference layout is adapted to web and mobile screens.

## Publish
Extract the ZIP and upload the *contents* of the folder to a new public repository. In Settings → Pages select main / root. See START-HERE-BANGLA.txt for Bengali instructions.

## Content Studio
Visit editor.html. Choose section, edit text and media, preview draft, download content.js, replace content.js in the repository and commit. Local drafts use IndexedDB. Imports are JSON parsed rather than executed. Small images and videos can be embedded; larger media can be added to assets/ or a public host and referenced by URL. The editor is not a server-side authentication system. Repository write permissions control publication.

## Portfolio
Six service-specific galleries contain five starting slots each; add/remove/reorder items independently. Sample art is explicitly identified; empty slots and review placeholders are not real client evidence. Replace with actual authorized work. Motion Gallery supports local MP4/WebM and YouTube links. The existing LUVÉRA practice clip is a sample. External stock/social links must be configured.

## Inquiry
The form prepares a message for WhatsApp or email. It does not silently send or store submissions on a server. Update destination details in the editor before use.

No build step, no paid API, no external libraries. Test browser behavior after deployment (external links and video hosts may impose restrictions). 
