/* E-01 shell-only pattern, production EDU/LIFE. No app data/parts interception. */
'use strict';
const ORIGIN="https://sakamoto-maker.github.io";
const SHELL=ORIGIN+"/ouchi-drill/";
const PIN="479bf0941ad31d6c029ff7c9aba3ab94fd7c6c8cd8f47bed2e1c44f7fa504a09";
const NAME="od-shell-od-edu-life-production-shell-v1";
if(self.location.origin!==ORIGIN||self.location.pathname!=="/ouchi-drill/service-worker.js"||self.registration.scope!==SHELL||new URL(self.location.href).searchParams.get("v")!=="od-edu-life-production-shell-v1")throw Error("SHELL_SCOPE");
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
 if(!source||source.url!==SHELL||!port||event.data?.type!=="OD_SHELL_READY_V1")return;
 event.waitUntil((async()=>{try{await cached();port.postMessage(true);}catch(_){port.postMessage(false);}})());
});
