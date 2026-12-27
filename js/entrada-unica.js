// Carteira — entrada unica Admin/Cliente, countdown e aviso de 2 dias.
// Nao muda dados (#c=/#p=/#v=) nem PIN. Cadastro vai no fragmento #cadastro=
// (nunca na query: query vai para logs/historico). Sem innerHTML com dado do usuario.
// Perfil Admin/Cliente e ORGANIZACAO DE TELA, nao protecao: protecao real e o PIN (#p=).
(function(){
'use strict';
var DIA=864e5, base=location.origin+location.pathname;
function el(tag,txt,css){var e=document.createElement(tag);if(txt)e.textContent=txt;if(css)e.style.cssText=css;return e;}
function b64enc(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function b64dec(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return JSON.parse(decodeURIComponent(escape(atob(s))));}
function fmt(ms){if(ms<=0)return 'VENCIDO';var s=Math.floor(ms/1e3),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),g=s%60;return d+'d '+String(h).padStart(2,'0')+'h '+String(m).padStart(2,'0')+'m '+String(g).padStart(2,'0')+'s';}
function cor(ms){return ms<=2*DIA?'#c40000':'#111';}
function copiar(t,msg){if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){alert(msg);},function(){prompt('Copie:',t);});else prompt('Copie:',t);}
function notificar(titulo,corpo,chave){try{var hoje=new Date().toDateString();if(localStorage.getItem(chave)===hoje)return;if('Notification' in window&&Notification.permission==='granted'){new Notification(titulo,{body:corpo});localStorage.setItem(chave,hoje);}}catch(e){}}
var mv=location.hash.match(/#v=([A-Za-z0-9_-]+)/);
if(mv){try{var cli=b64dec(mv[1]),exp=new Date(cli.expira).getTime();
 var tickC=function(){var ms=exp-Date.now(),c=document.getElementById('contagem');
  if(c){c.style.color=cor(ms);c.style.background='#fff';c.style.borderRadius='12px';c.style.padding='6px 10px';c.style.fontWeight='800';}
  var a=document.getElementById('bannerCliente'),t=document.getElementById('bannerTexto');
  if(a&&t&&ms<=2*DIA){a.hidden=false;t.textContent=ms<=0?'🔴 Sua assinatura VENCEU. Fale com o admin para renovar.':'🔴 Faltam 2 dias ou menos: vence em '+new Date(exp).toLocaleString('pt-BR')+'. Renove com o admin.';}
  if(ms<=2*DIA)notificar('Carteira VIP','Sua assinatura vence em '+new Date(exp).toLocaleString('pt-BR'),'aviso2d-cliente');};
 tickC();setInterval(tickC,1000);}catch(e){} return;}
var main=document.querySelector('main')||document.body;
var secoes=[].slice.call(document.querySelectorAll('section, main > div'));
var card=el('section',null,'background:#fff;border:3px solid #073b8f;border-radius:18px;padding:18px;margin:16px 0');
card.appendChild(el('h2','🔐 Entrar — link único'));
card.appendChild(el('p','Um link só para todos: '+base+' — escolha seu perfil. O Admin, no perfil dele, gera o link de cada cliente no cartão do cliente. Isto organiza as telas; quem protege os dados do admin continua sendo o PIN.'));
var btn='font-size:1.15rem;font-weight:800;border:0;border-radius:14px;padding:14px 20px;margin:6px 6px 6px 0;cursor:pointer;min-height:52px';
var bA=el('button','🔴 Sou Admin','background:#b42318;color:#fff;'+btn);
var bC=el('button','🟢 Sou Cliente','background:#087f3f;color:#fff;'+btn);
var bL=el('button','📋 Copiar link único',btn);
var bN=el('button','🔔 Ativar notificações (2 dias antes)',btn);
var banner=el('p','','font-weight:800;color:#c40000');banner.hidden=true;
card.appendChild(bA);card.appendChild(bC);card.appendChild(bL);card.appendChild(bN);card.appendChild(banner);
main.insertBefore(card,main.firstChild);
bL.onclick=function(){copiar(base,'Link único copiado!');};
bN.onclick=function(){if(!('Notification' in window)){alert('Este navegador não suporta notificações. O aviso vermelho na tela continua valendo.');return;}Notification.requestPermission().then(function(p){alert(p==='granted'?'Notificações ativadas: aviso 2 dias antes, com permissão e página aberta. O aviso vermelho na tela é o principal.':'Permissão não concedida. O aviso vermelho na tela continua valendo.');});};
function perfil(p){try{localStorage.setItem('carteiraPerfil',p);}catch(e){}
 secoes.forEach(function(s){if(s===card)return;var cliente=s.classList.contains('cliente-verde');
  s.style.display=(p==='admin'&&!cliente)||(p==='cliente'&&cliente)?'':'none';});
 card.scrollIntoView({behavior:'smooth',block:'start'});}
bA.onclick=function(){perfil('admin');};
bC.onclick=function(){perfil('cliente');};
var salvo=null;try{salvo=localStorage.getItem('carteiraPerfil');}catch(e){}
perfil(salvo==='cliente'?'cliente':'admin');
var secCli=document.querySelector('.cliente-verde');
if(secCli){var bG=el('button','🚀 Gerar link de cadastro automático p/ admin','background:#073b8f;color:#fff;'+btn);
 secCli.appendChild(bG);
 secCli.appendChild(el('p','Sem servidor, o cadastro chega ao admin por este link (dados no # do link, não vão ao servidor): envie ao admin. Ao abrir, o formulário do admin já vem preenchido com dados e data/hora — é só conferir e salvar.'));
 bG.onclick=function(){var v=function(id){var e=document.getElementById(id);return e?e.value.trim():'';};
  if(!v('cliNome')){alert('Preencha seu nome primeiro.');return;}
  var dados={nome:v('cliNome'),telefone:v('cliWhats'),email:v('cliEmail'),nascimento:v('cliNasc'),obs:v('cliObs'),enviadoEm:new Date().toISOString()};
  copiar(base+'#cadastro='+b64enc(dados),'Link de cadastro automático copiado! Envie ao admin.');};}
var mc=location.hash.match(/#cadastro=([A-Za-z0-9_-]+)/);
if(mc){try{var d=b64dec(mc[1]);perfil('admin');
 var set=function(id,val){var e=document.getElementById(id);if(e&&val)e.value=val;};
 set('nome',d.nome);set('telefone',d.telefone);
 set('obs','Cadastro automático recebido em '+new Date(d.enviadoEm||Date.now()).toLocaleString('pt-BR')+(d.email?' | E-mail: '+d.email:'')+(d.nascimento?' | Nascimento: '+d.nascimento:'')+(d.obs?' | '+d.obs:''));
 banner.hidden=false;banner.style.color='#087f3f';
 banner.textContent='✅ Cadastro automático de '+(d.nome||'cliente')+' recebido e preenchido abaixo. Confira plano/validade e clique em salvar.';
 var f=document.getElementById('nome');if(f)f.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}}
function parseExp(txt){var m=txt.match(/Expira:\s*(\d{2})\/(\d{2})\/(\d{4})[,\s]+(\d{1,2}):(\d{2})/);return m?new Date(+m[3],+m[2]-1,+m[1],+m[4],+m[5]).getTime():null;}
function tick(){var perto=[];
 [].slice.call(document.querySelectorAll('#lista article, #adminLista article, #lista li, #adminLista li')).forEach(function(art){
  var exp=parseExp(art.textContent||'');if(!exp)return;
  var ms=exp-Date.now(),box=art.querySelector('.countdown-vip');
  if(!box){box=el('p',null,'font-size:1.1rem;margin:8px 0');box.className='countdown-vip';art.appendChild(box);}
  box.textContent=(ms<=2*DIA?'🔴 ':'⏳ ')+'Validade: '+fmt(ms)+' — expira '+new Date(exp).toLocaleString('pt-BR');
  box.style.color=cor(ms);box.style.fontWeight='800';
  if(ms<=2*DIA){var h=art.querySelector('h3,h4,strong');perto.push((h?h.textContent.trim():'Cliente')+' ('+fmt(ms)+')');}});
 if(perto.length&&banner.style.color!=='rgb(8, 127, 63)'){banner.hidden=false;banner.style.color='#c40000';
  banner.textContent='🔴 Vencendo em 2 dias ou menos: '+perto.join(' • ');
  notificar('Carteira VIP — vencimento próximo',perto.join(', '),'aviso2d-admin');}}
tick();setInterval(tick,1000);
})();

// Ajuste seguro (critica Gemini/DeepSeek 27/12/2026): nao vazar URL por referrer em links externos.
(function(){'use strict';try{var m=document.createElement('meta');m.name='referrer';m.content='no-referrer';document.head.appendChild(m);document.querySelectorAll('a[target="_blank"]').forEach(function(a){a.rel='noopener noreferrer';});}catch(e){}})();


