#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
# The Mint image: vendor/build/distro/mint.erofs. Linux Mint itself is
# built for x86-64 only, so this is the Debian image (guest/distro/debian,
# the same trixie arm64 tree; Mint's LMDE is Debian too) with the Xfce
# desktop, Firefox and a few apps baked in (no install on first start), and
# Linux Mint's own themes, icons and wallpapers set as the defaults
# (hook.sh): the look of Linux Mint Xfce. /usr/lib/kw-distro stays
# "debian", so the page's apps install as on Debian.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
export KW_DEBIAN_IMAGE=mint KW_DEBIAN_HOOK="$here/hook.sh" KW_DEBIAN_INSTALL_TIMEOUT=5400 KW_DEBIAN_INSTALL_MEM=4096
export KW_DEBIAN_EXTRA_PACKAGES="xwayland x11-xserver-utils libdecor-0-plugin-1-cairo xfce4-session xfwm4 xfce4-panel
 xfdesktop4 xfce4-settings xfce4-terminal thunar dbus-x11 librsvg2-common fonts-dejavu-core xfce4-whiskermenu-plugin
 xfce4-notifyd mousepad ristretto galculator xfce4-taskmanager firefox-esr libarchive-tools"
KW_DEBIAN_EXTRA_PACKAGES=$(echo $KW_DEBIAN_EXTRA_PACKAGES)
exec "$here/../debian/build.sh"
