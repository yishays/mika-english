(function(){function aud(){var p=location.pathname;if(p.indexOf('/teachers')===0)return'teachers';if(p.indexOf('/business')===0||p.indexOf('/en/business')===0)return'business';if(p.indexOf('/examples')===0)return'examples';return'home'}
function send(type,target){try{var c=window.BP_CONFIG;if(!c)return;var vid=localStorage.getItem('bp-visitor')||(Date.now()+'-'+Math.random().toString(36).slice(2));localStorage.setItem('bp-visitor',vid);
fetch(c.supabaseUrl+'/rest/v1/marketing_events',{method:'POST',keepalive:true,headers:{apikey:c.supabaseAnonKey,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({event_type:type,audience:aud(),page:location.pathname,target:(target||'').slice(0,300),visitor_id:vid,referrer:document.referrer.slice(0,300)})}).catch(function(){})}catch(e){}}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(!a)return;var h=a.href||'';
if(/wa\.me/.test(h))send('whatsapp_click',h);else if(/finance-elementary|math6-|math3-|science4-|english6|tanach6|briefstyle|demos\//.test(h))send('example_open',h);},true);
document.addEventListener('submit',function(e){if(!e.target.checkValidity||e.target.checkValidity())send('form_submit',e.target.id||'form')},true);
window.BPMeasure=send;send('page_view','');})();
