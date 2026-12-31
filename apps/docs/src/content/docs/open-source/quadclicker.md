---
title: QuadClicker
description: A fast, native, open-source auto-clicker for Windows, macOS, and Linux — by Quadstronaut.
sidebar:
  order: 2
---

QuadClicker is a fast, native, open-source auto-clicker — fully configurable, scriptable via CLI, and built as a monorepo with three separate **native** applications. No cross-platform frameworks, ever.

| Platform | Stack |
|---|---|
| Windows | C# / .NET 10 — WPF |
| macOS | Swift — SwiftUI |
| Linux | C++ — Qt6 |

Source: [github.com/Quadstronaut/QuadClicker](https://github.com/Quadstronaut/QuadClicker) · MIT licensed

---

## Platform status

| Platform | Release status | Notes |
|---|---|---|
| Windows x64 | **v0.2.3, released** | Portable zip or single EXE, no .NET install required. Also installs with Scoop |
| Linux x86_64 | **v0.2.3, released** | `.deb`, `.rpm`, AppImage and tarball, plus signed apt and dnf repositories |
| macOS (Apple Silicon) | **v0.2.3, preview** | Unsigned zip. Builds and tests in CI, never used on a physical Mac |

---

## Install

Downloads are on [GitHub Releases](https://github.com/Quadstronaut/QuadClicker/releases/latest), with a `SHA256SUMS.txt` to check them against. No QuadClicker binary is code-signed.

### Windows

With Scoop:

```powershell
scoop bucket add quadclicker https://github.com/Quadstronaut/QuadClicker
scoop install quadclicker/quadclicker
```

Or download `QuadClicker.exe` or the zip and run it. There is no installer. Minimum OS: Windows 10 22H2.

**SmartScreen note:** Windows SmartScreen may show "Windows protected your PC" on first launch. Click **More info**, then **Run anyway**. On Windows 11, Smart App Control can block unsigned apps outright. See [CODE_SIGNING.md](https://github.com/Quadstronaut/QuadClicker/blob/master/CODE_SIGNING.md).

winget and Chocolatey are not offered yet.

### Linux

```bash
sudo apt install ./quadclicker_0.2.3_amd64.deb      # Ubuntu 24.04 or newer, Debian 13
sudo dnf install ./quadclicker-0.2.3-1.x86_64.rpm   # Fedora
```

The apt and dnf repository setup, the AppImage and the extra Wayland step are in the [README](https://github.com/Quadstronaut/QuadClicker#readme). The AUR package is not published.

### macOS

Download `QuadClicker-0.2.3-macos-arm64.zip` and move `QuadClicker.app` to `/Applications`. Gatekeeper blocks the first launch: right-click the app and choose **Open**. Accessibility permission is required. Intel Macs and Homebrew are not covered.

---

## Features

### Click rate

Choose **Delay** (how long to wait between clicks) or **Frequency** (clicks per unit of time) via radio button in the GUI. The CLI accepts free-form formats on either axis:

- Delay: `100ms`, `5s`, `2min`
- Frequency: `10/s`, `10cps`, `600/min`, `600cpm`, `60/h`, `60cph`, or a bare integer (interpreted as milliseconds)
- Bounds: 1 ms ≤ delay ≤ 360 min

### Mouse button and click type

Left, Right, or Middle — with Single or Double click. A double-click counts as one click toward the rate and the stop limits.

### Location modes

- **Current cursor** — click wherever the cursor is
- **Fixed XY** — set a coordinate (`--location x,y` in CLI, or type it in the GUI)
- **Visual picker** — click anywhere on screen in the GUI to capture coordinates

On Linux Wayland, only the current cursor position works.

### Stop conditions

Stop after N clicks, after N seconds, or leave both unset for unlimited (manual stop or Ctrl+C in CLI).

### Idle detection

Set a system-idle threshold: QuadClicker waits until the system has been idle for N seconds before it starts clicking. Useful for background automation that shouldn't fire while you're actively using the machine.

### Hotkeys

Start and stop hotkeys are independently configurable, global (fire when the app is minimized), and persist with your settings.

**Platform notes:**

- **Windows** — Win32 `RegisterHotKey`; no special permissions required
- **macOS** — Requires Accessibility permission in System Settings; the macOS app has never been used on a physical Mac, so this is taken from the Swift source
- **Linux (X11)** — `XGrabKey` on X11; works on any X session
- **Linux (Wayland)** — Global hotkeys are **not supported**. Use the Start/Stop button or the system tray instead

### System tray and persistence

Windows and Linux hide to the system tray on minimize. On macOS the window goes to the Dock and the app also has a menu bar item. All settings are saved automatically on exit and restored on launch.

| Platform | Settings path |
|---|---|
| Windows | `%APPDATA%\QuadClicker\settings.json` |
| macOS | `~/Library/Application Support/QuadClicker/settings.json` |
| Linux | `~/.config/quadclicker/settings.json` |

---

## CLI quick reference

When any argument other than `--minimized`, `--no-update-check`, or `--post-update` is passed, QuadClicker runs headless with no GUI.

| Flag | Default | Description |
|---|---|---|
| `--rate <value>` | **required** | Click rate — see formats above |
| `--button <left\|right\|middle>` | `left` | Mouse button |
| `--type <single\|double>` | `single` | Click type |
| `--location <x,y>` | cursor | Fixed screen coordinate |
| `--stop-after-clicks <n>` | `0` (unlimited) | Stop after N clicks |
| `--stop-after-seconds <n>` | `0` (unlimited) | Stop after N seconds |
| `--idle-wait <n>` | `0` (disabled) | Wait for N seconds of system idle before starting |
| `--no-gui` | off | Force headless mode |
| `--no-update-check` | off | Skip the launch-time update check (Windows only) |
| `--check-update` | — | Check for an update, print the result and exit (Windows only) |
| `--minimized` | off | Launch GUI minimized to tray (not CLI mode) |
| `--version` / `-v` | — | Print version and exit |
| `--help` / `-h` | — | Print usage and exit |

Exit codes: `0` success · `1` invalid argument · `2` runtime error · `130` Ctrl+C

**Examples:**

```
# Click at cursor, 10 times per second
quadclicker --rate 10/s

# Right-click at (500,300), stop after 100 clicks
quadclicker --rate 10/s --location 500,300 --button right --stop-after-clicks 100

# Double-click every 500 ms for 30 seconds
quadclicker --rate 500ms --type double --stop-after-seconds 30

# Click once every 5 minutes, 10 times total
quadclicker --rate 5min --stop-after-clicks 10
```

Full flag table, argument parsing edge cases, and Linux differences: [wiki CLI Reference](https://github.com/Quadstronaut/QuadClicker/wiki/CLI-Reference)

---

## Full documentation

The [QuadClicker wiki](https://github.com/Quadstronaut/QuadClicker/wiki) is the canonical deep reference:

- [Installation](https://github.com/Quadstronaut/QuadClicker/wiki/Installation)
- [Usage](https://github.com/Quadstronaut/QuadClicker/wiki/Usage)
- [CLI Reference](https://github.com/Quadstronaut/QuadClicker/wiki/CLI-Reference)
- [Click Rate Formats](https://github.com/Quadstronaut/QuadClicker/wiki/Click-Rate-Formats)
- [Hotkeys and Platform Notes](https://github.com/Quadstronaut/QuadClicker/wiki/Hotkeys-and-Platform-Notes)
- [Building from Source](https://github.com/Quadstronaut/QuadClicker/wiki/Building-from-Source)
- [Troubleshooting](https://github.com/Quadstronaut/QuadClicker/wiki/Troubleshooting)

---

## License and attribution

Plain MIT licensed — no attribution clause required for redistribution.

- [github.com/Quadstronaut/QuadClicker](https://github.com/Quadstronaut/QuadClicker) — source
- [Releases](https://github.com/Quadstronaut/QuadClicker/releases/latest) — downloads
- [Wiki](https://github.com/Quadstronaut/QuadClicker/wiki) — full documentation
