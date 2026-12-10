// CuidaFases – botão "Conectar ao Claude ou ChatGPT" (Ajustes > Dados). PROTÓTIPO, ainda não está na base.
// (O aplicar_ia.py faz tudo isto sozinho.) Para ligar: 1) em base/local-api.js, dentro de window.appLocal, acrescentar  codigoFamilia:()=>familia,
//             2) carregar este arquivo depois do local-api.js no index.html e pôr ./conectar-ia.js no sw.js,
//             3) definir window.IA_CONECTOR_URL (ex.: 'https://ia.cuidafases.com.br') no firebase-config.js gerado.
(function () {
  function iniciar() {
  const BASE = window.IA_CONECTOR_URL || 'https://ia.cuidafases.com.br';
  if (document.getElementById('cfgConectarIA')) return;
  const b = document.createElement('button'); b.className = 'sec'; b.id = 'cfgConectarIA'; b.textContent = 'Conectar ao Claude ou ChatGPT';
  const ancora = document.getElementById('cfgPrivacidade'), backup = document.getElementById('cfgBackup');
  if (ancora) { ancora.parentElement.appendChild(document.createElement('br')); ancora.parentElement.appendChild(b); }
  else if (backup) { const l = document.createElement('div'); l.className = 'linha'; const c = document.createElement('div'); c.appendChild(b); l.appendChild(c); backup.closest('.linha').before(l); }
  else return;

  const fam = () => window.appLocal && appLocal.sincroniza && appLocal.codigoFamilia && appLocal.codigoFamilia();
  const req = async (p, corpo) => { const r = await fetch(BASE + p, corpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) } : {}); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'falha'); return j; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const dlg = document.createElement('dialog'); dlg.style.cssText = 'max-width:30rem;border:0;border-radius:16px;padding:1.2rem';
  document.body.appendChild(dlg);
  async function abrir() {
    const f = fam();
    if (!f) { dlg.innerHTML = '<p>Para conectar a IA, a sincronia entre celulares precisa estar ligada (Ajustes &gt; Privacidade e meus dados).</p><button class="sec" value="x">Fechar</button>'; dlg.querySelector('button').onclick = () => dlg.close(); dlg.showModal(); return; }
    dlg.innerHTML = '<h3>Conversar com o app pelo Claude ou ChatGPT</h3><p>Gere um link secreto e cole no seu Claude ou ChatGPT. Depois é só pedir, por exemplo: <i>"anota uma mamada no peito esquerdo às 14h"</i> ou <i>"como foi a noite?"</i>.</p>' +
      '<p><b>Quem tiver o link mexe nos dados do bebê.</b> Não mande para ninguém. Se vazar, desligue aqui.</p><div id="iaLista">Carregando…</div>' +
      '<p><label>Nome da conexão <input id="iaNome" value="Claude" maxlength="40"></label></p><p><button class="prim" id="iaNovo">Gerar link novo</button> <button class="sec" id="iaFechar">Fechar</button></p><div id="iaLink"></div>';
    dlg.querySelector('#iaFechar').onclick = () => dlg.close();
    dlg.querySelector('#iaNovo').onclick = async () => {
      try { const { link } = await req('/conectar', { familia: f, nome: dlg.querySelector('#iaNome').value.trim() || 'Claude/ChatGPT' });
        dlg.querySelector('#iaLink').innerHTML = `<p>Seu link (aparece só agora):</p><textarea readonly rows="4" style="width:100%">${esc(link)}</textarea><button class="sec" id="iaCopiar">Copiar</button> <p><a href="${BASE}/passo-a-passo" target="_blank" rel="noopener">Como colar no Claude ou ChatGPT</a></p>`;
        dlg.querySelector('#iaCopiar').onclick = () => navigator.clipboard.writeText(link).then(() => { dlg.querySelector('#iaCopiar').textContent = 'Copiado!'; });
        listar();
      } catch (e) { alert(e.message); }
    };
    dlg.showModal(); listar();
    async function listar() {
      const el = dlg.querySelector('#iaLista');
      try { const { conexoes } = await req('/conexoes?familia=' + encodeURIComponent(f));
        el.innerHTML = conexoes.length ? '<p>Conexões ligadas:</p>' + conexoes.map((c) => `<div>${esc(c.nome)} <small>(${esc(c.criada.slice(0, 10).split('-').reverse().join('/'))})</small> <button class="sec" data-id="${esc(c.id)}">Desligar</button></div>`).join('') : '<p>Nenhuma conexão ligada.</p>';
        el.querySelectorAll('button[data-id]').forEach((x) => x.onclick = async () => { await req('/desconectar', { familia: f, id: x.dataset.id }); listar(); });
      } catch (e) { el.textContent = 'Não consegui carregar as conexões (' + e.message + ').'; }
    }
  }
  b.onclick = abrir;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
