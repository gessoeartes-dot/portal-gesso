/* Recebe os avisos do Portal e do app Tarefas mesmo com o app fechado. */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
importScripts('config.js');

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

firebase.initializeApp(self.FIREBASE_CONFIG);
firebase.messaging();   // mostra sozinho os avisos que chegam com o app fechado (o toque abre o link do aviso)

/* Toque num aviso mostrado com o app aberto: traz para a frente o app certo (Portal ou Tarefas). */
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var link = (e.notification.data && e.notification.data.link) || self.registration.scope;
  var pasta = link.split('?')[0];   // ex.: .../portal-gesso/tarefas/
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (lista) {
    var i;
    // 1º: a janela do mesmo app (Tarefas abre Tarefas; Portal abre Portal)
    for (i = 0; i < lista.length; i++) if (lista[i].url.split('?')[0] === pasta) return lista[i].focus();
    // aviso de tarefa/lembrete sem o app Tarefas aberto: abre o app no item
    if (/\/tarefas\//.test(pasta)) return self.clients.openWindow(link);
    for (i = 0; i < lista.length; i++) if (lista[i].url.indexOf(self.registration.scope) === 0) return lista[i].focus();
    return self.clients.openWindow(link);
  }));
});
