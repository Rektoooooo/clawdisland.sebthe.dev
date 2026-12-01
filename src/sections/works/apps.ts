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

/** Where Claude Code can run that a jump was tested in; the scene draws each one's window. */
export type AppId = "terminal" | "iterm2" | "ghostty" | "tmux" | "claude" | "warp";

/**
 * Where a click on a session (or ⌃G ↩) lands, per app: the README's "Works with" table. Only what was
 * tested on real installs is listed here; Warp lands on the app only. The icons are each vendor's own
 * (the macOS app icon, or the official logo), sized to one icon grid.
 */
export const APPS: { id: AppId; name: string; short: string; lands: string; icon: string; exact: boolean }[] = [
  { id: "terminal", name: "Terminal", short: "Terminal", lands: "its exact tab", icon: terminal, exact: true },
  { id: "iterm2", name: "iTerm2", short: "iTerm2", lands: "its exact tab or split", icon: iterm2, exact: true },
  {
    id: "ghostty",
    name: "Ghostty 1.3 or later",
    short: "Ghostty",
    lands: "its exact tab or split",
    icon: ghostty,
    exact: true,
  },
  {
    id: "tmux",
    name: "tmux, inside any of those",
    short: "tmux",
    lands: "its tmux window and pane, then the tab showing that tmux",
    icon: tmux,
    exact: true,
  },
  {
    id: "claude",
    name: "The Claude desktop app",
    short: "Claude",
    lands: "the session itself (with Accessibility on)",
    icon: claude,
    exact: true,
  },
  {
    id: "warp",
    name: "Warp",
    short: "Warp",
    lands: "Warp comes forward (Warp can't be told which tab)",
    icon: warp,
    exact: false,
  },
];

/** Not tested yet: a click is expected to bring the app forward, nothing more. */
export const OTHERS = {
  name: "Other terminals and editors",
  also: "VS Code, Cursor, Zed, JetBrains IDEs, kitty, WezTerm, Alacritty…",
  lands: "expected to bring that app forward",
  icons: [
    { name: "VS Code", icon: vscode },
    { name: "Cursor", icon: cursor },
    { name: "Zed", icon: zed },
    { name: "JetBrains IDEs", icon: jetbrains },
    { name: "kitty", icon: kitty },
    { name: "WezTerm", icon: wezterm },
    { name: "Alacritty", icon: alacritty },
  ],
};
