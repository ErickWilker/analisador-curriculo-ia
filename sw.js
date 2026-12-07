"use strict";

/* Service Worker — Analisador de Currículo IA
   Faz cache de todos os arquivos do app na instalação para
   o PWA funcionar 100% offline depois da primeira visita. */

var CACHE_NAME = "analisador-curriculo-ia-v1";

var ARQUIVOS_DO_APP = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "manifest.json",
  "icon-192.png",
  "icon-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(ARQUIVOS_DO_APP); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (nomes) {
      return Promise.all(
        nomes.map(function (nome) {
          if (nome !== CACHE_NAME) return caches.delete(nome);
          return Promise.resolve();
        })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

/* Cache-first: responde do cache (offline) e, se não houver,
   busca na rede e guarda uma cópia para as próximas visitas. */
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (emCache) {
      if (emCache) return emCache;
      return fetch(event.request).then(function (resposta) {
        if (resposta && resposta.ok) {
          var copia = resposta.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, copia);
          });
        }
        return resposta;
      }).catch(function () {
        return caches.match("index.html");
      });
    })
  );
});
