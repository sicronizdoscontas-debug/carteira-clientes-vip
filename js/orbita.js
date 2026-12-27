/* Órbita — evolução da Carteira no MESMO link/login (link-chave + PIN opcional).
   Sem fingir: sem Supabase conectado pelo aluno, não há login em nuvem, sync, 2FA nem backup automático. */
(function(){"use strict";
var PLANOS={horario:["Horário",1/24],diario:["Diário",1],semanal:["Semanal",7],quinzenal:["Quinzenal",15],mensal:["Mensal",30],trimestral:["Trimestral",90],semestral:["Semestral",180],anual:["Anual",365],personalizado:["Personalizado",30]};
var EQUIPE=[["Amigo","Atendimento e acolhimento: recebe o cliente, confere cadastro e explica o plano."],["Lindo","Visual e experiência: cuida das imagens, cores e da leitura fácil (catarata)."],["Vizinho","Comunidade e avisos: lembra vencimentos e ajuda quem está perto."],["Louco","Ideias e testes: testa novidades com dados fictícios antes de publicar."],["Primo","Suporte e organização: backup manual, planilhas e conferência do financeiro."]];
function $(s,r){return (r||document).querySelector(s)} function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function brl(v){return Number(v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}
function num(v){var n=parseFloat(String(v==null?0:v).replace(",","."));return isFinite(n)?n:0}
function chaveSegura(k){if(/^sb_secret_/.test(k))return false;try{var p=JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return p.role!=='service_role'}catch(e){return !/service_role/.test(k)}}function campo(c,ks,d){for(var i=0;i<ks.length;i++)if(c[ks[i]]!=null&&c[ks[i]]!=="")return c[ks[i]];return d}
function campo(c,ks,d){for(var i=0;i<ks.length;i++)if(c[ks[i]]!=null&&c[ks[i]]!=="")return c[ks[i]];return d}function nome(c){return campo(c,["nome","name"],"(sem nome)")} function fone(c){return String(campo(c,["telefone","fone","whatsapp"],""))}
function total(c){return num(campo(c,["deve","total","valor","divida","valorTotal"],0))} function pago(c){return num(campo(c,["pago","valorPago"],0))}
function saldo(c){return Math.max(0,total(c)-pago(c))}
function fim(c){var v=campo(c,["expira","expiracao","fim","vencimento"],"");var d=new Date(v);return isNaN(d)?null:d}
function inicio(c){var v=campo(c,["inicio","comeco","criado"],"");var d=new Date(v);return isNaN(d)?null:d}
function estado(c,agora){agora=agora||new Date();if(c.suspenso||c.ativo===false)return["preto","⛔ Suspenso"];var f=fim(c);if(!f)return["azul","🔵 Sem data"];var h=(f-agora)/36e5;var ini=inicio(c);if(ini&&ini>agora)return["azul","🔵 Agendado"];if(h<=0)return["vermelho","🔴 Vencido"];if(h<24)return["laranja","🟠 Vence em menos de 24h"];if(h<=72)return["amarelo","🟡 Vence em 24–72h"];return["verde","🟢 Ativo (>72h)"]}
function restante(c){var f=fim(c);if(!f)return"sem data";var ms=f-new Date();var sinal=ms<0?"vencido há ":"faltam ";ms=Math.abs(ms);var d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60,s=Math.floor(ms/1e3)%60;return sinal+d+"d "+h+"h "+m+"min "+s+"s"}
function progresso(c){var i=inicio(c),f=fim(c);if(!i||!f||f<=i)return 0;return Math.min(100,Math.max(0,(Date.now()-i)/(f-i)*100))}
function lerClientes(){if(window.OrbitaBridge&&OrbitaBridge.clientes)return OrbitaBridge.clientes();var m=location.hash.match(/[#&]c=([A-Za-z0-9_-]+)/);if(m){try{var j=JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g,"+").replace(/_/g,"/")))));if(Array.isArray(j.clientes))return j.clientes;if(Array.isArray(j))return j}catch(e){}}try{var ls=JSON.parse(localStorage.getItem("orbita-clientes")||"null");if(Array.isArray(ls))return ls}catch(e){}return[]}
function salvarClientes(cs){if(window.OrbitaBridge&&OrbitaBridge.salvar){OrbitaBridge.salvar(cs);return}try{localStorage.setItem("orbita-clientes",JSON.stringify(cs))}catch(e){}var cod=btoa(unescape(encodeURIComponent(JSON.stringify({v:1,clientes:cs})))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");history.replaceState(null,"","#c="+cod);var inp=document.querySelector('input[readonly]');if(inp&&/carteira-clientes-vip/.test(inp.value))inp.value=location.href}
function hist(c,txt){c.historico=Array.isArray(c.historico)?c.historico:[];c.historico.unshift({quando:new Date().toISOString(),oQue:txt})}
function baixar(nomeArq,conteudo,tipo){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([conteudo],{type:tipo}));a.download=nomeArq;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)}
var clientes=lerClientes();
var despesas=[];try{despesas=JSON.parse(localStorage.getItem("orbita-despesas")||"[]")}catch(e){}
var msgModelo=localStorage.getItem("orbita-msg")||"Olá {nome}! Sua assinatura Órbita ({plano}) vence em {data} ({restante}). Saldo: {saldo}. Para renovar, fale comigo por aqui. 🚀";
function aplicarMsg(c){var f=fim(c);return msgModelo.replace(/\{nome\}/g,nome(c)).replace(/\{plano\}/g,campo(c,["plano"],c.planoTipo||"")).replace(/\{data\}/g,f?f.toLocaleString("pt-BR"):"sem data").replace(/\{restante\}/g,restante(c)).replace(/\{saldo\}/g,brl(saldo(c)))}
function montar(){
 document.title="Órbita — Carteira de Clientes";
 var h1=document.querySelector("h1");if(h1)h1.textContent="🪐 Órbita — Carteira de Clientes";
 var main=document.querySelector("main")||document.body;
 var sec=document.createElement("section");sec.id="orbita";sec.setAttribute("aria-label","Painel Órbita");
 sec.innerHTML=
 '<div class="orb-hero"><img src="login-galactico.svg" alt="Login galáctico roxo e azul: planeta com anéis de órbita e estrelas" width="960" height="420">'+ 
 '<h2>🪐 Órbita</h2><p>Mesmo link e mesmo login de antes: <strong>link-chave + PIN opcional</strong>. Sem Supabase conectado, não há login em nuvem, sincronização, 2FA nem backup automático — nada disso é fingido.</p></div>'+ 
 '<nav class="orb-menu" aria-label="Menu Órbita">'+["dashboard|📊 Dashboard","clientes|👥 Clientes","financeiro|💰 Financeiro","equipe|🧑‍🚀 Equipe","avisos|🔔 Avisos","perfil|👤 Perfil","acessibilidade|♿ Acessibilidade","backend|🗄️ Supabase"].map(function(x){var p=x.split("|");return '<button type="button" data-ir="orb-'+p[0]+'">'+p[1]+'</button>'}).join("")+'<button type="button" id="orb-instalar">📲 Instalar app (PWA)</button></nav>'+ 
 '<div id="orb-dashboard"><h3>📊 Dashboard</h3><div class="orb-grid" id="orb-kpis"></div><h4>Clientes por estado</h4><div class="orb-chart" id="orb-grafico" role="img" aria-label="Gráfico de barras de clientes por estado"></div><p class="orb-small" id="orb-grafico-txt"></p></div>'+ 
 '<div id="orb-clientes"><h3>👥 Clientes em órbita</h3><img src="clientes-orbita.svg" alt="Clientes como planetas em órbitas roxas e azuis" width="960" height="300" style="max-width:100%;height:auto">'+ 
 '<label>Buscar <input id="orb-busca" type="search" placeholder="nome, telefone ou plano"></label> <label>Filtrar <select id="orb-filtro"><option value="">Todos</option><option value="verde">🟢 Ativos &gt;72h</option><option value="amarelo">🟡 24–72h</option><option value="laranja">🟠 &lt;24h</option><option value="vermelho">🔴 Vencidos</option><option value="preto">⛔ Suspensos</option><option value="azul">🔵 Agendados</option><option value="saldo">Com saldo</option></select></label>'+ 
 '<div id="orb-lista" aria-live="polite"></div></div>'+ 
 '<div id="orb-financeiro"><h3>💰 Financeiro</h3><div class="orb-grid" id="orb-fin"></div>'+ 
 '<label>Despesa (nome) <input id="orb-desp-nome"></label> <label>Valor R$ <input id="orb-desp-valor" inputmode="decimal"></label> <button type="button" id="orb-desp-add">➕ Lançar despesa</button><ul id="orb-desp-lista"></ul>'+ 
 '<div class="orb-actions"><button type="button" id="orb-csv">⬇️ Excel/CSV</button><button type="button" id="orb-pdf">🖨️ PDF (imprimir/salvar)</button></div><p class="orb-small">Despesas ficam neste aparelho (localStorage) até o Supabase ser conectado; exporte o CSV para guardar.</p></div>'+ 
 '<div id="orb-equipe"><h3>🧑‍🚀 Equipe</h3><div class="orb-grid">'+EQUIPE.map(function(e){return '<div class="orb-card"><strong>'+e[0]+'</strong><p>'+e[1]+'</p><p class="orb-small">Status real: <span data-equipe="'+e[0]+'">desconectado (sem backend conectado)</span></p></div>'}).join("")+'</div><p>Se alguém da equipe desconectar, o aviso aparece aqui e no sino — presença em tempo real só existe com o Supabase conectado; sem ele, todos aparecem desconectados, sem fingir.</p></div>'+ 
 '<div id="orb-avisos"><h3>🔔 Notificações</h3><button type="button" id="orb-sino">🔔 Ativar sino neste aparelho</button><ul id="orb-avisos-lista"></ul><p class="orb-small">Avisos em 3 dias, 1 dia, 6h, 1h e no vencimento, enquanto esta página/PWA estiver aberta ou instalada com permissão. Sem servidor, não há push com o aparelho desligado.</p>'+ 
 '<label>Mensagem do WhatsApp (editável; use {nome} {plano} {data} {restante} {saldo}) <textarea id="orb-msg" rows="3" style="width:100%"></textarea></label><button type="button" id="orb-msg-salvar">💾 Salvar mensagem</button></div>'+ 
 '<div id="orb-perfil"><h3>👤 Perfil do cliente</h3><div id="orb-perfil-box">Toque em “Perfil” num cliente para ver tudo dele aqui.</div></div>'+ 
 '<div id="orb-acessibilidade"><h3>♿ Acessibilidade (catarata)</h3><div class="orb-actions"><button type="button" id="orb-letra">A++ Letra gigante</button><button type="button" id="orb-contraste">◐ Mais contraste</button><button type="button" id="orb-anim">⏸️ Sem animações</button><button type="button" id="orb-ouvir">🔊 Ouvir vencimentos</button></div><p>Letra e botões grandes, alto contraste, foco visível, estado sempre com ícone + texto (nunca só cor) e leitura por voz do navegador.</p></div>'+ 
 '<div id="orb-backend"><h3>🗄️ Backend real — Supabase (preparado, aluno conecta)</h3><p>Schema com RLS em <code>supabase/orbita-schema.sql</code>. Cole a URL e a chave <em>anon</em> do SEU projeto (nunca a service_role) e teste. Só depois de conectar e migrar é que login/sync existem de verdade.</p><label>URL do projeto <input id="orb-supa-url" placeholder="https://SEU-PROJETO.supabase.co" style="width:100%"></label><label>Chave anon (pública) <input id="orb-supa-key" style="width:100%"></label><div class="orb-actions"><button type="button" id="orb-supa-salvar">💾 Guardar neste aparelho</button><button type="button" id="orb-supa-testar">🧪 Testar conexão</button></div><p id="orb-supa-status" aria-live="polite">Status: não conectado.</p></div>';
 main.insertBefore(sec,main.firstChild);
 ligar();render();setInterval(function(){document.querySelectorAll("[data-countdown]").forEach(function(el){var c=clientes[+el.dataset.countdown];if(c)el.textContent="⏱️ "+restante(c)})},1000);setInterval(render,60000);window.addEventListener("hashchange",render);var ultimoHash=location.hash;setInterval(function(){if(location.hash!==ultimoHash){ultimoHash=location.hash;render()}},1500);
}
function kpis(){var rec=0,pend=0,prev=0;clientes.forEach(function(c){rec+=pago(c);pend+=saldo(c);var f=fim(c);if(f&&(f-Date.now())<30*864e5&&(f-Date.now())>0)prev+=total(c)});var desp=despesas.reduce(function(a,d){return a+num(d.valor)},0);return{rec:rec,pend:pend,prev:prev,desp:desp,lucro:rec-desp}}
function render(){if(!document.getElementById("orbita"))return;clientes=lerClientes();var k=kpis();var cont={verde:0,amarelo:0,laranja:0,vermelho:0,preto:0,azul:0};clientes.forEach(function(c){cont[estado(c)[0]]++});
 $("#orb-kpis").innerHTML=[["👥 Clientes",clientes.length],["🟢 Ativos",cont.verde],["🟡 24–72h",cont.amarelo],["🟠 <24h",cont.laranja],["🔴 Vencidos",cont.vermelho],["⛔ Suspensos",cont.preto],["💰 Recebido",brl(k.rec)],["⏳ Pendente",brl(k.pend)]].map(function(x){return '<div class="orb-card orb-kpi">'+x[0]+'<b>'+x[1]+'</b></div>'}).join("");
 var max=Math.max(1,cont.verde,cont.amarelo,cont.laranja,cont.vermelho,cont.preto,cont.azul);
 $("#orb-grafico").innerHTML=[["🟢",cont.verde],["🟡",cont.amarelo],["🟠",cont.laranja],["🔴",cont.vermelho],["⛔",cont.preto],["🔵",cont.azul]].map(function(x){return '<div style="height:'+Math.max(4,x[1]/max*130)+'px">'+x[0]+'<br>'+x[1]+'</div>'}).join("");
 $("#orb-grafico-txt").textContent="Verde "+cont.verde+", amarelo "+cont.amarelo+", laranja "+cont.laranja+", vencidos "+cont.vermelho+", suspensos "+cont.preto+", agendados "+cont.azul+".";
 var q=($("#orb-busca")||{}).value||"";q=q.toLowerCase();var filtro=($("#orb-filtro")||{}).value||"";
 var lista=clientes.map(function(c,i){return{c:c,i:i}}).filter(function(x){var c=x.c;var bate=!q||(nome(c)+" "+fone(c)+" "+campo(c,["plano"],"")).toLowerCase().indexOf(q)>=0;var f=!filtro||(filtro==="saldo"?saldo(c)>0:estado(c)[0]===filtro);return bate&&f});
 $("#orb-lista").innerHTML=lista.length?lista.map(function(x){var c=x.c,e=estado(c),f=fim(c);var opts=Object.keys(PLANOS).map(function(p){return '<option value="'+p+'"'+(c.planoTipo===p?" selected":"")+'>'+PLANOS[p][0]+'</option>'}).join("");
  return '<article class="orb-card"><h4>'+esc(nome(c))+' <span class="orb-badge orb-'+e[0]+'">'+e[1]+'</span></h4><p>Plano: '+esc(campo(c,["plano"],(PLANOS[c.planoTipo]||PLANOS.mensal)[0]))+' · Vence: '+(f?f.toLocaleString("pt-BR"):"sem data")+'<br><strong data-countdown="'+x.i+'">⏱️ '+restante(c)+'</strong> · Saldo: '+brl(saldo(c))+' (pago '+brl(pago(c))+' de '+brl(total(c))+')</p><div class="orb-bar" role="progressbar" aria-valuenow="'+Math.round(progresso(c))+'" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso do plano de '+esc(nome(c))+'"><i style="width:'+progresso(c)+'%"></i></div><p class="orb-small">'+Math.round(progresso(c))+'% do período usado</p><label>Renovar por <select data-plano="'+x.i+'">'+opts+'</select></label> <label>Dias personalizados/extras <input data-dias="'+x.i+'" type="number" min="0" step="any" style="width:7em"></label><div class="orb-actions"><button type="button" data-acao="renovar" data-i="'+x.i+'">🔄 Renovar (preserva dias restantes)</button><button type="button" data-acao="extras" data-i="'+x.i+'">➕ Dias extras</button><button type="button" data-acao="suspender" data-i="'+x.i+'">'+(c.suspenso?"▶️ Reativar":"⛔ Suspender")+'</button><button type="button" data-acao="perfil" data-i="'+x.i+'">👤 Perfil</button><button type="button" data-acao="whats" data-i="'+x.i+'">💬 WhatsApp</button><button type="button" data-acao="historico" data-i="'+x.i+'">🕘 Histórico</button></div><div data-extra="'+x.i+'"></div></article>'}).join(""):"<p>Nenhum cliente neste filtro. Cadastre no formulário abaixo (o de sempre) ou limpe a busca.</p>";
 $("#orb-fin").innerHTML=[["💰 Recebido",brl(k.rec)],["⏳ Pendente",brl(k.pend)],["🔭 Previsão 30 dias",brl(k.prev)],["🧾 Despesas",brl(k.desp)],["📈 Lucro (recebido − despesas)",brl(k.lucro)]].map(function(x){return '<div class="orb-card orb-kpi">'+x[0]+'<b>'+x[1]+'</b></div>'}).join("");
 $("#orb-desp-lista").innerHTML=despesas.map(function(d,i){return '<li>'+esc(d.nome)+' — '+brl(d.valor)+' <button type="button" data-desp-del="'+i+'">Excluir</button></li>'}).join("");
 avisos();
}
function avisos(){var agora=Date.now(),out=[];clientes.forEach(function(c){if(c.suspenso||c.ativo===false)return;var f=fim(c);if(!f)return;var h=(f-agora)/36e5;var marcos=[[72,"3 dias"],[24,"1 dia"],[6,"6h"],[1,"1h"],[0,"vencimento"]];for(var j=0;j<marcos.length;j++){if(h<=marcos[j][0]&&h>marcos[j][0]-24){out.push("🔔 "+nome(c)+": aviso de "+marcos[j][1]+" — "+restante(c));break}}if(h<=0)out.push("🔴 "+nome(c)+" vencido — "+restante(c))});var el=$("#orb-avisos-lista");if(el)el.innerHTML=out.length?out.map(function(x){return "<li>"+esc(x)+"</li>"}).join(""):"<li>Sem avisos agora. ✅</li>";return out}
function notificar(txt){if("Notification" in window&&Notification.permission==="granted")new Notification("🪐 Órbita",{body:txt})}
function ligar(){window.addEventListener("carteira-atualizada",render);
 document.addEventListener("click",function(ev){var b=ev.target.closest("button");if(!b)return;
  if(b.dataset.ir){var el=document.getElementById(b.dataset.ir);if(el)el.scrollIntoView({behavior:"smooth"});return}
  if(b.dataset.despDel!=null){despesas.splice(+b.dataset.despDel,1);localStorage.setItem("orbita-despesas",JSON.stringify(despesas));render();return}
  if(!b.dataset.acao)return;var i=+b.dataset.i,c=clientes[i];if(!c)return;var acao=b.dataset.acao;
  var planoSel=document.querySelector('[data-plano="'+i+'"]');var diasInp=document.querySelector('[data-dias="'+i+'"]');
  if(acao==="renovar"||acao==="extras"){var tipo=planoSel?planoSel.value:"mensal";var dias=acao==="extras"?num(diasInp.value):(tipo==="personalizado"?num(diasInp.value)||30:PLANOS[tipo][1]);if(dias<=0){alert("Informe os dias.");return}var base=fim(c);var agora=new Date();var partida=(base&&base>agora)?base:agora;var nova=new Date(partida.getTime()+dias*864e5);c.expiracao=nova.toISOString();if("fim" in c)c.fim=c.expiracao;if("vencimento" in c)c.vencimento=c.expiracao;c.planoTipo=tipo;c.plano=PLANOS[tipo][0];c.suspenso=false;c.ativo=true;c.expira=c.expiracao;hist(c,(acao==="renovar"?"Renovou ":"Dias extras ")+dias+" dia(s) ("+PLANOS[tipo][0]+"); dias restantes preservados. Novo vencimento: "+nova.toLocaleString("pt-BR"));salvarClientes(clientes);render();alert("✅ "+nome(c)+" agora vence em "+nova.toLocaleString("pt-BR")+". Copie o novo link-chave abaixo.")}
  if(acao==="suspender"){c.suspenso=!c.suspenso;c.ativo=!c.suspenso;hist(c,c.suspenso?"Suspenso":"Reativado");salvarClientes(clientes);render()}
  if(acao==="perfil"){var f=fim(c);$("#orb-perfil-box").innerHTML='<article class="orb-card"><h4>'+esc(nome(c))+'</h4><p>Telefone: '+esc(fone(c)||"—")+'<br>Plano: '+esc(campo(c,["plano"],""))+' ('+esc(c.planoTipo||"mensal")+')<br>Início: '+(inicio(c)?inicio(c).toLocaleString("pt-BR"):"—")+'<br>Vencimento: '+(f?f.toLocaleString("pt-BR"):"—")+'<br>Estado: '+estado(c)[1]+' · '+restante(c)+'<br>Total '+brl(total(c))+' · Pago '+brl(pago(c))+' · Saldo '+brl(saldo(c))+'<br>Obs.: '+esc(campo(c,["obs","observacoes"],"—"))+'</p></article>';$("#orb-perfil").scrollIntoView({behavior:"smooth"})}
  if(acao==="historico"){var box=document.querySelector('[data-extra="'+i+'"]');var hs=Array.isArray(c.historico)?c.historico:[];box.innerHTML=hs.length?"<ul>"+hs.map(function(x){return "<li>"+esc(new Date(x.quando).toLocaleString("pt-BR"))+" — "+esc(x.oQue)+"</li>"}).join("")+"</ul>":"<p>Sem histórico ainda.</p>"}
  if(acao==="whats"){var tel=fone(c).replace(/\D/g,"");var txt=encodeURIComponent(aplicarMsg(c));if(tel){if(tel.length<=11)tel="55"+tel;window.open("https://wa.me/"+tel+"?text="+txt,"_blank","noopener")}else{prompt("Sem telefone cadastrado. Copie a mensagem:",aplicarMsg(c))}}
 });
 ["orb-busca","orb-filtro"].forEach(function(id){var el=document.getElementById(id);el.addEventListener("input",render);el.addEventListener("change",render)});
 $("#orb-msg").value=msgModelo;
 $("#orb-msg-salvar").onclick=function(){msgModelo=$("#orb-msg").value;localStorage.setItem("orbita-msg",msgModelo);alert("💾 Mensagem salva neste aparelho.")};
 $("#orb-desp-add").onclick=function(){var n=$("#orb-desp-nome").value.trim(),v=num($("#orb-desp-valor").value);if(!n||v<=0){alert("Informe nome e valor da despesa.");return}despesas.push({nome:n,valor:v,quando:new Date().toISOString()});localStorage.setItem("orbita-despesas",JSON.stringify(despesas));render()};
 $("#orb-csv").onclick=function(){var k=kpis();var linhas=[["nome","telefone","plano","estado","vencimento","total","pago","saldo"]];clientes.forEach(function(c){linhas.push([nome(c),fone(c),campo(c,["plano"],""),estado(c)[1],fim(c)?fim(c).toISOString():"",total(c),pago(c),saldo(c)])});linhas.push([]);linhas.push(["Recebido",k.rec],["Pendente",k.pend],["Previsao30d",k.prev],["Despesas",k.desp],["Lucro",k.lucro]);despesas.forEach(function(d){linhas.push(["Despesa",d.nome,d.valor])});baixar("orbita-financeiro.csv","\ufeff"+linhas.map(function(l){return l.map(function(x){return '"'+String(x==null?"":x).replace(/"/g,'""')+'"'}).join(";")}).join("\n"),"text/csv;charset=utf-8")};
 $("#orb-pdf").onclick=function(){window.print()};
 $("#orb-sino").onclick=function(){if(!("Notification" in window)){alert("Este navegador não suporta notificações.");return}Notification.requestPermission().then(function(p){alert(p==="granted"?"🔔 Sino ativado neste aparelho.":"Permissão negada: os avisos continuam na lista aqui.");avisos().slice(0,3).forEach(notificar)})};
 $("#orb-letra").onclick=function(){document.body.classList.toggle("orb-letra-gigante")};
 $("#orb-contraste").onclick=function(){document.body.classList.toggle("orb-contraste")};
 $("#orb-anim").onclick=function(){document.body.classList.toggle("orb-sem-animacao")};
 $("#orb-ouvir").onclick=function(){var txt=clientes.length?clientes.map(function(c){return nome(c)+": "+estado(c)[1]+", "+restante(c)}).join(". "):"Nenhum cliente.";speechSynthesis.speak(new SpeechSynthesisUtterance(txt))};
 var installPrompt=null;window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();installPrompt=e});
 $("#orb-instalar").onclick=function(){if(installPrompt)installPrompt.prompt();else alert("Para instalar: menu do navegador → Adicionar à tela inicial / Instalar app. O PWA já está configurado (manifest + service worker).")};
 $("#orb-supa-url").value=localStorage.getItem("orbita-supa-url")||"";$("#orb-supa-key").value=localStorage.getItem("orbita-supa-key")||"";
 $("#orb-supa-salvar").onclick=function(){if(!chaveSegura($("#orb-supa-key").value.trim())){$("#orb-supa-status").textContent="⛔ Chave secreta recusada: use só a anon/pública.";return}localStorage.setItem("orbita-supa-url",$("#orb-supa-url").value.trim());localStorage.setItem("orbita-supa-key",$("#orb-supa-key").value.trim());$("#orb-supa-status").textContent="Guardado neste aparelho. Ainda não é sync: teste a conexão e rode o schema."};
 $("#orb-supa-testar").onclick=function(){if(!chaveSegura($("#orb-supa-key").value.trim())){$("#orb-supa-status").textContent="⛔ Chave secreta recusada: use só a anon/pública.";return}var u=$("#orb-supa-url").value.trim().replace(/\/$/,""),key=$("#orb-supa-key").value.trim();if(!u||!key){$("#orb-supa-status").textContent="Cole URL e chave anon primeiro.";return}$("#orb-supa-status").textContent="Testando…";fetch(u+"/rest/v1/",{headers:{apikey:key,Authorization:"Bearer "+key}}).then(function(r){$("#orb-supa-status").textContent=r.ok?"✅ Supabase respondeu ("+r.status+"). Próximo passo do aluno: rodar supabase/orbita-schema.sql, ativar Auth e migrar os clientes — só então login/sync são reais.":"⚠️ Supabase respondeu "+r.status+": confira URL/chave anon e se o schema foi rodado."}).catch(function(e){$("#orb-supa-status").textContent="❌ Não conectou: "+e.message})};
 window.addEventListener("offline",function(){notificar("Você ficou offline. A Órbita continua neste aparelho; equipe aparece desconectada.");alert("📴 Offline: dados locais continuam; equipe desconectada até voltar a conexão/backend.")});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",montar);else montar();
window.Orbita={PLANOS:PLANOS,estado:estado,restante:restante,progresso:progresso};
})();

/* Estrutura nova: abas do menu (uma area por vez), sem mudar link/PIN/dados. */
(function(){"use strict";
var ABA={"orb-login":"inicio","orb-dashboard":"dashboard","orb-clientes":"clientes","orb-financeiro":"financeiro","orb-equipe":"equipe","orb-avisos":"avisos","orb-perfil":"perfil","orb-acessibilidade":"acessibilidade","orb-backend":"supabase"};
var abaAtual="inicio";
function grupos(el){var t=(el.textContent||"").slice(0,200);
 if(el.id==="orbita"||el.classList.contains("orb-menu"))return null;
 if(el.id==="visaoCliente"||el.id==="desbloqueio")return["inicio","clientes","perfil"];
 if(el.classList.contains("entrada"))return/administrador|admin/i.test(t)?["inicio","equipe"]:["inicio"];
 if(el.classList.contains("resumo"))return["dashboard","financeiro"];
 if(el.querySelector("#tituloForm")){el.id="orb-form-cliente";return["clientes"]}
 if(el.querySelector("#busca")){el.id="orb-busca-original";return["clientes"]}
 if(el.querySelector("#lista")){el.id="orb-lista-original";return["clientes"]}
 if(el.querySelector("#calcExpressao")){el.id="orb-calc-original";return["financeiro"]}
 if(/link-chave|backup/i.test(t))return["perfil"];
 if(/sou cliente/i.test(t))return["clientes","perfil"];
 return null}
function aplicar(){var main=document.querySelector("main");if(!main)return;document.body.dataset.aba=abaAtual;
 var painel=document.getElementById("orbita");
 if(painel){var menu=painel.querySelector(".orb-menu");if(menu&&menu.parentNode!==main)main.insertBefore(menu,main.firstChild);
  painel.querySelectorAll("img").forEach(function(img){var s=img.getAttribute("src")||"";
   if(s==="login-galactico.svg")img.src="assets/login-galactico.svg";
   if(s==="clientes-orbita.svg")img.src="assets/clientes-orbita.svg";});
  Array.prototype.forEach.call(painel.children,function(el){var a=el.classList.contains("orb-hero")?"inicio":ABA[el.id];
   if(a)el.toggleAttribute("data-aba-oculta",a!==abaAtual)});}
 Array.prototype.forEach.call(main.children,function(el){var g=grupos(el);
  if(g)el.toggleAttribute("data-aba-oculta",g.indexOf(abaAtual)<0)});
 document.querySelectorAll(".orb-menu button[data-ir]").forEach(function(b){
  b.setAttribute("aria-current",ABA[b.dataset.ir]===abaAtual?"true":"false")});}
document.addEventListener("click",function(ev){var b=ev.target.closest(".orb-menu button[data-ir]");
 if(!b||!ABA[b.dataset.ir])return;abaAtual=ABA[b.dataset.ir];aplicar();window.scrollTo({top:0});},true);
function iniciar(){aplicar();var painel=document.getElementById("orbita");
 if(painel&&window.MutationObserver){var travado=false;
  new MutationObserver(function(){if(travado)return;travado=true;aplicar();travado=false})
  .observe(painel,{childList:true})}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else iniciar();
})();

/* Login imagem: esquerda planeta roxo/anel/montanhas/astronauta; direita Crie sua conta.
   Modo teste honesto: Supabase desconectado, senha nunca guardada, link/PIN continuam valendo. */
(function(){"use strict";
function montarConta(){var painel=document.getElementById("orbita");if(!painel||document.getElementById("orb-conta"))return;var login=document.getElementById("orb-login");if(!login){login=document.createElement("div");login.id="orb-login";painel.insertBefore(login,painel.children[1]||null)}
 var arte=document.createElement("img");arte.className="orb-login-arte";arte.src="assets/login-orbita.svg";
 arte.alt="Planeta roxo com anel, montanhas e astronauta";login.insertBefore(arte,login.firstChild);
 var f=document.createElement("form");f.id="orb-conta";f.className="orb-conta";f.noValidate=false;
 f.innerHTML='<h2>Crie sua conta</h2>'+
 '<label>Nome <input name="nome" autocomplete="name" required></label>'+
 '<label>E-mail <input name="email" type="email" autocomplete="email" required></label>'+
 '<label>Senha <span class="orb-senha"><input name="senha" type="password" autocomplete="new-password" minlength="10" required><button type="button" id="orb-mostrar" aria-pressed="false">Mostrar</button></span></label>'+
 '<label>Confirmar senha <input name="confirmar" type="password" autocomplete="new-password" minlength="10" required></label>'+
 '<label class="orb-check"><input name="termos" type="checkbox" required> Aceito os termos de uso</label>'+
 '<label class="orb-check"><input name="manter" type="checkbox"> Manter conectado neste aparelho</label>'+
 '<button type="submit">Criar conta</button>'+
 '<button type="button" id="orb-esqueci">Esqueci minha senha</button>'+
 '<p class="orb-modo-teste" role="status">Modo teste: Supabase ainda desconectado. Nenhuma conta é criada na nuvem e a senha não é guardada; seus dados continuam no mesmo link-chave + PIN.</p>'+
 '<p id="orb-conta-msg" aria-live="polite"></p>';
 login.appendChild(f);
 var menu=document.querySelector(".orb-menu");
 if(menu&&!menu.querySelector('[data-ir="orb-login"]')){var b=document.createElement("button");b.type="button";b.dataset.ir="orb-login";b.textContent="🏠 Início";menu.insertBefore(b,menu.firstChild)}
 f.querySelector("#orb-mostrar").addEventListener("click",function(){var s=f.senha;s.type=s.type==="password"?"text":"password";this.textContent=s.type==="password"?"Mostrar":"Ocultar";this.setAttribute("aria-pressed",s.type==="text")});
 f.querySelector("#orb-esqueci").addEventListener("click",function(){f.querySelector("#orb-conta-msg").textContent="Modo teste: recuperação por e-mail só quando o Supabase for conectado. Use seu link-chave + PIN."});
 f.addEventListener("submit",function(ev){ev.preventDefault();var msg=f.querySelector("#orb-conta-msg");
  if(f.senha.value!==f.confirmar.value){msg.textContent="As senhas não conferem. Confira e tente de novo.";f.confirmar.focus();return}
  try{localStorage.setItem("orbita-conta-teste",JSON.stringify({nome:f.nome.value,email:f.email.value,manter:f.manter.checked}))}catch(e){}
  f.senha.value="";f.confirmar.value="";
  msg.textContent="Conta de teste registrada só neste aparelho (nome e e-mail). Supabase desconectado: nada foi enviado. Continue pelo mesmo link.";});}
function iniciar(){montarConta();var p=document.getElementById("orbita");
 if(p&&window.MutationObserver)new MutationObserver(montarConta).observe(p,{childList:true})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else iniciar();
})();
