# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
# Pinned inputs of the Mint image (build.sh), sourced: Debian's (the same
# tree and package lists), plus Linux Mint's artwork, which is
# architecture-independent (Architecture: all) and so works on arm64.
. "$(dirname "${BASH_SOURCE[0]}")/../debian/pins.sh"
MINT_VERSION=22
MINT_POOL=http://packages.linuxmint.com/pool/main/m
MINT_DEBS="
mint-themes/mint-themes_2.4.6_all.deb 26e566e075f98916159cb67d3744074dd7a493f8b93b1359a32e548e98a8e7ec
mint-y-icons/mint-y-icons_1.9.8_all.deb 0cb0807511b99a735d7a005c957d519e22745747901d98a5298581498cdeab9e
mint-artwork/mint-artwork_1.9.9_all.deb a13c2dbef958b66472af887d47874b14512320f5f121a5939bf554c4de1082f4
"
