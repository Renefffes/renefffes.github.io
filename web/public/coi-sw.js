// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// For static hosts that cannot send headers (GitHub Pages): a service worker
// at scope / (registered by /coi.js) that
//   - adds the cross-origin isolation headers (COOP/COEP, CORP) to the
//     page's own responses, so the page gets SharedArrayBuffer, worker mode
//     and several CPUs as it does behind the Node server, and
//   - answers /distros/<file> from its parts (scripts/gh-pages.ts splits each
//     image into files of at most 64 MiB, listed in /distros/parts.json),
//     one Range request at a time as server/range.ts would: 206 with
//     Content-Range, one strong ETag per image, 416 past the end.
// /vm/ stays vm-sw.js's (the more specific scope wins).
const PARTS = "/distros/parts.json";
let parts = null;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
	const r = e.request;
	const u = new URL(r.url);
	if (u.origin !== self.location.origin || u.pathname.startsWith("/vm/")) return;
	if (r.cache === "only-if-cached" && r.mode !== "same-origin") return;
	if (u.pathname.startsWith("/distros/") && u.pathname !== PARTS) e.respondWith(image(r, u.pathname.slice("/distros/".length)));
	else e.respondWith(fetch(r).then(isolate));
});

function isolate(res) {
	if (res.status === 0 || res.type === "opaqueredirect") return res;
	const h = new Headers(res.headers);
	h.set("cross-origin-opener-policy", "same-origin");
	h.set("cross-origin-embedder-policy", "require-corp");
	h.set("cross-origin-resource-policy", "same-origin");
	return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

function list(fresh) {
	if (fresh) parts = null;
	parts ??= fetch(PARTS, { cache: "no-store" }).then((r) => (r.ok ? r.json() : { files: {} })).catch(() => { parts = null; return { files: {} }; });
	return parts;
}

async function image(r, name) {
	// A new image (a newer deploy than the list held) re-reads the list.
	const f = (await list()).files[name] ?? (await list(true)).files[name];
	if (!f) return fetch(r).then(isolate);
	const head = {
		"accept-ranges": "bytes", etag: f.etag, "content-type": "application/octet-stream",
		"cache-control": "public, max-age=31536000, immutable", "cross-origin-resource-policy": "same-origin",
	};
	let start = 0, end = f.size - 1, status = 200;
	const m = /^bytes=(\d*)-(\d*)$/.exec(r.headers.get("range") ?? "");
	if (m && (m[1] || m[2])) {
		if (m[1]) { start = +m[1]; if (m[2]) end = Math.min(+m[2], f.size - 1); }
		else start = Math.max(0, f.size - +m[2]);
		if (start >= f.size || start > end) return new Response(null, { status: 416, headers: { ...head, "content-range": `bytes */${f.size}` } });
		status = 206;
		head["content-range"] = `bytes ${start}-${end}/${f.size}`;
	}
	head["content-length"] = String(end - start + 1);
	if (r.method === "HEAD") return new Response(null, { status, headers: head });
	const cache = r.cache === "only-if-cached" || r.cache === "no-store" ? "default" : r.cache;
	const pieces = [];
	for (let i = 0, off = 0; i < f.parts.length && off <= end; off += f.parts[i].size, i++) {
		const a = Math.max(start, off), b = Math.min(end, off + f.parts[i].size - 1);
		if (a <= b) pieces.push({ url: `/distros/${f.parts[i].file}`, a: a - off, b: b - off });
	}
	const reads = pieces.map((p) => () => fetch(p.url, { cache, headers: { range: `bytes=${p.a}-${p.b}` } }).then((res) => {
		if (res.status === 206) return res;
		if (res.ok && p.a === 0) return res;
		throw new Error(`${p.url}: HTTP ${res.status}`);
	}));
	if (reads.length === 1) {
		const res = await reads[0]();
		return new Response(res.body, { status, headers: head });
	}
	let i = 0, reader = null;
	return new Response(new ReadableStream({
		async pull(c) {
			for (;;) {
				if (!reader) {
					if (i >= reads.length) return c.close();
					reader = (await reads[i++]()).body.getReader();
				}
				const { done, value } = await reader.read();
				if (!done) return c.enqueue(value);
				reader = null;
			}
		},
	}), { status, headers: head });
}
