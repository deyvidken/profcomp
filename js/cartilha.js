/* Motor da cartilha: monta as páginas a partir de js/conteudo.js e cuida dos recursos interativos. */
(() => {
'use strict';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const urlOk = u => /^(https?:|mailto:|#|\.{0,2}\/|[\w-]+[\w\-\/.]*$)/i.test(u) && !/^javascript/i.test(u);
const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => urlOk(u) ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : t).replace(/\n/g, '<br>');
const limpo = s => String(s ?? '').replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const guarda = { ler(k, p) { try { return JSON.parse(localStorage.getItem('trilha:' + k)) ?? p } catch { return p } }, por(k, v) { try { localStorage.setItem('trilha:' + k, JSON.stringify(v)); return true } catch { return false } }, tirar(k) { try { localStorage.removeItem('trilha:' + k) } catch { } } };
const n1 = v => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 1 });

const App = window.App = { fmt, doc: window.CONTEUDO, editando: false, i: 0, guarda, esc, limpo, $, $$ };
const D = () => App.doc.dados;
let lista = [], modo = 'livro', escala = 1, querLeitura = false;

const claro = hex => { const n = parseInt(hex.slice(1), 16), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }; return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255) > .36 };
const modulo = id => App.doc.modulos.find(m => m.id === id) || App.doc.modulos[0];
const corVars = m => { const c = claro(m.cor); return `--mod:${esc(m.cor)};--mod-sobre:${c ? '#0A2F29' : '#fff'};--mod-txt:${c ? '#0A2F29' : esc(m.cor)}` };
const abaVars = m => `--c:${esc(m.cor)};--s:${claro(m.cor) ? '#0A2F29' : '#fff'}`;

function montarLista() {
  lista = [];
  App.doc.paginas.forEach((p, k) => {
    if (p.oculta && !App.editando) return;
    if (p.modelo === 'atividades') D().atividades.forEach((a, j) => { if (!a.oculta || App.editando) lista.push({ id: a.id, modulo: p.modulo, modelo: 'atividade', titulo: a.titulo, at: a, caminho: `dados.atividades.${j}` }) });
    else lista.push({ ...p, caminho: `paginas.${k}`, k });
  });
  return lista;
}
App.lista = () => lista;

/* ---------- blocos ---------- */
const t = (cam, txt, tag = 'span', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-t="${cam}">${fmt(txt)}</${tag}>`;
const arte = (o, alt) => o.arquivo ? `<img src="${esc(o.arquivo)}" alt="${esc(o.descricao || alt || '')}">` : ILUS.desenhar(o.ilustracao);
const BL = {
  texto: (b, c) => t(c + '.texto', b.texto, 'p'),
  subtitulo: (b, c) => t(c + '.texto', b.texto, 'h3'),
  fonte: (b, c) => `<p class="fonte">Fonte: ${t(c + '.texto', b.texto)}</p>`,
  lista: (b, c) => `<ul class="lista">${b.itens.map((x, i) => `<li>${t(`${c}.itens.${i}`, x)}</li>`).join('')}</ul>`,
  passos: (b, c) => `<ol class="passos">${b.itens.map((x, i) => `<li>${t(`${c}.itens.${i}.titulo`, x.titulo, 'b', 't')}${t(`${c}.itens.${i}.texto`, x.texto)}</li>`).join('')}</ol>`,
  quadro: (b, c) => `<div class="quadro">${t(c + '.titulo', b.titulo, 'h3')}${t(c + '.texto', b.texto, 'p')}</div>`,
  tabela: (b, c) => `<div class="rolar"><table><thead><tr>${b.colunas.map((x, i) => `<th>${t(`${c}.colunas.${i}`, x)}</th>`).join('')}</tr></thead><tbody>${b.linhas.map((l, i) => `<tr>${l.map((x, j) => `<td>${t(`${c}.linhas.${i}.${j}`, x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  barras: (b, c) => `<div class="barras">${t(c + '.titulo', b.titulo, 'h3')}${b.itens.map((x, i) => `<div class="b">${t(`${c}.itens.${i}.rotulo`, x.rotulo)}<strong>${esc(x.valor)}${esc(b.unidade)}</strong><i style="--v:${Math.max(0, Math.min(100, x.valor / (b.maximo || 100) * 100))}%"></i></div>`).join('')}</div>`,
  cartoes: (b, c) => `<div class="cartoes">${b.itens.map((x, i) => { const tg = x.destino && !App.editando ? 'button' : 'div'; return `<${tg} class="cartao" ${x.destino ? `data-ir="${esc(x.destino)}"` : ''}>${t(`${c}.itens.${i}.titulo`, x.titulo, 'b')}${t(`${c}.itens.${i}.texto`, x.texto)}</${tg}>` }).join('')}</div>`,
  botoes: (b) => `<div class="botoes">${b.itens.map(x => /^https?:/.test(x.destino) ? `<a class="bt" href="${esc(x.destino)}" target="_blank" rel="noopener">${esc(x.rotulo)}</a>` : `<button class="bt" data-ir="${esc(x.destino)}">${esc(x.rotulo)}</button>`).join('')}</div>`,
  imagem: (b, c) => `<figure class="figura" ${b.altura ? `style="--alt:${+b.altura}px"` : ""}>${arte(b)}${b.legenda || App.editando ? `<figcaption>${t(c + '.legenda', b.legenda || (App.editando ? 'Legenda' : ''))}</figcaption>` : ''}</figure>`,
  video: (b, c) => `<div class="quadro">${t(c + '.titulo', b.titulo, 'h3')}<p>${urlOk(b.endereco || '') && b.endereco ? `<a href="${esc(b.endereco)}" target="_blank" rel="noopener">Assistir ao vídeo</a>` : 'Informe o endereço do vídeo no painel.'}</p></div>`,
  interativo: (b, c) => `<div data-recurso="${esc(b.recurso)}"></div>`
};
App.blocos = BL;

function montar(p, num) {
  const el = document.createElement('section'), m = modulo(p.modulo), cf = App.doc.config;
  el.className = 'pagina'; el.dataset.id = p.id; el.setAttribute('aria-label', limpo(p.titulo)); el.style.cssText = corVars(m);
  const pe = `<div class="rodape"><span>${esc(m.nome)}${p.oculta || p.at?.oculta ? ' (página oculta)' : ''}</span><b>${num + 1}</b></div>`;
  if (p.modelo === 'capa') {
    el.classList.add('cheia', 'capa'); el.style.setProperty('--capa', App.doc.tema.capa);
    el.innerHTML = (p.arquivo ? `<img src="${esc(p.arquivo)}" alt="">` : ILUS.desenhar('capa')) + `<div class="txt">${t('config.titulo', cf.titulo, 'h1')}${t('config.subtitulo', cf.subtitulo, 'p')}<button class="bt" data-acao="proxima">Abrir a cartilha</button></div><div class="pe">${esc(cf.autor)}. ${esc(cf.versao)}</div>`;
  } else if (p.modelo === 'abertura') {
    el.classList.add('cheia', 'abertura');
    el.innerHTML = `<div class="txt"><p class="nome">${esc(m.nome)}</p>${t(p.caminho + '.titulo', p.titulo, 'h2')}<ul>${p.blocos.map((x, i) => `<li>${t(`${p.caminho}.blocos.${i}`, x)}</li>`).join('')}</ul></div><div class="arte">${arte(p)}</div>`;
  } else if (p.modelo === 'contracapa') {
    el.classList.add('cheia', 'contracapa'); el.style.setProperty('--capa', App.doc.tema.capa);
    el.innerHTML = `<div class="txt">${t(p.caminho + '.titulo', p.titulo, 'h2')}${p.blocos.map((x, i) => t(`${p.caminho}.blocos.${i}`, x, 'p')).join('')}</div><div class="arte">${ILUS.desenhar('contracapa')}</div>`;
  } else if (p.modelo === 'atividade') {
    const a = p.at, c = p.caminho; el.classList.add('atividade');
    el.innerHTML = `<div class="miolo"><div class="topo"><div>${t(c + '.titulo', a.titulo, 'h2')}<p class="meta"><strong>${esc(a.nivel)}</strong>, ${esc(a.tempo)}, ${esc(a.etapa.charAt(0).toLowerCase() + a.etapa.slice(1))}<br>${esc(a.eixo)}: <strong>${esc(a.habilidades)}</strong><br>Na forma transversal: ${esc(a.transversal)}</p></div>${arte(a)}</div>
      ${t(c + '.objetivo', a.objetivo, 'p')}<ol class="passos">${a.passos.map((x, i) => `<li>${t(`${c}.passos.${i}`, x)}</li>`).join('')}</ol>
      <div class="duo"><div class="quadro"><h3>Com poucas máquinas</h3>${t(c + '.poucas', a.poucas, 'p')}</div><div class="quadro"><h3>Como saber se aprendeu</h3>${t(c + '.avaliar', a.avaliar, 'p')}</div></div>
      <div class="botoes"><button class="bt cheio" data-ficha="${esc(a.id)}">Ficha do estudante</button><button class="bt" data-plano="${esc(a.id)}">Copiar plano de aula</button></div></div>${pe}`;
  } else {
    if (p.denso) el.classList.add('denso');
    el.innerHTML = `<div class="miolo">${t(p.caminho + '.titulo', p.titulo, 'h2')}${p.blocos.map((b, i) => (BL[b.tipo] || (() => ''))(b, `${p.caminho}.blocos.${i}`)).join('')}</div>${pe}`;
    $$('[data-recurso]', el).forEach(x => RC[x.dataset.recurso]?.(x));
  }
  if (App.editando) $$('[data-t]', el).forEach(x => { x.contentEditable = 'true'; x.spellcheck = true });
  return el;
}

/* ---------- navegação ---------- */
const livro = $('#livro'), moldura = $('#moldura');
const par = i => i === 0 ? [null, 0] : i % 2 ? [i, i + 1 < lista.length ? i + 1 : null] : [i - 1, i];
const vazia = () => { const e = document.createElement('div'); e.className = 'pagina vazia'; return e };
const faz = (i, lado) => { if (i == null) return vazia(); const e = montar(lista[i], i); e.classList.add(lado); return e };

function desenhar() {
  livro.replaceChildren();
  if (modo === 'livro') { const [a, b] = par(App.i); livro.append(faz(a, 'esq'), faz(b, 'dir')) }
  else livro.append(montar(lista[App.i], App.i));
  moldurar(); barra();
  if (App.editando) $$('.miolo', livro).forEach(m => m.parentNode.classList.toggle('estouro', m.scrollHeight > m.clientHeight + 3));
}
App.desenhar = desenhar;
function ajustar() {
  const peq = matchMedia(`(max-width:${App.editando ? 1180 : 899}px)`).matches;
  const novo = querLeitura || peq ? 'leitura' : 'livro', mudou = novo !== modo; modo = novo;
  document.body.classList.toggle('modo-livro', modo === 'livro'); document.body.classList.toggle('modo-leitura', modo === 'leitura');
  $('[data-acao=modo]').setAttribute('aria-pressed', querLeitura);
  if (mudou || !livro.children.length) desenhar(); else moldurar();
}
function moldurar() {
  if (modo === 'leitura') { $('#abas').style.transform = ''; moldura.style.width = moldura.style.height = ''; escala = 1; livro.style.transform = ''; return }
  const p = $('#palco'), w = p.clientWidth - 108 - 60, h = p.clientHeight - 14;
  escala = Math.min(w / 1440, h / 740); livro.style.transform = `scale(${escala})`;
  moldura.style.width = 1440 * escala + 'px'; moldura.style.height = 740 * escala + 'px'; $('#abas').style.transform = `scale(${Math.min(1, (740 * escala - 30) / 600)})`;
}
function barra() {
  const p = lista[App.i], ms = App.doc.modulos, at = par(App.i).filter(x => x != null).map(x => x + 1);
  const pr = par(App.i); moldura.classList.toggle('so-capa', modo === 'livro' && pr[0] == null); moldura.classList.toggle('so-fim', modo === 'livro' && pr[1] == null);
  $('.marca').textContent = App.doc.config.titulo; document.title = App.i ? `${limpo(p.titulo)} | ${App.doc.config.titulo}` : App.doc.config.titulo;
  $('#contador').textContent = modo === 'livro' && at.length > 1 ? `${at[0]} e ${at[1]} de ${lista.length}` : `${App.i + 1} de ${lista.length}`;
  const ini = ms.map(m => lista.findIndex(x => x.modulo === m.id));
  $('#abas').innerHTML = ms.map((m, j) => ini[j] < 0 ? '' : `<button style="${abaVars(m)}" data-n="${ini[j]}" aria-current="${m.id === p.modulo}">${esc(m.aba)}</button>`).join('');
  $('#trilho').innerHTML = `<i style="width:${App.i / (lista.length - 1) * 100}%"></i>` + ms.map((m, j) => ini[j] < 0 ? '' : `<button style="left:${ini[j] / (lista.length - 1) * 100}%" class="${ini[j] <= App.i ? 'feito' : ''} ${m.id === p.modulo ? 'aqui' : ''}" data-n="${ini[j]}" title="${esc(m.nome)}" aria-label="${esc(m.nome)}"></button>`).join('');
  $('.virar.ant').disabled = App.i === 0; $('.virar.prox').disabled = (modo === 'livro' ? Math.max(...at) : App.i + 1) >= lista.length;
  if (modo === 'leitura') $('#abas [aria-current=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
let virando = false;
function ir(n, semHash) {
  n = Math.max(0, Math.min(lista.length - 1, n)); if (virando) return;
  const antes = App.i, pa = par(antes), pn = par(n);
  App.i = n;
  if (!semHash) try { history.replaceState(null, '', '#' + lista[n].id) } catch { }
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (modo !== 'livro' || calmo || pa[1] === pn[1] && pa[0] === pn[0] || App.editando) { desenhar(); App.aoNavegar?.(); return }
  const frente = n > antes, folha = document.createElement('div'), f1 = document.createElement('div'), f2 = document.createElement('div');
  folha.className = 'folha'; folha.append(f1, f2);
  if (frente) { f1.append(faz(pa[1], 'dir')); f2.append(faz(pn[0], 'esq')); livro.replaceChildren(faz(pa[0], 'esq'), faz(pn[1], 'dir'), folha) }
  else { f1.append(faz(pn[1], 'dir')); f2.append(faz(pa[0], 'esq')); folha.style.transform = 'rotateY(-180deg)'; livro.replaceChildren(faz(pn[0], 'esq'), faz(pa[1], 'dir'), folha) }
  virando = true; folha.offsetWidth; barra();
  requestAnimationFrame(() => { folha.style.transform = frente ? 'rotateY(-180deg)' : 'rotateY(0deg)' });
  setTimeout(() => { virando = false; desenhar() }, 660);
}
App.ir = ir;
const irId = id => { if (id === '#imprimir-papel') return folhaPapel(); const n = lista.findIndex(p => p.id === String(id).replace(/^#/, '')); if (n >= 0) ir(n); return n >= 0 };
App.irId = irId;
const passo = d => { if (modo === 'leitura') return ir(App.i + d); const [a, b] = par(App.i); ir(d > 0 ? Math.max(a ?? 0, b ?? 0) + 1 : (a ?? 1) - 1) };

/* ---------- avisos, janelas, cópia e impressão ---------- */
let tempo; const aviso = App.aviso = x => { const a = $('#aviso'); a.textContent = x; a.classList.add('on'); clearTimeout(tempo); tempo = setTimeout(() => a.classList.remove('on'), 3200) };
const janela = App.janela = h => { const j = $('#janela'); j.innerHTML = `<div class="jan"><button class="fechar" data-fechar>Fechar</button>${h}</div>`; if (!j.open) j.showModal(); return j };
async function copiar(x, msg) { try { await navigator.clipboard.writeText(x) } catch { const a = document.createElement('textarea'); a.value = x; ($('#janela').open ? $('#janela') : document.body).append(a); a.select(); document.execCommand('copy'); a.remove() } aviso(msg || 'Copiado') }
const baixar = App.baixar = (nome, txt, tipo) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: tipo })); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) };
function imprimir(cls, pagina, monta) {
  const i = $('#impressao'), s = document.createElement('style'); s.textContent = `@page{${pagina}}`; document.head.append(s); i.replaceChildren(); monta(i); document.body.classList.add(cls);
  const fim = () => { document.body.classList.remove(cls); i.replaceChildren(); s.remove(); removeEventListener('afterprint', fim) }; addEventListener('afterprint', fim); setTimeout(() => print(), 150);
}
const imprimirLivro = App.imprimirLivro = () => imprimir('imp-livro', 'size:720px 740px;margin:0', i => lista.forEach((p, n) => i.append(montar(p, n))));
const imprimirFolha = h => imprimir('imp-folha', 'size:A4;margin:16mm', i => { i.innerHTML = `<div class="jan">${h}</div>` });
let folhaAtual = '';
function folha(h) { folhaAtual = h; janela(h + `<div class="botoes"><button class="bt cheio" data-acao="imprimir-folha">Imprimir</button></div>`) }
const cab = '<p>Nome ou código: ______________________________ Turma: __________ Data: ___/___/_____</p>';
function ficha(id) { const a = D().atividades.find(x => x.id === id); folha(`<h2>${esc(a.titulo)}</h2>${cab}<p><strong>Meu objetivo:</strong> ${fmt(a.objetivo)}</p><ol>${a.ficha.map(x => `<li>${fmt(x)}<div class="linhas"></div></li>`).join('')}</ol><p><strong>O que foi mais difícil e como resolvi:</strong></p><div class="linhas"></div><div class="linhas"></div>`) }
function plano(id) { const a = D().atividades.find(x => x.id === id), l = limpo; copiar(`PLANO DE AULA: ${a.titulo}\nEtapa: ${a.etapa}\nTempo: ${a.tempo}\nNível: ${a.nivel}\nEixo: ${a.eixo}\nHabilidades da BNCC Computação: ${a.habilidades}\nArticulação transversal: ${a.transversal}\n\nObjetivo\n${l(a.objetivo)}\n\nDesenvolvimento\n${a.passos.map((x, i) => `${i + 1}. ${l(x)}`).join('\n')}\n\nCom poucas máquinas\n${l(a.poucas)}\n\nAvaliação\n${l(a.avaliar)}\n\nFonte: ${App.doc.config.titulo}`, 'Plano copiado. Cole no seu editor de texto.') }
const tabPapel = () => `<div class="rolar"><table><thead><tr><th>O que eu faço</th><th class="num">S</th><th class="num">A</th><th class="num">N</th></tr></thead><tbody>${D().papel.map((x, i) => `<tr><td>${i + 1}. ${App.editando ? t('dados.papel.' + i, x) : fmt(x)}</td><td class="num">☐</td><td class="num">☐</td><td class="num">☐</td></tr>`).join('')}</tbody></table></div>`;
function folhaPapel() { folha(`<h2>O que eu já faço no computador</h2>${cab}<p>Marque <strong>S</strong> (faço sozinho), <strong>A</strong> (faço com ajuda) ou <strong>N</strong> (nunca fiz). Não vale nota: serve para escolher o melhor próximo passo.</p>${tabPapel()}<p><strong>Onde você usa a internet?</strong> ☐ só no celular ☐ celular e computador ☐ quase não uso</p><p><strong>Para a equipe:</strong> S = 2 pontos, A = 1, N = 0. Até 8 pontos, comece pela base. De 9 a 15, aplique as missões práticas. De 16 a 20, confirme com as missões antes de um curso avançado.</p>`) }

/* ---------- recursos interativos ---------- */
const nivelDe = d => { const s = d.reduce((a, b) => a + b, 0), c = D().criterios; return s >= c.pronto && !d.includes(0) ? 3 : s >= c.construcao ? 2 : 1 };
const NOMES = ['', 'Ponto de partida', 'Em construção', 'Pronto para avançar'];
const LET = 'ABCDEFGHJKLMNPQRSTUVWXYZ', conf = d => LET[d.reduce((s, v, i) => s + v * (i * 3 + 2), 5) % 24];
const codigo = d => `TD-${d.join('')}${conf(d)}`;
const lerCodigos = x => { const bons = [], ruins = []; (x.toUpperCase().match(/TD[-\s]?[0-9]{5}[A-Z]?/g) || []).forEach(c => { const d = (c.match(/[0-9]{5}/)[0]).split('').map(Number); d.every(v => v < 3) && c.slice(-1) === conf(d) ? bons.push(d) : ruins.push(c) }); return { bons, ruins } };
const est = App.estado = { m: null, pct: null, tri: 'operador', mat: 2, filtro: 'Todas', calc: { mat: 3, ano: 0, horas: 196, marc: null, extra: 0 }, sem: { curso: 'programacao', idade: 'todos', lab: 'sim' } };
const RC = App.recursos = {
  sumario(e) {
    e.innerHTML = `<div class="mapa">${App.doc.modulos.map(m => { const ps = lista.map((p, n) => ({ p, n })).filter(x => x.p.modulo === m.id && !['capa', 'contracapa', 'abertura', 'atividade'].includes(x.p.modelo) && x.p.id !== 'sumario'); const a = lista.findIndex(p => p.modulo === m.id); return a < 0 ? '' : `<section style="${abaVars(m)}"><button class="n" data-n="${a}">${esc(m.nome)}</button><div class="ls">${ps.map(x => `<button data-n="${x.n}">${esc(limpo(x.p.titulo))}</button>`).join('')}</div></section>` }).join('')}</div>`;
  },
  trilha(e) {
    const nos = [['diag', 50, 10, 'Diagnóstico', 'Dez missões ou folha em papel', ''], ['base', 16, 41, 'Base na escola', 'Menos de 15 anos', ''], ['operador', 50, 41, 'Operador de Computador', '196 horas, 15 anos ou mais', ''], ['ja', 84, 41, 'Já domina a base', 'Diagnóstico com 8 pontos ou mais', ''], ['porta', 50, 66, 'Duas chaves', 'Certificado ou diagnóstico', 'porta'], ['manutencao', 16, 91, 'Manutenção e Suporte', '', ''], ['redes', 50, 91, 'Redes de Computadores', '', ''], ['programacao', 84, 91, 'Programação', '', '']];
    const fixo = { diag: ['Diagnóstico', 'Toda turma começa aqui. O resultado indica a entrada certa de cada estudante e protege a escola de pedir um curso fora de hora.', 'missoes', 'Fazer o diagnóstico'], ja: ['Quem já domina a base', 'Não precisa repetir conteúdo. Com 8 pontos ou mais, sem domínio zerado, segue direto para os cursos específicos.', 'passagem', 'Ver regras de passagem'], porta: ['Duas chaves', 'A passagem exige certificado de Operador (ou equivalente) ou bom resultado no diagnóstico. Uma das duas basta.', 'passagem', 'Ver regras de passagem'] };
    const des = () => {
      const c = D().cursos.find(x => x.id === est.tri), f = fixo[est.tri];
      const det = f ? `<h3>${f[0]}</h3><p>${f[1]}</p><div class="botoes"><button class="bt" data-ir="${f[2]}">${f[3]}</button></div>` : c ? `<h3>${esc(c.nome)}</h3><p>${fmt(c.aprende)}</p><p><strong>Para quem:</strong> ${fmt(c.quem)}.</p><p><strong>Duração:</strong> ${fmt(c.carga)}.</p><p>${fmt(c.observacao)}</p>` : '';
      e.innerHTML = `<p>Toque em cada etapa para ver os detalhes.</p><div class="tr"><svg viewBox="0 0 600 352" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#F2A51A" stroke-width="9" stroke-linejoin="round"><path d="M300 35V144M300 72H130l-34 34v38M300 72h170l34 34v38M96 144H300M300 144v88M504 144v54l-34 34H300M300 232v88M300 232v38H130l-34 34v16M300 270h170l34 34v16"/></g></svg>${nos.map(n => `<button class="${n[5]}" style="left:${n[1]}%;top:${n[2]}%" data-no="${n[0]}" aria-pressed="${est.tri === n[0]}">${n[3]}${n[4] ? `<small>${n[4]}</small>` : ''}</button>`).join('')}</div><div class="quadro det" style="margin:0">${det}</div>`;
    };
    e.onclick = v => { const b = v.target.closest('[data-no]'); if (b) { est.tri = b.dataset.no; des() } }; des();
  },
  cursos(e) { e.innerHTML = `<p>Os três pedem a mesma base e usam a mesma regra de entrada.</p>` + D().cursos.filter(c => c.chave).map(c => `<div class="curso"><h3>${esc(c.nome)}</h3><p>${fmt(c.aprende)}</p><p><strong>Para quem:</strong> ${fmt(c.quem)}.</p><p><strong>Duração:</strong> ${fmt(c.carga)}.</p><p>${fmt(c.observacao)}</p></div>`).join('') + `<p class="fonte">A carga horária e os requisitos de cada curso devem ser confirmados com a instituição parceira.</p>` },
  roteiro(e) {
    const f = guarda.ler('roteiro', {});
    e.innerHTML = D().roteiro.map((x, i) => `<label class="cx ${f[i] ? 'ok' : ''}"><input type="checkbox" data-i="${i}" ${f[i] ? 'checked' : ''}><span><b>${esc(x.titulo)}</b>${fmt(x.texto)}</span></label>`).join('');
    e.onchange = v => { f[v.target.dataset.i] = v.target.checked; guarda.por('roteiro', f); v.target.parentNode.classList.toggle('ok', v.target.checked) };
  },
  papel(e) { e.innerHTML = tabPapel() },
  modelos(e) { e.innerHTML = D().modelos.map((m, i) => `<div class="curso"><h3>${esc(m.titulo)}</h3><p>${esc(m.descricao)}</p><div class="botoes" style="margin:8px 0 2px"><button class="bt cheio" data-mod="${i}">Abrir</button><button class="bt" data-modc="${i}">Copiar</button><button class="bt" data-modb="${i}">Baixar para editar</button></div></div>`).join('') },
  avaliacao(e) { const u = App.doc.config.linkAvaliacao; e.innerHTML = /^https?:/.test(u) ? `<div class="quadro"><h3>Responder ao questionário</h3><p>Leva poucos minutos. Antes das perguntas, você lê o Termo de Consentimento Livre e Esclarecido.</p></div><div class="botoes"><a class="bt cheio" href="${esc(u)}" target="_blank" rel="noopener">Abrir questionário</a></div>` : `<div class="quadro"><h3>O questionário ainda não está aberto</h3><p>A coleta começa somente após a aprovação do Comitê de Ética em Pesquisa do IFS. Enquanto isso, envie sugestões para ${esc(App.doc.config.contato)}.</p></div>` },
  creditos(e) { const c = App.doc.config; e.innerHTML = `<table><tbody><tr><td><strong>Autoria</strong></td><td>${esc(c.autor)}</td></tr><tr><td><strong>Orientação</strong></td><td>${esc(c.orientacao)}</td></tr><tr><td><strong>Instituição</strong></td><td>${esc(c.instituicao)}</td></tr><tr><td><strong>Contato</strong></td><td>${esc(c.contato)}</td></tr><tr><td><strong>Edição</strong></td><td>${esc(c.versao)}</td></tr></tbody></table>${(c.logotipos || []).length ? `<div class="botoes">${c.logotipos.map(l => l.arquivo ? `<img src="${esc(l.arquivo)}" alt="${esc(l.descricao)}" style="height:64px">` : '').join('')}</div>` : ''}<div style="height:14px"></div>` },
  catalogo(e) {
    const ns = ['Todas', ...new Set(D().atividades.map(a => a.nivel))];
    const des = () => { e.innerHTML = `<p>Cada atividade serve ao componente específico e à forma transversal, e traz adaptação para poucas máquinas.</p><div class="filtro">${ns.map(n => `<button data-f="${esc(n)}" aria-pressed="${est.filtro === n}">${esc(n)}</button>`).join('')}</div><div class="grade">${D().atividades.filter(a => !a.oculta && (est.filtro === 'Todas' || a.nivel === est.filtro)).map(a => `<button data-ir="${esc(a.id)}">${arte(a)}<span>${esc(a.titulo)}<small>${esc(a.eixo)}<br>${esc(a.tempo)}</small></span></button>`).join('')}</div>` };
    e.onclick = v => { const b = v.target.closest('[data-f]'); if (b) { est.filtro = b.dataset.f; des() } }; des();
  },
  turma(e) {
    e.innerHTML = `<p>Cole os códigos que os estudantes receberam nas missões, um por linha. Nada sai deste navegador.</p><label class="rot">Códigos da turma<textarea class="tx" rows="2" spellcheck="false" placeholder="TD-21012K"></textarea></label><div class="botoes" style="margin:8px 0"><button class="bt" data-ex>Ver exemplo fictício</button><button class="bt" data-li>Limpar</button><button class="bt" data-res>Copiar resumo</button></div><div class="saida"></div>`;
    const a = $('textarea', e), s = $('.saida', e); a.value = guarda.ler('turma', '');
    const des = () => {
      const { bons, ruins } = lerCodigos(a.value), n = bons.length, c = D().criterios;
      if (!n) { s.innerHTML = `<div class="quadro"><h3>O retrato da turma aparece aqui</h3><p>${ruins.length ? 'Os códigos não foram reconhecidos. Confira se foram copiados por inteiro, com a letra final.' : 'Ainda não há códigos. Use o exemplo para conhecer o painel.'}</p></div>`; est.pct = null; return }
      const q = [0, 0, 0, 0]; bons.forEach(d => q[nivelDe(d)]++); const pct = v => Math.round(v / n * 100); est.pct = pct(q[3]);
      const dom = D().dominios.map((x, i) => ({ x, v: Math.round(bons.reduce((z, d) => z + d[i], 0) / (2 * n) * 100) })), pior = [...dom].sort((x, y) => x.v - y.v)[0];
      const dec = est.pct >= c.turmaVerde ? 'A turma pode seguir para um curso específico, com apoio a quem ainda precisa da base.' : est.pct >= c.turmaAmarela ? 'Divida a turma: um grupo avança, outro faz Operador de Computador.' : 'Comece por Operador de Computador ou, antes dos 15 anos, pela base na escola.';
      s.innerHTML = `<span class="rot">${n} ${n === 1 ? 'estudante' : 'estudantes'}</span><div class="niveis">${[1, 2, 3].map(k => q[k] ? `<i class="n${k}" style="width:${q[k] / n * 100}%">${q[k]}</i>` : '').join('')}</div><div class="leg">${[1, 2, 3].map(k => `<span><i class="n${k}"></i>${NOMES[k]}: ${pct(q[k])}%</span>`).join('')}</div><div class="barras">${dom.map(d => `<div class="b" style="margin-bottom:4px"><span>${esc(d.x)}</span><strong style="font-size:17px">${d.v}%</strong><i style="--v:${d.v}%;height:9px"></i></div>`).join('')}</div><div class="quadro" style="margin:8px 0"><h3>${dec}</h3><p>Domínio que pede mais atenção: ${esc(pior.x.toLowerCase())}.${ruins.length ? ` ${ruins.length} código(s) não reconhecido(s).` : ''}</p></div>`;
      s.dataset.txt = `Diagnóstico digital da turma (${n} estudantes)\n${[1, 2, 3].map(k => `${NOMES[k]}: ${q[k]} (${pct(q[k])}%)`).join('\n')}\n\nAcertos por domínio\n${dom.map(d => `${d.x}: ${d.v}%`).join('\n')}\n\nIndicação: ${dec}`;
    };
    a.oninput = () => { guarda.por('turma', a.value); des(); const z = $('[data-recurso=semaforo]', livro); if (z) RC.semaforo(z) };
    e.onclick = v => { if (v.target.closest('[data-ex]')) { a.value = [[0, 0, 0, 1, 0], [1, 1, 0, 1, 1], [2, 1, 1, 1, 1], [1, 0, 0, 1, 0], [2, 2, 1, 2, 1], [1, 1, 0, 2, 1], [0, 1, 0, 1, 1], [2, 0, 0, 1, 2], [1, 1, 1, 1, 1], [2, 2, 2, 2, 1], [1, 0, 0, 0, 1], [2, 1, 0, 2, 1]].map(codigo).join('\n'); a.oninput() } if (v.target.closest('[data-li]')) { a.value = ''; a.oninput() } if (v.target.closest('[data-res]')) lerCodigos(a.value).bons.length ? copiar(s.dataset.txt, 'Resumo copiado') : aviso('Cole os códigos primeiro') }; des();
  },
  semaforo(e) {
    const q = est.sem, cs = D().cursos.filter(c => c.id !== 'base'); if (!cs.some(c => c.id === q.curso)) q.curso = cs[0]?.id;
    const p0 = est.pct ?? q.pct ?? 30;
    e.innerHTML = `<p>Escolha o curso pensado para a turma e veja se este é o momento.</p><div class="campos"><label>Curso desejado<select name="curso">${cs.map(c => `<option value="${esc(c.id)}" ${c.id === q.curso ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label><label>Estudantes com 15 anos ou mais<select name="idade"><option value="todos">Todos</option><option value="parte">Só uma parte</option><option value="nenhum">Nenhum</option></select></label><label>Computadores para a prática<select name="lab"><option value="sim">Há, para toda a turma</option><option value="parte">Há poucos</option><option value="nao">Não há</option></select></label><label>Têm uma das duas chaves: <output></output><input type="range" name="pct" min="0" max="100" step="5" value="${p0}"></label></div><div class="saida"></div><p class="mini" style="margin-top:10px">${est.pct != null ? 'O percentual veio do painel da turma. ' : 'Sem o painel da turma, o percentual é só uma estimativa. '}As duas chaves são o certificado de Operador de Computador ou o bom resultado no diagnóstico.</p>`;
    $('[name=idade]', e).value = q.idade; $('[name=lab]', e).value = q.lab;
    const des = () => {
      $$('[name]', e).forEach(x => q[x.name] = x.name === 'pct' ? +x.value : x.value); const c = cs.find(x => x.id === q.curso), k = D().criterios; if (!c) return; $('output', e).textContent = q.pct + '%';
      let cor, ti, tx, li = [];
      if (q.idade === 'nenhum' && c.idade > 0) { cor = 'r'; ti = 'Ainda não. Fortaleça a base na escola'; tx = `${c.nome} exige ${c.idade} anos. Use o plano de 12 semanas e refaça o diagnóstico quando a turma chegar à idade.`; li.push(['Ver plano de 12 semanas', 'plano-12']) }
      else if (!c.chave) { if (q.pct >= k.turmaVerde) { cor = 'a'; ti = 'Olhe de novo: a maioria já domina a base'; tx = `Reserve ${c.nome} para quem precisa e pense em um curso específico para os demais.`; li.push(['Ver os três caminhos', 'caminhos']) } else { cor = 'g'; ti = 'Boa escolha para esta turma'; tx = `${c.nome} atende quem ainda não tem a base. Anexe o diagnóstico ao pedido.`; li.push(['Ver o roteiro', 'roteiro']) } }
      else if (q.pct >= k.turmaVerde) { cor = 'g'; ti = 'Pode pedir o curso'; tx = `A maioria tem base para ${c.nome}. Combine apoio paralelo para quem ainda não tem.`; li.push(['Ver o roteiro', 'roteiro']) }
      else if (q.pct >= k.turmaAmarela) { cor = 'a'; ti = 'Divida a turma em dois percursos'; tx = `Parte da turma está pronta para ${c.nome}. O outro grupo faz Operador de Computador antes.`; li.push(['Ver regras de passagem', 'passagem']) }
      else { cor = 'r'; ti = 'Comece por Operador de Computador'; tx = `A maioria ainda não tem a base para ${c.nome}. Fazer o curso agora aumenta o risco de desistência.`; li.push(['Conhecer Operador', 'operador']) }
      if (q.idade === 'parte') tx += ' Quem tem menos de 15 anos segue com a base na escola.';
      if (q.lab !== 'sim') { if (cor === 'g') { cor = 'a'; ti = 'O curso serve, falta garantir a prática' } tx += q.lab === 'nao' ? ' Sem computadores, defina antes onde a turma vai praticar.' : ' Com poucas máquinas, planeje o rodízio.'; li.push(['Alternativas de laboratório', 'sem-laboratorio']) }
      $('.saida', e).innerHTML = `<div class="farol"><div class="luzes"><i class="${cor === 'r' ? 'r' : ''}"></i><i class="${cor === 'a' ? 'a' : ''}"></i><i class="${cor === 'g' ? 'g' : ''}"></i></div><div aria-live="polite"><h3>${esc(ti)}</h3><p>${esc(tx)}</p><div class="botoes" style="margin:10px 0 0">${li.map(x => `<button class="bt" data-ir="${x[1]}">${x[0]}</button>`).join('')}</div></div></div>`;
    }; e.oninput = v => { if (v.target.name === 'pct') est.pct = null; des() }; des();
  },
  matrizes(e) {
    const des = () => {
      const ms = D().matrizes, m = ms[est.mat] || ms[0], dig = m.componentes.filter(c => c.digital), tot = dig.reduce((s, c) => s + c.aulas.reduce((a, b) => a + b, 0), 0) * m.semanasAno, hr = tot * m.minutosAula / 60, sem0 = m.anos.filter((a, i) => dig.every(c => !c.aulas[i]));
      e.innerHTML = `<p>Escolha a matriz de tempo integral para ver as aulas semanais que podem acolher a trilha.</p><div class="seg">${ms.map((x, i) => `<button data-m="${i}" aria-pressed="${i === est.mat}">${esc(x.nome)}</button>`).join('')}</div><div class="rolar"><table><thead><tr><th>Componente</th>${m.anos.map(a => `<th class="num">${esc(a)}</th>`).join('')}</tr></thead><tbody>${m.componentes.map(c => `<tr class="${c.digital ? 'dig' : ''}"><td>${esc(c.nome)}</td>${c.aulas.map(a => `<td class="num">${a || 'não tem'}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="result"><strong>${n1(hr)} h</strong><p>É o tempo que o componente ligado à educação digital soma em toda a etapa: ${tot} aulas de ${m.minutosAula} minutos.</p></div><div class="quadro"><h3>${sem0.length ? `Sem componente digital: ${sem0.join(' e ')}` : 'Há espaço próprio em todos os anos'}</h3><p>${sem0.length ? 'Nessas turmas, use eletiva, Projeto de Vida ou Estudo Orientado para o nivelamento, além do trabalho transversal.' : 'Use as primeiras semanas do componente para o diagnóstico e o nivelamento.'}</p></div><p class="fonte">Fonte: matrizes curriculares de tempo integral, SEED/SE, pareceres nº 226/2025 e nº 479/2025. Em destaque, o componente ligado à educação digital.</p>`;
    }; e.onclick = v => { const b = v.target.closest('[data-m]'); if (b) { est.mat = +b.dataset.m; des() } }; des();
  },
  calculadora(e) {
    const k = est.calc, op = [['Operador de Computador', 196], ['Manutenção (FIC, 168 h)', 168], ['Redes (FIC, 200 h)', 200], ['Técnico, 1.000 h', 1000]];
    const des = () => {
      const ms = D().matrizes, m = ms[k.mat] || ms[0]; if (k.ano >= m.anos.length) k.ano = 0; if (!k.marc) k.marc = m.componentes.map(c => /eletiva/i.test(c.nome));
      const au = m.componentes.reduce((s, c, i) => s + (k.marc[i] ? c.aulas[k.ano] : 0), 0), hs = au * m.minutosAula / 60 + (+k.extra || 0), sem = hs ? Math.ceil(k.horas / hs - 1e-9) : 0, anos = sem / m.semanasAno, fund = /fundamental/i.test(m.nome);
      e.innerHTML = `<p>A hora do curso tem 60 minutos; a aula da matriz, ${m.minutosAula}.</p><div class="campos"><label>Matriz<select name="mat">${ms.map((x, i) => `<option value="${i}" ${i === k.mat ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></label><label>Ano ou série<select name="ano">${m.anos.map((x, i) => `<option value="${i}" ${i === k.ano ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label><label>Curso<select name="horas">${op.map(o => `<option value="${o[1]}" ${o[1] === k.horas ? 'selected' : ''}>${o[0]}</option>`).join('')}</select></label><label>Contraturno, em horas por semana<input type="number" name="extra" min="0" max="20" step="0.5" value="${k.extra}"></label><div class="largo"><span class="rot">Usar aulas de</span><div class="chk" style="margin-top:7px">${m.componentes.map((c, i) => `<label><input type="checkbox" data-c="${i}" ${k.marc[i] ? 'checked' : ''} ${c.aulas[k.ano] ? '' : 'disabled'}>${esc(c.nome)} (${c.aulas[k.ano] || 'sem'} ${c.aulas[k.ano] === 1 ? 'aula' : 'aulas'} por semana)</label>`).join('')}</div></div></div>
      <div class="result"><strong>${sem || '?'}</strong><p>${sem ? `semanas letivas, com ${n1(hs)} horas por semana. ${anos <= 1 ? 'Cabe em um ano letivo.' : `Passa de um ano letivo: são cerca de ${n1(anos)} anos.`}` : 'Marque ao menos um componente ou informe horas no contraturno.'}</p></div><div class="quadro">${fund ? '<h3>Confira a idade</h3><p>Operador de Computador exige 15 anos. No Ensino Fundamental, use a conta para planejar a base na escola.</p>' : anos > 1 ? '<h3>A conta não fecha só com estas aulas</h3><p>Some outro componente flexível, use o contraturno ou combine aulas na unidade do parceiro.</p>' : '<h3>Antes de fechar o horário</h3><p>Verifique o que deixará de ser oferecido e ouça estudantes e professores desses componentes.</p>'}</div>`;
    };
    e.onchange = v => { const x = v.target; if (x.dataset.c) k.marc[x.dataset.c] = x.checked; else { k[x.name] = +x.value; if (x.name === 'mat') k.marc = null } const f = x.name; des(); if (f) $(`[name=${f}]`, e)?.focus() }; des();
  },
  missoes(e) {
    const ms = () => D().missoes;
    const inicio = () => { e.innerHTML = `<figure class="figura" style="background:#D9441F;border-radius:8px;overflow:hidden">${ILUS.desenhar('modulo1')}</figure><p>Você vai usar mouse e teclado de verdade. Faça no seu tempo. Se não souber alguma missão, pode pular: isso também ajuda a escolher o curso certo.</p><p>No final, anote o código e entregue ao professor. Ele não mostra seu nome.</p><div class="botoes"><button class="bt cheio" data-x="comecar">Começar</button></div>` };
    const proxima = v => { est.m.r.push(v); est.m.n++; est.m.n < ms().length ? missao() : fim() };
    const ico = { pasta: '<svg viewBox="0 0 64 64"><path d="M4 16q0-5 5-5h15l6 7h26q5 0 5 5v28q0 4-4 4H8q-4 0-4-4z" fill="#D07F08"/><path d="M4 25h57v26q0 4-4 4H8q-4 0-4-4z" fill="#F2A51A"/></svg>', doc: '<svg viewBox="0 0 64 64"><path d="M14 4h26l12 12v44H14z" fill="#fff" stroke="#2B63DB" stroke-width="3"/><path d="M22 26h22M22 35h22M22 44h14" stroke="#2B63DB" stroke-width="3"/></svg>', foto: '<svg viewBox="0 0 64 64"><rect x="6" y="12" width="52" height="40" rx="4" fill="#fff" stroke="#C5327E" stroke-width="3"/><path d="M10 48l14-16 10 10 8-7 12 13z" fill="#C5327E"/><circle cx="44" cy="24" r="5" fill="#F2A51A"/></svg>' };
    const arrasta = (el, solto) => { el.onpointerdown = ev => { if (ev.button || el.classList.contains('presa')) return; ev.preventDefault(); try { el.setPointerCapture(ev.pointerId) } catch { } const x0 = ev.clientX, y0 = ev.clientY; el.style.zIndex = 5; const mv = v => el.style.transform = `translate(${(v.clientX - x0) / escala}px,${(v.clientY - y0) / escala}px)`; const up = v => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.style.zIndex = ''; if (!solto(v.clientX, v.clientY)) el.style.transform = '' }; el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up) } };
    const dentro = (el, x, y) => { const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom };
    const J = {
      digitar(a, m) { a.innerHTML = `<p class="modelo">${esc(m.frase)}</p><input class="tx" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Digite a frase"><p class="mini" style="margin-top:10px">Copiar e colar está desativado: a ideia é digitar.</p>`; const i = $('input', a); i.onpaste = v => v.preventDefault(); i.focus({ preventScroll: true }); return () => i.value.trim().replace(/\s+/g, ' ').normalize('NFC') === m.frase.trim().normalize('NFC') },
      arrastar(a) { const ps = [['USB', '#2B63DB'], ['Vídeo', '#C5327E'], ['Rede', '#0F7A5E']], al = [2, 0, 1]; a.innerHTML = `<div class="pecas">${ps.map((p, i) => `<div class="peca" data-p="${i}" style="background:${p[1]}">${p[0]}</div>`).join('')}</div><div style="display:flex;justify-content:space-around">${al.map(i => `<div class="alvo" data-a="${i}" style="color:${ps[i][1]}">Conector</div>`).join('')}</div>`; let ok = 0; $$('.peca', a).forEach(p => arrasta(p, (x, y) => { const t = $$('.alvo', a).find(q => dentro(q, x, y)); if (t && t.dataset.a === p.dataset.p && !t.dataset.ok) { t.dataset.ok = 1; t.textContent = ''; t.append(p); p.style.transform = ''; p.classList.add('presa'); ok++; return true } return false })); return () => ok === 3 },
      mover(a) {
        let feito = false, cort = false; a.innerHTML = `<div class="mesa"><div class="ico" data-k="pasta">${ico.pasta}Escola</div><div class="ico" data-k="doc">${ico.doc}trabalho.docx</div><div class="ico" data-k="foto">${ico.foto}foto.jpg</div></div><p class="mini" style="margin:10px 0 0" aria-live="polite">A pasta Escola está vazia.</p>`;
        const [pa, dc, ft] = $$('.ico', a), ms2 = $('.mini', a), pronto = () => { feito = true; dc.remove(); ms2.textContent = 'A pasta Escola contém 1 arquivo.' }, fecha = () => $('.ctx', a)?.remove();
        arrasta(dc, (x, y) => { if (dentro(pa, x, y)) { pronto(); return true } return false }); arrasta(ft, () => false);
        a.onclick = v => { const o = v.target.closest('[data-o]'); if (o) { if (o.dataset.o === 'recortar') { cort = true; dc.classList.add('cort') } if (o.dataset.o === 'colar' && cort) pronto() } fecha(); const i = v.target.closest('.ico'); $$('.ico', a).forEach(q => q.classList.toggle('sel', q === i)) };
        a.oncontextmenu = v => { v.preventDefault(); fecha(); const i = v.target.closest('.ico'), r = a.getBoundingClientRect(), c = document.createElement('div'); c.className = 'ctx'; c.style.left = Math.min((v.clientX - r.left) / escala, 420) + 'px'; c.style.top = (v.clientY - r.top) / escala + 'px'; c.innerHTML = i === dc ? '<button data-o="recortar">Recortar</button>' : i === pa ? `<button data-o="colar" ${cort ? '' : 'disabled'}>Colar dentro da pasta</button>` : '<button data-o="">Propriedades</button>'; a.append(c) };
        return () => feito
      },
      escolha(a, m) { let s = -1; a.innerHTML = `<div class="opc">${m.opcoes.map((o, i) => `<button data-o="${i}" aria-pressed="false">${esc(o)}</button>`).join('')}</div>`; a.onclick = v => { const b = v.target.closest('[data-o]'); if (b) { s = +b.dataset.o; $$('[data-o]', a).forEach(q => q.setAttribute('aria-pressed', q === b)) } }; return () => s === m.certa - 1 },
      formatar(a) { let sel = false, n = false, al = 'left'; a.innerHTML = `<div class="fer"><button data-f="n" aria-pressed="false" aria-label="Negrito"><b>N</b></button><button data-f="i" aria-label="Itálico"><i>I</i></button>${['left', 'center', 'right'].map((x, i) => `<button data-f="${x}" aria-pressed="${!i}" aria-label="${['Alinhar à esquerda', 'Centralizar', 'Alinhar à direita'][i]}"><svg viewBox="0 0 24 20" width="24"><path d="${['M2 3h20M2 10h12M2 17h16', 'M2 3h20M6 10h12M4 17h16', 'M2 3h20M10 10h12M6 17h16'][i]}" stroke="#0A2F29" stroke-width="2.4"/></svg></button>`).join('')}</div><div class="doc"><span class="ti" tabindex="0" role="button"><span>Meu primeiro trabalho</span></span><p style="margin-top:12px">Este texto apresenta o que aprendi na primeira semana de aulas no laboratório de informática.</p></div><p class="mini" style="margin:8px 0 0"></p>`; const ti = $('.ti', a), d = $('.mini', a); a.onclick = v => { const b = v.target.closest('[data-f]'); if (v.target.closest('.ti')) { sel = true; ti.classList.add('sel'); d.textContent = 'Título selecionado.'; return } if (!b) { sel = false; ti.classList.remove('sel'); d.textContent = ''; return } if (!sel) { d.textContent = 'Primeiro selecione o título.'; return } const f = b.dataset.f; if (f === 'n') { n = !n; ti.style.fontWeight = n ? 800 : 400; b.setAttribute('aria-pressed', n) } else if (f === 'i') ti.style.fontStyle = ti.style.fontStyle ? '' : 'italic'; else { al = f; ti.style.textAlign = f; $$('[data-f=left],[data-f=center],[data-f=right]', a).forEach(q => q.setAttribute('aria-pressed', q === b)) } }; return () => n && al === 'center' },
      formula(a) { a.innerHTML = `<table class="plan"><tr><th></th><th>A</th><th>B</th></tr>${[['Item', 'Valor'], ['Caderno', 12], ['Livro', 30], ['Caneta', 8]].map((l, i) => `<tr><th>${i + 1}</th><td>${l[0]}</td><td>${l[1]}</td></tr>`).join('')}<tr><th>5</th><td>Total</td><td><input aria-label="Célula B5" autocomplete="off" spellcheck="false"></td></tr></table><p class="mini" style="margin:12px 0 0" aria-live="polite"></p>`; const i = $('input', a), d = $('.mini', a); let cru = ''; const ok = x => { x = x.replace(/\s/g, '').toUpperCase(); return /^=(SOMA|SUM)\((B2:B4|B2[;,]B3[;,]B4)\)$/.test(x) || /^=B[234]\+B[234]\+B[234]$/.test(x) && ['B2', 'B3', 'B4'].every(q => x.includes(q)) }; i.onfocus = () => { if (cru) i.value = cru }; const sai = () => { if (i.value !== '50' || !cru) cru = i.value; if (ok(cru)) { i.value = '50'; d.textContent = `B5 contém ${cru}` } else d.textContent = cru ? `B5 contém ${cru}` : '' }; i.onblur = sai; i.onkeydown = v => { if (v.key === 'Enter') i.blur() }; return () => { if (document.activeElement === i) cru = i.value; return ok(cru) } },
      ordenar(a, m) { const n = m.passos.length; let o = [...Array(n).keys()].map(i => (i * 3 + 2) % n); if (new Set(o).size < n) o = [...Array(n).keys()].reverse(); const des = () => a.innerHTML = `<div class="ord">${o.map((x, i) => `<div><span>${esc(m.passos[x])}</span><button data-s="${i}" ${i ? '' : 'disabled'} aria-label="Subir">↑</button><button data-d="${i}" ${i < n - 1 ? '' : 'disabled'} aria-label="Descer">↓</button></div>`).join('')}</div>`; des(); a.onclick = v => { const b = v.target.closest('button'); if (!b) return; const i = +(b.dataset.s ?? b.dataset.d), j = b.dataset.s != null ? i - 1 : i + 1;[o[i], o[j]] = [o[j], o[i]]; des() }; return () => o.every((x, i) => x === i) },
      robo(a) {
        const par = new Set(['1,1', '1,2', '1,3', '1,4', '3,0', '3,1', '3,2', '3,3']), fim2 = '4,4', sv = '<svg viewBox="0 0 40 40"><rect x="6" y="12" width="28" height="22" rx="6" fill="#2B63DB"/><circle cx="14" cy="22" r="3.4" fill="#fff"/><circle cx="26" cy="22" r="3.4" fill="#fff"/><path d="M20 12V5" stroke="#2B63DB" stroke-width="3"/><circle cx="20" cy="4" r="3" fill="#EE5A3A"/></svg>', tm = '<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="7" fill="#F2A51A"/><circle cx="14" cy="20" r="3" fill="#08302B"/><circle cx="26" cy="20" r="3" fill="#08302B"/></svg>'; let pos = [0, 0], cm = [], ok = false, rod = false;
        a.innerHTML = `<div class="robo"><div class="tab"></div><div><div class="cmd"><span></span><button data-c="↑">↑</button><span></span><button data-c="←">←</button><button data-c="↓">↓</button><button data-c="→">→</button></div><div class="fila" aria-label="Sequência"></div><div style="display:flex;gap:8px"><button class="bt cheio" data-e>Executar</button><button class="bt" data-z>Apagar</button></div></div></div><p class="mini" style="margin:10px 0 0" aria-live="polite"></p>`;
        const tb = $('.tab', a), d = $('.mini', a), des = () => { tb.innerHTML = [...Array(25).keys()].map(i => { const k = `${i / 5 | 0},${i % 5}`; return `<i class="${par.has(k) ? 'w' : ''}">${k === pos.join() ? sv : k === fim2 ? tm : ''}</i>` }).join(''); $('.fila', a).textContent = cm.join('') }; d.textContent = ''; des();
        a.onclick = async v => { if (rod) return; const b = v.target.closest('button'); if (!b) return; if (b.dataset.c && cm.length < 24) cm.push(b.dataset.c); if ('z' in b.dataset) { cm = []; pos = [0, 0] } des(); if ('e' in b.dataset) { rod = true; pos = [0, 0]; des(); for (const c of cm) { await new Promise(r => setTimeout(r, 230)); const n = [pos[0] + (c === '↓') - (c === '↑'), pos[1] + (c === '→') - (c === '←')]; if (n.some(q => q < 0 || q > 4) || par.has(n.join())) { d.textContent = 'O robô bateu. Revise a sequência.'; rod = false; return } pos = n; des() } rod = false; ok = pos.join() === fim2; d.textContent = ok ? 'O robô chegou à tomada.' : 'O robô parou antes da tomada.' } };
        return () => ok
      }
    };
    const missao = () => {
      const k = est.m.n, m = ms()[k]; e.innerHTML = `<div class="pontos" aria-label="Missão ${k + 1} de ${ms().length}">${ms().map((x, i) => `<i class="${i < k ? 'f' : i === k ? 'v' : ''}"></i>`).join('')}</div><h3 style="margin-top:0;font-size:20px">${esc(m.titulo)}</h3><p>${esc(m.instrucao)}</p><div class="arena"></div><div class="botoes"><button class="bt cheio" data-x="conferir">Registrar resposta</button><button class="bt" data-x="pular">Não sei, pular</button></div>`;
      est.m.ver = (J[m.tipo] || (() => () => false))($('.arena', e), m);
    };
    const fim = () => {
      const r = est.m.r, d = D().dominios.map((x, i) => (r[i * 2] ? 1 : 0) + (r[i * 2 + 1] ? 1 : 0)), n = nivelDe(d), tot = d.reduce((a, b) => a + b, 0);
      const tx = ['', 'Este é o começo da sua trilha. Operador de Computador vai dar a base para tudo o que vem depois. Se você tem menos de 15 anos, a base começa na escola.', 'Você já faz bastante coisa. Operador de Computador completa o que falta e abre a porta para os cursos específicos.', 'Você tem a base. Converse com a escola sobre redes, manutenção ou programação.'][n];
      e.innerHTML = `<p style="margin:0">Seu código para entregar ao professor</p><p class="codigo">${codigo(d)}</p><div class="barras" style="margin-top:14px">${D().dominios.map((x, i) => `<div class="b"><span>${esc(x)}</span><strong style="font-size:18px">${d[i]} de 2</strong><i style="--v:${d[i] * 50}%"></i></div>`).join('')}</div><div class="quadro"><h3>${NOMES[n]}: ${tot} de ${ms().length}</h3><p>${tx}</p></div><div class="botoes"><button class="bt cheio" data-x="copiar">Copiar código</button><button class="bt" data-ir="trilha">Ver a trilha</button><button class="bt" data-x="comecar">Próximo estudante</button></div>`; est.m.cod = codigo(d);
    };
    e.onclick = v => { const b = v.target.closest('[data-x]'); if (!b) return; const x = b.dataset.x; if (x === 'comecar') { est.m = { n: 0, r: [] }; missao() } if (x === 'pular') proxima(0); if (x === 'conferir') proxima(est.m.ver() ? 1 : 0); if (x === 'copiar') copiar(est.m.cod, 'Código copiado') };
    !est.m ? inicio() : est.m.n < ms().length ? missao() : fim();
  }
};

/* ---------- busca e ações ---------- */
function buscar() {
  const j = janela(`<h2>Buscar na cartilha</h2><input class="tx" type="search" placeholder="Digite uma palavra" aria-label="Buscar"><div class="achados" style="margin-top:10px"></div>`), i = $('input', j), o = $('.achados', j);
  const sem = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const textos = (v, k) => typeof v === 'string' ? (['id', 'tipo', 'modulo', 'modelo', 'caminho', 'destino', 'recurso', 'ilustracao', 'arquivo'].includes(k) ? '' : v + ' ') : v && typeof v === 'object' ? Object.entries(v).map(([a, b]) => textos(b, a)).join('') : '';
  const base = lista.map((p, n) => ({ p, n, x: limpo(textos(p)) }));
  i.oninput = () => { const q = sem(i.value.trim()); o.innerHTML = q.length < 2 ? '' : base.filter(b => sem(b.x).includes(q)).slice(0, 12).map(b => { const a = Math.max(0, sem(b.x).indexOf(q) - 50); return `<button data-n="${b.n}"><b>${esc(limpo(b.p.titulo))}</b>${a ? '…' : ''}${esc(b.x.slice(a, a + 130))}…</button>` }).join('') || '<p>Nada encontrado. Tente outra palavra.</p>' }; i.focus();
}
const AC = App.acoes = {
  anterior: () => passo(-1), proxima: () => passo(1), sumario: () => irId('sumario'), buscar,
  modo: () => { querLeitura = !querLeitura; ajustar() }, imprimir: imprimirLivro, 'imprimir-folha': () => { const h = folhaAtual; $('#janela').close(); imprimirFolha(h) },
  compartilhar: () => copiar(location.href.split('#')[0].replace(/\?editar.*/, '') + '#' + lista[App.i].id, 'Link desta página copiado'), painel: () => App.abrirPainel?.()
};
document.addEventListener('click', v => {
  const x = v.target.closest('[data-ir],[data-n],[data-acao],[data-fechar],[data-ficha],[data-plano],[data-mod],[data-modc],[data-modb]'); if (!x || x.disabled) return;
  if (App.editando && v.target.closest('[data-t]') && x.closest('.livro')) return;
  const d = x.dataset, m = D().modelos[d.mod ?? d.modc ?? d.modb];
  if ('fechar' in d) $('#janela').close(); else if (d.ficha) ficha(d.ficha); else if (d.plano) plano(d.plano);
  else if (d.mod) janela(`<h2>${esc(m.titulo)}</h2><pre>${esc(m.texto)}</pre><div class="botoes"><button class="bt cheio" data-modc="${d.mod}">Copiar</button><button class="bt" data-modb="${d.mod}">Baixar para editar</button></div>`);
  else if (d.modc) copiar(m.texto, 'Modelo copiado');
  else if (d.modb) { baixar(m.titulo.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\W+/g, '-').toLowerCase() + '.doc', `﻿<html><head><meta charset="utf-8"></head><body style="font-family:Arial;font-size:12pt">${esc(m.texto).replace(/\n/g, '<br>')}</body></html>`, 'application/msword'); aviso('Modelo baixado') }
  else if (d.acao) AC[d.acao]?.(); else if (d.ir) { $('#janela').open && $('#janela').close(); irId(d.ir) } else if (d.n) { $('#janela').open && $('#janela').close(); ir(+d.n) }
});
document.addEventListener('keydown', v => { if (v.target.closest('input,textarea,select,[contenteditable=true],dialog') || v.ctrlKey || v.altKey || v.metaKey) return; if (v.key === 'ArrowRight' || v.key === 'PageDown') passo(1); if (v.key === 'ArrowLeft' || v.key === 'PageUp') passo(-1); if (v.key === 'Home') ir(0); if (v.key === 'End') ir(lista.length - 1) });
let tx0, ty0; livro.addEventListener('touchstart', v => { const a = v.target.closest('.arena,.rolar,input,textarea,[contenteditable=true]'); tx0 = a ? null : v.touches[0].clientX; ty0 = v.touches[0].clientY }, { passive: true });
livro.addEventListener('touchend', v => { if (tx0 == null) return; const dx = v.changedTouches[0].clientX - tx0, dy = v.changedTouches[0].clientY - ty0; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) passo(dx < 0 ? 1 : -1) });
$('#janela').addEventListener('click', v => { if (v.target.id === 'janela') v.target.close() });
addEventListener('resize', ajustar); addEventListener('hashchange', () => irId(location.hash));
App.montarLista = montarLista; App.ajustar = ajustar;

montarLista(); const ini = lista.findIndex(p => p.id === location.hash.slice(1)); App.i = Math.max(0, ini); ajustar();
if (document.fonts) document.fonts.ready.then(() => moldurar());
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
