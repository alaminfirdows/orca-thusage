# Tokenharbor shell helpers (zsh). Requires: curl, jq, and TOKENHARBOR_API_KEY in the environment.
# Source from ~/.zshrc:  source /path/to/orca-thusage/shell/tokenharbor.zsh
# Do NOT put the key in this file. Keep it in ~/.zshrc (or another private file) as:
#   export TOKENHARBOR_API_KEY="your-key"

# cct: run Claude Code against Tokenharbor, with the key passed per command (not exported).
# WARNING: --dangerously-skip-permissions lets Claude run tools without asking. Remove it if unsure.
alias cct='ANTHROPIC_BASE_URL="https://tokenharbor.ai" ANTHROPIC_AUTH_TOKEN="$TOKENHARBOR_API_KEY" claude --dangerously-skip-permissions --model glm-5.3-flash'

thmodels() {
  curl -s "https://tokenharbor.ai/v1/models" \
    -H "Authorization: Bearer $TOKENHARBOR_API_KEY" \
    | jq -r '.data[] | select(.covered_by_plans | index("Agent Pass")) | .id'
}

thusage() {
  curl -s "https://tokenharbor.ai/api/cli/free-tier" \
    -H "Authorization: Bearer $TOKENHARBOR_API_KEY" \
    | jq -r '
      def rel:
        (try (sub("\\.[0-9]+";"") | sub("\\+00:00$";"Z") | fromdateiso8601) catch null) as $t
        | if $t == null then "-" else
            (($t - now) | floor) as $d | ($d | fabs) as $a
            | (if $a >= 86400 then "\($a/86400|floor)d \(($a%86400)/3600|floor)h"
               elif $a >= 3600 then "\($a/3600|floor)h \(($a%3600)/60|floor)m"
               else "\($a/60|floor)m" end) as $s
            | if $d >= 0 then "in \($s)" else "\($s) ago" end
          end;
      "\(.plan_name // "no pass"): \(.plan_used_pct // 0)% used, \(100 - (.plan_used_pct // 0))% left | \(if .plan_exhausted then "EXHAUSTED" else "ok" end) | resets \(if .reset_at then (.reset_at | rel) else "-" end)"'
}
