# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
# Sourced by guest/distro/debian/build.sh before the final image (with
# $stage, $dl, fetch_verified, install_tree): Linux Mint's artwork (pins.sh)
# and the Xfce defaults that use it (rootfs/).
. "$guest/distro/mint/pins.sh"
mint_x=$distro_out/mint-debs
rm -rf "$mint_x"
mkdir -p "$mint_x"
while read -r path sum; do
	[ -n "$path" ] || continue
	fetch_verified "$MINT_POOL/$path" "$dl/mint/${path##*/}" "$sum"
	dpkg-deb -x "$dl/mint/${path##*/}" "$mint_x"
done <<< "$MINT_DEBS"
# Only what the defaults use: Mint-Y (light and dark, green), its icons, the wallpapers and logos.
mkdir -p "$stage/usr/share/themes" "$stage/usr/share/icons" "$stage/usr/share/backgrounds"
for t in Mint-Y Mint-Y-Dark; do cp -a "$mint_x/usr/share/themes/$t" "$stage/usr/share/themes/"; done
cp -a "$mint_x/usr/share/icons/Mint-Y" "$stage/usr/share/icons/"
cp -a "$mint_x/usr/share/backgrounds/linuxmint" "$stage/usr/share/backgrounds/"
cp -a "$mint_x/usr/share/icons/hicolor/scalable/apps/"linuxmint-logo* "$stage/usr/share/icons/hicolor/scalable/apps/"
# GTK reads the icon caches instead of walking 46000 files.
gtk-update-icon-cache -f -q "$stage/usr/share/icons/Mint-Y"
gtk-update-icon-cache -f -q "$stage/usr/share/icons/hicolor"
rm -rf "$mint_x"
install_tree "$guest/distro/mint/rootfs" "$stage"
# xfdesktop's fallback backdrop, for a monitor the defaults do not name.
for f in "$stage"/usr/share/backgrounds/xfce/xfce-shapes.svg; do
	[ -e "$f" ] && ln -sfn ../linuxmint/sele_ring_green.jpg "${f%.svg}.jpg" && ln -sfn ../linuxmint/sele_ring_green.jpg "$f"
done
echo "Linux Mint (Xfce) look on Debian $DEBIAN_VERSION" > "$stage/usr/lib/kw-flavour"
