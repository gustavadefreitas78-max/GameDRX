/* arquivo: js/game.js */
let state = { caixa: 598900000, pistoes: 15400, nivel: 8, patrimonio: 598900000, estoque: [], tabAtual: 'mercado' };

document.addEventListener('DOMContentLoaded', () => {
  if (window.CFG && window.CFG.SUPABASE_URL && window.supabase) {
    window.sb = window.supabase.createClient(window.CFG.SUPABASE_URL, window.CFG.SUPABASE_ANON_KEY);
  }
  renderApp();
  updateHeader();
});

function updateHeader() {
  document.getElementById('header-caixa').innerText = formatMoney(state.caixa);
  document.getElementById('header-pistoes').innerText = state.pistoes.toLocaleString() + ' mil';
  document.getElementById('player-level').innerText = `Nível ${state.nivel}`;
}

function formatMoney(val) {
  if (val >= 1000000000) return `R$ ${(val/1000000000).toFixed(1)} bi`;
  if (val >= 1000000) return `R$ ${(val/1000000).toFixed(1)} mi`;
  return `R$ ${val.toLocaleString()}`;
}

function switchTab(tab) {
  state.tabAtual = tab;
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('text-stradale-green');
    btn.classList.add('text-gray-400');
    let iconWrap = btn.querySelector('div');
    iconWrap.classList.remove('bg-stradale-green/10');
    iconWrap.classList.add('bg-white/5');
  });
  let activeBtn = document.querySelector(`[data-tab="${tab}"]`);
  if (activeBtn) {
    activeBtn.classList.remove('text-gray-400');
    activeBtn.classList.add('text-stradale-green');
    let iconWrap = activeBtn.querySelector('div');
    iconWrap.classList.remove('bg-white/5');
    iconWrap.classList.add('bg-stradale-green/10');
  }
  renderApp();
}

function renderApp() {
  const container = document.getElementById('app-content');
  if (state.tabAtual === 'mercado') {
    container.innerHTML = `
      <div class="mb-4"><h2 class="text-lg font-bold flex items-center gap-2"><i class="fa-solid fa-store text-stradale-green"></i> Mercado Imobiliário</h2></div>
      <div class="space-y-3">
        ${window.GAME_DATA.imoveis.map(im => `
          <div class="bg-stradale-card border border-stradale-border rounded-2xl p-3 flex gap-3 items-center">
            <img src="${im.imagem}" class="w-24 h-20 object-cover rounded-xl border border-stradale-border">
            <div class="flex-1">
              <div class="text-xs text-stradale-green font-semibold uppercase">${im.tipo} • ${im.quartos} Quartos</div>
              <div class="font-bold text-sm text-white">${im.nome}</div>
              <div class="text-xs text-gray-400 mt-1">${im.area} | ${im.ano}</div>
              <div class="text-sm font-bold text-stradale-green mt-1">${formatMoney(im.preco)}</div>
            </div>
            <button onclick="comprarImovel(${im.id})" class="bg-stradale-green hover:bg-stradale-accent text-stradale-dark px-3 py-2 rounded-xl font-bold text-xs">Comprar</button>
          </div>
        `).join('')}
      </div>`;
  } else if (state.tabAtual === 'chat') {
    container.innerHTML = `<div class="mb-4"><h2 class="text-lg font-bold"><i class="fa-solid fa-comments text-stradale-green"></i> Chat</h2></div>
      <div class="space-y-3">${window.GAME_DATA.clientes.map((c, i) => `
        <div class="bg-stradale-card border border-stradale-border rounded-2xl p-4">
          <div class="font-bold text-sm mb-1">${c.nome} <span class="text-xs text-stradale-green">(${c.perfil})</span></div>
          <p class="text-xs text-gray-300 bg-stradale-dark p-2.5 rounded-xl border border-stradale-border mb-3">"${c.pedido}"</p>
          <button onclick="showToast('Negociando com ${c.nome}!')" class="w-full bg-stradale-green text-stradale-dark py-2 rounded-xl font-bold text-xs">Negociar</button>
        </div>`).join('')}</div>`;
  } else if (state.tabAtual === 'vendas') {
    container.innerHTML = `<div class="text-center py-10"><i class="fa-solid fa-handshake text-4xl text-stradale-green mb-3"></i><h3 class="font-bold text-base">Painel de Vendas</h3></div>`;
  } else if (state.tabAtual === 'pistoes') {
    container.innerHTML = `<div class="bg-stradale-card border border-stradale-border rounded-2xl p-4"><h2 class="text-base font-bold mb-1 text-stradale-gold"><i class="fa-solid fa-cubes"></i> Tijolos</h2><div class="text-lg font-bold text-stradale-gold mb-4">${state.pistoes.toLocaleString()} disponíveis</div><button onclick="showToast('Bônus aplicado!')" class="w-full bg-stradale-gold text-stradale-dark py-2.5 rounded-xl font-bold text-xs">Turbinar Negociação</button></div>`;
  } else if (state.tabAtual === 'loja') {
    container.innerHTML = `<div class="bg-stradale-card border border-stradale-border rounded-2xl p-4"><h2 class="text-xs text-gray-400 uppercase font-bold mb-1">Patrimônio</h2><div class="text-2xl font-extrabold text-stradale-green mb-3">${formatMoney(state.patrimonio)}</div></div>`;
  } else if (state.tabAtual === 'club') {
    container.innerHTML = `<div class="bg-stradale-card border border-stradale-border rounded-2xl p-4"><h2 class="text-base font-bold mb-2"><i class="fa-solid fa-trophy text-stradale-gold"></i> Ranking</h2><div class="p-3 bg-stradale-dark rounded-xl border border-stradale-border flex justify-between text-xs"><span>#1. Você</span><span class="text-stradale-green font-bold">${formatMoney(state.patrimonio)}</span></div></div>`;
  }
}

function comprarImovel(id) {
  let im = window.GAME_DATA.imoveis.find(x => x.id === id);
  if (state.caixa >= im.preco) {
    state.caixa -= im.preco;
    state.estoque.push(im);
    showToast(`Adquirido: ${im.nome}!`);
    updateHeader();
  } else {
    showToast('Caixa insuficiente!');
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.innerText = msg;
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 2500);
}
