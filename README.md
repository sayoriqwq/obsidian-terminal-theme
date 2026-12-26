# Obsidian Terminal Theme

为 WezTerm 和 Ghostty 设计的暗色主题。炭黑背景配浅灰正文，光标用蓝色，警告用沙金色。可以单独使用终端主题，也可以加上 Fish 高亮和 Starship 双行提示符。

![Obsidian 的 16 个 ANSI 色位、Git 分支、命令高亮、路径下划线和重定向加粗](assets/preview.png)

图中使用 Maple Mono NF CN。下半部分是 Fish 和 Starship 的实际输出，字体由终端配置决定。

## 安装

在 macOS 或 Linux 上，使用 Node.js 18 或更高版本运行安装器，无需安装依赖。

```sh
git clone https://github.com/sayoriqwq/obsidian-terminal-theme.git
cd obsidian-terminal-theme
./install
```

默认只复制两款终端主题。按需选择文件时，在 `./install` 后列出要安装的工具。

```sh
./install ghostty
./install wezterm fish starship
./install --dry-run ghostty fish starship
```

安装器保留现有配置，跳过内容相同的文件，遇到冲突文件或软链接会停止。`--dry-run` 只显示目标路径。

**也可以直接下载文件，无需 Node.js。** 将所选文件按下表的相对路径放到 `~/.config/` 下。如果设置了 `XDG_CONFIG_HOME`，请以它为根目录。

| 工具 | 原生文件 | 启用方式 |
| --- | --- | --- |
| Ghostty | [ghostty/themes/sayoriqwq-obsidian](ghostty/themes/sayoriqwq-obsidian) | 在配置中写入 `theme = sayoriqwq-obsidian` |
| WezTerm | [wezterm/colors/sayoriqwq-obsidian.toml](wezterm/colors/sayoriqwq-obsidian.toml) | 在 Lua 配置返回前设置 `config.color_scheme = "sayoriqwq-obsidian"` |
| Fish | [fish/themes/sayoriqwq-obsidian.theme](fish/themes/sayoriqwq-obsidian.theme) | 在 Fish 中运行 `fish_config theme choose sayoriqwq-obsidian` |
| Starship | [starship/sayoriqwq-obsidian.toml](starship/sayoriqwq-obsidian.toml) | 将 `STARSHIP_CONFIG` 指向安装后的文件 |

更改主题后重新加载终端配置。卸载时先恢复原设置，再删除对应文件。

## Fish 高亮

```fish
./install fish
fish_config theme choose sayoriqwq-obsidian
```

在仓库目录输入 `cat README.md > /dev/null`，先别按回车。有效路径 `README.md` 会带下划线，重定向符号 `>` 会加粗。按 Ctrl+C 清空输入，再输入 `cat` 和一个空格，按 Tab 查看补全。

选择只对当前会话生效。要长期使用，把第二行加入 `config.fish`。主题只设置 24 项命令行高亮和 8 项补全样式。

## Starship 提示符

第一行显示目录、Git 分支、工作区变化和命令耗时，第二行显示 Python 虚拟环境和提示符。命令失败时，紫色 `❯` 会变成红色。

已安装 Starship 时，可在仓库中预览上条命令运行 5 秒后失败的效果。

```sh
env STARSHIP_CONFIG="$PWD/starship/sayoriqwq-obsidian.toml" starship prompt --cmd-duration 5000 --status 1
```

运行 `./install starship`，然后在已启用 Starship 的 Shell 中选择对应的一行。自定义了配置目录时，请换成安装器打印的路径。

```sh
# Fish
set -gx STARSHIP_CONFIG "$HOME/.config/starship/sayoriqwq-obsidian.toml"

# Zsh / Bash
export STARSHIP_CONFIG="$HOME/.config/starship/sayoriqwq-obsidian.toml"
```

要长期使用，把对应的一行写入 Shell 启动配置。移除这一行并重新打开终端即可恢复原设置。

## Nix 与 Home Manager

将仓库作为普通源码输入，在自己的 `flake.lock` 中锁定版本。

```nix
inputs.obsidian = {
  url = "github:sayoriqwq/obsidian-terminal-theme";
  flake = false;
};
```

把 `(inputs.obsidian + "/home.nix")` 加入 Home Manager 的 `modules` 或 `imports` 列表。[home.nix](home.nix) 为已启用的终端安装主题，显式指定的主题优先。

已启用 Fish 或 Starship 时，可以分别选用以下配置。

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

## 调色

直接编辑上表的原生文件即可，无需构建。两款终端共享前景、背景、光标、选区和 16 个 ANSI 色位。调整公共颜色时，请同步检查四个文件中的对应值。Fish 的十六进制颜色省略开头的 `#`。

- 普通黄 `#D4A373` 和亮黄 `#E6C280` 用于警告，和亮白 `#FFFFFF` 区分开。
- Fish 用 `#1E1E1E` 标出补全选中项，用 `#252525` 标出搜索匹配。选区沿用终端的 `#2C3E50`。
- Starship 用 `#BDBDBD` 弱化仓库外的路径前缀，用 `#64B5F6` 突出仓库内的路径。
