// Conferência da LP 50 Pergolados (adaptada do conferir do orixas-kids / Caminho de Mesa):
// arquivos que faltam, ids duplicados, ids que os scripts usam, ícones sem desenho, fotos da galeria, TROCAR e preço à mão.
//   node conferir.cjs
const fs = require('fs');
process.chdir(__dirname);
const ARQ = process.argv[2] || 'index.html';
const h = fs.readFileSync(ARQ, 'utf8');
const semComentarios = h.replace(/<!--[\s\S]*?-->/g, '');

const refs = new Set();
for (const m of semComentarios.matchAll(/(?:src|srcset|href|data-zoom|content)="([^"]+)"/g))
  m[1].split(',').forEach(p => { const u = p.trim().split(' ')[0]; if ((u.startsWith('img/') || u.startsWith('fonts/')) && !u.includes("'")) refs.add(u); });
for (const m of semComentarios.matchAll(/url\((fonts\/[^)]+)\)/g)) refs.add(m[1]);
// imagens montadas pelo script (carrossel e galeria)
for (const m of semComentarios.matchAll(/\['(P\d\d-[12])'/g)) refs.add('img/paginas/' + m[1] + '.webp');
const ate = +(semComentarios.match(/FOTOS_ATE\s*=\s*(\d+)/) || [])[1] || 0;
for (let i = 1; i <= ate; i++) refs.add('img/fotos/P' + String(i).padStart(2, '0') + '.webp');
const falta = [...refs].filter(r => !fs.existsSync(r));
console.log('arquivos referenciados (img/fonts):', refs.size, '| faltando:', falta.length ? falta : 'nenhum');

const ids = {};
for (const m of semComentarios.matchAll(/id="([^"]+)"/g)) ids[m[1]] = (ids[m[1]] || 0) + 1;
const dup = Object.entries(ids).filter(([, v]) => v > 1);
console.log('ids duplicados:', dup.length ? dup : 'nenhum');
const precisa = ['grade', 'filtros', 'ver-todos', 'trilho-paginas', 'oferta', 'lb', 'lb-img', 'lb-leg', 'lb-area', 'lb-fechar', 'barra-fixa', 'depoimentos', 'deps-trilho', 'painel-1', 'painel-2'];
const sem = precisa.filter(i => !ids[i]);
console.log('ids que os scripts usam e sumiram:', sem.length ? sem : 'nenhum');

const usos = [...new Set([...semComentarios.matchAll(/href="#([id]-[a-z]+)"/g)].map(m => m[1]))];
const sym = [...semComentarios.matchAll(/symbol id="([id]-[a-z]+)"/g)].map(m => m[1]);
const semIco = usos.filter(u => !sym.includes(u));
console.log('ícones/desenhos sem symbol:', semIco.length ? semIco : 'nenhum');

const projetos = (semComentarios.match(/^\s*\[\d+,'/gm) || []).length;
console.log('projetos na galeria:', projetos, projetos === 50 ? '' : '(ATENÇÃO: a página promete 50)', '| com foto:', ate);

console.log('\nAinda com TROCAR (não vender assim):');
semComentarios.split(/\r?\n/).forEach((l, i) => { if (/TROCAR/.test(l)) console.log('  linha ' + (i + 1) + ': ' + l.trim().slice(0, 110)); });
const ck = (h.match(/window\.CHECKOUT_URL\s*=\s*'([^']*)'/) || [])[1];
console.log('checkout:', ck, /^https?:/.test(ck) ? 'ok' : '(AINDA SEM LINK: o botão avisa em vez de ir)');

const preco = (h.match(/window\.PRECO\s*=\s*'([^']+)'/) || [])[1];
const fixos = semComentarios.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<span data-preco>[^<]*<\/span>/g, '').match(new RegExp(String(preco).replace(',', '\\,'), 'g')) || [];
console.log('\npreço no topo:', preco, '| marcações data-preco:', (h.match(/data-preco\b/g) || []).length, '| preço da oferta escrito à mão:', fixos.length || 'nenhum');
console.log('seletor do back redirect (pay.wiapy.com):', /a\[href\*="pay\.wiapy\.com"\]/.test(h) ? 'ok' : 'FALTA');
