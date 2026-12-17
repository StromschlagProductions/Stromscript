# Historical separate GDI display experiment

Frozen source and service-only regression tests from `56cadbc` are retained here
for traceability. They are **not** compiled, packaged or run as product tests.
The Qt service source and former Rust adapter remain historical references.

The current product uses the same editable DOM and original Courier Prime in
Web and WebView2. Normal editor, font, PDF, typing, save and project tests remain
active. `web/tests/helpers/screen-geometry.ts` retains the DOM Range measurement
reader solely as an independent test instrument; it is not a drawing service.
