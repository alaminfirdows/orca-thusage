# Thusage for Orca

Show your [Tokenharbor](https://tokenharbor.ai) Agent Pass usage in the [Orca](https://github.com/stablyai/orca) status bar.

```
⚓ 72% · resets in 3h 12m   ↻
```

- Usage percent and time until the pass resets, refreshed every 60 seconds.
- Colour shows state: green normal, yellow at 80% or more, red when the pass is exhausted.
- Hover for the full line: plan name, % used, % left, reset time.
- Press the `↻` button (or run **Thusage: Refresh** from the command palette) to refetch now.
- If the API fails, the item shows `⚓ api <status>` and keeps retrying.

> Unofficial. Not affiliated with or endorsed by Tokenharbor or Orca.

## Requirements

- Orca `>=1.4.300` (desktop app).
- A Tokenharbor API key.
- macOS or Linux with `zsh` (the key is read from `~/.zshrc`, see below).

## Install

```sh
orca plugin install https://github.com/alaminfirdows/orca-thusage
```

Orca prints the access the plugin asks for and a fingerprint. Review it, then approve:

```sh
orca plugin install https://github.com/alaminfirdows/orca-thusage --approve <fingerprint>
```

## Set your API key

The plugin looks for `TOKENHARBOR_API_KEY` in this order:

1. The environment of the Orca process.
2. A line in `~/.zshrc`:

   ```sh
   export TOKENHARBOR_API_KEY="your-key"
   ```

Restart the plugin after adding the key: `orca plugin restart local.thusage`
(use the key shown by `orca plugin list` if installed from Git).

## Shell aliases

The same key powers terminal helpers: `thusage` (usage + reset time), `thmodels` (models your pass covers) and `cct` (Claude Code via Tokenharbor). Setup and env-variable management: [docs/SHELL.md](docs/SHELL.md). Script: [`shell/tokenharbor.zsh`](shell/tokenharbor.zsh).

## Security and privacy

This is a `trusted-worker` plugin: it runs Node.js on your machine with your user access. That is needed to call the API and read `~/.zshrc`. What it actually does:

- Reads `~/.zshrc` and extracts only the `TOKENHARBOR_API_KEY` line.
- Sends the key as a `Bearer` token to `https://tokenharbor.ai/api/cli/free-tier`, once per minute.
- Writes nothing to disk, stores nothing, sends nothing anywhere else.

The source is one file, [`src/worker.ts`](src/worker.ts). Read it before you approve.

## Configuration

None yet. Poll interval (`EVERY_MS`) and endpoint (`URL_`) are constants at the top of `src/worker.ts`.

## Development

```sh
git clone https://github.com/alaminfirdows/orca-thusage
cd orca-thusage
orca plugin dev load .            # prints a fingerprint
orca plugin dev load . --approve <fingerprint>
orca plugin dev watch .           # stream logs and reloads
orca plugin shot local.thusage --status-bar   # PNG of the status bar
```

## Limitations

- Orca status bar items take only built-in icons, so the anchor is a text emoji.
- Orca does not control item order: items go at the start of the left or right group. This plugin uses the right group.
- The `free-tier` endpoint is not a documented public API and may change.

## Credits

Created by [Al-Amin Firdows](https://github.com/alaminfirdows).
Built on the [Orca](https://github.com/stablyai/orca) plugin API. Usage data from [Tokenharbor](https://tokenharbor.ai).

## License

[MIT](LICENSE) © 2026 Al-Amin Firdows
