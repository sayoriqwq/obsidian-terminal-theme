{ config, lib, ... }:

{
  config = lib.mkMerge [
    (lib.mkIf config.programs.wezterm.enable {
      xdg.configFile."wezterm/colors/sayoriqwq-obsidian.toml".source =
        ./wezterm/colors/sayoriqwq-obsidian.toml;
      programs.wezterm.settings.color_scheme = lib.mkDefault "sayoriqwq-obsidian";
    })
    (lib.mkIf config.programs.ghostty.enable {
      xdg.configFile."ghostty/themes/sayoriqwq-obsidian".source =
        ./ghostty/themes/sayoriqwq-obsidian;
      programs.ghostty.settings.theme = lib.mkDefault "sayoriqwq-obsidian";
    })
  ];
}
