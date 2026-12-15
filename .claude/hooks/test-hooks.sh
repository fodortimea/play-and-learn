#!/usr/bin/env bash
# Self-test for play-and-learn's ALGOL hooks and invariant script. Run: bash .claude/hooks/test-hooks.sh
# Feeds synthetic hook-input JSON to each guard and asserts the decision. Uses a temporary ledger and repo.
set -u
DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$DIR/../.." && pwd)"
export CLAUDE_PROJECT_DIR="$ROOT"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
export LEDGER_FILE="$TMP/ledger.md"
cat > "$LEDGER_FILE" <<'EOF'
| ID | Task | Owner | Owns | Needs | Wave | Status | Evidence | Commit |
|---|---|---|---|---|---|---|---|---|
| M0-T1 | Core | implementer | `index.html`, `css/`, `js/core/`, `!js/core/CLAUDE.md` | — | 1 | dispatched | | |
| M0-T2 | Voice | implementer | `lang/hu.json`, `tools/` | — | 1 | todo | | |
| M0-U1 | TV check | user | — | T1 | 3 | todo | | |
| D-T0 | Art | skeleton-artist | `assets/dino/` | — | 1 | dispatched | | |
| L-S1 | Lab art sample | illustrator | `docs/spikes/lab-art/` | — | 1 | dispatched | | |
EOF

PASS=0; FAILN=0
decision() { # <script> <json> -> deny|ask|allow|exit<code>
    local out rc
    out="$(printf '%s' "$2" | bash "$DIR/$1" 2>/dev/null)"; rc=$?
    if [ $rc -ne 0 ]; then echo "exit$rc"; return; fi
    case "$out" in
        *'"permissionDecision": "deny"'*|*'"permissionDecision":"deny"'*) echo deny ;;
        *'"permissionDecision": "ask"'*|*'"permissionDecision":"ask"'*) echo ask ;;
        *) echo allow ;;
    esac
}
expect() { # <name> <expected> <script> <json>
    local got; got="$(decision "$3" "$4")"
    if [ "$got" = "$2" ]; then PASS=$((PASS+1)); else FAILN=$((FAILN+1)); echo "FAIL: $1 — expected $2, got $got"; fi
}
edit() { # <file> [agent_type]
    if [ -n "${2:-}" ]; then
        jq -n --arg f "$ROOT/$1" --arg t "$2" '{tool_name:"Write",tool_input:{file_path:$f},agent_id:"a1",agent_type:$t}'
    else
        jq -n --arg f "$ROOT/$1" '{tool_name:"Write",tool_input:{file_path:$f}}'
    fi
}
bashcmd() { # <cmd> [agent_type]
    if [ -n "${2:-}" ]; then
        jq -n --arg c "$1" --arg t "$2" '{tool_name:"Bash",tool_input:{command:$c},agent_id:"a1",agent_type:$t}'
    else
        jq -n --arg c "$1" '{tool_name:"Bash",tool_input:{command:$c}}'
    fi
}

# guard-edit: coordinator
expect "coordinator: index.html"          deny  guard-edit.sh "$(edit index.html)"
expect "coordinator: game module"         deny  guard-edit.sh "$(edit js/games/recycling.js)"
expect "coordinator: lang file"           deny  guard-edit.sh "$(edit lang/hu.json)"
expect "coordinator: CREDITS.md"          deny  guard-edit.sh "$(edit CREDITS.md)"
expect "coordinator: ledger"              allow guard-edit.sh "$(edit .claude/docs/ledger.md)"
expect "coordinator: scoped CLAUDE.md"    allow guard-edit.sh "$(edit js/games/CLAUDE.md)"
expect "coordinator: docs"                allow guard-edit.sh "$(edit docs/PLAN.md)"
expect "coordinator: scripts"             allow guard-edit.sh "$(edit scripts/check.sh)"
expect "coordinator: .nojekyll"           allow guard-edit.sh "$(edit .nojekyll)"
expect "coordinator: outside repo"        allow guard-edit.sh "$(jq -n '{tool_input:{file_path:"/tmp/x/notes.md"}}')"
expect "anyone: .env.local"               deny  guard-edit.sh "$(edit .env.local implementer)"
# guard-edit: implementer
expect "impl: owned file"                 allow guard-edit.sh "$(edit js/core/input.js implementer)"
expect "impl: owned dir file"             allow guard-edit.sh "$(edit css/style.css implementer)"
expect "impl: excluded scoped CLAUDE.md"  deny  guard-edit.sh "$(edit js/core/CLAUDE.md implementer)"
expect "impl: task not dispatched"        deny  guard-edit.sh "$(edit lang/hu.json implementer)"
expect "impl: unowned game"               deny  guard-edit.sh "$(edit js/games/robot.js implementer)"
expect "impl: harness file"               deny  guard-edit.sh "$(edit .claude/settings.json implementer)"
expect "impl: ../ traversal into harness" deny  guard-edit.sh "$(edit js/core/../../.claude/settings.json implementer)"
expect "impl: ./ and // still owned"      allow guard-edit.sh "$(edit js/core/./sub//input.js implementer)"
# guard-edit: skeleton-artist (same rules as the implementer)
expect "art: owned asset"                 allow guard-edit.sh "$(edit assets/dino/trex-skeleton.svg skeleton-artist)"
expect "art: unowned lang file"           deny  guard-edit.sh "$(edit lang/hu.json skeleton-artist)"
expect "art: harness file"                deny  guard-edit.sh "$(edit .claude/agents/skeleton-artist.md skeleton-artist)"
expect "art: skill file"                  deny  guard-edit.sh "$(edit .claude/skills/skeleton-art/SKILL.md skeleton-artist)"
expect "art: commit"                      deny  guard-bash.sh "$(bashcmd 'git commit -m x' skeleton-artist)"
# guard-edit: illustrator (same rules as the implementer)
expect "illus: owned spike file"          allow guard-edit.sh "$(edit docs/spikes/lab-art/mascots.svg illustrator)"
expect "illus: unowned asset"             deny  guard-edit.sh "$(edit assets/lab/jar.svg illustrator)"
expect "illus: unowned docs file"         deny  guard-edit.sh "$(edit docs/PLAN.md illustrator)"
expect "illus: harness file"              deny  guard-edit.sh "$(edit .claude/agents/illustrator.md illustrator)"
expect "illus: commit"                    deny  guard-bash.sh "$(bashcmd 'git commit -m x' illustrator)"
expect "other agent: product file"        deny  guard-edit.sh "$(edit assets/dino/trex-skeleton.svg general-purpose)"
expect "coord: ../ traversal to product"  deny  guard-edit.sh "$(edit docs/../index.html)"
# guard-edit: others
expect "investigator: any repo file"      deny  guard-edit.sh "$(edit js/core/input.js bug-investigator)"
expect "general-purpose: product"         deny  guard-edit.sh "$(edit index.html general-purpose)"

# guard-bash
expect "coord: push (allowed)"             allow guard-bash.sh "$(bashcmd 'git push origin game/0-foundation')"
expect "coord: push with -c helper"       allow guard-bash.sh "$(bashcmd "git -c credential.helper= push -u origin main")"
expect "impl: chained push"               deny  guard-bash.sh "$(bashcmd 'bash scripts/check.sh && git push' implementer)"
expect "coord: gh repo create (allowed)"   allow guard-bash.sh "$(bashcmd 'gh repo create fodortimea/play-and-learn --public')"
expect "coord: gh pages api (allowed)"    allow guard-bash.sh "$(bashcmd 'gh api -X POST repos/fodortimea/play-and-learn/pages')"
expect "coord: pr create (allowed)"       allow guard-bash.sh "$(bashcmd 'gh pr create --fill')"
expect "coord: merge (release, allowed)"    allow guard-bash.sh "$(bashcmd 'git merge --squash game/0-foundation')"
expect "impl: merge"                      deny  guard-bash.sh "$(bashcmd 'git merge game/0-foundation' implementer)"
expect "coord: gh pr merge (allowed)"     allow guard-bash.sh "$(bashcmd 'gh pr merge 1')"
expect "gh repo delete asks"              ask   guard-bash.sh "$(bashcmd 'gh repo delete fodortimea/play-and-learn')"
expect "no-verify"                        deny  guard-bash.sh "$(bashcmd 'git commit --no-verify -m x')"
expect "reset --hard asks"                ask   guard-bash.sh "$(bashcmd 'git reset --hard HEAD~1')"
expect "git status ok"                    allow guard-bash.sh "$(bashcmd 'git status --short')"
expect "gh repo view ok"                  allow guard-bash.sh "$(bashcmd 'gh repo view fodortimea/play-and-learn')"
expect "http.server ok"                   allow guard-bash.sh "$(bashcmd 'python3 -m http.server 8000')"
expect "impl: commit"                     deny  guard-bash.sh "$(bashcmd 'git commit -m x' implementer)"
expect "impl: git add"                    deny  guard-bash.sh "$(bashcmd 'git add -A' implementer)"
expect "impl: checkout"                   deny  guard-bash.sh "$(bashcmd 'git checkout -b foo' implementer)"
expect "impl: sed -i harness"             deny  guard-bash.sh "$(bashcmd "sed -i '' s/deny/allow/ .claude/settings.json" implementer)"
expect "impl: append to ledger"           deny  guard-bash.sh "$(bashcmd 'echo x >> .claude/docs/ledger.md' implementer)"
expect "impl: rm check script"            deny  guard-bash.sh "$(bashcmd 'rm scripts/check.sh' implementer)"
expect "impl: tee into CLAUDE.md"         deny  guard-bash.sh "$(bashcmd 'echo x | tee js/core/CLAUDE.md' implementer)"
expect "impl: write git hook"             deny  guard-bash.sh "$(bashcmd 'printf x > .git/hooks/pre-commit' implementer)"
expect "impl: cp from drafts ok"          allow guard-bash.sh "$(bashcmd 'cp docs/drafts/core-draft.js $TMPDIR/ref.js' implementer)"
expect "impl: read harness ok"            allow guard-bash.sh "$(bashcmd 'cat .claude/docs/ledger.md' implementer)"
expect "coord: heredoc into product asks" ask   guard-bash.sh "$(bashcmd 'cat > js/core/app.js <<EOF')"
expect "coord: sed -i product asks"       ask   guard-bash.sh "$(bashcmd "sed -i '' s/a/b/ index.html")"
expect "coord: curl -o asset asks"        ask   guard-bash.sh "$(bashcmd 'curl -L -o assets/shared/pop.ogg https://example.org/pop.ogg')"
expect "coord: git add product ok"        allow guard-bash.sh "$(bashcmd 'git add js/core/ index.html')"
expect "coord: redirect to TMPDIR ok"     allow guard-bash.sh "$(bashcmd 'git diff > $TMPDIR/d.patch')"
expect "coord: 2>&1 ok"                   allow guard-bash.sh "$(bashcmd 'bash scripts/check.sh 2>&1 | tail -5')"
expect "impl: curl asset ok"              allow guard-bash.sh "$(bashcmd 'curl -L -o assets/shared/pop.ogg https://example.org/pop.ogg' implementer)"
expect "inv: rm in repo"                  deny  guard-bash.sh "$(bashcmd 'rm js/core/input.js' bug-investigator)"
expect "inv: redirect into repo"          deny  guard-bash.sh "$(bashcmd 'echo x > js/repro.js' bug-investigator)"
expect "inv: redirect to TMPDIR ok"       allow guard-bash.sh "$(bashcmd 'cat > $TMPDIR/repro.test.js <<EOF' bug-investigator)"
expect "inv: 2>&1 ok"                     allow guard-bash.sh "$(bashcmd 'node --test tests 2>&1 | tail -20' bug-investigator)"
expect "inv: sed -i"                      deny  guard-bash.sh "$(bashcmd "sed -i '' s/a/b/ x.js" bug-investigator)"
expect "inv: git log ok"                  allow guard-bash.sh "$(bashcmd 'git log --oneline -5' bug-investigator)"
expect "inv: bisect asks"                 ask   guard-bash.sh "$(bashcmd 'git bisect start' bug-investigator)"

# check-invariants (file mode) on synthetic files in a scratch copy of the layout
SC="$TMP/repo"; mkdir -p "$SC/scripts" "$SC/js/core" "$SC/js/games" "$SC/tests" "$SC/assets/recycling" "$SC/assets/voice/hu" "$SC/lang"
cp "$ROOT/scripts/check-invariants.sh" "$SC/scripts/"
printf '<link rel="stylesheet" href="https://cdn.example.com/x.css">\n' > "$SC/index.html"
printf "const NS = 'http://www.w3.org/2000/svg'\n" > "$SC/js/games/ns.js"
printf "import x from '/js/core/app.js'\n" > "$SC/js/games/abs.js"
printf "import confetti from 'canvas-confetti'\n" > "$SC/js/games/bare.js"
printf "import { h } from '../core/ui.js'\nexport const ok = 1\n" > "$SC/js/games/clean.js"
printf "localStorage.setItem('score', 3)\n" > "$SC/js/games/store.js"
printf "localStorage.setItem('sound', '1')\n" > "$SC/js/core/storage.js"
printf "speechSynthesis.speak(u)\n" > "$SC/js/games/speak.js"
printf "speechSynthesis.speak(u)\n" > "$SC/js/core/voice.js"
printf "addEventListener('keydown', f)\n" > "$SC/js/games/keys.js"
printf "const ctx = new AudioContext()\n" > "$SC/js/games/audio.js"
printf "const msg = 'Ügyes vagy!'\n" > "$SC/js/games/hu.js"
printf "if (confirm('Sure?')) go()\n" > "$SC/js/games/dialog.js"
printf "ctx.prompt('x'); confirmHome()\n" > "$SC/js/games/notdialog.js"
printf "test.only('x', () => {})\n" > "$SC/tests/a.test.js"
printf "navigator.mediaDevices.getUserMedia({ audio: true })\n" > "$SC/js/games/mic.js"
printf '<button>Indítás</button>\n' > "$SC/play.html"
printf '{"name": "Játssz és tanulj"}\n' > "$SC/manifest.webmanifest"
printf "png" > "$SC/assets/recycling/Bottle.png"
printf "png" > "$SC/assets/recycling/can.png"
printf "png" > "$SC/assets/recycling/jar.png"
printf '# Credits\n| assets/recycling/jar.png | src | author | CC0 |\n' > "$SC/CREDITS.md"
printf '{"hello": "Szia!", "praise.1": "Ügyes!"}\n' > "$SC/lang/hu.json"
printf "m4a" > "$SC/assets/voice/hu/hello.m4a"
inv() { (cd "$SC" && bash scripts/check-invariants.sh --file "$1" >/dev/null 2>&1); echo $?; }
chk() { local got; got="$(inv "$2")"; if [ "$got" = "$3" ]; then PASS=$((PASS+1)); else FAILN=$((FAILN+1)); echo "FAIL: $1 — expected exit $3, got $got"; fi; }
chk "INV-1 remote URL"                  index.html 1
chk "INV-1 w3.org namespace allowed"    js/games/ns.js 0
chk "INV-2 root-absolute import"        js/games/abs.js 1
chk "INV-8 bare import"                 js/games/bare.js 1
chk "clean module passes"               js/games/clean.js 0
chk "INV-4 storage in a game"           js/games/store.js 1
chk "INV-4 storage in storage.js ok"    js/core/storage.js 0
chk "INV-7 speech in a game"            js/games/speak.js 1
chk "INV-7 speech in voice.js ok"       js/core/voice.js 0
chk "INV-7 raw keydown in a game"       js/games/keys.js 1
chk "INV-7 AudioContext in a game"      js/games/audio.js 1
chk "INV-5 Hungarian text in code"      js/games/hu.js 1
chk "INV-11 confirm()"                  js/games/dialog.js 1
chk "INV-11 ctx.prompt/confirmHome ok"  js/games/notdialog.js 0
chk "TEST focused test"                 tests/a.test.js 1
chk "INV-14 microphone"                 js/games/mic.js 1
chk "INV-5 Hungarian text in HTML"      play.html 1
chk "INV-5 manifest name exempt"        manifest.webmanifest 0
chk "INV-3 uppercase asset name"        assets/recycling/Bottle.png 1
chk "INV-9 uncredited asset"            assets/recycling/can.png 1
chk "INV-9 credited asset ok"           assets/recycling/jar.png 0
chk "INV-6 missing voice clip"          lang/hu.json 1
printf "m4a" > "$SC/assets/voice/hu/praise.1.m4a"
chk "INV-6 clips but no hash index"     lang/hu.json 1
h1="$(printf 'Szia!' | shasum -a 1 | cut -c1-40)"; h2="$(printf 'Ügyes!' | shasum -a 1 | cut -c1-40)"
printf '{"hello": "%s", "praise.1": "%s"}\n' "$h1" "$h2" > "$SC/assets/voice/hu/clips.json"
chk "INV-6 all clips current"           lang/hu.json 0
printf '{"hello": "Szia, kedves!", "praise.1": "Ügyes!"}\n' > "$SC/lang/hu.json"
chk "INV-6 stale clip after text edit"  lang/hu.json 1
dd if=/dev/zero of="$SC/assets/recycling/jar.png" bs=1024 count=1600 2>/dev/null
chk "INV-10 oversized asset"            assets/recycling/jar.png 1

# --- implementer may write an explicitly owned docs/ file (spike findings) ---------
cat >> "$LEDGER_FILE" <<'EOF'
| M0-T0 | Spike | implementer | `docs/spikes/m0-assets.md` | — | 1 | dispatched | | |
EOF
expect "impl: owned docs/ spike file"     allow guard-edit.sh "$(edit docs/spikes/m0-assets.md implementer)"
expect "impl: unowned docs/ file"         deny  guard-edit.sh "$(edit docs/PLAN.md implementer)"

# --- Stop / SubagentStop / PostToolUse in a temporary git repo ---------------------
R="$TMP/r"; mkdir -p "$R/.claude/docs" "$R/scripts"
cp -R "$DIR" "$R/.claude/hooks"; cp "$ROOT/scripts/check-invariants.sh" "$ROOT/scripts/check.sh" "$R/scripts/"
cat > "$R/.claude/docs/ledger.md" <<'EOF'
| ID | Task | Owner | Owns | Needs | Wave | Status | Evidence | Commit |
|---|---|---|---|---|---|---|---|---|
| M0-T1 | Core | implementer | `js/core/` | — | 1 | dispatched | | |
| M0-T3 | PWA | implementer | `sw.js` | — | 2 | review | | |
EOF
( cd "$R" && git init -q && git add -A && git -c user.name=t -c user.email=t@t commit -qm base )
run() { # <script> <json> -> exit<rc> | block | context | silent
    local out rc
    out="$(cd "$R" && printf '%s' "$2" | CLAUDE_PROJECT_DIR="$R" LEDGER_FILE="$R/.claude/docs/ledger.md" bash "$R/.claude/hooks/$1" 2>/dev/null)"; rc=$?
    [ $rc -ne 0 ] && { echo "exit$rc"; return; }
    case "$out" in *'"decision"'*'"block"'*) echo block ;; *additionalContext*) echo context ;; *) echo silent ;; esac
}
exp2() { local got; got="$(run "$3" "$4")"; if [ "$got" = "$2" ]; then PASS=$((PASS+1)); else FAILN=$((FAILN+1)); echo "FAIL: $1 — expected $2, got $got"; fi; }
NOSTOP='{"stop_hook_active":false}'

mkdir -p "$R/js/core" "$R/js/games"
echo "export const a = 1" > "$R/js/core/a.js"
echo "export const b = 1" > "$R/sw.js"
exp2 "subagent-stop: dispatched+review files ok" silent subagent-stop.sh "$NOSTOP"
echo "export const c = (" > "$R/js/core/broken.js"
exp2 "subagent-stop: syntax error blocks"        exit2  subagent-stop.sh "$NOSTOP"
rm "$R/js/core/broken.js"
echo "export const c = 1" > "$R/js/games/c.js"
exp2 "subagent-stop: stray file blocks"          exit2  subagent-stop.sh "$NOSTOP"
exp2 "subagent-stop: loop protection"            silent subagent-stop.sh '{"stop_hook_active":true}'

exp2 "stop-gate: product change, stale ledger"   context stop-gate.sh "$NOSTOP"
printf "localStorage.setItem('score', 1)\n" > "$R/js/games/score.js"
exp2 "stop-gate: invariant violation blocks"     block  stop-gate.sh "$NOSTOP"
exp2 "stop-gate: loop protection"                silent stop-gate.sh '{"stop_hook_active":true}'

exp2 "post-edit: violation fed back"             exit2  post-edit.sh "$(jq -n --arg f "$R/js/games/score.js" '{tool_input:{file_path:$f}}')"
exp2 "post-edit: clean file"                     silent post-edit.sh "$(jq -n --arg f "$R/js/games/c.js" '{tool_input:{file_path:$f}}')"
echo '{"broken": ' > "$R/js/core/data.json"
exp2 "post-edit: invalid JSON fed back"          exit2  post-edit.sh "$(jq -n --arg f "$R/js/core/data.json" '{tool_input:{file_path:$f}}')"
echo "export const d = (" > "$R/js/core/bad.js"
exp2 "post-edit: syntax error fed back"          exit2  post-edit.sh "$(jq -n --arg f "$R/js/core/bad.js" '{tool_input:{file_path:$f}}')"

# --- coordinator-territory audit (review item 2) ----------------------------------
rm -f "$R/js/games/score.js" "$R/js/games/c.js" "$R/js/core/data.json" "$R/js/core/bad.js"
printf '{"x":1}\n' > "$R/.claude/settings.json"; mkdir -p "$R/docs/spikes"
( cd "$R" && git add -A && git -c user.name=t -c user.email=t@t commit -qm more )
exp2 "snapshot on spawn"                         silent snapshot-coord.sh '{"tool_name":"Agent","tool_input":{}}'
[ -f "$R/.git/algol-coord-baseline" ] && PASS=$((PASS+1)) || { FAILN=$((FAILN+1)); echo "FAIL: baseline file not written"; }
exp2 "subagent-stop: clean after snapshot"       silent subagent-stop.sh "$NOSTOP"
printf '{"x":2}\n' > "$R/.claude/settings.json"
exp2 "subagent-stop: harness changed via shell"  exit2  subagent-stop.sh "$NOSTOP"
printf '{"x":1}\n' > "$R/.claude/settings.json"
echo "| note |" >> "$R/.claude/docs/ledger.md"
exp2 "post-edit (coordinator) refreshes baseline" silent post-edit.sh "$(jq -n --arg f "$R/.claude/docs/ledger.md" '{tool_input:{file_path:$f}}')"
exp2 "subagent-stop: coordinator's edit not flagged" silent subagent-stop.sh "$NOSTOP"
echo "| sneaky |" >> "$R/.claude/docs/ledger.md"
exp2 "post-edit by implementer doesn't refresh"  silent post-edit.sh "$(jq -n --arg f "$R/.claude/docs/ledger.md" '{tool_input:{file_path:$f},agent_id:"a1",agent_type:"implementer"}')"
exp2 "subagent-stop: implementer ledger edit"    exit2  subagent-stop.sh "$NOSTOP"
( cd "$R" && git checkout -q -- .claude/docs/ledger.md )
cat >> "$R/.claude/docs/ledger.md" <<'LEOF'
| M0-T0 | Spike | implementer | `docs/spikes/notes.md` | — | 1 | dispatched | | |
LEOF
exp2 "snapshot again"                            silent snapshot-coord.sh '{"tool_name":"Agent","tool_input":{}}'
echo "findings" > "$R/docs/spikes/notes.md"
exp2 "subagent-stop: owned docs/ file ok"        silent subagent-stop.sh "$NOSTOP"
rm -f "$R/.git/algol-coord-baseline"
printf '{"x":3}\n' > "$R/.claude/settings.json"
exp2 "subagent-stop: no baseline -> fallback"    exit2  subagent-stop.sh "$NOSTOP"

echo "hook self-test: $PASS passed, $FAILN failed"
[ "$FAILN" -eq 0 ]
