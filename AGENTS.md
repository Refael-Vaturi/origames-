# Project architecture
- Use the shared arcade catalog for portal discovery, game artwork and game navigation so the game lists stay synchronized.
- Keep game-engine rules separate from presentation changes; canvas renderers own visual polish only.
- Load game routes lazily with a visible suspense fallback to avoid downloading every game before the portal is usable.
- Define UI and canvas palette roles in global CSS; canvas renderers resolve those roles through the shared palette adapter.
- Keep private profiles owner/admin-only and expose cross-player identity through the explicit-column profiles_public view; this preserves social features without exposing email.
- Keep site settings admin-only and direct announcement file reads owner/admin-only; publish announcement images through signed links instead of granting unrestricted storage reads.
