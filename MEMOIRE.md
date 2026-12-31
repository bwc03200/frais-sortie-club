# Mémoire du projet

Un fait par ligne, avec sa preuve. `node cli/memoire.cjs verif` signale les faits périmés.
Ajouter un fait à chaque décision, bug corrigé ou leçon apprise.

- Toute l'application tient dans index.html, les données restent sur le téléphone [[index.html :: localStorage.setItem(KEY]]
- Changer la clé de stockage ferait perdre les sorties déjà saisies [[index.html :: var KEY='frais-sortie-club-v2']]
- Le service worker essaie le réseau d'abord, puis le cache [[sw.js :: e.respondWith(fetch(e.request)]]
