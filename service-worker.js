/* E-01 shell-only pattern, production EDU/LIFE. No app data/parts interception. */
'use strict';
const ORIGIN="https://sakamoto-maker.github.io";
const SHELL=ORIGIN+"/ouchi-drill/";
const PIN="790d3dbc6fd2e71328c00cc917ea476f848f4a91c747ab9dfcef1636164c396e";
const NAME="od-shell-od100b-prod-shell-v2-edu-life-home-gemini-bgm-bhold-v7-e738a2a83618";
if(self.location.origin!==ORIGIN||self.location.pathname!=="/ouchi-drill/service-worker.js"||self.registration.scope!==SHELL||new URL(self.location.href).searchParams.get("v")!=="od100b-prod-shell-v2-edu-life-home-gemini-bgm-bhold-v7-e738a2a83618")throw Error("SHELL_SCOPE");
async function exact(response){
 if(!response||response.status!==200||response.redirected||response.url!==SHELL||!/^text\/html(?:;|$)/i.test(response.headers.get("Content-Type")||""))return false;
 const h=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await response.clone().arrayBuffer())),v=>v.toString(16).padStart(2,"0")).join("");
 return h===PIN;
}
async function cached(){
 const c=await caches.open(NAME),r=await c.match(SHELL);
 if(!await exact(r))throw Error("SHELL_CACHE_PIN");
 return r;
}
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const r=await fetch(new Request(SHELL,{cache:"no-store",credentials:"same-origin",redirect:"error"}));
 if(!await exact(r))throw Error("SHELL_INSTALL_PIN");
 const c=await caches.open(NAME);await c.put(SHELL,r);
 await cached(); // actual cache readback
})()));
self.addEventListener("activate",()=>{}); // no skipWaiting/claim/deletion
self.addEventListener("fetch",event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=="GET"||req.mode!=="navigate"||u.origin!==ORIGIN||u.pathname!=="/ouchi-drill/"||u.search||u.hash)return;
 event.respondWith((async()=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try{return await fetch(req,{signal:controller.signal});} // Access response passes through unchanged
  catch(_){return await cached();} // only network failure, no cache of login/response
  finally{clearTimeout(timer);}
 })());
});
self.addEventListener("message",event=>{
 const source=event.source,port=event.ports&&event.ports[0];
 if(!source||source.url!==SHELL||!port||event.data?.type!=="OD_SHELL_READY_OD_HOME_GEMINI_BGM_BHOLD_V7_E738A2A83618")return;
 event.waitUntil((async()=>{try{await cached();port.postMessage(true);}catch(_){port.postMessage(false);}})());
});

/* Future optional service-worker evidence, NOT a proof of all legacy tabs absent.
   No actual SW registration or activation. B remains OFF. */
'use strict';
function attachClientProofReview(scope){
 const expected=new URL(scope);
 self.addEventListener('message',event=>{
   const port=event.ports?.[0],src=event.source;
   if(!port||!src||event.data?.type!=='OD_B_CLIENTS_V1'||typeof event.data.challenge!=='string'||! /^[a-f0-9]{32}$/.test(event.data.challenge))return;
   let u;try{u=new URL(src.url);}catch(_){return;}
   if(u.origin!==expected.origin||!u.pathname.startsWith(expected.pathname))return;
   event.waitUntil((async()=>{
     try{
       const all=await self.clients.matchAll({type:'window',includeUncontrolled:true});
       const inScope=all.filter(c=>{const x=new URL(c.url);return x.origin===expected.origin&&x.pathname.startsWith(expected.pathname);});
       const same=inScope.length===1&&inScope[0].id===src.id;
       port.postMessage({challenge:event.data.challenge,scope:expected.href,observedAt:Date.now(),sameScopeClients:inScope.length,oneCaller:same,legacyExclusionProven:false});
     }catch(_){port.postMessage({challenge:event.data.challenge,legacyExclusionProven:false,oneCaller:false});}
   })());
 });
}

attachClientProofReview(SHELL);
