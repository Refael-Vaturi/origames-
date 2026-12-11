# Project architecture
- Use the shared arcade catalog for portal discovery, game artwork and game navigation so the game lists stay synchronized.
- Keep game-engine rules separate from presentation changes; canvas renderers own visual polish only.
- Load game routes lazily with a visible suspense fallback to avoid downloading every game before the portal is usable.
- Define UI and canvas palette roles in global CSS; canvas renderers resolve those roles through the shared palette adapter.
