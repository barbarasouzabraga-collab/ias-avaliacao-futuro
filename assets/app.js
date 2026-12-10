/* Avaliação do Futuro · painel de resultados por estado
   Aplicação estática: os dados de cada estado chegam cifrados (AES-GCM) e só se abrem com a senha. */
'use strict';

// ---------------------------------------------------------------- constantes
const SX = {
  geral: { label: 'Geral', cor: '#003C78' },
  meninas: { label: 'Meninas', cor: '#00A8E9' },
  meninos: { label: 'Meninos', cor: '#FFCA00' }
};
const ORDEM_SX = ['geral', 'meninas', 'meninos'];
const CAT5 = [['#CCCCCC', '#003C78'], ['#BCE8F9', '#003C78'], ['#FFD533', '#003C78'], ['#00A8E9', '#003C78'], ['#003C78', '#FFFFFF']];
const CAT4 = [['#CCCCCC', '#003C78'], ['#FFDC59', '#003C78'], ['#00A8E9', '#003C78'], ['#003C78', '#FFFFFF']];
const CAT3 = [['#FFD533', '#003C78'], ['#59C6F0', '#003C78'], ['#003C78', '#FFFFFF']];
const NIV4 = [['Pouco desenvolvido', '#CCCCCC'], ['Medianamente desenvolvido', '#FFDC59'], ['Bastante desenvolvido', '#00A8E9'], ['Muito desenvolvido', '#003C78']];
const SIM = '#8C8279', NAO = '#001E3C';
const MACROS = ['Abertura ao novo', 'Amabilidade', 'Autogestão', 'Engajamento com os outros', 'Resiliência emocional'];
const NOTA_APOIO = 'Porcentagem de estudantes nas categorias "pouco desenvolvido" e "medianamente desenvolvido".';

const slug = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const P = (id, nome, o = {}) => ({ id, nome, tipo: 'fator', itens: nome, rel: nome, apoio: nome, desc: nome, ...o });

const ABAS = [
  { id: 'introducao', nome: 'Introdução', paginas: [
    { id: 'inicio', nome: 'Comece por aqui', tipo: 'inicio' },
    { id: 'guia', nome: 'Guia de uso do painel', tipo: 'guia' },
    { id: 'glossario', nome: 'Glossário', tipo: 'glossario' }] },
  { id: 'mapeamento', nome: 'Mapeamento socioemocional', paginas: MACROS.map((m) => ({ id: slug(m), nome: m, tipo: 'mapa', macro: m })) },
  { id: 'desempenho', nome: 'Desempenho', fonte: 'desempenho', intro: 'Como as competências socioemocionais e outros fatores se relacionam com a proficiência em Língua Portuguesa e Matemática.', paginas: [
    { id: 'visao-geral', nome: 'Visão geral', tipo: 'desempenho' },
    P('autogestao', 'Autogestão', { relTxt: 'a autogestão' }),
    P('abertura-ao-novo', 'Abertura ao novo', { relTxt: 'a abertura ao novo' }),
    P('amabilidade', 'Amabilidade', { relTxt: 'a amabilidade' }),
    P('estrategias', 'Estratégias de monitoramento da aprendizagem', { itens: 'Estratégias de monitoramento de aprendizagem', rel: 'Estratégias de monitoramento', apoio: 'Estratégias de monitoramento de aprendizagem', desc: 'Estratégias de monitoramento de aprendizagem', titItens: 'Com que frequência usam estratégias de monitoramento?', relTxt: 'as estratégias de monitoramento' }),
    P('uso-de-tecnologia', 'Uso de tecnologia', { rel: 'Uso de tecnologias', titItens: 'Com que frequência os estudantes relatam fazer uso de tecnologias no seu cotidiano?', relTxt: 'o uso de tecnologia' }),
    P('respeito', 'Respeito à diversidade', { rel: 'Respeito a diversidade', relTxt: 'o respeito à diversidade' }),
    P('investigativas', 'Interesses em atividades investigativas', { itens: 'Interesse em atividades investigativas', rel: 'Interesse em atividades investigativas', apoio: 'Investigativo', desc: 'Interesse em atividades investigativas', titItens: 'Qual a percepção dos estudantes sobre atividades investigativas?', relTxt: 'o interesse em atividades investigativas' }),
    P('pertencimento', 'Pertencimento escolar', { titItens: 'Qual a percepção dos estudantes sobre pertencer?', relTxt: 'pertencer' }),
    P('bullying', 'Exposição ao bullying', { rel: 'Vítima de bullying', relTxt: 'a exposição ao bullying (vítima de bullying)' })] },
  { id: 'convivencia', nome: 'Convivência e clima escolar', fonte: 'clima', intro: 'Como os estudantes se relacionam com os outros e consigo mesmos, e como se sentem na escola.', paginas: [
    { id: 'visao-geral', nome: 'Visão geral', tipo: 'clima' },
    P('amabilidade', 'Amabilidade', { relTxt: 'a amabilidade' }),
    P('engajamento', 'Engajamento com os outros', { relTxt: 'o engajamento com os outros' }),
    P('resiliencia', 'Resiliência emocional', { relTxt: 'a resiliência emocional' }),
    P('pertencimento', 'Pertencimento escolar', { titItens: 'Qual a percepção dos estudantes sobre pertencer?', relTxt: 'pertencer' }),
    P('saude-mental', 'Saúde mental', { relTxt: 'a saúde mental' })] },
  { id: 'diversidade', nome: 'Valorização à diversidade', fonte: 'abertura', intro: 'Abertura ao novo, respeito à diversidade e exposição ao bullying: como os estudantes lidam com a diferença.', paginas: [
    { id: 'visao-geral', nome: 'Visão geral', tipo: 'diversidade' },
    P('abertura-ao-novo', 'Abertura ao novo', { relTxt: 'a abertura ao novo' }),
    P('amabilidade', 'Amabilidade', { relTxt: 'a amabilidade' }),
    P('bullying', 'Exposição ao bullying', { rel: 'Vítima de bullying', relTxt: 'a exposição ao bullying (vítima de bullying)' }),
    P('respeito', 'Respeito à diversidade', { rel: 'Respeito a diversidade', relTxt: 'o respeito à diversidade' }),
    P('tecnologias-sociais', 'Uso de tecnologias sociais', { itens: 'Uso de tecnologia', rel: 'Uso de tecnologias - Social', apoio: 'Uso de tecnologia', desc: 'Uso de tecnologia', titItens: 'Com que frequência os estudantes relatam fazer uso de tecnologias no seu cotidiano?', relTxt: 'o uso de tecnologias sociais' })] },
  { id: 'futuro', nome: 'Futuro profissional', intro: 'O que os estudantes gostariam de fazer: o interesse em seis tipos de atividades profissionais.', paginas: [
    { id: 'visao-geral', nome: 'Visão geral', tipo: 'futuro' }] }
];

// ---------------------------------------------------------------- estado
const S = { cfg: null, uf: null, D: null, sel: ['geral'], reg: 'estado', disc: 'LP', fator: 'Respeito à diversidade', busca: '' };
const $ = (q, el = document) => el.querySelector(q);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const R = Math.round;
const pct = (x) => R(x) + '%';
const f1 = (x) => x.toFixed(1).replace('.', ',');
const f2 = (x) => x.toFixed(2).replace('.', ',');
const br = (x) => String(x).replace('.', ',');
const lugar = () => (S.reg === 'estado' ? S.D.meta.estado : S.reg);
const noEstado = () => S.reg === 'estado';
const multi = () => S.sel.length > 1;
const doRecorte = (arr) => (arr || []).filter((x) => x.regiao === S.reg);
const porSexo = (arr) => { const o = {}; arr.forEach((x) => { o[x.sexo] = x; }); return o; };
const tip = (t, larga) => `<span class="tip${larga ? ' larga' : ''}">${t}</span>`;
const bola = (cor) => `<span class="b" style="background:${cor}"></span>`;
const desc = (nome) => (S.D.descricoes || {})[nome] || '';
const curadoria = (aba, pag) => (noEstado() && S.D.curadoria && S.D.curadoria[aba + '/' + pag]) || {};

function legendaSexo() {
  if (!multi()) return '';
  return `<div class="legenda">${S.sel.map((k) => `<span>${bola(SX[k].cor)}<b>${SX[k].label}</b></span>`).join('')}</div>`;
}
const vazio = (t = 'Não há dados para este recorte.') => `<div class="vazio">${t}</div>`;

// ---------------------------------------------------------------- entrada e cifra
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function decifrar(pacote, senha) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  const chave = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(pacote.sal), iterations: pacote.iter, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const bruto = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(pacote.iv) }, chave, b64(pacote.dados));
  const fluxo = new Blob([bruto]).stream().pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(fluxo).text());
}

function telaEntrada() {
  const estados = S.cfg.estados;
  if (!S.uf && estados.length === 1) S.uf = estados[0].uf;
  const atual = estados.find((e) => e.uf === S.uf);
  document.title = 'Avaliação do Futuro · Painel de resultados';
  $('#app').innerHTML = `
  <div class="entrada">
    <div class="entrada-marca">
      <svg aria-hidden="true" width="360" height="360" viewBox="0 0 120 120"><path d="M20 100 L20 52 Q20 30 42 30 L78 30 Q100 30 100 52 L100 100 Z" fill="#33BBEE"/><rect x="40" y="48" width="40" height="5" fill="#FFCA00"/><rect x="40" y="62" width="28" height="5" fill="#FFCA00"/></svg>
      <div class="sobre">PAINEL DE RESULTADOS</div>
      <h1>AVALIAÇÃO<br>DO FUTURO</h1>
      <div class="lema">O que os dados dizem sobre<br>quem são, como aprendem<br>e o que sonham nossos jovens</div>
    </div>
    <form class="entrada-form" id="form-entrada" autocomplete="on">
      <img class="logo" src="assets/logo-ias.png" alt="Instituto Ayrton Senna">
      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="titulo-redes" id="t-redes">ESCOLHA SUA REDE</div>
        <div class="redes" role="group" aria-labelledby="t-redes">
          ${estados.map((e) => `<button type="button" data-acao="uf" data-v="${e.uf}" aria-pressed="${e.uf === S.uf}" title="${esc(e.nome)}">${e.uf}</button>`).join('')}
        </div>
      </div>
      <div class="campo">
        <label for="senha">${atual ? 'Senha de acesso de ' + esc(atual.nome) : 'Escolha a rede para digitar a senha'}</label>
        <input type="text" name="username" value="${esc(S.uf || '')}" autocomplete="username" class="oculto" aria-hidden="true" tabindex="-1">
        <div class="linha">
          <input id="senha" type="password" autocomplete="current-password" placeholder="Digite a senha da sua secretaria" ${atual ? '' : 'disabled'} required>
          <button class="btn-entrar" type="submit" ${atual ? '' : 'disabled'}>ENTRAR</button>
        </div>
        <div class="erro" id="erro" role="alert"></div>
        <div class="ajuda">Os resultados ficam protegidos e só se abrem com a senha. Cada rede vê apenas os próprios dados.</div>
      </div>
      <div class="entrada-rodape"><span>Aplicação e análise dos dados</span><img src="assets/logo-caed.png" alt="CAEd UFJF"></div>
    </form>
  </div>`;
  const senha = $('#senha'); if (atual) senha.focus();
  $('#form-entrada').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const bt = $('.btn-entrar'); bt.disabled = true; bt.textContent = 'ABRINDO…'; $('#erro').textContent = '';
    try {
      const pacote = await (await fetch(atual.arquivo, { cache: 'no-cache' })).json();
      let D;
      try { D = await decifrar(pacote, senha.value); } catch (e) { throw new Error('senha'); }
      S.D = D;
      try { sessionStorage.setItem('af_dados', JSON.stringify(D)); } catch (e) { /* sem armazenamento: segue só nesta visita */ }
      preparar();
      if (!location.hash || location.hash === '#') history.replaceState(null, '', '#/introducao/inicio');
      desenhar();
    } catch (e) {
      $('#erro').textContent = e.message === 'senha' ? 'Senha incorreta. Confira e tente de novo.' : 'Não foi possível carregar os dados. Verifique a conexão e tente de novo.';
      bt.disabled = false; bt.textContent = 'ENTRAR'; senha.select();
    }
  });
}

// ---------------------------------------------------------------- moldura
function rota() {
  const [, a, p] = (location.hash || '').split('/');
  const aba = ABAS.find((x) => x.id === a) || ABAS[0];
  const pag = aba.paginas.find((x) => x.id === p) || aba.paginas[0];
  return { aba, pag };
}

function heroi(chapeu, titulo, texto, manchete) {
  return `<div class="heroi">
    <svg class="enfeite" aria-hidden="true" width="230" height="230" viewBox="0 0 100 100"><circle cx="36" cy="40" r="20" fill="#33BBEE"/><circle cx="66" cy="44" r="16" fill="#33BBEE"/><path d="M10 95 Q12 66 36 66 Q60 66 62 95 Z" fill="#33BBEE"/><rect x="64" y="70" width="26" height="5" fill="#FFCA00"/><rect x="70" y="80" width="20" height="5" fill="#FFCA00"/></svg>
    <div class="conteudo">
      <div class="chapeu">${esc(chapeu)} · ${esc(lugar())}</div>
      <h1>${titulo}</h1>
      ${texto ? `<p class="desc">${esc(texto)}</p>` : ''}
      ${manchete ? `<div class="manchete"><b>${esc(manchete.titulo)}</b><p>${esc(manchete.texto)}</p></div>` : ''}
    </div></div>`;
}

function desenhar() {
  const { aba, pag } = rota();
  const D = S.D;
  document.title = `${pag.nome} · ${aba.nome} · Avaliação do Futuro ${D.meta.uf}`;
  const opcoes = [['estado', D.meta.estado]].concat(D.meta.regioes.map((r) => [r, r]));
  let conteudo;
  try { conteudo = PAGINAS[pag.tipo](aba, pag); } catch (e) { console.error(e); conteudo = `<div class="pagina">${vazio('Não foi possível montar esta página com os dados carregados.')}</div>`; }
  const y = window.scrollY;
  $('#app').innerHTML = `
  <header class="topo">
    <img class="logo" src="assets/logo-ias.png" alt="Instituto Ayrton Senna">
    <nav class="abas" aria-label="Indicadores">
      ${ABAS.map((a) => `<a href="#/${a.id}/${a.paginas[0].id}" ${a === aba ? 'aria-current="page"' : ''}>${a.nome}</a>`).join('')}
    </nav>
    <div class="sexos" role="group" aria-label="Sexo (escolha um ou mais)">
      ${ORDEM_SX.map((k) => { const on = S.sel.includes(k); return `<button data-acao="sexo" data-v="${k}" aria-pressed="${on}"><span class="bola" style="background:${SX[k].cor};color:${on ? '#fff' : SX[k].cor}"></span>${SX[k].label}</button>`; }).join('')}
      <button class="sair" data-acao="sair">Sair</button>
    </div>
  </header>
  <div class="corpo">
    <aside class="lado">
      <div style="display:flex;flex-direction:column;gap:8px">
        <label for="ver">VER DADOS DE</label>
        <select id="ver" data-acao="regiao">${opcoes.map(([v, t]) => `<option value="${esc(v)}" ${v === S.reg ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
        <span class="dica">Escolha uma mesorregião para ver estes mesmos dados apenas dela.</span>
      </div>
      <nav aria-label="${esc(aba.nome)}">
        ${aba.paginas.map((p) => `<a href="#/${aba.id}/${p.id}" ${p === pag ? 'aria-current="page"' : ''}>${esc(p.nome)}</a>`).join('')}
      </nav>
    </aside>
    <main id="conteudo" tabindex="-1">${conteudo}</main>
  </div>
  <footer class="rodape">
    <div style="max-width:720px;line-height:1.5">Fonte: Avaliação do Futuro, Instituto Ayrton Senna. Estudantes da 3ª série do Ensino Médio de ${esc(D.meta.estado)}.${noEstado() ? '' : ' Recorte: ' + esc(S.reg) + '.'}</div>
    <div class="marcas"><img src="assets/logo-ias.png" alt="Instituto Ayrton Senna"><img src="assets/logo-caed.png" alt="CAEd UFJF"></div>
  </footer>`;
  return y;
}

// ---------------------------------------------------------------- peças de gráfico
function coresPara(n) { return n === 5 ? CAT5 : n === 4 ? CAT4 : n === 3 ? CAT3 : CAT5.slice(0, n); }
const curto = (op) => op.split('. ')[0];

/* barra empilhada de um item para um sexo; inv = lida pelo lado favorável (ordem invertida) */
function barraItem(k, dist, ops, inv) {
  const n = dist.length, cores = coresPara(n), L = SX[k].label;
  const ord = inv ? dist.map((_, i) => n - 1 - i) : dist.map((_, i) => i);
  const soma = dist.reduce((a, b) => a + b, 0) || 1;
  const segs = ord.map((j, pos) => `<div class="tt" tabindex="0" style="width:${dist[j] / soma * 100}%;background:${cores[pos][0]};color:${cores[pos][1]}">${R(dist[j]) >= 6 ? pct(dist[j]) : ''}${tip(esc(L + ' · ' + ops[j] + ': ' + pct(dist[j])))}</div>`).join('');
  const e = dist[ord[0]] + dist[ord[1]], d = dist[ord[n - 2]] + dist[ord[n - 1]];
  return `<div class="linha-barra">
    ${multi() ? `<span class="quem">${L}</span>` : ''}
    <b class="ponta esq tt" tabindex="0">${pct(e)}${tip(esc(`${L} · "${curto(ops[ord[0]])}" + "${curto(ops[ord[1]])}": ${pct(e)}`))}</b>
    <div class="barra" style="height:${multi() ? 26 : 32}px">${segs}</div>
    <b class="ponta dir tt" tabindex="0">${pct(d)}${tip(esc(`${L} · "${curto(ops[ord[n - 2]])}" + "${curto(ops[ord[n - 1]])}": ${pct(d)}`))}</b>
  </div>`;
}

/* agrupa as linhas de itens por código, mantendo a ordem da planilha */
function juntarItens(linhas) {
  const m = new Map();
  linhas.forEach((x) => {
    if (!m.has(x.cod)) m.set(x.cod, { cod: x.cod, texto: x.texto, comp: x.comp, polo: x.polo, ops: x.ops, d: {} });
    m.get(x.cod).d[x.sexo] = x.dist.map((v) => v ?? 0); // categoria sem respostas = 0%
  });
  return [...m.values()];
}

function blocoItens(itens, inv) {
  if (!itens.length) return vazio();
  const mesmas = itens.every((i) => i.ops.join('|') === itens[0].ops.join('|'));
  const umItem = (it) => {
    const sx = S.sel.filter((k) => it.d[k]);
    const n = it.ops.length;
    const ops = inv ? [...it.ops].reverse() : it.ops;
    return `<div class="item"><div class="pergunta">${esc(it.texto)}</div>
      ${sx.length ? sx.map((k) => barraItem(k, it.d[k], it.ops, inv)).join('') : vazio()}
      ${mesmas ? '' : `<div class="extremos" style="padding:0 58px 0 ${multi() ? 152 : 58}px"><span>${esc(curto(ops[0]))}</span><span>${esc(curto(ops[n - 1]))}</span></div>`}
    </div>`;
  };
  let leg = '';
  if (mesmas) {
    const n = itens[0].ops.length, cores = coresPara(n);
    const ops = inv ? [...itens[0].ops].reverse() : itens[0].ops;
    leg = `<div class="legenda caixa">${ops.map((o, i) => `<span><span class="q" style="background:${cores[i][0]}"></span>${esc(curto(o))}</span>`).join('')}</div>`;
  }
  const comps = [...new Set(itens.map((i) => i.comp))];
  let corpo;
  if (comps.length > 1) {
    comps.sort((a, b) => a.localeCompare(b, 'pt'));
    corpo = comps.map((c) => `<div class="faceta">
      <div class="tt nome" tabindex="0"><span class="sub">${esc(c)}</span>${desc(c) ? tip(`<b>${esc(c)}</b><br>${esc(desc(c))}`, true) : ''}</div>
      ${itens.filter((i) => i.comp === c).map(umItem).join('')}</div>`).join('');
  } else corpo = `<div class="lista">${itens.map(umItem).join('')}</div>`;
  return leg + legendaSexo() + `<div class="lista" style="gap:48px">${corpo}</div>`;
}

function blocoSimNao(itens) {
  const motivo = (t) => { const m = t.match(/por causa (.*?)\??$/i); return m ? '…por causa ' + m[1] : t; };
  const ordenados = [...itens].sort((a, b) => ((b.d[S.sel[0]] || [0])[0]) - ((a.d[S.sel[0]] || [0])[0]));
  const mot = (t) => motivo(t).replace('…por causa ', '');
  return `<div class="legenda caixa"><span><span class="q" style="background:${SIM}"></span>Sim, sofreu bullying por esse motivo</span><span><span class="q" style="background:${NAO}"></span>Não</span></div>
  ${legendaSexo()}
  <div class="lista">${ordenados.map((it) => `<div class="item"><div class="pergunta">${esc(motivo(it.texto))}</div>
    ${S.sel.filter((k) => it.d[k]).map((k) => { const [s, n] = it.d[k], L = SX[k].label, tot = s + n || 1;
      return `<div class="linha-barra">${multi() ? `<span class="quem">${L}</span>` : ''}
        <div class="barra" style="height:${multi() ? 28 : 34}px;font-size:14px;font-weight:800;color:#fff">
          <div class="tt" tabindex="0" style="width:${s / tot * 100}%;min-width:44px;background:${SIM}">${pct(s)}${tip(esc(`${L} · sim, por causa ${mot(it.texto)}: ${pct(s)}`))}</div>
          <div class="tt" tabindex="0" style="flex:1;background:${NAO};justify-content:flex-end;padding-right:12px">${pct(n)}${tip(esc(`${L} · não, por causa ${mot(it.texto)}: ${pct(n)}`))}</div>
        </div></div>`; }).join('')}</div>`).join('')}</div>`;
}

/* haltere: % que precisa de apoio em cada competência; cor por sexo */
function halteres(linhas, ordenar = true) {
  const m = new Map();
  linhas.forEach((x) => { if (!m.has(x.comp)) m.set(x.comp, { c: x.comp, macro: x.macro || MACRO_DE[x.comp] || '', v: {} }); m.get(x.comp).v[x.sexo] = x.pct; });
  let comps = [...m.values()].filter((c) => S.sel.some((k) => c.v[k] != null));
  if (!comps.length) return vazio();
  const ref = S.sel[0];
  if (ordenar) comps.sort((a, b) => (b.v[ref] ?? -1) - (a.v[ref] ?? -1));
  return legendaSexo() + `<div class="halteres">${comps.map((c) => {
    const ks = S.sel.filter((k) => c.v[k] != null);
    const vals = ks.map((k) => R(c.v[k])); const lo = Math.min(...vals), hi = Math.max(...vals);
    return `<div class="haltere">
      <div class="tt comp" tabindex="0"><b class="sub">${esc(c.c)}</b><br><small>${esc(c.macro)}</small>${desc(c.c) ? tip(`<b>${esc(c.c)}</b><br>${esc(desc(c.c))}`, true) : ''}</div>
      <div class="trilho"><div class="base"></div><div class="faixa" style="left:${lo}%;width:${hi - lo}%"></div>
        ${ks.map((k) => `<div class="tt ponto" tabindex="0" style="left:${R(c.v[k])}%;background:${SX[k].cor}">${tip(esc(`${SX[k].label}: ${pct(c.v[k])} precisam de apoio em ${c.c}`))}</div>`).join('')}</div>
      <div class="vals">${ks.map((k) => `<span>${bola(SX[k].cor)}<b>${pct(c.v[k])}</b></span>`).join('')}</div>
    </div>`; }).join('')}</div>
    <div class="nota">Passe o mouse sobre o nome da competência para ver o que ela significa. Nota: ${NOTA_APOIO}</div>`;
}

/* escada: medida do fator em cada nível de desenvolvimento da competência */
function escadas(linhas, medida) {
  const m = new Map();
  linhas.forEach((x) => { if (!m.has(x.comp)) m.set(x.comp, {}); m.get(x.comp)[x.sexo] = x.v; });
  const todos = [...m.values()].flatMap((o) => Object.values(o).flat()).filter((v) => v != null);
  if (!todos.length) return '';
  const pequena = Math.max(...todos) < 5;
  const lo = pequena ? 0 : Math.min(40, Math.floor(Math.min(...todos)) - 2), hi = pequena ? Math.max(1.2, Math.max(...todos)) : Math.max(62, Math.ceil(Math.max(...todos)));
  const H = (v) => (v == null ? 0 : (v - lo) / (hi - lo) * 140 + 6);
  const fmt = (v) => (v == null ? '—' : pequena ? f2(v) : String(R(v)));
  const ganho = (v) => { if (v[0] == null || v[3] == null) return '—'; if (pequena) { const d = v[3] - v[0]; return (d >= 0 ? '+' : '−') + f2(Math.abs(d)); } const d = R(v[3]) - R(v[0]); return (d >= 0 ? '+' : '−') + Math.abs(d) + ' pontos'; };
  const cards = [...m.entries()].map(([c, o]) => {
    const ks = S.sel.filter((k) => o[k]);
    if (!ks.length) return '';
    return `<div class="escada">
      <div class="tt" tabindex="0"><b class="comp sub">${esc(c)}</b>${desc(c) ? tip(`<b>${esc(c)}</b><br>${esc(desc(c))}`, true) : ''}</div>
      <div class="ganhos">${ks.map((k) => `<span>${multi() ? bola(SX[k].cor) + SX[k].label + ':' : ''}<b>${ganho(o[k])}</b> do primeiro ao último degrau</span>`).join('')}</div>
      <div class="grupos">${ks.map((k) => `<div class="grupo">
        <div class="degraus">${o[k].map((v, i) => `<div class="tt" tabindex="0"><span>${fmt(v)}</span><div style="height:${H(v)}px;background:${NIV4[i][1]}"></div>${tip(esc(`${SX[k].label} · ${c} ${NIV4[i][0].toLowerCase()}: ${medida} ${fmt(v)}`))}</div>`).join('')}</div>
        <div class="degraus-eixo"><span>pouco</span><span>mediano</span><span>bastante</span><span>muito</span></div>
        ${multi() ? `<div class="rotulo-grupo" style="border-color:${SX[k].cor}">${bola(SX[k].cor)}${SX[k].label}</div>` : ''}
      </div>`).join('')}</div></div>`;
  }).join('');
  return { pequena, html: `<div class="legenda">${NIV4.map(([n, c]) => `<span><span class="q" style="background:${c}"></span>${n}</span>`).join('')}</div>
    <div class="escadas" style="grid-template-columns:repeat(auto-fit,minmax(min(${multi() ? 620 : 280}px,100%),1fr))">${cards}</div>` };
}

/* pessoas: cada figura vale 10%; a parte pintada é a fração */
function pessoas(p, cor) {
  const fig = (c) => `<svg width="30" height="42" viewBox="0 0 44 56" aria-hidden="true"><circle cx="22" cy="13" r="11" fill="${c}"/><path d="M4 56 Q4 28 22 28 Q40 28 40 56 Z" fill="${c}"/></svg>`;
  return `<div class="pessoas">${Array.from({ length: 10 }, (_, i) => `<div class="pessoa">${fig('#33639A')}<div class="cheio" style="width:${Math.max(0, Math.min(1, p / 10 - i)) * 30}px">${fig(cor)}</div></div>`).join('')}</div>`;
}
const corNoEscuro = (k) => (k === 'geral' ? '#FFFFFF' : SX[k].cor);

function painelPessoas(bl) {
  const linhas = bl.linhas; // quadro fixo do BI: mostra sempre todas as linhas
  return `<section class="painel">
    <div class="chapeu">${esc(bl.titulo).toUpperCase()}</div>
    <p style="margin:0;font-size:18px;line-height:1.5;max-width:820px">${esc(bl.texto)}</p>
    ${linhas.length ? linhas.map((l) => { const c = corNoEscuro(l.grupo), L = (SX[l.grupo] || { label: l.grupo }).label;
      return `<div class="linha-pessoas"><div class="info"><div class="quem">${bola(c)}${esc(L)}</div><div class="pct" style="color:${c}">${br(l.pct)}%</div><div style="font-size:15px;line-height:1.35">${esc(l.texto)}</div></div>
        <div class="tt" tabindex="0" role="img" aria-label="${esc(L + ': ' + br(l.pct) + '% ' + l.texto)}">${tip(esc(L + ': ' + br(l.pct) + '% ' + l.texto))}${pessoas(l.pct, c)}</div></div>`; }).join('')
      : '<div style="font-size:15px">Os números deste quadro se referem a um sexo que não está selecionado no filtro.</div>'}
    <div class="nota">${esc(bl.nota || '')} Cada pessoa representa 10% dos estudantes; a parte pintada mostra a fração.</div>
  </section>`;
}

function aviso(bl) {
  return `<div class="aviso">${bl.rotulo ? `<span class="selo">${esc(bl.rotulo)}</span>` : ''}<div>${bl.texto}</div>${bl.nota ? `<div class="nota">${esc(bl.nota)}</div>` : ''}</div>`;
}

const secao = (titulo, texto, corpo) => `<section class="bloco"><h2>${titulo}</h2>${texto ? `<p>${texto}</p>` : ''}${corpo}</section>`;

// ---------------------------------------------------------------- páginas
let MACRO_DE = {};

const PAGINAS = {
  // ----- Introdução
  inicio(aba) {
    const n = porSexo(doRecorte(S.D.mapeamento).filter((x) => !x.comp && x.macro === MACROS[0]));
    return heroi('Painel de resultados', 'AVALIAÇÃO<br>DO FUTURO', 'O que os dados dizem sobre quem são, como aprendem e o que sonham os jovens da 3ª série do Ensino Médio.') + `
    <div class="pagina">
      ${n.geral ? secao('Quem respondeu', '', `<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 16px"><span style="font-size:48px;font-weight:800">${n.geral.n.toLocaleString('pt-BR')}</span><span style="font-size:18px">estudantes da 3ª série do Ensino Médio${noEstado() ? '' : ' nesta mesorregião'}</span></div>`) : ''}
      ${secao('Comece por aqui', 'Cada aba do menu superior reúne um tema. Dentro dela, os botões da lateral abrem os detalhes de cada fator.', `<div class="caminhos">
        ${ABAS.slice(1).map((a) => `<a href="#/${a.id}/${a.paginas[0].id}"><b>${a.nome}</b><span>${esc(a.intro || 'Como os estudantes se percebem em cada macrocompetência socioemocional.')}</span></a>`).join('')}
        <a href="#/introducao/guia"><b>Guia de uso do painel</b><span>Como navegar e usar os filtros.</span></a>
        <a href="#/introducao/glossario"><b>Glossário</b><span>O que significa cada competência e fator.</span></a>
      </div>`)}
    </div>`;
  },
  guia() {
    const passos = [
      ['Escolha o tema no menu superior', 'Mapeamento socioemocional, Desempenho, Convivência e clima escolar, Valorização à diversidade e Futuro profissional.'],
      ['Aprofunde pela lateral', 'Em cada tema, a Visão geral resume os resultados; os outros botões detalham cada fator.'],
      ['Compare meninas e meninos', 'Os botões Geral, Meninas e Meninos, no alto, podem ser combinados. Com mais de um marcado, cada gráfico mostra os grupos lado a lado, identificados pelo nome ou pela cor.'],
      ['Veja uma mesorregião', 'Em "Ver dados de", troque o estado por uma mesorregião. Todos os gráficos passam a mostrar apenas os dados dela. Os textos de destaque, escritos para o estado, ficam ocultos.'],
      ['Passe o mouse (ou toque) nos gráficos', 'Cada barra, ponto e nome de competência mostra o valor exato ou a definição.'],
      ['Leia as pontas das barras', 'Os números maiores nas pontas somam as duas respostas de cada extremo. As afirmações desfavoráveis aparecem invertidas, sempre lidas pelo lado favorável.']];
    return heroi('Introdução', 'GUIA DE USO<br>DO PAINEL', '') + `<div class="pagina">${secao('Como navegar', '', `<ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:16px;font-size:17px;line-height:1.5">${passos.map(([t, d]) => `<li><b>${t}.</b> ${d}</li>`).join('')}</ol>`)}
      ${secao('Sobre os números', '', `<p class="texto">Os percentuais aparecem arredondados, sem casas decimais; por isso, as partes de uma barra podem somar 99% ou 101%. As médias de interesse profissional usam uma casa decimal porque a escala vai só de 1 a 5.</p>`)}</div>`;
  },
  glossario() {
    const itens = Object.entries(S.D.descricoes || {}).sort((a, b) => a[0].localeCompare(b[0], 'pt'));
    return heroi('Introdução', 'GLOSSÁRIO', 'Termos e conceitos usados no painel.') + `<div class="pagina"><section class="bloco">
      <label class="rotulo" for="busca">PROCURAR</label><input id="busca" class="busca" data-acao="busca" type="search" placeholder="Digite parte do nome" value="${esc(S.busca)}">
      <div class="glossario" id="glossario">${itens.map(([n, d]) => `<div data-nome="${esc(n.toLowerCase())}"><b>${esc(n)}</b><p>${esc(d)}</p></div>`).join('')}</div></section></div>`;
  },

  // ----- Mapeamento socioemocional
  mapa(aba, pag) {
    const rec = doRecorte(S.D.mapeamento);
    const macro = porSexo(rec.filter((x) => x.macro === pag.macro && !x.comp));
    const NV = NIV4.map((x) => x[0]);
    const g = macro.geral;
    let quem = '';
    if (g) {
      const partes = [['Meninas', macro.meninas ? macro.meninas.n : 0, '#BCE8F9'], ['Meninos', macro.meninos ? macro.meninos.n : 0, '#59C6F0']];
      const resto = g.n - partes[0][1] - partes[1][1]; if (resto > 0) partes.push(['Não declararam', resto, '#CCCCCC']);
      quem = secao('Quem respondeu', '', `<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 16px"><span style="font-size:48px;font-weight:800">${g.n.toLocaleString('pt-BR')}</span><span style="font-size:18px">estudantes da 3ª série do Ensino Médio</span></div>
        <div class="barra grossa" style="flex:none;height:44px;font-size:15px">${partes.map(([nm, q, bg]) => `<div class="tt" tabindex="0" style="width:${q / g.n * 100}%;background:${bg};text-align:center">${q / g.n > 0.12 ? nm + ' · ' + q.toLocaleString('pt-BR') : ''}${tip(esc(`${nm}: ${q.toLocaleString('pt-BR')} estudantes (${pct(q / g.n * 100)})`))}</div>`).join('')}</div>
        ${resto > 0 ? `<div class="nota">Os recortes por sexo consideram apenas quem declarou o sexo: ${partes[0][1].toLocaleString('pt-BR')} meninas e ${partes[1][1].toLocaleString('pt-BR')} meninos.</div>` : ''}`);
    }
    const dist = S.sel.filter((k) => macro[k]).map((k) => { const v = macro[k].dist, s = v.reduce((a, b) => a + b, 0) || 1, L = SX[k].label, e = v[0] + v[1], d = v[2] + v[3];
      return `<div class="linha-barra">${multi() ? `<span class="quem" style="font-size:15px">${L}</span>` : ''}
        <b class="ponta esq tt" tabindex="0">${pct(e)}${tip(esc(L + ' · pouco + medianamente desenvolvido: ' + pct(e)))}</b>
        <div class="barra grossa" style="height:${multi() ? 34 : 44}px;font-size:15px">${v.map((x, i) => `<div class="tt" tabindex="0" style="width:${x / s * 100}%;background:${CAT4[i][0]};color:${CAT4[i][1]}">${R(x) >= 5 ? pct(x) : ''}${tip(esc(L + ' · ' + NV[i] + ': ' + pct(x)))}</div>`).join('')}</div>
        <b class="ponta dir tt" tabindex="0">${pct(d)}${tip(esc(L + ' · bastante + muito desenvolvido: ' + pct(d)))}</b></div>`; }).join('');
    // top 3 em todas as macrocompetências
    const comps = rec.filter((x) => x.comp);
    const BG = { geral: '#D5ECFA', meninas: '#B3DDF6', meninos: '#7FD2F6' };
    const top = S.sel.map((k) => { const l = comps.filter((x) => x.sexo === k).map((x) => ({ c: x.comp, p: x.dist[0] + x.dist[1] })).sort((a, b) => b.p - a.p).slice(0, 3);
      return l.length ? `<div class="cartao" style="background:${BG[k]}"><div class="grupo">${SX[k].label}</div>${l.map((x, i) => `<div class="pos tt" tabindex="0"><span class="n">${i + 1}</span><span style="font-size:16px">${esc(x.c)}</span><b>${pct(x.p)}</b>${tip(`<b>${esc(x.c)}</b><br>${esc(desc(x.c))}`, true)}</div>`).join('')}</div>` : ''; }).join('');
    const apoio = comps.filter((x) => x.macro === pag.macro).map((x) => ({ comp: x.comp, macro: x.macro, sexo: x.sexo, pct: x.dist[0] + x.dist[1] }));
    return heroi('Mapeamento socioemocional', esc(pag.macro), desc(pag.macro)) + `<div class="pagina">
      ${quem}
      ${secao('Como os estudantes<br>se percebem?', `Distribuição dos estudantes em ${esc(pag.macro)}. Nas pontas, em fonte maior: à esquerda, "pouco" + "medianamente desenvolvido"; à direita, "bastante" + "muito desenvolvido".`,
        `<div class="legenda caixa">${NIV4.map(([n, c]) => `<span><span class="q" style="background:${c}"></span>${n}</span>`).join('')}</div>${dist || vazio()}`)}
      <section class="painel"><div class="chapeu">EM TODAS AS MACROCOMPETÊNCIAS</div><div class="grande">Onde os estudantes mais precisam de apoio</div>
        <div class="cartoes">${top || vazio()}</div><div class="nota">${NOTA_APOIO} Este quadro não muda com a macrocompetência escolhida.</div></section>
      ${secao('Qual a porcentagem de estudantes<br>com mais dificuldades em cada competência?', `As competências de ${esc(pag.macro)}. Porcentagem de estudantes que se percebem pouco ou medianamente desenvolvidos.`, halteres(apoio))}
    </div>`;
  },

  // ----- página de fator (desdobramentos)
  fator(aba, pag) {
    const fonte = aba.fonte, cur = curadoria(aba.id, pag.id);
    const itens = juntarItens(doRecorte(S.D.itens[fonte]).filter((x) => x.fator === pag.itens));
    const sn = itens.filter((i) => i.ops.length === 2), outros = itens.filter((i) => i.ops.length !== 2);
    const partes = [];
    if (cur.aviso) partes.push(aviso(cur.aviso));
    if (sn.length) partes.push(secao('Por que motivos sofrem<br>bullying?', `“Nos últimos 30 dias, seus colegas lhe esculacharam, zombaram, zoaram, caçoaram, mangaram, intimidaram ou humilharam por causa…” Respostas <b>sim</b> e <b>não</b>, do motivo mais citado ao menos citado.`, blocoSimNao(sn)));
    if (outros.some((i) => i.polo === 0)) {
      partes.push(secao('Afirmações<br>favoráveis', 'Frases escritas no sentido favorável: aqui, <b>concordar é um bom sinal</b>. Nas pontas, em fonte maior, a soma das duas respostas de cada extremo.', blocoItens(outros.filter((i) => i.polo !== 0), false)));
      partes.push(secao('Afirmações<br>desfavoráveis', 'Frases escritas no sentido contrário: aqui, <b>concordar é sinal de dificuldade</b>. Por isso as respostas aparecem invertidas, lidas pelo lado favorável, para que o azul-escuro à direita seja sempre o melhor cenário, como nas afirmações favoráveis.', `<div class="nota" style="font-size:15px">Nas pontas, em fonte maior: à esquerda, as duas respostas de maior concordância (o sinal de dificuldade); à direita, as duas de menor concordância.</div>` + blocoItens(outros.filter((i) => i.polo === 0), true)));
    } else if (outros.length) {
      const tit = sn.length ? 'Com que frequência<br>sofrem bullying?' : esc(pag.titItens || `Como os estudantes se percebem em ${pag.nome.toLowerCase()}?`);
      partes.push(secao(tit, 'Respostas a cada pergunta. Os números maiores nas pontas somam as duas respostas de cada extremo.', blocoItens(outros, false)));
    }
    if (cur.pessoas) partes.push(painelPessoas(cur.pessoas));
    const rel = doRecorte(S.D.relacao[fonte]).filter((x) => x.fator === pag.rel);
    if (rel.length) {
      const e = escadas(rel, pag.nome.toLowerCase());
      const txt = e.pequena ? `Cada degrau é um nível de desenvolvimento na competência. A altura é a medida de ${esc(pag.nome.toLowerCase())} desse grupo.`
        : `Cada degrau é um nível de desenvolvimento na competência. A altura é a medida de ${esc(pag.nome.toLowerCase())} desse grupo (escala com média 50).`;
      partes.push(secao(`Como o socioemocional se<br>relaciona com ${esc(pag.relTxt || pag.nome.toLowerCase())}?`, txt, legendaSexo() + e.html));
    }
    const ap = doRecorte(S.D.apoio[fonte]).filter((x) => x.fator === pag.apoio);
    if (ap.length) partes.push(secao('Em quais competências<br>precisam de mais apoio?', `As competências associadas a ${esc(pag.nome.toLowerCase())}. Porcentagem de estudantes que se percebem pouco ou medianamente desenvolvidos.`, halteres(ap)));
    return heroi(aba.nome, esc(pag.nome), desc(pag.desc), cur.manchete) + `<div class="pagina">${partes.join('') || vazio()}</div>`;
  },

  // ----- Desempenho · visão geral
  desempenho(aba, pag) {
    const cur = curadoria(aba.id, pag.id);
    const rec = doRecorte(S.D.proficiencia);
    const ORDEM = ['Autogestão', 'Abertura ao novo', 'Amabilidade', 'Estratégias de monitoramento de aprendizagem', 'Uso de tecnologia', 'Respeito à diversidade', 'Interesse em atividades investigativas', 'Pertencimento escolar', 'Exposição ao bullying (Vítima)'];
    const NOMES = { 'Exposição ao bullying (Vítima)': 'Exposição ao bullying (vítima)', 'Estratégias de monitoramento de aprendizagem': 'Estratégias de monitoramento da aprendizagem', 'Interesse em atividades investigativas': 'Interesses em atividades investigativas' };
    const DISC = { LP: 'Língua Portuguesa', MT: 'Matemática' };
    const fatoresTodos = [...new Set(rec.map((x) => x.fator))];
    const fatores = ORDEM.filter((f) => fatoresTodos.includes(f)).concat(fatoresTodos.filter((f) => !ORDEM.includes(f)));
    if (!fatores.includes(S.fator)) S.fator = fatores.includes('Respeito à diversidade') ? 'Respeito à diversidade' : fatores[0];
    const val = (f, k) => { const o = {}; rec.filter((x) => x.fator === f && x.sexo === k && x.disciplina === S.disc).forEach((x) => { o[x.nivel] = x.media; }); return o; };
    const tipo = (f) => { const v = val(f, 'geral'); const t = Object.keys(v).concat(Object.keys(val(f, S.sel[0]))); return t.includes('q1') ? 'q' : t.includes('sim') ? 'b' : 'n'; };
    const NIV = { q: [['q1', 'Grupo mais baixo (25%)', '#FFD533'], ['q2', 'Grupo intermediário (50%)', '#59C6F0'], ['q3', 'Grupo mais alto (25%)', '#003C78']],
      n: [['n1', 'Nível baixo', '#FFD533'], ['n2', 'Nível moderado', '#59C6F0'], ['n3', 'Nível alto', '#003C78']],
      b: [['sim', 'Foi vítima de bullying', SIM], ['nao', 'Não foi vítima', NAO]] };
    const gap = (f, k) => { const v = val(f, k), t = tipo(f); if (t === 'b') return v.nao != null && v.sim != null ? R(v.nao) - R(v.sim) : null; return v[NIV[t][2][0]] != null && v[NIV[t][0][0]] != null ? R(v[NIV[t][2][0]]) - R(v[NIV[t][0][0]]) : null; };
    const chip = (f) => { const k = val(f, 'geral').q1 != null || val(f, 'geral').n1 != null || val(f, 'geral').sim != null ? 'geral' : S.sel[0]; const g = gap(f, k); if (g == null) return '—';
      return tipo(f) === 'b' ? Math.abs(g) + ' pontos a menos para vítimas' : (g >= 0 ? '+' : '−') + Math.abs(g) + ' pontos'; };
    const f = S.fator, t = tipo(f), niv = NIV[t];
    const H = (v) => Math.max(0, Math.min(1, (v - 150) / 200)) * 320;
    const ks = S.sel.filter((k) => Object.keys(val(f, k)).length);
    const g0 = ks.length ? gap(f, ks[0]) : null;
    const frase = g0 == null ? '' : t === 'b' ? `<b>${Math.abs(g0)}</b> pontos a menos para quem foi vítima de bullying` : `<b>${Math.abs(g0)}</b> pontos a ${g0 >= 0 ? 'mais' : 'menos'} para quem se encontra ${t === 'n' ? 'no nível alto' : 'no grupo mais alto'}`;
    const inversao = t !== 'b' && ks.some((k) => { const v = val(f, k); return R(v[niv[1][0]]) >= R(v[niv[2][0]]); });
    const grafico = !ks.length ? vazio() : `<div class="colunas">
        <div class="eixo">${[150, 200, 250, 300, 350].map((v) => `<span style="bottom:${H(v)}px">${v}</span>`).join('')}</div>
        <div style="display:flex;flex-direction:column;gap:8px;min-width:0">
          <div class="area">${[150, 200, 250, 300, 350].map((v) => `<div class="grade" style="bottom:${H(v)}px"></div>`).join('')}
            <div class="conj">${ks.map((k) => { const v = val(f, k); return `<div>${niv.filter(([c]) => v[c] != null).map(([c, nome, cor]) => `<div class="col tt" tabindex="0"><span>${R(v[c])}</span><div style="height:${H(v[c])}px;background:${cor}"></div>${tip(esc(`${SX[k].label} · ${nome}: ${R(v[c])} pontos`))}</div>`).join('')}</div>`; }).join('')}</div>
          </div>
          <div class="rotulos">${ks.map((k) => `<div class="rotulo-grupo" style="border-color:${SX[k].cor};padding-top:8px;font-size:16px">${bola(SX[k].cor)}${SX[k].label}</div>`).join('')}</div>
        </div></div>`;
    return heroi(aba.nome, 'VISÃO GERAL', aba.intro, cur.manchete) + `<div class="pagina">
      ${secao('Quanto cada fator<br>se relaciona com a proficiência?', 'Proficiência média dos estudantes em cada grupo do fator escolhido. Cada botão mostra quantos pontos separam o grupo mais baixo do mais alto.', `
        <div class="seletor"><span class="rotulo">DISCIPLINA</span><div class="pilulas" role="group" aria-label="Disciplina">${Object.entries(DISC).map(([c, n]) => `<button data-acao="disc" data-v="${c}" aria-pressed="${c === S.disc}">${n}</button>`).join('')}</div></div>
        <div class="fatores" role="group" aria-label="Fator associado">${fatores.map((x) => `<button data-acao="fator" data-v="${esc(x)}" aria-pressed="${x === f}"><b>${esc(NOMES[x] || x)}</b><span>${chip(x)}</span></button>`).join('')}</div>
        <div class="quadro">
          <div class="cab"><div class="t">${esc(NOMES[f] || f)} · ${DISC[S.disc]}</div><div class="g">${frase}${frase && multi() ? ' (' + SX[ks[0]].label + ')' : ''}</div></div>
          ${grafico}
          <div class="legenda" style="justify-content:center">${niv.map(([, n, c]) => `<span><span class="q" style="background:${c}"></span>${n}</span>`).join('')}</div>
          ${inversao ? '<div class="destaque">Neste fator, o grupo intermediário tem proficiência igual ou maior que o grupo mais alto.</div>' : ''}
          <div class="nota" style="font-size:15px">Este fator apresentou uma relação significativa com o desempenho acadêmico dos estudantes, o que indica que seu desenvolvimento intencional tem potencial para impulsionar esse desempenho.</div>
        </div>`)}
      ${secao('Competências em que<br>relatam mais dificuldades', 'Porcentagem de estudantes que se percebem pouco ou medianamente desenvolvidos.', halteres(doRecorte(S.D.dificuldades.desempenho)))}
    </div>`;
  },

  // ----- Convivência · visão geral
  clima(aba, pag) {
    const cur = curadoria(aba.id, pag.id);
    const dims = [['Dimensão interpessoal', 'Como os estudantes se distribuem nos fatores ligados à relação com os outros.', ['Amabilidade', 'Engajamento com os outros', 'Pertencimento escolar']],
      ['Dimensão intrapessoal', 'Como os estudantes se distribuem nos fatores ligados à relação consigo mesmos.', ['Resiliência emocional', 'Saúde mental']]];
    let saude = '';
    if (cur.saude_mental) {
      const SM = cur.saude_mental;
      saude = `<section class="painel"><div class="chapeu">SAÚDE MENTAL</div><div class="grande" style="font-size:28px">${esc(SM.titulo)}</div>
        ${S.sel.filter((k) => SM.valores[k] != null).map((k) => { const p = SM.valores[k], n = R(p / 10), c = corNoEscuro(k);
          return `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px 24px"><div style="width:220px"><div class="quem" style="display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700">${bola(c)}${SX[k].label}</div><div style="font-size:26px;font-weight:800">${n} em cada 10 · ${p}%</div></div>
          <div class="tt" tabindex="0" role="img" aria-label="${SX[k].label}: ${n} em cada 10">${tip(esc(`${SX[k].label}: ${p}% relatam um ou mais sintomas (${n} em cada 10)`))}${pessoas(n * 10, c)}</div></div>`; }).join('')}
        <div class="nota">${esc(SM.nota || '')}</div></section>`;
    }
    return heroi(aba.nome, 'VISÃO GERAL', aba.intro, cur.manchete) + `<div class="pagina">
      ${dims.map(([t, x, fs]) => secao(t, x, blocoGrupos(S.D.grupos.clima, fs))).join('')}
      ${saude}
      ${secao('Competências em que<br>relatam mais dificuldades', 'Porcentagem de estudantes que se percebem pouco ou medianamente desenvolvidos. Com mais de um grupo marcado, a distância entre os pontos mostra o quanto eles se diferenciam.', halteres(doRecorte(S.D.dificuldades.clima)))}
    </div>`;
  },

  // ----- Valorização à diversidade · visão geral
  diversidade(aba, pag) {
    const cur = curadoria(aba.id, pag.id);
    const G = doRecorte(S.D.grupos.abertura);
    const fs = ['Respeito à diversidade', 'Abertura ao novo', 'Amabilidade', 'Uso de tecnologia', 'Exposição ao bullying'];
    const bull = porSexo(G.filter((x) => x.variavel === 'Exposição ao bullying' && x.nivel === 'sim'));
    let painel = '';
    if (Object.keys(bull).length) {
      const partes = [];
      if (bull.geral) partes.push(`Em ${lugar()}, por volta de ${pct(bull.geral.pct)} dos jovens relataram que sofreram bullying por um ou mais motivos nos últimos 30 dias.`);
      if (bull.meninos && bull.meninas) partes.push(`Meninos (${pct(bull.meninos.pct)}) e meninas (${pct(bull.meninas.pct)}) relataram estar expostos a isso em seu cotidiano.`);
      painel = `<section class="painel"><div class="chapeu">EXPOSIÇÃO AO BULLYING</div><p style="margin:0;font-size:18px;line-height:1.5;max-width:820px">${esc(partes.join(' '))}</p>
        ${S.sel.filter((k) => bull[k]).map((k) => { const p = bull[k].pct, c = corNoEscuro(k);
          return `<div class="linha-pessoas"><div class="info"><div class="quem">${bola(c)}${SX[k].label}</div><div class="pct" style="color:${c}">${pct(p)}</div><div style="font-size:15px">sofreram bullying por um ou mais motivos</div></div>
          <div class="tt" tabindex="0" role="img" aria-label="${SX[k].label}: ${pct(p)}">${tip(esc(`${SX[k].label}: ${pct(p)} sofreram bullying por um ou mais motivos nos últimos 30 dias`))}${pessoas(p, c)}</div></div>`; }).join('')}
        <div class="nota">Cada pessoa representa 10% dos estudantes; a parte pintada mostra a fração.</div></section>`;
    }
    return heroi(aba.nome, 'VISÃO GERAL', aba.intro, cur.manchete) + `<div class="pagina">
      ${secao('Fatores associados à<br>valorização da diversidade', 'Como os estudantes se distribuem em cada fator.', blocoGrupos(S.D.grupos.abertura, fs))}
      ${painel}
      ${secao('Competências em que<br>relatam mais dificuldades', 'Porcentagem de estudantes que se percebem pouco ou medianamente desenvolvidos.', halteres(doRecorte(S.D.dificuldades.abertura)))}
    </div>`;
  },

  // ----- Futuro profissional · visão geral
  futuro(aba, pag) {
    const cur = curadoria(aba.id, pag.id);
    const rec = doRecorte(S.D.futuro);
    const ORD = ['Realistas', 'Investigativas', 'Artísticas', 'Sociais', 'Empreendedoras', 'Convencionais'];
    const INT = {}; const N = {};
    rec.forEach((x) => { (INT[x.tipo] = INT[x.tipo] || {})[x.sexo] = x.media; N[x.sexo] = Math.max(N[x.sexo] || 0, x.n || 0); });
    const ks = S.sel.filter((k) => ORD.every((t) => INT[t] && INT[t][k] != null));
    let hexa = vazio();
    if (ks.length) {
      const CX = 280, CY = 300, RM = 190, ang = (i) => (-90 + i * 60) * Math.PI / 180;
      const pt = (i, v) => { const r = (v - 1) / 4 * RM; return [CX + r * Math.cos(ang(i)), CY + r * Math.sin(ang(i))]; };
      const poly = (fn) => ORD.map((_, i) => fn(i).map((n) => n.toFixed(1)).join(',')).join(' ');
      hexa = `<div class="hexa"><svg width="560" height="600" viewBox="0 0 560 600" role="img" aria-label="Hexágono de interesses profissionais">
        ${[1.5, 2, 3, 4, 5].map((v) => `<polygon points="${poly((i) => pt(i, v))}" fill="none" stroke="#D5DCE5"/>`).join('')}
        ${ORD.map((_, i) => { const [x, y] = pt(i, 5); return `<line x1="${CX}" y1="${CY}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#D5DCE5"/>`; }).join('')}
        ${ks.map((k) => `<polygon points="${poly((i) => pt(i, INT[ORD[i]][k]))}" fill="${multi() ? SX[k].cor : '#59C6F0'}" fill-opacity="${multi() ? 0.12 : 0.35}" stroke="${multi() ? SX[k].cor : '#003C78'}" stroke-width="3" stroke-linejoin="round"/>`).join('')}
      </svg>
      ${[2, 3, 4, 5].map((v) => `<span class="esc" style="top:${CY - (v - 1) / 4 * RM}px">${v}</span>`).join('')}
      ${ks.flatMap((k) => ORD.map((t, i) => { const [x, y] = pt(i, INT[t][k]); return `<div class="pt tt" tabindex="0" style="left:${x}px;top:${y}px;background:${multi() ? SX[k].cor : '#003C78'}">${tip(esc(`${SX[k].label} · atividades ${t.toLowerCase()}: ${f1(INT[t][k])}`))}</div>`; })).join('')}
      ${ORD.map((t, i) => { const r = RM + 46; return `<div class="rot" style="left:${CX + r * Math.cos(ang(i))}px;top:${CY + r * Math.sin(ang(i))}px"><b>${t}</b>${ks.map((k) => `<div>${multi() ? bola(SX[k].cor) + `<span style="font-size:13px">${SX[k].label}</span>` : ''}<b style="display:inline">${f1(INT[t][k])}</b></div>`).join('')}</div>`; }).join('')}
      </div>`;
    }
    const BG = { geral: '#D5ECFA', meninas: '#B3DDF6', meninos: '#7FD2F6' };
    const tops = ks.map((k) => `<div class="cartao" style="background:${BG[k]}"><div class="grupo">${SX[k].label}</div>${ORD.slice().sort((a, b) => INT[b][k] - INT[a][k]).slice(0, 2).map((t, i) => `<div class="pos tt" tabindex="0"><span class="n">${i + 1}</span><span style="font-size:17px">Atividades ${t.toLowerCase()}</span><b>${f1(INT[t][k])}</b>${tip(esc(`${SX[k].label} · atividades ${t.toLowerCase()}: média ${f1(INT[t][k])} (de 1 a 5)`))}</div>`).join('')}</div>`).join('');
    const quem = N.geral ? `Responderam a esta seção ${N.geral.toLocaleString('pt-BR')} estudantes${N.meninas && N.meninos ? ` (${N.meninas.toLocaleString('pt-BR')} meninas e ${N.meninos.toLocaleString('pt-BR')} meninos)` : ''}. ` : '';
    return heroi(aba.nome, 'VISÃO GERAL', aba.intro, cur.manchete) + `<div class="pagina">
      ${secao('Interesse dos estudantes<br>em atividades', 'Interesse médio em cada tipo de atividade, numa escala de 1 (nenhum interesse) a 5 (muito interesse). As seis atividades formam um hexágono: quanto mais longe do centro, maior o interesse.', legendaSexo() + hexa + `<div class="nota">${quem}Médias com uma casa decimal, porque a escala vai só de 1 a 5.</div>`)}
      ${tops ? `<section class="painel"><div class="chapeu">OS INTERESSES MAIS PREDOMINANTES</div><div class="cartoes">${tops}</div></section>` : ''}
      ${secao('Competências em que<br>relatam mais dificuldades', 'Porcentagem de estudantes que se percebem pouco ou medianamente desenvolvidos.', halteres(doRecorte(S.D.apoio.futuro).map((x) => ({ ...x, macro: x.fator }))))}
    </div>`;
  }
};

/* barras de três grupos (quartis ou níveis) por fator; bullying em sim/não */
function blocoGrupos(base, fatores) {
  const rec = doRecorte(base);
  const GQ = [['q1', 'Grupo mais baixo', '#FFD533', '#003C78'], ['q2', 'Grupo intermediário', '#59C6F0', '#003C78'], ['q3', 'Grupo mais alto', '#003C78', '#FFFFFF']];
  const GN = [['n1', 'Nível baixo', '#FFD533', '#003C78'], ['n2', 'Nível moderado', '#59C6F0', '#003C78'], ['n3', 'Nível alto', '#003C78', '#FFFFFF']];
  const GB = [['nao', 'Não foi vítima', NAO, '#FFFFFF'], ['sim', 'Foi vítima', SIM, '#FFFFFF']];
  const html = fatores.map((nome) => {
    const linhas = rec.filter((x) => x.variavel === nome);
    if (!linhas.length) return '';
    const niveis = new Set(linhas.map((x) => x.nivel));
    const G = niveis.has('sim') ? GB : niveis.has('n1') ? GN : GQ;
    const escala = G === GB ? 'foi vítima nos últimos 30 dias?' : G === GN ? 'níveis baixo · moderado · alto' : 'quartis: 25% · 50% · 25%';
    const v = (k) => G.map(([c]) => { const r = linhas.find((x) => x.sexo === k && x.nivel === c); return r ? r.pct : null; });
    const ks = S.sel.filter((k) => v(k).every((x) => x != null));
    return `<div class="fator-grupo"><div class="cab"><b>${esc(nome)}</b><span>${escala}</span></div>
      ${ks.length ? ks.map((k) => { const vv = v(k), s = vv.reduce((a, b) => a + b, 0) || 1, L = SX[k].label;
        return `<div class="linha-barra">${multi() ? `<span class="quem">${L}</span>` : ''}<div class="barra grossa" style="height:${multi() ? 34 : 44}px">
          ${vv.map((x, i) => `<div class="tt" tabindex="0" style="width:${x / s * 100}%;background:${G[i][2]};color:${G[i][3]};${i === 0 ? 'justify-content:flex-start;padding-left:12px' : i === vv.length - 1 ? 'justify-content:flex-end;padding-right:12px' : ''}">${R(x) >= 6 ? pct(x) : ''}${tip(esc(`${L} · ${nome} · ${G[i][1]}: ${pct(x)}`))}</div>`).join('')}</div></div>`; }).join('') : vazio()}
    </div>`;
  }).join('');
  return legendaSexo() + `<div class="lista">${html || vazio()}</div>
    <div class="legenda" style="color:#5B6573">${[['Grupo ou nível mais baixo', '#FFD533'], ['Intermediário', '#59C6F0'], ['Grupo ou nível mais alto', '#003C78']].map(([n, c]) => `<span><span class="q" style="background:${c}"></span>${n}</span>`).join('')}${fatores.includes('Exposição ao bullying') ? `<span><span class="q" style="background:${NAO}"></span>Não foi vítima</span><span><span class="q" style="background:${SIM}"></span>Foi vítima</span>` : ''}</div>`;
}

// ---------------------------------------------------------------- eventos
function preparar() {
  MACRO_DE = {};
  S.D.mapeamento.forEach((x) => { if (x.comp) MACRO_DE[x.comp] = x.macro; });
  try { const p = JSON.parse(sessionStorage.getItem('af_pref') || '{}'); Object.assign(S, p); } catch (e) { /* */ }
  if (S.reg !== 'estado' && !S.D.meta.regioes.includes(S.reg)) S.reg = 'estado';
}
function guardar() { try { sessionStorage.setItem('af_pref', JSON.stringify({ sel: S.sel, reg: S.reg, disc: S.disc, fator: S.fator })); } catch (e) { /* */ } }
function redesenhar() { guardar(); const y = window.scrollY; desenhar(); window.scrollTo(0, y); }

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-acao]'); if (!el) return;
  const a = el.dataset.acao, v = el.dataset.v;
  if (a === 'uf') { S.uf = v; telaEntrada(); }
  else if (a === 'sexo') {
    const on = S.sel.includes(v);
    if (on && S.sel.length === 1) return;
    S.sel = on ? S.sel.filter((k) => k !== v) : ORDEM_SX.filter((k) => k === v || S.sel.includes(k));
    redesenhar();
  } else if (a === 'disc') { S.disc = v; redesenhar(); }
  else if (a === 'fator') { S.fator = v; redesenhar(); }
  else if (a === 'sair') { sessionStorage.clear(); S.D = null; location.hash = ''; telaEntrada(); }
});
document.addEventListener('change', (ev) => { if (ev.target.dataset.acao === 'regiao') { S.reg = ev.target.value; redesenhar(); } });
document.addEventListener('input', (ev) => {
  if (ev.target.dataset.acao !== 'busca') return;
  S.busca = ev.target.value; const q = S.busca.trim().toLowerCase();
  document.querySelectorAll('#glossario > div').forEach((d) => { d.classList.toggle('oculto', q && !d.dataset.nome.includes(q) && !d.textContent.toLowerCase().includes(q)); });
});
window.addEventListener('hashchange', () => { if (S.D) { desenhar(); window.scrollTo(0, 0); const m = $('#conteudo'); if (m) m.focus({ preventScroll: true }); } });

// ---------------------------------------------------------------- início
(async function iniciar() {
  try { S.cfg = await (await fetch('config/estados.json', { cache: 'no-cache' })).json(); }
  catch (e) { $('#app').innerHTML = '<div class="pagina">' + vazio('Não foi possível carregar a configuração do painel.') + '</div>'; return; }
  if (!window.crypto || !crypto.subtle || typeof DecompressionStream === 'undefined') {
    $('#app').innerHTML = '<div class="pagina">' + vazio('Este navegador é antigo demais para abrir o painel. Use uma versão atual do Chrome, Edge, Firefox ou Safari.') + '</div>'; return;
  }
  try { const d = sessionStorage.getItem('af_dados'); if (d) S.D = JSON.parse(d); } catch (e) { /* */ }
  if (S.D) { S.uf = S.D.meta.uf; preparar(); desenhar(); } else telaEntrada();
})();
