# File Upload Security

**Status:** **NOT IMPLEMENTED (No public file uploads exist in this MVP).**

By design, prescription uploads, lab report uploads, and patient photo uploads are **excluded** from this platform until legal, operational, and storage compliance reviews are completed.

When file uploads are introduced in a future phase, implement:
- Strict extension + MIME + magic-byte signature verification
- Size caps (e.g., `<= 5 MB`) and randomized UUID filenames
- Private object storage (Supabase Storage private bucket) with short-lived signed download URLs
- Asynchronous malware scanning prior to staff viewing
- No inline script/SVG execution from uploaded content (`Content-Disposition: attachment`)
