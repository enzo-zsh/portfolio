# Politique & recommandations de sécurité (hébergement statique)

Ce portfolio est conçu pour fonctionner sur un hébergement statique pur (ex. GitHub Pages, Cloudflare Pages, Netlify, ou serveur Nginx/Caddy auto-hébergé) sans aucune dépendance externe côté navigateur.

## 1. Mesures intégrées dans le code

- **Aucune dépendance tierce** : ni CDN de polices, ni scripts analytiques, ni bibliothèques JavaScript externes.
- **Content Security Policy (CSP) par balise `<meta>`** sur chaque page HTML :
  `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none';`
- **Zéro script ou style inline (`unsafe-inline` proscrit)** : l'initialisation du thème s'effectue via `js/theme-init.js`.
- **Construction DOM sûre** : aucune utilisation de `innerHTML` pour injecter les données JSON ; validation systématique des schémas d'URL (`https:`, `http:`, `mailto:`, `tel:`, chemins relatifs) avant assignation.
- **Liens externes durcis** : attributs `target="_blank" rel="noopener noreferrer"`.
- **RFC 9116** : présence de `.well-known/security.txt`.

## 2. En-têtes HTTP recommandés selon l'hébergeur

### GitHub Pages
GitHub Pages impose HTTPS (avec HSTS optionnel via les paramètres du dépôt : *Enforce HTTPS*), mais ne permet pas de personnaliser les en-têtes HTTP de réponse. La CSP présente dans les balises `<meta>` assure la protection côté navigateur. Pour disposer de `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` et `Permissions-Policy`, placer Cloudflare en proxy devant GitHub Pages (Transform Rules) ou déployer sur Cloudflare Pages / Netlify / serveur personnel.

### Cloudflare Pages / Netlify
Le fichier [`_headers`](_headers) fourni à la racine du dossier `v2/` est prêt à être pris en compte automatiquement.

### Nginx (exemple pour auto-hébergement Homelab)
```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none';" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "accelerometer=(), camera=(), geolocation=(), microphone=(), payment=(), usb=()" always;
```
