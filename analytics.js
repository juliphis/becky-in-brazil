// Os jogos incorporados ao portal não geram uma segunda visita.
/* Consentimento de métricas do Becky Database. Nenhum dado do ranking é enviado. */
(function () {
  'use strict';
  if (window.top !== window) return;
  const official = location.hostname === 'beckydatabase.com' || location.hostname === 'www.beckydatabase.com';
  const id = 'G-H2KPN8DETG';
  const consentKey = 'bd-analytics-choice-v1';
  const testKey = 'bd-analytics-test';
  const preview = !official;
  const params = new URLSearchParams(location.search);
  const mode = params.get('modo');
  let isTest = false, choice = null, started = false;
  const read = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const write = (key, value) => { try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch (_) {} };
  if (mode === 'teste') write(testKey, '1');
  if (mode === 'normal') write(testKey, null);
  isTest = mode === 'teste' || (mode !== 'normal' && (window.BDGameTest === true || read(testKey) === '1'));
  if (mode === 'teste' || mode === 'normal') {
    params.delete('modo');
    history.replaceState(history.state, '', location.pathname + (params.size ? '?' + params : '') + location.hash);
  }
  choice = read(consentKey);
  window['ga-disable-' + id] = true;

  function safeReferrer() {
    try { const url = new URL(document.referrer); return url.origin + url.pathname; } catch (_) { return ''; }
  }
  function appendScript(src, attributes) {
    const script = document.createElement('script');
    script.src = src;
    Object.entries(attributes || {}).forEach(([name, value]) => script.setAttribute(name, value));
    document.head.appendChild(script);
  }
  // Mantém o contador Cloudflare existente no portal, excluindo todo modo teste.
  if (official && !isTest && !/\/(?:jogos(?:-daily-live)?|angel-rush-live)(?:\.html)?\/?$/.test(location.pathname)) {
    appendScript('https://static.cloudflareinsights.com/beacon.min.js', {type:'module','data-cf-beacon':'{"token":"7b1ccd78c5ca466eb22f2a74d57efda5"}'});
  }
  function start() {
    if (!official || isTest || choice !== 'yes' || started) return;
    started = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,send_page_view:false,page_location:location.origin+location.pathname,page_referrer:safeReferrer()});
    window.gtag('event','page_view',{page_location:location.origin+location.pathname,page_referrer:safeReferrer(),page_title:document.title});
    appendScript('https://www.googletagmanager.com/gtag/js?id='+id,{async:''});
  }
  function clearCookies() {
    document.cookie.split(';').map(x => x.split('=')[0].trim()).filter(x => x === '_ga' || x.startsWith('_ga_')).forEach(name => {
      ['', '; Domain=beckydatabase.com', '; Domain=.beckydatabase.com'].forEach(domain => {
        document.cookie = name + '=; Max-Age=0; Path=/' + domain + '; SameSite=Lax; Secure';
      });
    });
  }
  start();
  const copy = {
    pt:{title:'Privacidade e estatísticas',body:'Usamos o Cloudflare para estatísticas básicas. Se você aceitar, o Google Analytics usará cookies para medir visitas, páginas e localização aproximada. Você pode recusar e continuar navegando.',details:'Mais sobre privacidade',detailsBody:'As métricas do Google Analytics não incluem seu apelido nem seus pontos. A retenção de dados detalhados de usuários e eventos é de dois meses. Não usamos esses dados para anúncios. É possível alterar sua escolha no rodapé. Contato: contato@beckydatabase.com.',more:'Como o Google usa os dados',yes:'Aceitar métricas',no:'Recusar',manage:'Privacidade / cookies',test:'Modo teste · visitas não contabilizadas',exit:'Sair',close:'Fechar',preview:'Prévia: nenhuma métrica real será enviada.'},
    en:{title:'Privacy and analytics',body:'We use Cloudflare for basic statistics. With your permission, Google Analytics uses cookies to measure visits, pages and approximate location. You can decline and keep browsing.',details:'More about privacy',detailsBody:'Google Analytics metrics do not include your nickname or game points. Detailed user and event data is retained for two months. We do not use this data for advertising. You can change your choice in the footer. Contact: contato@beckydatabase.com.',more:'How Google uses data',yes:'Accept analytics',no:'Decline',manage:'Privacy / cookies',test:'Test mode · visits not counted',exit:'Exit',close:'Close',preview:'Preview: no real analytics data is sent.'}
  };
  document.addEventListener('DOMContentLoaded', function () {
    const style=document.createElement('style');
    style.textContent='#bd-privacy-panel{position:fixed;bottom:12px;right:12px;width:min(410px,calc(100% - 24px));box-sizing:border-box;z-index:10000;background:#22192c;border:1px solid #9f79a5;border-radius:14px;color:#f4ebf4;padding:14px 16px;box-shadow:0 8px 28px #0007;font:14px/1.45 system-ui,sans-serif;text-align:left}#bd-privacy-panel[hidden]{display:none!important}#bd-privacy-panel h2{font:700 17px/1.25 system-ui,sans-serif;margin:0 0 8px;color:#f4ebf4}#bd-privacy-panel p{margin:0 0 8px;color:#e3d6e7}#bd-privacy-panel a,#bd-privacy-link,#bd-test a{color:#efb9e5;text-decoration:underline;cursor:pointer}#bd-privacy-panel .bd-actions{display:flex;gap:8px;margin-top:12px}#bd-privacy-panel button{font:600 14px/1.2 system-ui,sans-serif;flex:1;padding:10px 6px;border:1px solid #c59cc9;background:#302138;color:#f4e8f5;border-radius:8px;cursor:pointer;min-height:42px}#bd-privacy-panel button:hover{background:#4d3159}#bd-privacy-link{border:0;background:none;font:inherit;padding:4px;margin:8px auto;display:block}#bd-test{position:fixed;right:12px;bottom:12px;z-index:9999;background:#261b32;color:#eac7e3;border:1px solid #be87b9;border-radius:8px;padding:6px 10px;font:12px/1.4 system-ui,sans-serif}';
    document.head.appendChild(style);
    const panel=document.createElement('aside');panel.id='bd-privacy-panel';panel.setAttribute('role','region');panel.setAttribute('aria-labelledby','bd-privacy-title');panel.hidden=isTest || choice === 'yes' || choice === 'no';
    panel.innerHTML='<h2 id="bd-privacy-title"></h2><p id="bd-privacy-description"></p><details style="margin:0 0 8px"><summary id="bd-privacy-details" style="cursor:pointer"></summary><p id="bd-privacy-details-body" style="margin-top:7px"></p><a id="bd-privacy-more" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer"></a></details><p id="bd-privacy-preview" style="margin-top:8px"></p><div class="bd-actions"><button type="button" id="bd-privacy-yes"></button><button type="button" id="bd-privacy-no"></button></div>';
    document.body.appendChild(panel);
    const byId=id=>document.getElementById(id);
    const manage=document.createElement('button');manage.type='button';manage.id='bd-privacy-link';
    (document.querySelector('footer')||document.body).appendChild(manage);
    let mark, exit;
    if(isTest){
      mark=document.createElement('div');mark.id='bd-test';mark.setAttribute('role','status');
      exit=document.createElement('a');
      const url=new URL(location.href);url.searchParams.set('modo','normal');exit.href=url.pathname+url.search+url.hash;
      mark.append(document.createElement('span'), ' · ',exit);document.body.appendChild(mark);
    }
    function language(){
      const t=copy[document.documentElement.lang.toLowerCase().startsWith('en')?'en':'pt'];
      byId('bd-privacy-title').textContent=t.title;byId('bd-privacy-description').textContent=t.body;byId('bd-privacy-more').textContent=t.more;byId('bd-privacy-details').textContent=t.details;byId('bd-privacy-details-body').textContent=t.detailsBody;
      byId('bd-privacy-preview').textContent=preview?t.preview:'';byId('bd-privacy-preview').hidden=!preview;
      byId('bd-privacy-yes').textContent=t.yes;byId('bd-privacy-no').textContent=t.no;manage.textContent=t.manage;
      if(mark){mark.firstChild.textContent=t.test;exit.textContent=t.exit;}
    }
    function choose(value) {
      choice=value;write(consentKey,value);panel.hidden=true;
      if(value==='yes')start();
      else {
        window['ga-disable-'+id]=true;
        // Não envia novos eventos de consentimento: desativa a coleta e recarrega sem a tag.
        clearCookies();
        if(started)location.reload();
      }
    }
    manage.addEventListener('click',()=>{panel.hidden=!panel.hidden;if(!panel.hidden)byId('bd-privacy-yes').focus();});
    byId('bd-privacy-yes').addEventListener('click',()=>choose('yes'));
    byId('bd-privacy-no').addEventListener('click',()=>choose('no'));
    document.addEventListener('site-language-change',language);
    new MutationObserver(language).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    language();
  },{once:true});
  window.addEventListener('storage',e=>{
    if ((e.key===consentKey || e.key===testKey) && started && (read(consentKey)!=='yes' || read(testKey)==='1')) {
      window['ga-disable-'+id]=true;clearCookies();location.reload();
    }
  });
})();
