# Nebula Backdrop

Nebula Backdrop is a Claude Code mod that places an animated night sky behind the Claude Desktop window. A soft violet and pink nebula, thousands of fine stars and occasional shooting stars give the workspace depth. The sky stays behind your text.

![Rendering of the Nebula Backdrop scene: a violet and pink nebula, small stars and one shooting star](assets/preview.png)

*Rendering of the scene, without the app interface.*

![Claude Desktop with Nebula Backdrop active: the starry sky shows at the sides and behind the chat](assets/screenshot.webp)

*The mod in use in Claude Desktop.*

> **Check the cost first.** The animation uses processor time for as long as it is visible. See [Hardware cost](#hardware-cost).

## What you see

A dark sky with a faint violet and pink nebula, star dust and small white, blue and warm stars. The nebula slowly fades and returns, some stars twinkle, a few bright stars pulse, and a shooting star crosses the sky from time to time.

## What it changes in the app

At each session start, the mod sets this theme for the session:

- the `nebula` backdrop;
- a glass panel with blur 10 and opacity 0.45;
- dark mode, which overrides your color scheme.

The glass panel in the center column softens the small stars behind it. They are clearest at the sides.

The mod registers no command and no tool. Its code makes no network request, runs no process and calls no model, so it uses no tokens.

## Requirements

| System | Supported by Claude Desktop |
|---|---|
| macOS | 13 or later, Intel or Apple silicon |
| Windows | 10 or later, x64 or ARM64 |
| Linux (beta) | Ubuntu 22.04 or later, Debian 12 or later, x86_64 or arm64 |
| Other systems | No Claude Desktop app, so no backdrop |

- Claude Code **2.1.323 or later** in a local Code session. To check the version, run `/status` in the Code tab and read the **Claude Code** row.
- The terminal draws no backdrop. WSL and SSH sessions in the Desktop app do not run this mod from your computer.
- Mobile clients can get the dark mode and the glass panel without the nebula.

This mod is tested only on macOS.

## Hardware cost

One test on a Mac mini (Apple M4 Pro, 12 cores, 24 GB of memory, macOS 27.2.1), with the app idle. 100% means one full core.

| State | Busiest renderer process | GPU process | Total |
|---|---|---|---|
| Mod off | about 19% | about 14% | about 33% |
| Mod on | about 54% | about 19% | about 73% |

In this test, the mod added **about 40% of one core**. Treat the numbers as estimates. On a laptop, the battery can drain faster, the machine can get warmer and a fan can start. A slower processor needs more of its time for the same drawing.

Not measured: battery life, temperature, memory use, smoothness, older chips, Intel Macs, Windows and Linux.

### Check the cost on your computer

Open **Activity Monitor** (macOS), **Task Manager** (Windows) or **System Monitor** (Linux). Compare the processor use of the Claude processes with the mod on and off, with the app idle. Restart the app after each change.

## Install

```bash
claude plugin marketplace add miguellins/nebula-backdrop
```

```bash
claude plugin install nebula-backdrop@nebula-backdrop
```

Then restart Claude Desktop and start a new local Code session.

## Turn it off

```bash
claude plugin disable nebula-backdrop@nebula-backdrop
```

To turn it on again:

```bash
claude plugin enable nebula-backdrop@nebula-backdrop
```

Restart the app after either command.

With **Reduce motion** on in macOS, Claude Desktop does not show the backdrop. Observed on macOS only.
