import terminal from "../../assets/apps/terminal.webp";
import iterm2 from "../../assets/apps/iterm2.webp";
import ghostty from "../../assets/apps/ghostty.webp";
import tmux from "../../assets/apps/tmux.webp";
import claude from "../../assets/apps/claude.webp";
import warp from "../../assets/apps/warp.webp";
import vscode from "../../assets/apps/vscode.webp";
import cursor from "../../assets/apps/cursor.webp";
import zed from "../../assets/apps/zed.webp";
import jetbrains from "../../assets/apps/jetbrains.webp";
import kitty from "../../assets/apps/kitty.webp";
import wezterm from "../../assets/apps/wezterm.webp";
import alacritty from "../../assets/apps/alacritty.webp";

/**
 * An app Claude Code runs in, and where a click on its session (or ⌃G ↩) lands: the README's "Works
 * with" table. `exact`: the click opens the session itself (its tab, split, pane or terminal);
 * otherwise the app comes forward. The icons are each vendor's own (the macOS app icon, or the
 * official logo), sized to one icon grid.
 */
export type App = {
  id: string;
  name: string;
  lands: string;
  icon: string;
  exact: boolean;
  /** The logo's own colour (read from the icon; a light gray for the gray ones): the glow under it. */
  glow: string;
};

export const APPS: App[] = [
  { id: "terminal", name: "Terminal", lands: "its exact tab", icon: terminal, exact: true, glow: "#c8c8d0" },
  { id: "iterm2", name: "iTerm2", lands: "its exact tab or split", icon: iterm2, exact: true, glow: "#22c935" },
  {
    id: "ghostty",
    name: "Ghostty",
    lands: "its exact tab or split (1.3 or later)",
    icon: ghostty,
    exact: true,
    glow: "#3a55f5",
  },
  {
    id: "tmux",
    name: "tmux",
    lands: "its window and pane, then the tab showing it",
    icon: tmux,
    exact: true,
    glow: "#2fd133",
  },
  // The switch in Settings › Integrations › Editors installs the companion extension.
  {
    id: "vscode",
    name: "VS Code",
    lands: "its exact window and terminal, once switched on in Settings",
    icon: vscode,
    exact: true,
    glow: "#1fa0f0",
  },
  {
    id: "claude",
    name: "Claude app",
    lands: "the session itself (with Accessibility on)",
    icon: claude,
    exact: true,
    glow: "#e56945",
  },
  {
    id: "warp",
    name: "Warp",
    lands: "comes forward (it can't be told which tab)",
    icon: warp,
    exact: false,
    glow: "#d9d9de",
  },
  { id: "cursor", name: "Cursor", lands: "comes forward", icon: cursor, exact: false, glow: "#b8b8c0" },
  { id: "zed", name: "Zed", lands: "comes forward", icon: zed, exact: false, glow: "#b8b8c0" },
  { id: "jetbrains", name: "JetBrains IDEs", lands: "come forward", icon: jetbrains, exact: false, glow: "#f92856" },
  { id: "kitty", name: "kitty", lands: "comes forward", icon: kitty, exact: false, glow: "#c27a45" },
  { id: "wezterm", name: "WezTerm", lands: "comes forward", icon: wezterm, exact: false, glow: "#6b68ff" },
  { id: "alacritty", name: "Alacritty", lands: "comes forward", icon: alacritty, exact: false, glow: "#f0702a" },
];
