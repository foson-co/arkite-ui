---
'@arkite-ui/core': patch
---

`CopyButton` and `CopyInput` clear their "Copied!" reset timer on unmount. Unmounting within `feedbackDuration` of a copy no longer leaves a pending state update behind (seen as an unhandled `window is not defined` error at the end of a test run).
