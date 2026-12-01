// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// Loaded first by index.html. Where the server sends no isolation headers
// (GitHub Pages), register /coi-sw.js, which adds them, and load the page
// again once it controls it (once per tab: a browser without service
// workers keeps the page as it is, not isolated).
(function () {
	if (self.crossOriginIsolated || !self.isSecureContext || !("serviceWorker" in navigator)) return;
	var key = "kw-coi-reload";
	navigator.serviceWorker.register("/coi-sw.js", { scope: "/", updateViaCache: "none" }).then(function (r) {
		if (navigator.serviceWorker.controller) {
			if (sessionStorage.getItem(key)) return;
			sessionStorage.setItem(key, "1");
			location.reload();
			return;
		}
		navigator.serviceWorker.addEventListener("controllerchange", function () {
			if (sessionStorage.getItem(key)) return;
			sessionStorage.setItem(key, "1");
			location.reload();
		});
	}).catch(function () {});
})();
