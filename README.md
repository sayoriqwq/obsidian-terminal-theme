# Obsidian Terminal Theme

为长时间编程和 Markdown 写作设计的暗色终端主题。最初在 WezTerm 里调色，后来让 Ghostty 也使用同一套前景、背景、光标、选区和 16 个 ANSI 色位。

![Obsidian 的提示符、命令行高亮示例与两排 ANSI 色表](preview.svg)

上图的命令高亮、路径下划线和重定向加粗来自 [Fish 高亮](#fish-可选高亮)，双行提示符来自 [Starship 预设](#starship-可选预设)。两者可以独立选用。

## 安装终端主题

在 macOS 或 Linux 上用 Node.js 18 及以上版本运行，无需安装依赖。

```sh
git clone https://github.com/sayoriqwq/obsidian-terminal-theme.git
cd obsidian-terminal-theme
./install
```

`./install` 默认只复制两款终端的主题文件。`./install wezterm` 或 `./install ghostty` 可单独安装。`./install --dry-run` 先查看目标。重复运行会跳过相同文件，遇到不同内容或软链会停止。

也可以从下面的链接手动复制文件。路径相对 `$XDG_CONFIG_HOME`，默认是 `~/.config`。安装后在已有配置中选用主题并重载。

| 终端 | 文件与安装位置 | 选用主题 |
| --- | --- | --- |
| [WezTerm](https://wezterm.org/config/appearance.html) | [wezterm/colors/sayoriqwq-obsidian.toml](wezterm/colors/sayoriqwq-obsidian.toml) | 在 Lua 配置返回前设置 `config.color_scheme = "sayoriqwq-obsidian"` |
| [Ghostty](https://ghostty.org/docs/features/theme) | [ghostty/themes/sayoriqwq-obsidian](ghostty/themes/sayoriqwq-obsidian) | 在配置中设置 `theme = sayoriqwq-obsidian` |

升级前先比较已有文件，保留自己的修改。卸载时先切回原主题，再移除对应的主题文件。使用 Home Manager 时由它管理这两个文件。

## Fish 可选高亮

[Fish 主题文件](fish/themes/sayoriqwq-obsidian.theme) 包含 24 项命令行高亮和 8 项补全样式。安装后在 Fish 中试用。

```fish
./install fish
fish_config theme choose sayoriqwq-obsidian
```

在仓库目录输入 `cat README.md > /dev/null`，先别按回车。有效路径 `README.md` 会带下划线，重定向符号 `>` 会加粗。按 Ctrl+C 清空输入，再输入 `cat` 和一个空格，按 Tab 查看补全。

选择只对当前会话生效。要长期使用，把第二行加入 `config.fish`。安装器只复制主题文件，不修改启动配置、按键或函数。

## Starship 可选预设

[完整预设](starship/sayoriqwq-obsidian.toml) 把目录、Git 分支、工作区变化和命令耗时放在第一行。第二行留给 Python 虚拟环境和输入提示符。命令失败时，紫色 `❯` 会变成红色。

如果已经安装 Starship，可以在仓库目录预览一次。下面的命令模拟上条命令运行 5 秒后失败的效果，不会修改当前提示符。

```sh
env STARSHIP_CONFIG="$PWD/starship/sayoriqwq-obsidian.toml" starship prompt --cmd-duration 5000 --status 1
```

运行 `./install starship` 单独安装预设，或用 `./install ghostty starship` 同时安装 Ghostty 主题和预设。原来的 `starship.toml` 会保留。

在启用了 Starship 的 Shell 中，选择对应的一行试用。若自定义了 `XDG_CONFIG_HOME`，请换成安装器打印的路径。

```sh
# Fish
set -gx STARSHIP_CONFIG "$HOME/.config/starship/sayoriqwq-obsidian.toml"

# Zsh / Bash
export STARSHIP_CONFIG="$HOME/.config/starship/sayoriqwq-obsidian.toml"
```

要长期使用，把对应的一行写入 Shell 启动配置。移除这一行并重新打开终端即可恢复原设置。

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

把 `(inputs.obsidian + "/home.nix")` 加到 Home Manager 的 `modules` 或 `imports` 列表。该模块保留现有的 Fish 和 Starship 配置。已启用相应程序时，可单独选用以下配置。

```nix
xdg.configFile."fish/themes/sayoriqwq-obsidian.theme".source =
  inputs.obsidian + "/fish/themes/sayoriqwq-obsidian.theme";
programs.fish.interactiveShellInit = "fish_config theme choose sayoriqwq-obsidian";
```

```nix
programs.starship.settings = builtins.fromTOML (
  builtins.readFile (inputs.obsidian + "/starship/sayoriqwq-obsidian.toml")
);
```

只想沿用配色时，可以在自己的 Fish 或 Starship 配置中读取 [theme.json](theme.json) 里的颜色，例如 `tokens.intent.accent` 对应 Git 分支的紫色。

## 维护配色

修改 [theme.json](theme.json) 后，运行 `node build.mjs` 更新两款终端主题、Fish 高亮、Starship 预设和预览。`node build.mjs --check` 检查生成结果是否一致。

- `text` 控制正文、次要文字、说明和弱提示。`bg` 分开补全菜单、搜索匹配和选区。
- `intent` 中的危险、成功、警告、信息、强调和结构依次对应 ANSI 1–6。警告使用沙金色，亮黄与亮白分开。
- 终端背景同时用于光标下的文字和 ANSI 0，正文也用于选区文字。明亮色中的黑色复用 `text.faint`。

字体、窗口布局、透明度、按键和 Shell 行为由各工具自己配置。
