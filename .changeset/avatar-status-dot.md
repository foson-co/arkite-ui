---
'@arkite-ui/core': patch
---

`Avatar` no longer clips its status dot. The dot sits on the avatar's bottom-right corner, and the avatar clipped everything to its own shape — on the default circle most of the dot was cut off. The image and the initials are still clipped to the shape; the dot is now drawn outside that clip. Size, props and `AvatarGroup` overlap are unchanged.

If you style `Avatar`'s root through `className` and relied on it having `overflow: hidden`, add `overflow-hidden` to that `className`.
