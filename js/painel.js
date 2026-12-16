/* Painel do autor: edita textos, páginas, dados e aparência, e publica no GitHub. */
(() => {
'use strict';
const { $, $$, esc, limpo, guarda } = App, pn = $('#painel');
const copia = o => JSON.parse(JSON.stringify(o)), original = copia(App.doc);
let aba = 'pagina', desfazer = [], sujo = false, token = '', abertos = new Set();

const ROT = { titulo: 'Título', subtitulo: 'Subtítulo', texto: 'Texto', itens: 'Itens', colunas: 'Colunas', linhas: 'Linhas', rotulo: 'Nome', valor: 'Valor', unidade: 'Unidade', maximo: 'Valor máximo da escala', destino: 'Leva para', legenda: 'Legenda', altura: 'Altura da imagem (pontos)', descricao: 'Descrição', ilustracao: 'Ilustração', arquivo: 'Imagem própria', modulo: 'Módulo', oculta: 'Ocultar', denso: 'Letra compacta', ajuda: 'Observação interna', recurso: 'Recurso interativo', endereco: 'Endereço do vídeo', blocos: 'Conteúdo',
  autor: 'Autoria', orientacao: 'Orientação', instituicao: 'Instituição', versao: 'Versão', linkAvaliacao: 'Link do questionário (Google Forms)', contato: 'E-mail de contato', logotipos: 'Logotipos', cor: 'Cor', nome: 'Nome', aba: 'Nome na aba', capa: 'Fundo da capa', destaque: 'Cor de destaque',
  nivel: 'Nível', etapa: 'Etapa', eixo: 'Eixo', habilidades: 'Habilidades', tempo: 'Tempo', transversal: 'Áreas para trabalho transversal', objetivo: 'Objetivo', passos: 'Passos', poucas: 'Com poucas máquinas', avaliar: 'Como avaliar', ficha: 'Ficha do estudante',
  resumo: 'Resumo', carga: 'Carga horária', quem: 'Para quem', aprende: 'O que aprende', chave: 'Exige uma das duas chaves', idade: 'Idade mínima', observacao: 'Observação', minutosAula: 'Minutos por aula', semanasAno: 'Semanas letivas por ano', anos: 'Anos ou séries', componentes: 'Componentes', aulas: 'Aulas por semana (uma linha por ano ou série)', digital: 'É o componente de educação digital',
  pronto: 'Pontos para “pronto para avançar”', construcao: 'Pontos para “em construção”', turmaVerde: 'Turma com sinal verde a partir de (%)', turmaAmarela: 'Turma com sinal amarelo a partir de (%)', instrucao: 'Instrução', frase: 'Frase', opcoes: 'Opções', certa: 'Número da opção certa (1 é a primeira)' };
const TIPOS = { texto: ['Parágrafo', { texto: 'Novo parágrafo.' }], subtitulo: ['Subtítulo', { texto: 'Novo subtítulo' }], lista: ['Lista', { itens: ['Primeiro item', 'Segundo item'] }], passos: ['Passo a passo', { itens: [{ titulo: 'Passo', texto: 'Descreva o passo.' }] }], quadro: ['Quadro de destaque', { titulo: 'Título do quadro', texto: 'Texto do quadro.' }], tabela: ['Tabela', { colunas: ['Coluna 1', 'Coluna 2'], linhas: [['', ''], ['', '']] }], barras: ['Gráfico de barras', { titulo: 'Título do gráfico', maximo: 100, unidade: '%', itens: [{ rotulo: 'Item', valor: 50 }] }], cartoes: ['Cartões', { itens: [{ titulo: 'Cartão', texto: 'Texto', destino: '' }, { titulo: 'Cartão', texto: 'Texto', destino: '' }] }], botoes: ['Botões', { itens: [{ rotulo: 'Ir para a trilha', destino: 'trilha' }] }], imagem: ['Imagem', { ilustracao: 'celular', arquivo: '', descricao: '', legenda: '', altura: 220 }], video: ['Vídeo', { titulo: 'Título do vídeo', endereco: '' }], fonte: ['Fonte', { texto: 'Autor (ano).' }], interativo: ['Recurso interativo', { recurso: 'trilha' }] };
const RECS = { sumario: 'Sumário', missoes: 'Missões do diagnóstico', papel: 'Diagnóstico em papel', turma: 'Painel da turma', semaforo: 'Semáforo do curso', trilha: 'Mapa da trilha', cursos: 'Cursos após Operador', roteiro: 'Roteiro da direção', matrizes: 'Matrizes curriculares', calculadora: 'Calculadora', catalogo: 'Catálogo de atividades', modelos: 'Modelos de documentos', avaliacao: 'Questionário', creditos: 'Créditos' };
const DADOS = [['dados.atividades', 'Atividades para professores'], ['dados.cursos', 'Cursos da trilha'], ['dados.criterios', 'Critérios do diagnóstico e do semáforo'], ['dados.missoes', 'Missões do diagnóstico'], ['dados.dominios', 'Nomes dos domínios'], ['dados.papel', 'Perguntas da versão em papel'], ['dados.matrizes', 'Matrizes curriculares'], ['dados.roteiro', 'Roteiro da direção'], ['dados.modelos', 'Modelos de documentos']];

const ler = c => c.split('.').reduce((o, k) => o?.[k], App.doc);
const por = (c, v) => { const k = c.split('.'), u = k.pop(); k.reduce((o, x) => o[x], App.doc)[u] = v };
let ultimo = '', ultTempo = 0;
function marcar(chave) { if (chave && chave === ultimo && Date.now() - ultTempo < 1500) { ultTempo = Date.now(); return } ultimo = chave || ''; ultTempo = Date.now(); desfazer.push(JSON.stringify(App.doc)); if (desfazer.length > 40) desfazer.shift() }
let tp; function mudou(redesenhar = true) {
  sujo = true; const ok = guarda.por('rascunho', App.doc); rodape(ok ? 'Rascunho salvo neste navegador' : 'Rascunho grande demais para o navegador. Publique ou baixe o arquivo.');
  if (redesenhar) { clearTimeout(tp); tp = setTimeout(atualizar, 250) }
}
function atualizar() { const id = App.lista()[App.i]?.id; App.montarLista(); const n = App.lista().findIndex(p => p.id === id); App.i = n < 0 ? Math.min(App.i, App.lista().length - 1) : n; App.desenhar() }
const rodape = x => { const s = $('footer span', pn); if (s) s.textContent = x };

/* ---------- gerador de formulários ---------- */
const resumo = (v, i) => { const s = typeof v === 'object' && v ? (v.titulo || v.nome || v.rotulo || v.texto || v.itens?.[0]?.titulo || v.itens?.[0]?.rotulo || (typeof v.itens?.[0] === 'string' && v.itens[0]) || v.colunas?.filter(Boolean).join(', ') || v.ilustracao || Object.values(v).find(x => typeof x === 'string' && x)) : v; return limpo(s || `Item ${i + 1}`).slice(0, 46) };
function campo(c, v, k) {
  const r = ROT[k] || k, at = `data-c="${c}"`;
  if (['id', 'tipo', 'modelo'].includes(k)) return '';
  if (k === 'arquivo') return `<label>${r}</label>${v ? `<img src="${esc(v)}" alt="" style="max-width:100%;max-height:120px;display:block;margin-bottom:6px">` : ''}<input type="file" accept="image/*" data-img="${c}"><div class="ac">${v ? `<button class="bt" data-limpa="${c}">Remover imagem</button>` : ''}</div>`;
  if (k === 'ilustracao') return `<label>${r}</label><select ${at}>${ILUS.nomes.filter(n => !/capa/.test(n)).map(n => `<option ${n === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  if (k === 'modulo') return `<label>${r}</label><select ${at}>${App.doc.modulos.map(m => `<option value="${m.id}" ${m.id === v ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select>`;
  if (k === 'recurso') return `<label>${r}</label><select ${at}>${Object.entries(RECS).map(([a, b]) => `<option value="${a}" ${a === v ? 'selected' : ''}>${b}</option>`).join('')}</select>`;
  if (k === 'destino') { const ls = App.lista(), tem = !v || ls.some(p => p.id === v); return `<label>${r}</label><select ${at}><option value="">Nenhuma página</option>${tem ? '' : `<option value="${esc(v)}" selected>${esc(v)}</option>`}${ls.map(p => `<option value="${esc(p.id)}" ${p.id === v ? 'selected' : ''}>${esc(limpo(p.titulo))}</option>`).join('')}</select><label>Ou endereço na internet</label><input ${at} data-url value="${/^http/.test(v) ? esc(v) : ''}" placeholder="https://">` }
  if (['cor', 'capa', 'destaque'].includes(k)) return `<label>${r}</label><input type="color" ${at} value="${esc(v)}">`;
  if (typeof v === 'boolean') return `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" ${at} ${v ? 'checked' : ''}>${r}</label>`;
  if (typeof v === 'number') return `<label>${r}</label><input type="number" step="any" ${at} value="${v}">`;
  if (typeof v === 'string') return `<label>${r}</label>${v.length > 44 || ['texto', 'objetivo', 'poucas', 'avaliar', 'observacao', 'aprende'].includes(k) ? `<textarea ${at} rows="${Math.min(12, Math.ceil(v.length / 46) + 1)}">${esc(v)}</textarea>` : `<input ${at} value="${esc(v)}">`}`;
  if (Array.isArray(v)) return `<label>${r}</label>${lista(c, v)}`;
  if (v && typeof v === 'object') return Object.entries(v).map(([a, b]) => campo(`${c}.${a}`, b, a)).join('');
  return '';
}
const ctl = (c, i, n) => `<button class="ic" data-sobe="${c}" data-i="${i}" ${i ? '' : 'disabled'} title="Subir">↑</button><button class="ic" data-desce="${c}" data-i="${i}" ${i < n - 1 ? '' : 'disabled'} title="Descer">↓</button><button class="ic" data-tira="${c}" data-i="${i}" title="Excluir">✕</button>`;
function lista(c, v) {
  const simples = v.every(x => typeof x !== 'object');
  return v.map((x, i) => simples ? `<div class="li">${typeof x === 'number' ? `<input type="number" data-c="${c}.${i}" value="${x}">` : `<textarea data-c="${c}.${i}" rows="1">${esc(x)}</textarea>`}${ctl(c, i, v.length)}</div>`
    : `<details data-d="${c}.${i}" ${abertos.has(`${c}.${i}`) ? 'open' : ''}><summary>${esc(resumo(x, i))}</summary>${Array.isArray(x) ? x.map((y, j) => `<textarea data-c="${c}.${i}.${j}" rows="1" style="margin:4px 0">${esc(y)}</textarea>`).join('') : campo(`${c}.${i}`, x, '')}<div class="ac">${ctl(c, i, v.length)}<button class="ic" data-dupla="${c}" data-i="${i}">Duplicar</button></div></details>`).join('') + `<div class="ac"><button class="bt" data-mais="${c}">Adicionar</button></div>`;
}

/* ---------- abas do painel ---------- */
const AB = {
  pagina() {
    const p = App.lista()[App.i]; if (!p) return '';
    const par = document.body.classList.contains('modo-livro') && App.i ? [App.i % 2 ? App.i : App.i - 1, App.i % 2 ? App.i + 1 : App.i].filter(n => App.lista()[n]) : [App.i];
    let h = `<p class="ajuda">Clique em qualquer texto tracejado da página para escrever direto nele. Use <strong>**duas estrelas**</strong> para negrito e <strong>[texto](endereço)</strong> para link.</p>`;
    if (par.length > 1) h += `<label>Página em edição</label><select data-vai>${par.map(n => `<option value="${n}" ${n === App.i ? 'selected' : ''}>${n + 1}. ${esc(limpo(App.lista()[n].titulo))}</option>`).join('')}</select>`;
    const c = p.caminho;
    if (p.modelo === 'capa') return h + campo('config.titulo', App.doc.config.titulo, 'titulo') + campo('config.subtitulo', App.doc.config.subtitulo, 'subtitulo') + campo(c + '.arquivo', ler(c).arquivo || '', 'arquivo');
    if (p.modelo === 'atividade') return h + campo(c, p.at, '');
    const o = ler(c); h += campo(c + '.titulo', o.titulo, 'titulo') + campo(c + '.modulo', o.modulo, 'modulo') + campo(c + '.oculta', !!o.oculta, 'oculta');
    if (o.modelo === 'abertura') return h + campo(c + '.ilustracao', o.ilustracao, 'ilustracao') + campo(c + '.arquivo', o.arquivo || '', 'arquivo') + `<h3>Itens</h3>` + lista(c + '.blocos', o.blocos);
    if (o.modelo === 'contracapa') return h + `<h3>Textos</h3>` + lista(c + '.blocos', o.blocos);
    h += `<h3>Conteúdo da página</h3>` + o.blocos.map((b, i) => { const q = `${c}.blocos.${i}`; return `<details data-d="${q}" ${abertos.has(q) ? 'open' : ''}><summary>${TIPOS[b.tipo]?.[0] || b.tipo}: ${esc(b.tipo === 'interativo' ? RECS[b.recurso] || b.recurso : resumo(b, i))}</summary>${campo(q, b, '')}${b.tipo === 'interativo' ? '<p class="mini">Os textos e números deste recurso ficam na aba Dados.</p>' : ''}<div class="ac">${ctl(c + '.blocos', i, o.blocos.length)}</div></details>` }).join('');
    return h + `<label>Adicionar à página</label><div class="li"><select id="novo-bloco">${Object.entries(TIPOS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select><button class="bt" data-bloco="${c}">Adicionar</button></div>`;
  },
  paginas: () => `<p class="ajuda">Mude a ordem, oculte, duplique ou exclua. Páginas ocultas não aparecem para o leitor.</p><button class="bt cheio" data-novap>Nova página depois da atual</button><div style="margin-top:10px">${App.doc.paginas.map((p, i) => { const m = App.doc.modulos.find(x => x.id === p.modulo), aq = App.lista()[App.i], fixa = ['capa', 'contracapa', 'atividades'].includes(p.modelo); return `<div class="pg ${p.oculta ? 'oc' : ''} ${aq && (aq.id === p.id || p.modelo === 'atividades' && aq.at) ? 'aq' : ''}" style="--c:${esc(m?.cor || '#999')}"><button data-abre="${esc(p.id)}">${esc(limpo(p.titulo))}</button><button class="ic" data-sobe="paginas" data-i="${i}" ${i > 1 ? '' : 'disabled'} title="Subir">↑</button><button class="ic" data-desce="paginas" data-i="${i}" ${i && i < App.doc.paginas.length - 1 ? '' : 'disabled'} title="Descer">↓</button>${fixa ? '' : `<button class="ic" data-olho="${i}">${p.oculta ? 'Mostrar' : 'Ocultar'}</button><button class="ic" data-dupla="paginas" data-i="${i}" title="Duplicar">+</button><button class="ic" data-tira="paginas" data-i="${i}" title="Excluir">✕</button>`}</div>` }).join('')}</div>`,
  dados: () => `<p class="ajuda">Estes dados alimentam os recursos interativos. Ao mudar aqui, a trilha, o semáforo, a calculadora e as atividades se atualizam sozinhos.</p>` + DADOS.map(([c, n]) => `<details data-d="${c}" ${abertos.has(c) ? 'open' : ''}><summary>${n}</summary>${Array.isArray(ler(c)) ? (/dominios|missoes/.test(c) ? ler(c).map((x, i) => typeof x === 'string' ? `<input data-c="${c}.${i}" value="${esc(x)}" style="margin:4px 0">` : `<details data-d="${c}.${i}" ${abertos.has(`${c}.${i}`) ? 'open' : ''}><summary>${i + 1}. ${esc(resumo(x, i))}</summary>${campo(`${c}.${i}`, x, '')}</details>`).join('') : lista(c, ler(c))) : campo(c, ler(c), '')}</details>`).join(''),
  aparencia: () => `<h3 style="margin-top:0">Identificação</h3>${campo('config', App.doc.config, '')}<h3>Cores</h3>${campo('tema.capa', App.doc.tema.capa, 'capa')}${App.doc.modulos.map((m, i) => `<details data-d="modulos.${i}" ${abertos.has('modulos.' + i) ? 'open' : ''}><summary><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${esc(m.cor)};vertical-align:-2px;margin-right:7px"></span>${esc(m.nome)}</summary>${campo('modulos.' + i, m, '')}</details>`).join('')}`,
  publicar() {
    const g = guarda.ler('github', null) || palpite();
    return `<h3 style="margin-top:0">Publicar no GitHub</h3><p>Envia o conteúdo editado para o repositório. A cartilha publicada muda em poucos minutos, no mesmo link.</p>
    <label>Usuário ou organização</label><input id="g-dono" value="${esc(g.dono)}" autocomplete="off"><label>Repositório</label><input id="g-repo" value="${esc(g.repo)}" autocomplete="off"><label>Ramo</label><input id="g-ramo" value="${esc(g.ramo || 'main')}" autocomplete="off">
    <label>Token de acesso</label><input id="g-token" type="password" value="${esc(token)}" autocomplete="off" placeholder="github_pat_..."><p class="mini">O token é a sua chave de autor. Ele vai direto ao GitHub e não fica salvo: some ao fechar a página. O passo a passo para criar está no README do repositório.</p>
    <div class="ac"><button class="bt cheio" data-publicar>Publicar</button></div><div id="g-msg" aria-live="polite"></div>
    <h3>Cópia de segurança</h3><p>Baixe o arquivo <strong>conteudo.js</strong>. Você pode guardar ou trocar à mão na pasta <strong>js</strong> do repositório.</p><div class="ac"><button class="bt" data-exporta>Baixar conteudo.js</button></div><label>Abrir um arquivo salvo</label><input type="file" accept=".js,.json" data-importa>
    <h3>Usuário e senha do painel</h3><p>Para trocar, preencha e depois publique.</p><label>Novo usuário</label><input id="a-u" autocomplete="off"><label>Nova senha</label><input id="a-s" type="password" autocomplete="new-password"><label>Repita a nova senha</label><input id="a-t" type="password" autocomplete="new-password"><div class="ac"><button class="bt" data-troca>Trocar acesso</button></div>
    <h3>Voltar atrás</h3><p>Descarta o rascunho deste navegador e volta ao conteúdo publicado.</p><div class="ac"><button class="bt" data-restaura>Descartar rascunho</button></div>`;
  }
};
const palpite = () => { const h = location.hostname; return /\.github\.io$/.test(h) ? { dono: h.split('.')[0], repo: location.pathname.split('/')[1] || h, ramo: 'main' } : { dono: '', repo: '', ramo: 'main' } };
const arquivo = () => '/* Conteúdo da cartilha. Gerado pelo Painel do autor. */\nwindow.CONTEUDO = ' + JSON.stringify(App.doc, null, 1).replace(/</g, '\\u003c') + ';\n';

function pintar(manter = true) {
  const y = manter ? $('.corpo', pn)?.scrollTop : 0;
  pn.innerHTML = `<header><h2>Painel do autor<button data-sair>Sair</button></h2><div class="ab">${[['pagina', 'Conteúdo'], ['paginas', 'Páginas'], ['dados', 'Dados'], ['aparencia', 'Visual'], ['publicar', 'Publicar']].map(a => `<button data-aba="${a[0]}" aria-pressed="${a[0] === aba}">${a[1]}</button>`).join('')}</div></header><div class="corpo">${AB[aba]()}</div><footer><span>${sujo ? 'Rascunho salvo neste navegador' : 'Nenhuma mudança ainda'}</span><button class="bt" data-desfaz ${desfazer.length ? '' : 'disabled'}>Desfazer</button></footer>`;
  if (y) $('.corpo', pn).scrollTop = y;
}
/* ---------- acesso ao painel ----------
   A senha nunca é gravada: guarda-se só um resumo dela (PBKDF2), em CONTEUDO.acesso.
   A tela evita edições por curiosos. O que protege a publicação é o token do GitHub. */
let liberado = false, erros = 0;
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), de64 = x => Uint8Array.from(atob(x), q => q.charCodeAt(0));
const VOLTAS = 310000;
async function resumir(usuario, senha, sal, voltas) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(usuario.trim().toLowerCase() + '\n' + senha.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: voltas }, k, 256));
}
async function novoAcesso(u, s) { const sal = crypto.getRandomValues(new Uint8Array(16)); return { sal: b64(sal), voltas: VOLTAS, resumo: await resumir(u, s, sal, VOLTAS) } }
const problema = (u, s, t) => u.trim().length < 3 ? 'O usuário precisa de 3 caracteres ou mais.' : s.length < 10 ? 'A senha precisa de 10 caracteres ou mais.' : s !== t ? 'As duas senhas estão diferentes.' : '';
const caixa = (n, r, tipo, ac) => `<label class="rot" style="margin-top:12px">${r}<input class="tx" name="${n}" type="${tipo}" autocomplete="${ac}" autocapitalize="off" spellcheck="false" required></label>`;
function pedirAcesso() {
  if (!crypto.subtle) return App.aviso('Abra a cartilha pelo endereço com https para entrar no painel');
  const a = original.acesso, criar = !a;
  const j = App.janela(`<h2>${criar ? 'Crie o acesso do autor' : 'Entrar no painel do autor'}</h2><p>${criar ? 'Este é o primeiro acesso. Escolha um usuário e uma senha. Eles passam a valer para todos depois que você publicar.' : 'Área restrita ao autor da cartilha.'}</p><form>${caixa('u', 'Usuário', 'text', 'username')}${caixa('s', 'Senha', 'password', criar ? 'new-password' : 'current-password')}${criar ? caixa('t', 'Repita a senha', 'password', 'new-password') : ''}<p role="alert" style="color:#B3300F;min-height:1.5em;margin:10px 0"></p><button class="bt cheio" style="--mod:#0B4A40;--mod-sobre:#fff">${criar ? 'Criar acesso' : 'Entrar'}</button></form>`);
  const f = $('form', j), m = $('[role=alert]', f), bt = $('button', f); f.u.focus();
  f.onsubmit = async v => {
    v.preventDefault(); const u = f.u.value, s = f.s.value, p = criar ? problema(u, s, f.t.value) : ''; if (p) { m.textContent = p; return }
    bt.disabled = true; m.textContent = '';
    try {
      if (criar) { const n = await novoAcesso(u, s); original.acesso = n; liberado = true; j.close(); abrir(); App.doc.acesso = n; mudou(false); aba = 'publicar'; pintar(false); return App.aviso('Acesso criado. Publique para começar a valer.') }
      if (await resumir(u, s, de64(a.sal), a.voltas) === a.resumo) { liberado = true; erros = 0; j.close(); return abrir() }
      erros++; await new Promise(q => setTimeout(q, Math.min(8000, 600 * erros))); m.textContent = 'Usuário ou senha incorretos.'; f.s.value = ''; f.s.focus();
    } catch { m.textContent = 'Não foi possível verificar o acesso neste navegador.' }
    bt.disabled = false;
  };
}
App.abrirPainel = () => { if (App.editando) return; liberado ? abrir() : pedirAcesso() };
function abrir() {
  const r = guarda.ler('rascunho', null); if (r?.paginas && r?.dados) { App.doc = r; if (original.acesso && !r.acessoNovo) r.acesso = original.acesso; sujo = true; App.aviso('Rascunho anterior carregado') }
  App.editando = true; document.body.classList.add('editando', 'autor'); pn.hidden = false; App.montarLista(); atualizarTudo();
}
function atualizarTudo() { atualizar(); App.ajustar(); App.desenhar(); pintar() }
App.aoNavegar = () => { if (App.editando && (aba === 'pagina' || aba === 'paginas')) pintar(false) };
function fechar() { App.editando = false; liberado = false; token = ''; document.body.classList.remove('editando'); pn.hidden = true; const id = App.lista()[App.i].id; App.montarLista(); App.i = Math.max(0, App.lista().findIndex(p => p.id === id)); App.ajustar(); App.desenhar(); if (sujo) App.aviso('O leitor só vê as mudanças depois de publicar') }

/* ---------- eventos ---------- */
pn.addEventListener('toggle', v => { const d = v.target.dataset?.d; if (d) v.target.open ? abertos.add(d) : abertos.delete(d) }, true);
pn.addEventListener('input', v => { const x = v.target, c = x.dataset.c; if (!c || x.tagName === 'SELECT') return; if ('url' in x.dataset && x.value && !/^https?:\/\//.test(x.value)) return; marcar(c); por(c, x.type === 'checkbox' ? x.checked : x.type === 'number' ? +x.value : x.value); mudou(); $('[data-desfaz]', pn).disabled = false });
pn.addEventListener('change', async v => {
  const x = v.target, d = x.dataset;
  if ('vai' in d) return App.ir(+x.value);
  if (x.tagName === 'SELECT' && d.c) { marcar(); por(d.c, x.value); mudou(); pintar() }
  if (d.img && x.files[0]) { try { const u = await reduzir(x.files[0]); marcar(); por(d.img, u); mudou(); pintar() } catch { App.aviso('Não foi possível ler a imagem. Use JPG ou PNG.') } }
  if ('importa' in d && x.files[0]) { try { const s = await x.files[0].text(), o = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); if (!o.paginas || !o.dados || !o.config) throw 0; marcar(); o.acesso = App.doc.acesso; App.doc = o; mudou(false); atualizarTudo(); App.aviso('Conteúdo carregado') } catch { App.aviso('Este arquivo não é um conteudo.js da cartilha') } }
});
const reduzir = f => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const e = Math.min(1, 1200 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * e; c.height = i.height * e; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(i.src); ok(f.type === 'image/png' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .82)) }; i.onerror = no; i.src = URL.createObjectURL(f) });
const vazio = v => typeof v === 'string' ? '' : typeof v === 'number' ? 0 : typeof v === 'boolean' ? false : Array.isArray(v) ? (typeof v[0] === 'object' && !Array.isArray(v[0]) ? [vazio(v[0])] : v.map(vazio)) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ['tipo', 'ilustracao', 'nivel', 'minutosAula', 'semanasAno'].includes(k) ? x : vazio(x)]));
const idNovo = b => b + '-' + Date.now().toString(36);
pn.addEventListener('click', async v => {
  const b = v.target.closest('button'); if (!b) return; const d = b.dataset, i = +d.i;
  if ('sair' in d) return fechar();
  if (d.aba) { aba = d.aba; return pintar(false) }
  if ('desfaz' in d) { const s = desfazer.pop(); if (s) { const ac = App.doc.acesso; App.doc = JSON.parse(s); App.doc.acesso = ac; ultimo = ''; mudou(false); atualizarTudo() } return }
  if (d.abre) { const p = App.doc.paginas.find(x => x.id === d.abre); App.irId(p.modelo === 'atividades' ? App.doc.dados.atividades[0]?.id : d.abre); return }
  const arr = d.sobe || d.desce || d.tira || d.dupla || d.mais;
  if (arr) {
    const a = ler(arr);
    if (d.tira && b.dataset.certeza !== '1' && typeof a[i] === 'object') { b.dataset.certeza = '1'; b.textContent = 'Excluir?'; setTimeout(() => { b.dataset.certeza = ''; b.textContent = '✕' }, 3000); return }
    marcar();
    if (d.sobe) [a[i - 1], a[i]] = [a[i], a[i - 1]]; if (d.desce) [a[i + 1], a[i]] = [a[i], a[i + 1]]; if (d.tira) a.splice(i, 1);
    if (d.dupla) { const n = copia(a[i]); if (n.id) n.id = idNovo(arr === 'paginas' ? 'pagina' : 'item'); a.splice(i + 1, 0, n) }
    if (d.mais) { const n = a.length ? vazio(a[a.length - 1]) : arr.endsWith('logotipos') ? { arquivo: '', descricao: '' } : ''; if (n && typeof n === 'object' && !Array.isArray(n)) { if ('id' in n) n.id = idNovo('item'); if ('titulo' in n) n.titulo = 'Novo item'; if ('nome' in n) n.nome = 'Novo item' } a.push(n); abertos.add(`${arr}.${a.length - 1}`) }
    mudou(false); atualizar(); return pintar();
  }
  if (d.olho) { marcar(); const p = App.doc.paginas[+d.olho]; p.oculta = !p.oculta; mudou(false); atualizar(); return pintar() }
  if ('novap' in d) { marcar(); const l = App.lista()[App.i]; let k = App.doc.paginas.findIndex(p => p.id === l.id); if (k < 0) k = App.doc.paginas.findIndex(p => p.modelo === 'atividades'); k = Math.min(k, App.doc.paginas.length - 2); const n = { id: idNovo('pagina'), modulo: l.modulo, modelo: 'texto', titulo: 'Nova página', oculta: false, blocos: [{ tipo: 'texto', texto: 'Escreva aqui.' }] }; App.doc.paginas.splice(k + 1, 0, n); mudou(false); App.montarLista(); App.irId(n.id); aba = 'pagina'; return pintar(false) }
  if (d.bloco) { marcar(); const k = $('#novo-bloco').value, a = ler(d.bloco).blocos; a.push({ tipo: k, ...copia(TIPOS[k][1]) }); abertos.add(`${d.bloco}.blocos.${a.length - 1}`); mudou(false); atualizar(); return pintar() }
  if (d.limpa) { marcar(); por(d.limpa, ''); mudou(); return pintar() }
  if ('exporta' in d) { App.baixar('conteudo.js', arquivo(), 'text/javascript'); return App.aviso('Arquivo baixado') }
  if ('restaura' in d) { if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.textContent = 'Clique de novo para confirmar'; return } marcar(); App.doc = copia(original); guarda.tirar('rascunho'); sujo = false; atualizarTudo(); return App.aviso('Rascunho descartado') }
  if ('troca' in d) { const u = $('#a-u').value, s = $('#a-s').value, e = problema(u, s, $('#a-t').value); if (e) return App.aviso(e); b.disabled = true; App.doc.acesso = await novoAcesso(u, s); App.doc.acessoNovo = true; mudou(false); pintar(); return App.aviso('Acesso trocado. Publique para começar a valer.') }
  if ('publicar' in d) publicar(b);
});
async function publicar(b) {
  const g = { dono: $('#g-dono').value.trim(), repo: $('#g-repo').value.trim(), ramo: $('#g-ramo').value.trim() || 'main' }, m = $('#g-msg'); token = $('#g-token').value.trim();
  const diz = (x, ok) => m.innerHTML = `<p class="ajuda" style="margin-top:12px;${ok ? '' : 'background:#FFE9E3'}">${x}</p>`;
  if (!g.dono || !g.repo || !token) return diz('Preencha usuário, repositório e token.');
  delete App.doc.acessoNovo; guarda.por('github', g); b.disabled = true; b.textContent = 'Publicando';
  const u = `https://api.github.com/repos/${encodeURIComponent(g.dono)}/${encodeURIComponent(g.repo)}/contents/js/conteudo.js`, h = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' };
  try {
    const a = await fetch(`${u}?ref=${encodeURIComponent(g.ramo)}`, { headers: h, cache: 'no-store' });
    if (a.status === 401) throw 'O GitHub recusou o token. Confira se foi copiado por inteiro e se não venceu.';
    if (a.status === 404) throw 'Não encontrei o arquivo js/conteudo.js. Confira usuário, repositório e ramo, e se o token tem acesso a este repositório.';
    if (!a.ok) throw `O GitHub respondeu com o código ${a.status}. Tente de novo em alguns minutos.`;
    const sha = (await a.json()).sha, by = new TextEncoder().encode(arquivo()); let s = ''; for (let i = 0; i < by.length; i += 8192) s += String.fromCharCode(...by.subarray(i, i + 8192));
    const r = await fetch(u, { method: 'PUT', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Atualiza o conteúdo da cartilha', content: btoa(s), sha, branch: g.ramo }) });
    if (r.status === 409) throw 'O conteúdo mudou no GitHub durante o envio. Clique em Publicar de novo.';
    if (r.status === 403) throw 'O token não tem permissão para gravar. Ative “Contents: Read and write”.';
    if (!r.ok) throw `O GitHub respondeu com o código ${r.status}.`;
    guarda.tirar('rascunho'); sujo = false; Object.assign(original, copia(App.doc)); diz('Publicado. Em poucos minutos o link mostra a nova versão.', 1); rodape('Tudo publicado');
  } catch (x) { diz(typeof x === 'string' ? x : 'Sem conexão com o GitHub. Verifique a internet e tente de novo.') }
  b.disabled = false; b.textContent = 'Publicar';
}
/* edição direta na página */
const lv = $('#livro');
lv.addEventListener('focusin', v => { const e = v.target.closest('[data-t]'); if (App.editando && e) { e.textContent = ler(e.dataset.t) ?? ''; const n = App.lista().findIndex(p => p.id === e.closest('.pagina').dataset.id); if (n >= 0 && n !== App.i) { App.i = n; App.aoNavegar() } } });
lv.addEventListener('focusout', v => { const e = v.target.closest('[data-t]'); if (!App.editando || !e) return; const n = e.innerText.replace(/ /g, ' ').replace(/\n+$/, ''), a = ler(e.dataset.t) ?? ''; e.innerHTML = App.fmt(n); if (n !== a) { marcar(); por(e.dataset.t, n); mudou(false); if (aba === 'pagina') pintar() } setTimeout(() => { if (!lv.contains(document.activeElement) || !document.activeElement.dataset?.t) atualizar() }, 120) });
lv.addEventListener('paste', v => { const e = v.target.closest?.('[data-t]'); if (App.editando && e) { v.preventDefault(); document.execCommand('insertText', false, v.clipboardData.getData('text/plain')) } });
lv.addEventListener('click', v => { if (App.editando && v.target.closest('a')) v.preventDefault() }, true);
addEventListener('beforeunload', v => { if (App.editando && sujo && !guarda.ler('rascunho', null)) v.preventDefault() });

if (/[?&]editar/.test(location.search)) App.abrirPainel();
else if (location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname)) document.body.classList.add('autor');
})();
