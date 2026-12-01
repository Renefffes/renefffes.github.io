// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// After `NITRO_PRESET=static vite build`: makes .output/public a site for
// GitHub Pages, which sends no isolation headers (public/coi-sw.js adds
// them) and takes no file over 100 MB. Each image in distros/ becomes parts
// of at most 64 MiB (<file>.<n>), listed with its size and ETag in
// distros/parts.json, which coi-sw.js answers the page's Range requests
// from; Nitro's precompressed copies go. Usage: node scripts/gh-pages.ts [OUTPUT-PUBLIC-DIR]
import { createReadStream, createWriteStream } from "node:fs";
import { readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";

const PART = 64 * 1048576;
const pub = path.resolve(process.argv[2] ?? path.join(import.meta.dirname, "../.output/public"));
const dir = path.join(pub, "distros");
const files: Record<string, { size: number; etag: string; parts: { file: string; size: number }[] }> = {};
for (const name of (await readdir(dir).catch(() => [])).filter((n) => /\.(?:erofs|ext4)$/.test(n))) {
	const file = path.join(dir, name);
	const size = (await stat(file)).size;
	const hash = /-([0-9a-f]{16})\.[a-z0-9]+$/.exec(name)?.[1] ?? String((await stat(file)).mtimeMs);
	const parts = [];
	for (let off = 0, n = 0; off < size; off += PART, n++) {
		const part = { file: `${name}.${n}`, size: Math.min(PART, size - off) };
		await pipeline(createReadStream(file, { start: off, end: off + part.size - 1 }), createWriteStream(path.join(dir, part.file)));
		parts.push(part);
	}
	await rm(file);
	files[name] = { size, etag: `"${hash}-${size}"`, parts };
	console.log(`[gh-pages] ${name}: ${(size / 1048576).toFixed(1)} MiB in ${parts.length} part(s)`);
}
await writeFile(path.join(dir, "parts.json"), `${JSON.stringify({ files }, null, "\t")}\n`);
await writeFile(path.join(pub, ".nojekyll"), "");
// Nitro's precompressed copies (.br, .gz, .zst): Pages compresses by itself and never serves them.
for (const e of await readdir(pub, { recursive: true, withFileTypes: true }))
	if (e.isFile() && /\.(?:br|gz|zst)$/.test(e.name) && !/\.wasm\.gz$/.test(e.name)) await rm(path.join(e.parentPath, e.name));
