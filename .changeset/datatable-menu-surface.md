---
'@arkite-ui/core': patch
---

`DataTable`'s column visibility menu and column filter menu have a background again. Both used a color the theme does not define, so the menus were transparent and the table rows showed through the options. They now use the same surface and text color as `Popover` and `DropdownMenu` (`card` / `card-foreground`).
