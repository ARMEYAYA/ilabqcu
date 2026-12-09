# VISTA-NET Frontend

This folder contains the React frontend for VISTA-NET, the network management and remote diagnosis system described in [`docs/Briefing.md`](../docs/Briefing.md).

## Source structure

```text
src/
├── assets/       Imported images, icons, and fonts
├── components/   Shared UI grouped by purpose
├── hooks/        Reusable React hooks
├── layouts/      Role-aware application shells
├── pages/        Route-level screens grouped by product area
├── services/     Frontend API and real-time clients
├── store/        Shared client-side state
├── styles/       Global styles and design tokens
└── utils/        Small reusable helpers
```

The project uses JavaScript, not TypeScript. Keep server implementation details outside this frontend folder.
