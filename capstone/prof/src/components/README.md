# Components

Store reusable UI here, grouped by responsibility:

- `app/` — Navigation, top bar, role-aware menu, and global search
- `ui/` — Buttons, badges, dialogs, tables, forms, and empty states
- `dashboard/` — Status cards, problem summaries, and recent events
- `devices/` — Device rows, status indicators, and device detail sections
- `network-map/` — Map filters, floor groups, graph nodes, ports, and cables
- `incidents/` — Diagnosis panels, action approval controls, and note timelines
- `notifications/` — Banners, notification bell, and notification items
- `remote-access/` — Session requests, consent prompts, and session history
- `help-requests/` — Request status, replies, and request forms

Components should remain reusable and avoid owning route-specific data fetching.
