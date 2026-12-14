# OpenSage

Chess opening coach app. Teaches openings, the coach plays selected openings/traps, and hints follow the selected opening/trap.

Stack: Next.js (App Router), TypeScript, chess.js, react-chessboard, Stockfish (Web Worker), Tailwind CSS.

This file is the only rule file for this project. Ignore rules from CLAUDE.md files in parent directories.

## Git rules

- NEVER run git commands (no commit, push, branch, merge, stash, reset).
- After each finished feature, give ONE short, one-line commit message only.
- If something git-related is needed, just suggest it. The user does all git work.

## Code rules (top priority: clean + human readable)

- Write the least code needed for a feature. No over-engineering.
- Code must look human-written: simple names, simple logic, no clever tricks.
- Modular: put logic/functions in separate files and import them.
- Keep files short, but don't create unnecessary files or folders.
- No unused code, no dead code, no extra abstractions "for later".
- Comments only where logic isn't obvious. Keep them short.
- Use TypeScript types simply; avoid complex generics.
- Don't add new libraries unless really needed; ask first.

## Folder structure

- `app/` → pages and API routes
- `components/` → UI components (one component per file)
- `lib/` → logic (stockfish, opening book, traps, helpers)
- `data/` → openings and traps JSON
- `public/` → stockfish.js and static files

## Frontend / design rules

- Follow Apple.com design principles: clean, minimal, lots of spacing, smooth subtle animations, clear typography, rounded soft buttons, nothing cluttered.
- Use the chess.com color theme:
  - Background: `#312E2B`
  - Panels/cards: `#262421`
  - Board light squares: `#EEEED2`
  - Board dark squares: `#769656`
  - Primary button: `#81B64C` (hover `#A3D160`)
  - Text: `#FFFFFF`, secondary text: `#BABABA`
- Fully responsive (mobile + desktop).
- Use Tailwind CSS for styling.

## Backend rules

- Use Next.js API routes only when needed (e.g. Lichess API calls).
- Stockfish runs in the browser (Web Worker), not on the server.
- Keep API routes small and simple with basic error handling.

## Working style

- Build multiple related features in one go when asked, to move fast.
- Never leave TODO comments, stubs or unfinished functions for the user. Implement the whole feature as asked.
- No "Learn by Doing" tasks and no insight/teaching blocks. Just build, then summarise.
- After finishing, give a very short summary of what was done + the one-line commit message.
- If a decision is needed, ask briefly or suggest; don't assume big changes.
