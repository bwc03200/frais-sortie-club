#!/usr/bin/env node
// Commandes pour piloter le moteur de calcul de l'appli. Lit ../index.html sans le modifier.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

function moteur() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1])
    .find(s => s.includes('function compute('));
  if (!src) throw new Error('Moteur de calcul introuvable dans index.html');
  const fin = src.lastIndexOf('})();');
  const code = src.slice(0, fin) +
    ';__api={compute,parts,cityEstimate,findCity,seed,setS:v=>{S=v},DEST,cityLabel,pname};\n})();';
  // Faux navigateur : tout accès à la page est ignoré.
  const faux = () => new Proxy(function () {}, {
    get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === 'forEach' ? () => {} : faux(),
    set: () => true, apply: () => faux()
  });
  const ctx = { document: faux(), window: faux(), navigator: faux(), location: faux(),
    localStorage: { getItem: () => null, setItem() {} }, setTimeout: () => 0, Intl, __api: null };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return ctx.__api;
}

const AIDE = `Usage : node cli/frais.js <commande> [--json]
  exemple              écrit une sortie d'exemple (JSON)
  calcul <sortie.json> parts, soldes et remboursements
  peage <ville>        km et péage estimés (aller simple, voiture)`;

function main() {
  const args = process.argv.slice(2), json = args.includes('--json');
  const [cmd, ...reste] = args.filter(a => a !== '--json');
  if (!cmd || cmd === 'aide') return console.log(AIDE);
  const m = moteur(), eur = c => (c / 100).toFixed(2).replace('.', ',') + ' €';
  if (cmd === 'exemple') return console.log(JSON.stringify(m.seed(), null, 2));
  if (cmd === 'peage') {
    const c = m.findCity(reste.join(' '));
    if (!c) throw new Error('Ville inconnue ou ambiguë : ' + reste.join(' '));
    const r = { ville: m.cityLabel(c), ...m.cityEstimate(c) };
    return console.log(json ? JSON.stringify(r) : `${r.ville} : ${r.km} km, péage estimé ${eur(r.c * 100)}`);
  }
  if (cmd === 'calcul') {
    if (!reste[0]) throw new Error('Fichier JSON manquant');
    const s = JSON.parse(fs.readFileSync(reste[0], 'utf8'));
    for (const k of ['trip', 'people', 'vehicles', 'expenses'])
      if (!s[k]) throw new Error('Champ manquant : ' + k);
    s.trip.mode = s.trip.mode || 'all';
    m.setS(s);
    const r = m.compute();
    if (json) return console.log(JSON.stringify(r));
    console.log('Total : ' + eur(r.total));
    r.tr.forEach(t => console.log(`${m.pname(t.from)} rembourse ${m.pname(t.to)} : ${eur(t.a)}`));
    r.warns.forEach(w => console.log('Attention : ' + w));
    return;
  }
  throw new Error('Commande inconnue : ' + cmd + '\n' + AIDE);
}
try { main(); } catch (e) { console.error(e.message); process.exit(1); }
