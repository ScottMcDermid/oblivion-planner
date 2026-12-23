# Oblivion Tools

[![Live Site](https://img.shields.io/badge/demo-oblivion.tools-5e81ac?style=flat-square&logo=googlechrome&logoColor=white)](https://oblivion.tools)
[![License](https://img.shields.io/badge/license-MIT-3b4252?style=flat-square)](LICENSE)

A suite of tools for The Elder Scrolls IV: Oblivion, served as a single app with shared navigation
(a sidebar on desktop, a slide-out menu on mobile).

## Tools

| Route         | Tool                 | Previously                   |
| ------------- | -------------------- | ---------------------------- |
| `/spells`     | Spell Altar          | `spells.oblivion.tools`      |
| `/enchanting` | Enchantment Altar    | `enchanting.oblivion.tools`  |
| `/alchemy`    | Alchemy Lab          | `alchemy.oblivion.tools`     |
| `/planner`    | Character Planner    | `plan.oblivion.tools`        |
| `/damage`     | Damage Calculator    | `damage.oblivion.tools`      |
| `/speed`      | Speed Calculator     | `speed.oblivion.tools`       |
| `/wayshrine`  | Location tracker     | `wayshrine.oblivion.tools`   |
| `/census`     | NPC reference        | `census.oblivion.tools`      |

`/` redirects to `/planner`. Requests that still reach the app on a legacy subdomain are
permanently redirected to the matching path (see `src/middleware.ts`), so old bookmarks and share
links keep working as long as those hosts point at this app.

## Project Layout

- `src/app/<tool>/` – routes for each tool (pages + metadata layout)
- `src/apps/<tool>/` – each tool's components, hooks, data and utils
- `src/components/shell/` – shared shell: sidebar/drawer navigation, footer, tool registry
  (`tools.ts`), metadata helpers
- `scripts/` – sprite generators for effect icons (`pnpm sprite:spell-effects`,
  `pnpm sprite:alchemy-effects`)

To add a tool, add it to `src/components/shell/tools.ts`, put its code under `src/apps/<slug>/`
and its routes under `src/app/<slug>/`.

## Launching

### Development
1. Ensure `docker`, `docker compose`, and `make` are installed.
2. Start the development server:
   ```bash
   make dev
   ```
3. Navigate to [http://localhost:3000](http://localhost:3000).

### Production
Start the production stack instead:
```bash
make prod
```

Then head to [http://localhost:3000](http://localhost:3000).

## Environment Variables

Create or modify a local `.env` file to tweak runtime configuration.

| Name             | Purpose                |
| ---------------- | ---------------------- |
| `CONTAINER_NAME` | Docker container name  |
| `PORT`           | Port server listens to |

## Legal & Transparency
- **Trademarks:** "The Elder Scrolls" and "Oblivion" are trademarks of ZeniMax Media Inc. and/or Bethesda Softworks LLC. This project is an unofficial fan project and is not endorsed by, affiliated with, or sponsored by those rights holders.
- **Copyright:** Source code is released under the MIT License—see `LICENSE` for the full text. Please ensure any contributed assets (text, imagery, data) are original or properly licensed so they can be redistributed under the project's terms.
- **Community Transparency:** Issues, pull requests, and discussions are public. By contributing you agree that project maintainers may reference your contributions in release notes or community updates. We do not collect or store personal data beyond what GitHub or your chosen communication channel provides.

## Need Help?
- Found a bug or have feedback? Open an issue or start a discussion.
- Ideas for new features? PRs are welcome!
