import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const theme = JSON.parse(readFileSync(new URL('theme.json', import.meta.url)));
const { id, background, cursor, bright, tokens: { text, intent, bg } } = theme;
assert.equal(id, 'sayoriqwq-obsidian');

// The first eight slots express the same states as Fish and Starship.
const ansi = [
  background, intent.danger, intent.success, intent.warning,
  intent.info, intent.accent, intent.structure, text.muted,
];
const brights = [
  text.faint, bright.red, bright.green, bright.yellow,
  bright.blue, bright.magenta, bright.cyan, bright.white,
];
const palette = [...ansi, ...brights];
for (const color of [...palette, cursor, text.primary, text.subtle, bg.surface, bg.highlight, bg.selection]) {
  assert.match(color, /^#[0-9A-F]{6}$/);
}
assert.notEqual(bright.yellow, bright.white, 'Bright warning must be distinct from white');
assert.notEqual(bg.highlight, bg.selection, 'Search and selection must be distinguishable');

const ghostty = [
  `background = ${background}`,
  `foreground = ${text.primary}`,
  `cursor-color = ${cursor}`,
  `cursor-text = ${background}`,
  `selection-background = ${bg.selection}`,
  `selection-foreground = ${text.primary}`,
  ...palette.map((color, i) => `palette = ${i}=${color}`),
].join('\n') + '\n';

const wezterm = `[colors]
background = "${background}"
foreground = "${text.primary}"
cursor_bg = "${cursor}"
cursor_border = "${cursor}"
cursor_fg = "${background}"
selection_bg = "${bg.selection}"
selection_fg = "${text.primary}"
ansi = ${JSON.stringify(ansi)}
brights = ${JSON.stringify(brights)}
`;

const fish = `fish_color_normal ${text.primary}
fish_color_command ${intent.success}
fish_color_error ${intent.danger}
fish_color_keyword ${intent.info}
fish_color_param ${text.primary}
fish_color_option ${text.primary}
fish_color_quote ${text.primary}
fish_color_operator ${intent.structure}
fish_color_redirection ${intent.structure} --bold
fish_color_end ${intent.structure}
fish_color_escape ${intent.info} --bold
fish_color_comment ${text.faint}
fish_color_cwd ${intent.info}
fish_color_cwd_root ${intent.danger}
fish_color_autosuggestion ${text.faint}
fish_color_history_current --bold
fish_color_host ${text.primary}
fish_color_host_remote ${intent.structure}
fish_color_cancel --reverse
fish_color_status ${intent.danger}
fish_color_user ${intent.success}
fish_color_valid_path ${text.primary} --underline
fish_color_search_match ${text.primary} --bold --background=${bg.highlight}
fish_color_selection ${text.primary} --bold --background=${bg.selection}

fish_pager_color_completion ${text.primary}
fish_pager_color_prefix ${text.primary} --bold --underline
fish_pager_color_description ${text.primary} --italics
fish_pager_color_selected_background --background=${bg.surface}
fish_pager_color_selected_completion ${text.primary}
fish_pager_color_selected_description ${text.faint}
fish_pager_color_selected_prefix ${text.primary} --bold
fish_pager_color_progress ${intent.warning} --bold --background=${bg.surface}
`.replace(/#([0-9A-F]{6})/g, '$1');

const starship = String.raw`format = "$username$hostname$directory$git_branch$git_state$git_status$cmd_duration$line_break$python$character"
scan_timeout = 100

[character]
error_symbol = "[❯](${intent.danger})"
success_symbol = "[❯](${intent.accent})"
vimcmd_symbol = "[❮](${intent.success})"

[cmd_duration]
format = "[$duration]($style) "
style = "${intent.warning}"

[directory]
before_repo_root_style = "${text.subtle}"
format = "[$read_only]($read_only_style)[$before_root_path]($before_repo_root_style)[$repo_root]($repo_root_style)[$path]($style) "
read_only = " 🔒"
read_only_style = "${intent.danger}"
repo_root_style = "${intent.info}"
style = "${intent.info}"
truncate_to_repo = false
truncation_length = 3
truncation_symbol = "…/"

[git_branch]
format = "[$branch]($style)"
style = "${intent.accent}"

[git_state]
format = '\([$state( $progress_current/$progress_total)]($style)\) '
style = "${text.faint}"

[git_status]
conflicted = "!"
deleted = "✘"
format = "[[(*$conflicted$untracked$modified$staged$renamed$deleted)](${intent.warning}) ($ahead_behind$stashed)]($style)"
modified = "*"
renamed = "»"
staged = "+"
stashed = "≡"
style = "${intent.structure}"
untracked = "?"

[python]
detect_extensions = []
detect_files = []
format = "[$virtualenv]($style) "
style = "${text.faint}"
`;

const swatches = palette.map((color, i) =>
  `  <rect x="${32 + i % 8 * 78}" y="${142 + Math.floor(i / 8) * 36}" width="70" height="28" rx="4" fill="${color}"/>`
).join('\n');
const preview = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 230" role="img" aria-labelledby="title">
  <title id="title">Obsidian · Shell 高亮示意与 ANSI 0–15 色表</title>
  <rect width="680" height="230" rx="12" fill="${background}"/>
  <g font-family="Menlo, Consolas, monospace" font-size="19">
    <text x="32" y="46" fill="${text.subtle}">~/</text>
    <text x="55" y="46" fill="${intent.info}">obsidian-terminal-theme</text>
    <text x="334" y="46" fill="${intent.accent}">main</text>
    <text x="32" y="80" fill="${intent.accent}">❯</text>
    <text x="55" y="80" fill="${intent.success}">cat</text>
    <text x="101" y="80" fill="${text.primary}">README.md</text>
    <path d="M101 84h103" stroke="${text.primary}"/>
    <text x="216" y="80" fill="${intent.structure}" font-weight="bold">&gt;log</text>
    <text x="32" y="115" fill="${intent.success}">success</text>
    <text x="136" y="115" fill="${intent.warning}">warning</text>
    <text x="240" y="115" fill="${intent.danger}">error</text>
    <text x="320" y="115" fill="${intent.info}">info</text>
  </g>
  <rect x="22" y="132" width="636" height="84" rx="8" fill="${bg.highlight}"/>
${swatches}
</svg>
`;

const args = process.argv.slice(2);
if (args.length && args.join(' ') !== '--check') throw Error('Usage: node build.mjs [--check]');
for (const [file, content] of [
  [`ghostty/themes/${id}`, ghostty],
  [`wezterm/colors/${id}.toml`, wezterm],
  [`fish/themes/${id}.theme`, fish],
  [`starship/${id}.toml`, starship],
  ['preview.svg', preview],
]) {
  const path = new URL(file, import.meta.url);
  if (args.length) {
    assert.equal(readFileSync(path, 'utf8'), content, `Regenerate ${file} with node build.mjs`);
  } else {
    mkdirSync(new URL('.', path), { recursive: true });
    writeFileSync(path, content);
  }
}
