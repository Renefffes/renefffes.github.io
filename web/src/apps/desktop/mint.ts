// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// Linux Mint: the Mint image's desktop (guest/distro/mint: Debian with Xfce,
// Firefox and Linux Mint's Mint-Y themes, icons and wallpapers baked in, so
// nothing to install), on an X screen in a window on the page (Xwayland
// rootful, like xfce.ts). The image's /etc/xdg holds its defaults (theme,
// panel with the Whisker menu at the bottom, wallpaper); setup.sh only gives
// a new home the panel, as xfce.ts does. On Debian it installs the same
// packages first, without Mint's artwork. boot.ts starts it once the Mint
// image is up (launcher.ts mintDesktopFromUrl; ?desktop=0: not).
import type { TerminalApp } from "../types.ts";
import { XWL_PREP, XWL_ROOTFUL_PACKAGES, XWL_SH } from "../xwl.ts";

export default {
	id: "mint",
	title: "Linux Mint",
	desc: "The Linux Mint (Xfce) desktop, ready at once on the Mint image",
	// Linux Mint's logo, an "m" in an open frame (crafted).
	icon: { svg: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h4v9a5 5 0 0 0 5 5h4a5 5 0 0 0 5-5V9.5a3.5 3.5 0 0 0-7 0V14M14 9.5a3.5 3.5 0 0 0-7 0"/></g>' },
	colors: ["#87cf3e", "#2f6b1f"],
	needs: { wayland: true },
	packages: {
		debian: [...XWL_ROOTFUL_PACKAGES, "xfce4-session", "xfwm4", "xfce4-panel", "xfdesktop4", "xfce4-settings",
			"xfce4-terminal", "thunar", "dbus-x11", "librsvg2-common", "fonts-dejavu-core", "xfce4-whiskermenu-plugin"],
	},
	files: {
		"xwl.sh": { content: XWL_SH, mode: 0o755 },
		"setup.sh": {
			mode: 0o755,
			content: "#!/bin/sh\n" +
				"d=$HOME/.config/xfce4/xfconf/xfce-perchannel-xml\n" +
				"mkdir -p \"$d\"\n" +
				"[ -f \"$d/xfce4-panel.xml\" ] || cp /etc/xdg/xfce4/panel/default.xml \"$d/xfce4-panel.xml\"\n",
		},
	},
	commands: [XWL_PREP, "./setup.sh", "XWL_ROOTFUL=1 XDG_CURRENT_DESKTOP=XFCE ./xwl.sh -g 1280x720 dbus-run-session -- xfce4-session"],
} satisfies TerminalApp;
