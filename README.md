# Obsidian Terminal Theme

为长时间编程和 Markdown 写作设计的暗色终端主题。最初在 WezTerm 里调色，后来让 Ghostty 也使用同一套前景、背景、光标、选区和 16 个 ANSI 色位。

![Obsidian 的提示符、命令行高亮示例与两排 ANSI 色表](preview.svg)

上图演示了主题和 Shell 高亮配合时的效果。提示符、有效路径下划线与重定向加粗由 Shell 和提示符工具控制。

## 安装

在 macOS 或 Linux 上用 Node.js 18 及以上版本运行，无需安装依赖。

```sh
git clone https://github.com/sayoriqwq/obsidian-terminal-theme.git
cd obsidian-terminal-theme
./install
```

`./install wezterm` 或 `./install ghostty` 可单独安装。`./install --dry-run` 先查看目标。安装命令只复制主题文件，重复运行会跳过相同文件，遇到不同内容或软链会停止。已有配置、快捷键和默认 Shell 保持原样。

也可以从下面的链接手动复制文件。路径相对 `$XDG_CONFIG_HOME`，默认是 `~/.config`。安装后在已有配置中选用主题并重载。

| 终端 | 文件与安装位置 | 选用主题 |
| --- | --- | --- |
| [WezTerm](https://wezterm.org/config/appearance.html) | [wezterm/colors/sayoriqwq-obsidian.toml](wezterm/colors/sayoriqwq-obsidian.toml) | 在 Lua 配置返回前设置 `config.color_scheme = "sayoriqwq-obsidian"` |
| [Ghostty](https://ghostty.org/docs/features/theme) | [ghostty/themes/sayoriqwq-obsidian](ghostty/themes/sayoriqwq-obsidian) | 在配置中设置 `theme = sayoriqwq-obsidian` |

升级前先比较已有文件，保留自己的修改。卸载时先切回原主题，再移除对应的主题文件。使用 Home Manager 时由它管理这两个文件。

## Nix 与 Home Manager

[home.nix](home.nix) 直接安装上表的原生文件。它只为已启用的终端提供主题和默认选择，显式的主题设置优先。若已在本地克隆，可直接在 Home Manager 模块中导入相对路径。

```nix
{
  imports = [ ./obsidian-terminal-theme/home.nix ];
}
```

使用 flake 时，将仓库作为普通源码输入，由消费方的 `flake.lock` 固定版本。

```nix
inputs.obsidian = {
  url = "github:sayoriqwq/obsidian-terminal-theme";
  flake = false;
};
```

把 `(inputs.obsidian + "/home.nix")` 加到 Home Manager 的 `modules` 或 `imports` 列表。Fish 和 Starship 的配置可以从同一份源码取色。

```nix
let
  theme = builtins.fromJSON (builtins.readFile (inputs.obsidian + "/theme.json"));
in
{
  programs.starship.settings.git_branch.style = theme.tokens.intent.accent;
}
```

## 让周边工具跟随终端

- [Herdr](https://herdr.dev/tui/docs/configuration/) 在已有 `[theme]` 段设 `name = "terminal"`，固定使用终端配色时设 `auto_switch = false`。
- [Helix](https://docs.helix-editor.com/themes.html) 可先在编辑器里用 `:theme base16_terminal` 试用。要持久使用，在 `config.toml` 顶层设 `theme = "base16_terminal"`。语法分组由 Helix 决定。

## 维护配色

只改 [theme.json](theme.json)，再运行 `node build.mjs` 更新两份主题文件和预览。`node build.mjs --check` 检查生成结果是否一致。

- `text` 控制正文、次要文字、说明和弱提示。`bg` 分开补全菜单、搜索匹配和选区。
- `intent` 中的危险、成功、警告、信息、强调和结构依次对应 ANSI 1–6。警告使用沙金色，亮黄与亮白分开。
- 终端背景同时用于光标下的文字和 ANSI 0，正文也用于选区文字。明亮色中的黑色复用 `text.faint`。

字体、窗口布局、透明度、按键和 Shell 行为由各工具自己配置。
