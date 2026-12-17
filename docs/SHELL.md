# Shell aliases and environment variables

How the author manages Tokenharbor from the terminal. The Orca plugin and the shell helpers share **one secret**, `TOKENHARBOR_API_KEY`, kept in one place.

## One key, one place

```sh
# ~/.zshrc  (keep this file private: chmod 600 ~/.zshrc is a good idea)
export TOKENHARBOR_API_KEY="your-key"
```

Everything reads it from there:

| Consumer | How it reads the key |
| --- | --- |
| `thusage`, `thmodels` (shell functions) | `$TOKENHARBOR_API_KEY` from the shell environment |
| `cct` (alias) | `$TOKENHARBOR_API_KEY`, passed to Claude Code as `ANTHROPIC_AUTH_TOKEN` for that one command |
| Orca status bar plugin | `process.env.TOKENHARBOR_API_KEY`, else parses the `export TOKENHARBOR_API_KEY=...` line of `~/.zshrc` |

Why the fallback: Orca starts from the macOS GUI, not from your shell, so it usually does not inherit variables you export in `~/.zshrc`. The plugin reads the file instead, so you never copy the key into a second place. Rotate the key once, in `~/.zshrc`, and everything follows.

Never commit the key. Never paste it into scripts, aliases or this repo.

## Install the helpers

Requires `curl` and `jq` (`brew install jq`).

```sh
git clone https://github.com/alaminfirdows/orca-thusage ~/.orca-thusage
echo 'source ~/.orca-thusage/shell/tokenharbor.zsh' >> ~/.zshrc
source ~/.zshrc
```

Or copy the parts you want from [`shell/tokenharbor.zsh`](../shell/tokenharbor.zsh) into your own `~/.zshrc`.

## `thusage`

Prints Agent Pass usage and the reset time, relative to now.

```console
$ thusage
Agent Pass: 72% used, 28% left | ok | resets in 3h 12m
Agent Pass: 100% used, 0% left | EXHAUSTED | resets in 13h 31m
```

- Calls `GET https://tokenharbor.ai/api/cli/free-tier` with `Authorization: Bearer $TOKENHARBOR_API_KEY`.
- Reset time shows `in 3h 12m` before the reset and `3h 12m ago` after it. The API gives an ISO timestamp with fractional seconds, so the `jq` filter strips them before parsing.
- If the API errors it returns HTML or plain text, and `jq` prints `parse error`. That is an API fault, not a bug in the function. Check with `curl -i`.

The Orca plugin shows the same line in the status bar.

## `thmodels`

Lists model ids that your Agent Pass covers.

```console
$ thmodels
glm-5.3-flash
...
```

Calls `GET /v1/models` and keeps entries whose `covered_by_plans` contains `Agent Pass`.

## `cct`

Runs [Claude Code](https://docs.claude.com/en/docs/claude-code) against Tokenharbor instead of Anthropic.

```sh
alias cct='ANTHROPIC_BASE_URL="https://tokenharbor.ai" ANTHROPIC_AUTH_TOKEN="$TOKENHARBOR_API_KEY" claude --dangerously-skip-permissions --model glm-5.3-flash'
```

- `ANTHROPIC_BASE_URL` and `ANTHROPIC_AUTH_TOKEN` are set **only for that command** (inline prefix). They are not exported, so your normal `claude` keeps using your Anthropic login.
- `--model` picks a model from `thmodels`. Change it to another covered model.
- **Warning:** `--dangerously-skip-permissions` lets Claude run commands and edit files without asking. Remove it unless you run in a sandbox or accept the risk.

## Tips

- Check the key is set without printing it: `[ -n "$TOKENHARBOR_API_KEY" ] && echo set || echo missing`.
- Test the endpoint: `curl -s -i -H "Authorization: Bearer $TOKENHARBOR_API_KEY" https://tokenharbor.ai/api/cli/free-tier | head`.
- Leaked a key? Revoke it in your Tokenharbor account, put the new one in `~/.zshrc`, then `orca plugin restart <plugin-key>`.
