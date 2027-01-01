"use strict";(()=>{var G=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},ne=new Map;function Ie(t){return ne.get(t)}function Le(t,e){let n=null,r=u=>{e?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=u)},o=!1,i=0,s=null,a=new Map,l=new Map,d=new Set,p=null,g=null,y=(u,c)=>{!n||o||(c&&c.length>0?n.postMessage(u,c):n.postMessage(u))},b=u=>y(u),f=(u,c,k)=>{if(o||!n)return Promise.reject(new G({code:"CANCELLED",message:"Plugin session is not active"}));if(k?.aborted)return Promise.reject(new G({code:"CANCELLED",message:"Request aborted"}));let v=`p_${++i}`;return new Promise((D,T)=>{let C;if(k){let I=()=>{a.get(v)&&(a.delete(v),b({kind:"notification",method:"cancelRequest",params:{requestId:v}}),T(new G({code:"CANCELLED",message:"Request cancelled"})))};k.addEventListener("abort",I,{once:!0}),C=()=>k.removeEventListener("abort",I)}a.set(v,{resolve:D,reject:T,cleanupAbort:C}),y({kind:"request",requestId:v,method:u,params:c})})},M=u=>({get init(){return s??u},getPeople:(c,k)=>f("getPeople",c,k?.signal),getAncestors:(c,k)=>f("getAncestors",c,k?.signal),getDescendants:(c,k)=>f("getDescendants",c,k?.signal),getAll:c=>f("getAll",{},c?.signal),getMedia:(c,k)=>f("getMedia",c,k?.signal),async getMediaObjectUrl(c,k){let v=await f("getMedia",{mediaId:c,maxWidth:k?.maxWidth,maxHeight:k?.maxHeight},k?.signal),D=new Blob([v.data],{type:v.mimeType||"application/octet-stream"}),T=URL.createObjectURL(D);return d.add(T),ne.set(T,D),T},revokeMediaObjectUrl(c){if(d.delete(c)){ne.delete(c);try{URL.revokeObjectURL(c)}catch{}}},openPersonLink:(c,k,v)=>f("openPersonLink",{personId:c,url:k},v?.signal),selectPerson:c=>b({kind:"notification",method:"selectPerson",params:{personId:c}}),setRootPerson:c=>b({kind:"notification",method:"requestRootPerson",params:{personId:c}}),setPluginState:c=>b({kind:"notification",method:"updatePluginState",params:{pluginState:c}}),setSettingsSchema:c=>b({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:c}}),reportFatalError:(c,k)=>b({kind:"notification",method:"fatalError",params:{message:c,stack:k}})}),w=null,L=!1,N=!1,S=[],m=Promise.resolve(),h=async u=>{if(!o)try{switch(u.method){case"setRootPerson":{s&&(s={...s,rootPersonId:u.params.personId}),w&&t.onRootPersonChange&&await t.onRootPersonChange(u.params.personId,w);break}case"setSelectedPerson":{s&&(s={...s,selectedPersonId:u.params.personId}),w&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(u.params.personId,w);break}case"setSettings":{s&&(s={...s,settings:u.params.settings}),w&&t.onSettingsChange&&await t.onSettingsChange(u.params.settings,w);break}case"setLocale":{r(u.params.locale),s&&(s={...s,locale:u.params.locale}),w&&t.onLocaleChange&&await t.onLocaleChange(u.params.locale,w);break}case"setTheme":{s&&(s={...s,theme:u.params.theme}),w&&t.onThemeChange&&await t.onThemeChange(u.params.theme,w);break}}}catch(c){let k=c instanceof Error?c.message:String(c),v=c instanceof Error?c.stack:void 0;b({kind:"notification",method:"fatalError",params:{message:k,stack:v}})}},x=u=>{m=m.then(()=>h(u))},$=async u=>{if(o)return;let c=u.data;if(!(!c||typeof c!="object")){if(c.kind==="response"){let k=a.get(c.requestId);if(!k)return;a.delete(c.requestId),k.cleanupAbort?.();let v=c.payload;v.ok?k.resolve(v.result):k.reject(new G(v.error));return}if(c.kind==="request"){if(c.method!=="export"){let v=c;typeof v.requestId=="string"&&y({kind:"response",requestId:v.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_METHOD",message:`Unknown RPC method: ${String(v.method)}`}}});return}if(!N||!w){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:"Plugin is not initialized yet"}}});return}if(!t.onExport){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${c.params.format}" is not implemented`}}});return}let k=new AbortController;l.set(c.requestId,k);try{let v=k.signal;if(await new Promise(C=>{let I=()=>{v.removeEventListener("abort",I),C()};v.addEventListener("abort",I,{once:!0}),m.then(I)}),v.aborted)throw new DOMException("Export cancelled","AbortError");let D=await t.onExport(c.params.format,c.params.options,w,k.signal);if(k.signal.aborted){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let T=D.data instanceof ArrayBuffer?[D.data]:[];y({kind:"response",requestId:c.requestId,payload:{ok:!0,result:D}},T)}catch(v){if(k.signal.aborted||v instanceof DOMException&&v.name==="AbortError"){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let D=v instanceof Error?v.message:String(v),T=v instanceof G?{code:v.code,message:v.message,...v.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:D};y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:T}})}finally{l.get(c.requestId)===k&&l.delete(c.requestId)}return}if(c.kind==="notification"){if(c.method==="cancelRequest"){let k=l.get(c.params.requestId);k&&(k.abort(),l.delete(c.params.requestId));return}if(c.method==="init"){if(L)return;L=!0;try{r(c.params.locale),s=c.params,w=M(c.params);let k=await t.onInit(c.params,w);if(o)return;N=!0,b({kind:"notification",method:"ready",params:k});let v=S.splice(0);for(let D of v)x(D)}catch(k){let v=k instanceof Error?k.message:String(k),D=k instanceof Error?k.stack:void 0;b({kind:"notification",method:"fatalError",params:{message:v,stack:D}})}return}N?x(c):S.push(c)}}},z=u=>{n||o||(n=u,n.onmessage=c=>{$(c)},n.start(),b({kind:"notification",method:"booted"}))};if(e?.port)z(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)z(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(z),p=u=>{if(u.source!==window.parent)return;let c=u.data;!c||c.type!=="oaks:bootstrap"||c.protocolVersion!=="1"||!u.ports?.[0]||(p&&(window.removeEventListener("message",p),p=null),z(u.ports[0]))},window.addEventListener("message",p);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return e?.forwardHostShortcuts!==!1&&typeof window<"u"&&typeof window.addEventListener=="function"&&(g=u=>{if(o||!n||u.defaultPrevented)return;let c=u.target;if(c){let C=c.tagName?.toUpperCase();if(C==="INPUT"||C==="TEXTAREA"||C==="SELECT"||c.isContentEditable||c.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let k=u.key==="Escape"&&!u.ctrlKey&&!u.metaKey&&!u.altKey,v=u.key==="/"&&!u.ctrlKey&&!u.metaKey&&!u.altKey,D=(u.key==="k"||u.key==="K")&&(u.metaKey||u.ctrlKey)&&!u.altKey,T=u.altKey&&!u.ctrlKey&&!u.metaKey&&(u.key==="1"||u.key==="2"||u.key==="3"||u.code==="Digit1"||u.code==="Digit2"||u.code==="Digit3");!k&&!v&&!D&&!T||(u.preventDefault(),b({kind:"notification",method:"hostShortcut",params:{key:u.key,...u.code?{code:u.code}:{},...u.ctrlKey?{ctrlKey:!0}:{},...u.metaKey?{metaKey:!0}:{},...u.altKey?{altKey:!0}:{},...u.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",g)),{destroy(){if(!o){if(o=!0,S.length=0,typeof window<"u"&&(p&&(window.removeEventListener("message",p),p=null),g&&(window.removeEventListener("keydown",g),g=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let u=window.__OAKS_PORT_CALLBACKS__.indexOf(z);u!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(u,1)}for(let[,u]of l)u.abort();l.clear();for(let[,u]of a)u.cleanupAbort?.(),u.reject(new G({code:"CANCELLED",message:"Plugin destroyed"}));a.clear();for(let u of d){ne.delete(u);try{URL.revokeObjectURL(u)}catch{}}if(d.clear(),n){try{n.close()}catch{}n=null}t.onDestroy?.()}}}}var nt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},rt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},ot=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function re(t){return t.replace(/[&<>"']/g,e=>nt[e]??e)}function W(t){return t.replace(ot,"").replace(/[&<>"']/g,e=>rt[e]??e)}function be(t,e){if(e){let r=document.getElementById(e);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=t,r}let n=document.createElement("style");return e&&(n.id=e),n.textContent=t,(document.head??document.documentElement).appendChild(n),n}function De(t,e={}){let n=new Map,r=new Map,o=0,i=(s,a)=>{let l=a?.maxWidth??e.maxWidth??"",d=a?.maxHeight??e.maxHeight??"";return`${s}@${l}x${d}`};return{peek(s,a){return n.get(i(s,a))},async get(s,a){let l=a?.signal;if(l?.aborted)return null;let d=i(s,a);if(n.has(d))return n.get(d)??null;let p=r.get(d),g=p??{controller:new AbortController,subscribers:new Set},{controller:y,subscribers:b}=g,f=new Promise(L=>{let N=m=>{l?.removeEventListener("abort",S),b.delete(N),L(m)},S=()=>{N(null),b.size||(r.delete(d),y.abort())};b.add(N),l?.addEventListener("abort",S,{once:!0})});if(p)return f;r.set(d,g);let M=o;return(async()=>{let L=null;try{let N=await t.getMediaObjectUrl(s,{maxWidth:a?.maxWidth??e.maxWidth,maxHeight:a?.maxHeight??e.maxHeight,signal:y.signal});M!==o||y.signal.aborted?t.revokeMediaObjectUrl(N):(n.set(d,N),L=N)}catch(N){M===o&&!y.signal.aborted&&!K(N)&&n.set(d,null)}finally{r.get(d)===g&&r.delete(d);for(let N of b)N(L)}})(),f},clear(){o+=1;for(let s of n.values())s&&t.revokeMediaObjectUrl(s);n.clear();for(let{controller:s,subscribers:a}of r.values()){for(let l of a)l(null);s.abort()}r.clear()}}}function K(t){return!!(t instanceof G&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Re(){let t=0,e=null,n=()=>{t+=1,e?.abort(),e=null},r=()=>{e?.abort();let o=++t,i=new AbortController;return e=i,{seq:o,signal:i.signal,isCurrent:()=>o===t&&!i.signal.aborted}};return{begin:r,cancel:n,async run(o){let i=r();try{let s=await o(i);return i.isCurrent()?s:void 0}catch(s){if(!i.isCurrent()||K(s))return;throw s}}}}function Te(t){return new Promise((e,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?e(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(t)})}function st(t){return new Promise((e,n)=>{let r=new Image;r.onload=()=>{let o=r.naturalWidth||r.width,i=r.naturalHeight||r.height;if(o<=0||i<=0){n(new Error("Image has zero dimensions"));return}let s=document.createElement("canvas");s.width=o,s.height=i;let a=s.getContext("2d");if(!a){n(new Error("Could not obtain 2D canvas context"));return}a.drawImage(r,0,0);try{e(s.toDataURL("image/png"))}catch(l){n(l instanceof Error?l:new Error(String(l)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=t})}async function it(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=Ie(t);if(e)return Te(e);if(typeof Image<"u"&&typeof document<"u")return st(t);let n=await fetch(t);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Te(await n.blob())}async function at(t){let e=t.cloneNode(!0),n=new Map,r=s=>{let a=n.get(s);return a||(a=it(s),n.set(s,a)),a},o=Array.from(e.querySelectorAll("image")),i=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...o.map(async s=>{let a=s.getAttribute("href")??s.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(a.startsWith("blob:"))try{let l=await r(a);s.setAttribute("href",l),s.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&s.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",l)}catch{}}),...i.map(async s=>{let a=s.getAttribute("src")??"";if(a.startsWith("blob:"))try{let l=await r(a);s.setAttribute("src",l)}catch{}})]),e}var lt={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-selection":"#0f172a","--oaks-selection-soft":"rgba(15, 23, 42, 0.14)","--oaks-selection-shadow":"drop-shadow(0 0 4px rgba(15, 23, 42, 0.48))","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},dt={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-selection":"#f8fafc","--oaks-selection-soft":"rgba(248, 250, 252, 0.22)","--oaks-selection-shadow":"drop-shadow(0 0 5px rgba(248, 250, 252, 0.55))","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function ct(t){let e=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",r=(t??e)==="dark"?dt:lt,o=!t&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,i=[];for(let[s,a]of Object.entries(r)){let l=o?.getPropertyValue(s).trim();i.push(`${s}: ${l||a};`)}return`:root, svg {
  ${i.join(`
  `)}
}`}async function ut(t,e={}){let r=e.inlineBlobImages??!0?await at(t):t.cloneNode(!0);for(let i of e.stripSelectors??[])r.querySelectorAll(i).forEach(s=>s.remove());let o=[];if(e.resolveCssVariables&&o.push(ct(e.theme)),e.css&&o.push(e.css),o.length>0){let i=document.createElementNS("http://www.w3.org/2000/svg","style");i.textContent=o.join(`
`),r.insertBefore(i,r.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&r.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&r.setAttribute("height",String(Math.round(e.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Ae(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function mt(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let n=Ae(t.getAttribute("width")),r=Ae(t.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let o=t.getBoundingClientRect();return{width:Math.max(1,Math.round(o.width||800)),height:Math.max(1,Math.round(o.height||600))}}async function ft(t,e={}){let n=mt(t),r=e.width??n.width,o=e.height??n.height,i=e.scale??2;if(!Number.isFinite(r)||!Number.isFinite(o)||r<=0||o<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(i)||i<=0)throw new Error("SVG rasterization scale must be a positive finite number");let s=Math.max(1,Math.round(r)),a=Math.max(1,Math.round(o)),l=Math.max(.25,i),d=e.maxCanvasPixels??64e6;s*l*(a*l)>d&&(l=Math.sqrt(d/(s*a)));let g=await ut(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,resolveCssVariables:e.resolveCssVariables??!0,theme:e.theme,stripSelectors:e.stripSelectors,width:s,height:a}),y=new Blob([g],{type:"image/svg+xml;charset=utf-8"}),b=URL.createObjectURL(y);try{let f=await new Promise((L,N)=>{let S=new Image;S.onload=()=>L(S),S.onerror=()=>N(new Error("Failed to load serialized SVG into Image")),S.src=b}),M=document.createElement("canvas");M.width=Math.max(1,Math.round(s*l)),M.height=Math.max(1,Math.round(a*l));let w=M.getContext("2d");if(!w)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(w.fillStyle=e.backgroundColor,w.fillRect(0,0,M.width,M.height)),w.scale(l,l),w.drawImage(f,0,0,s,a),M}finally{URL.revokeObjectURL(b)}}async function Oe(t,e={}){let n=await ft(t,e);return(await new Promise((o,i)=>{n.toBlob(s=>s?o(s):i(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var pt=`:root {
  color-scheme: light;
  --oaks-bg: #ffffff;
  --oaks-canvas: #f8fafc;
  --oaks-surface: rgba(255, 255, 255, 0.94);
  --oaks-surface-solid: #f8fafc;
  --oaks-surface-hover: #f1f5f9;
  --oaks-text: #0f172a;
  --oaks-text-secondary: #334155;
  --oaks-text-muted: #475569;
  --oaks-border: #e2e8f0;
  --oaks-border-strong: #cbd5e1;
  --oaks-accent: #2563eb;
  --oaks-accent-soft: rgba(37, 99, 235, 0.14);
  --oaks-accent-text: #1d4ed8;
  --oaks-selection: #0f172a;
  --oaks-selection-soft: rgba(15, 23, 42, 0.14);
  --oaks-selection-shadow: drop-shadow(0 0 4px rgba(15, 23, 42, 0.48));
  --oaks-shadow: 0 2px 12px rgba(15, 23, 42, 0.1);
  --oaks-warn-bg: #fffbeb;
  --oaks-warn-border: #f59e0b;
  --oaks-warn-text: #92400e;
  --oaks-error-bg: #fef2f2;
  --oaks-error-border: #fca5a5;
  --oaks-error-text: #991b1b;
  --oaks-info-bg: #eff6ff;
  --oaks-info-border: #bfdbfe;
  --oaks-info-text: #1e40af;
  --oaks-radius: 8px;
}
[data-theme="dark"] {
  color-scheme: dark;
  --oaks-bg: #0f172a;
  --oaks-canvas: #0f172a;
  --oaks-surface: rgba(30, 41, 59, 0.94);
  --oaks-surface-solid: #1e293b;
  --oaks-surface-hover: #334155;
  --oaks-text: #f1f5f9;
  --oaks-text-secondary: #cbd5e1;
  --oaks-text-muted: #94a3b8;
  --oaks-border: #334155;
  --oaks-border-strong: #475569;
  --oaks-accent: #60a5fa;
  --oaks-accent-soft: rgba(96, 165, 250, 0.2);
  --oaks-accent-text: #93c5fd;
  --oaks-selection: #f8fafc;
  --oaks-selection-soft: rgba(248, 250, 252, 0.22);
  --oaks-selection-shadow: drop-shadow(0 0 5px rgba(248, 250, 252, 0.55));
  --oaks-shadow: 0 2px 14px rgba(0, 0, 0, 0.45);
  --oaks-warn-bg: #292014;
  --oaks-warn-border: #d97706;
  --oaks-warn-text: #fcd34d;
  --oaks-error-bg: #450a0a;
  --oaks-error-border: #dc2626;
  --oaks-error-text: #fecaca;
  --oaks-info-bg: #172554;
  --oaks-info-border: #1d4ed8;
  --oaks-info-text: #bfdbfe;
}
:focus:not(:focus-visible) {
  outline: none;
}
.oaks-toolbar {
  position: absolute;
  right: 14px;
  bottom: 14px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-surface);
  border: 1px solid var(--oaks-border-strong);
  box-shadow: var(--oaks-shadow);
}
.oaks-toolbar-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--oaks-text);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.oaks-toolbar-btn:hover {
  background: var(--oaks-surface-hover);
}
@media (pointer: coarse) {
  .oaks-toolbar-btn {
    min-width: 44px;
    height: 44px;
  }
}
.oaks-toolbar-btn:focus-visible,
.oaks-pill-btn:focus-visible,
.oaks-notice-close:focus-visible {
  outline: 2px solid var(--oaks-accent);
  outline-offset: 1px;
}
.oaks-selection-pill {
  position: absolute;
  left: 14px;
  bottom: 14px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  max-width: min(360px, calc(100% - 240px));
  flex-wrap: wrap;
  overflow: hidden;
  padding: 6px 10px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-surface);
  border: 1px solid var(--oaks-border-strong);
  box-shadow: var(--oaks-shadow);
  color: var(--oaks-text);
  font-size: 12.5px;
}
.oaks-selection-pill[hidden],
.oaks-notice[hidden],
.oaks-empty[hidden] {
  display: none !important;
}
.oaks-pill-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.oaks-pill-meta {
  flex: 0 0 auto;
  font-size: 11px;
  color: var(--oaks-text-muted);
}
.oaks-pill-btn {
  flex: 0 1 auto;
  max-width: 100%;
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid var(--oaks-accent);
  background: var(--oaks-accent-soft);
  color: var(--oaks-accent-text);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.oaks-pill-btn:hover {
  background: var(--oaks-accent);
  color: #ffffff;
}
[data-theme="dark"] .oaks-pill-btn:hover {
  color: #0f172a;
}
@media (max-width: 600px) {
  .oaks-selection-pill {
    bottom: 76px;
    max-width: calc(100% - 28px);
  }
  .oaks-pill-btn {
    white-space: normal;
    text-align: center;
  }
}
.oaks-notice {
  position: absolute;
  top: 12px;
  left: 14px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: min(520px, calc(100% - 28px));
  padding: 6px 10px 6px 12px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-info-bg);
  border: 1px solid var(--oaks-info-border);
  color: var(--oaks-info-text);
  font-size: 12px;
  line-height: 1.35;
  box-shadow: var(--oaks-shadow);
  user-select: text;
}
.oaks-notice.oaks-notice-warn {
  background: var(--oaks-warn-bg);
  border-color: var(--oaks-warn-border);
  color: var(--oaks-warn-text);
}
.oaks-notice.oaks-notice-error {
  background: var(--oaks-error-bg);
  border-color: var(--oaks-error-border);
  color: var(--oaks-error-text);
}
.oaks-notice.oaks-notice-inline {
  position: static;
  display: flex;
  justify-content: space-between;
  width: 100%;
  max-width: none;
  box-sizing: border-box;
  box-shadow: none;
}
.oaks-notice-close {
  border: none;
  background: transparent;
  color: inherit;
  font-size: 16px;
  line-height: 1;
  padding: 2px 4px;
  border-radius: 4px;
  cursor: pointer;
  flex-shrink: 0;
}
.oaks-notice-close:hover {
  background: rgba(128, 128, 128, 0.18);
}
.oaks-empty {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  font-size: 14px;
  color: var(--oaks-text-muted);
  pointer-events: none;
  user-select: text;
}
`;function ke(t){let e=t==="dark"?"dark":"light";be(pt,"oaks-theme-tokens"),document.documentElement.dataset.theme=e,document.documentElement.style.colorScheme=e}function Be(t,e){return t.scope?.truncated===!0?!0:t.scope?.truncated===!1?!1:!!(e&&e.isEager===!1&&t.complete===!1)}function Fe(t){let e=globalThis;return typeof window>"u"||e.__vitest_worker__||e.process?.env?.VITEST?null:Le(t())}var je=["bg","cs","de","en","es","fi","fr","hu","it","nl","pl","pt","ru","sv","uk"],gt=new Set(je);function q(t){let e=t?.trim().split(/[-_.@]/)[0]?.toLowerCase();return e&&gt.has(e)?e:"en"}function ye(t,e,n,r){if(t===1)return e;let o=t%10,i=t%100;return o>=2&&o<=4&&(i<12||i>14)?n:r}function we(t,e,n,r){return t===1?e:t>=2&&t<=4?n:r}function V(t,e,n,r){let o=t%10,i=t%100;return o===1&&i!==11?e:o>=2&&o<=4&&(i<12||i>14)?n:r}var _e={bg:{sourcePartial:"\u0418\u0437\u0445\u043E\u0434\u043D\u0438\u0442\u0435 \u0434\u0430\u043D\u043D\u0438 \u043C\u043E\u0436\u0435 \u0434\u0430 \u0441\u0430 \u043D\u0435\u043F\u044A\u043B\u043D\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0430\u0442 \u0435 \u043B\u0438\u043C\u0438\u0442\u044A\u0442 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u0438. \u0420\u0435\u0437\u0443\u043B\u0442\u0430\u0442\u0438\u0442\u0435 \u0441\u0430 \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u0438.",missingRelatives:"\u041D\u044F\u043A\u043E\u0438 \u0440\u043E\u0434\u043D\u0438\u043D\u0438 \u043D\u0435 \u043C\u043E\u0436\u0430\u0445\u0430 \u0434\u0430 \u0431\u044A\u0434\u0430\u0442 \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438.",promote:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435"},cs:{sourcePartial:"Zdrojov\xE1 data mohou b\xFDt ne\xFApln\xE1.",clipped:"Byl dosa\u017Een limit profil\u016F. V\xFDsledky jsou \u010D\xE1ste\u010Dn\xE9.",missingRelatives:"N\u011Bkter\xE9 p\u0159\xEDbuzn\xE9 se nepoda\u0159ilo na\u010D\xEDst.",promote:"Zobrazit graf pro tuto osobu"},de:{sourcePartial:"Die Quelldaten sind m\xF6glicherweise unvollst\xE4ndig.",clipped:"Profillimit erreicht. Die Ergebnisse sind unvollst\xE4ndig.",missingRelatives:"Einige Verwandte konnten nicht geladen werden.",promote:"Diagramm f\xFCr diese Person anzeigen"},en:{sourcePartial:"Source data may be incomplete.",clipped:"Profile limit reached. Results are partial.",missingRelatives:"Some relatives could not be loaded.",promote:"Show chart for this person"},es:{sourcePartial:"Los datos de origen pueden estar incompletos.",clipped:"Se alcanz\xF3 el l\xEDmite de perfiles. Los resultados son parciales.",missingRelatives:"No se pudieron cargar algunos parientes.",promote:"Mostrar gr\xE1fico de esta persona"},fi:{sourcePartial:"L\xE4hdetiedot saattavat olla puutteellisia.",clipped:"Profiiliraja saavutettu. Tulokset ovat osittaisia.",missingRelatives:"Joitakin sukulaisia ei voitu ladata.",promote:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle"},fr:{sourcePartial:"Les donn\xE9es sources peuvent \xEAtre incompl\xE8tes.",clipped:"Limite de profils atteinte. Les r\xE9sultats sont partiels.",missingRelatives:"Certains proches n'ont pas pu \xEAtre charg\xE9s.",promote:"Afficher le graphique pour cette personne"},hu:{sourcePartial:"A forr\xE1sadatok hi\xE1nyosak lehetnek.",clipped:"A profillimit el\xE9rve. Az eredm\xE9nyek r\xE9szlegesek.",missingRelatives:"N\xE9h\xE1ny rokont nem siker\xFClt bet\xF6lteni.",promote:"Diagram megjelen\xEDt\xE9se ehhez a szem\xE9lyhez"},it:{sourcePartial:"I dati di origine potrebbero essere incompleti.",clipped:"Limite di profili raggiunto. I risultati sono parziali.",missingRelatives:"Alcuni parenti non sono stati caricati.",promote:"Mostra il grafico per questa persona"},nl:{sourcePartial:"De brongegevens zijn mogelijk onvolledig.",clipped:"Profiellimiet bereikt. De resultaten zijn onvolledig.",missingRelatives:"Sommige verwanten konden niet worden geladen.",promote:"Diagram voor deze persoon tonen"},pl:{sourcePartial:"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.",clipped:"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.",missingRelatives:"Brakuje danych o krewnych.",promote:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105"},pt:{sourcePartial:"Os dados de origem podem estar incompletos.",clipped:"Limite de perfis atingido. Os resultados s\xE3o parciais.",missingRelatives:"N\xE3o foi poss\xEDvel carregar alguns parentes.",promote:"Mostrar gr\xE1fico para esta pessoa"},ru:{sourcePartial:"\u0418\u0441\u0445\u043E\u0434\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u043C\u043E\u0433\u0443\u0442 \u0431\u044B\u0442\u044C \u043D\u0435\u043F\u043E\u043B\u043D\u044B\u043C\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0443\u0442 \u043B\u0438\u043C\u0438\u0442 \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u044B\u0435.",missingRelatives:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043D\u0435\u043A\u043E\u0442\u043E\u0440\u044B\u0445 \u0440\u043E\u0434\u0441\u0442\u0432\u0435\u043D\u043D\u0438\u043A\u043E\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430"},sv:{sourcePartial:"K\xE4lldata kan vara ofullst\xE4ndiga.",clipped:"Profilgr\xE4nsen har n\xE5tts. Resultaten \xE4r ofullst\xE4ndiga.",missingRelatives:"Vissa sl\xE4ktingar kunde inte laddas.",promote:"Visa diagram f\xF6r denna person"},uk:{sourcePartial:"\u0412\u0438\u0445\u0456\u0434\u043D\u0456 \u0434\u0430\u043D\u0456 \u043C\u043E\u0436\u0443\u0442\u044C \u0431\u0443\u0442\u0438 \u043D\u0435\u043F\u043E\u0432\u043D\u0438\u043C\u0438.",clipped:"\u0414\u043E\u0441\u044F\u0433\u043D\u0443\u0442\u043E \u043B\u0456\u043C\u0456\u0442 \u043F\u0440\u043E\u0444\u0456\u043B\u0456\u0432. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0438 \u0447\u0430\u0441\u0442\u043A\u043E\u0432\u0456.",missingRelatives:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0435\u044F\u043A\u0438\u0445 \u0440\u043E\u0434\u0438\u0447\u0456\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438"}};function ht(t,e){let n=t.scope;return!n||n.truncated!==!0||n.reason?!1:e?.requestedAncestors!==void 0&&typeof n.ancestorGenerations=="number"&&n.ancestorGenerations>=e.requestedAncestors||e?.requestedDescendants!==void 0&&typeof n.descendantGenerations=="number"&&n.descendantGenerations>=e.requestedDescendants}var H=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(e,n,r){ht(e,r)||(this.sourcePartial||=Be(e,n))}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(e){let n=_e[q(e)];return[this.sourcePartial&&n.sourcePartial,this.clipped&&n.clipped,this.missingRelatives&&n.missingRelatives].filter(Boolean).join(" ")}};function Ge(t,e){if(!e)return t;let n=t.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!n)throw new Error("Missing SVG dimensions");let r=Math.max(Number(n[1]),e.length*9+32),o=Number(n[2])+32;return t.replace(n[0],n[0].replace(/width="\d+" height="\d+"/,`width="${r}" height="${o}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${r} ${o}"`)).replace("</svg>",`<rect y="${o-32}" width="${r}" height="32" fill="#f1f5f9"/><text x="12" y="${o-11}" font-family="sans-serif" font-size="13" fill="#334155">${re(e)}</text></svg>`)}function Ue(t,e){let n=Number(t.getAttribute("width"))*e,r=Number(t.getAttribute("height"))*e;if(!(n>0&&r>0&&n<=16384&&r<=16384&&n*r<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var oe=class{notice=document.createElement("div");promote;section;mount(e){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",e?(this.promote=document.createElement("button"),this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=e,this.section.prepend(this.notice,this.promote)):this.section.prepend(this.notice)}update(e,n,r,o){this.section.lang=e.lang,this.section.setAttribute("aria-label",e.title),this.notice.textContent=n,this.notice.hidden=!n,this.promote&&(this.promote.hidden=!r||r===o,this.promote.textContent=_e[q(e.lang)].promote)}destroy(){this.section?.remove()}};var se=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],ie=["January","February","March","April","May","June","July","August","September","October","November","December"];function P(t){return typeof t=="string"?t.trim():""}function xe(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function ve(t){let e=P(t);if(!e||e.startsWith("0000"))return"unknown";let n=/^(\d{3,4})/.exec(e);if(!n)return"unknown";let r=Number.parseInt(n[1],10);return!Number.isFinite(r)||r<=0?"unknown":`${Math.floor(r/10)*10}s`}function He(t){let e=P(t);return e||"0000-00-00"}function ae(t){if(!t)return;let e=Array.isArray(t)?t.map(r=>[String(r.Id??r.Name??""),r]):Object.entries(t);if(e.length===0)return;let n={};for(let[r,o]of e){if(!o||typeof o!="object")continue;let i=le(o,!1),s=i.Id>0?String(i.Id):r;s&&(n[s]=i)}return Object.keys(n).length>0?n:void 0}function le(t,e=!0){let n=xe(t.Id),r=P(t.Name)||(n>0?String(n):""),o=P(t.FirstName),i=P(t.MiddleName),s=P(t.RealName)||o,a=P(t.LastNameAtBirth),l=P(t.LastNameCurrent)||a,d=P(t.LongName),p=P(t.LongNamePrivate),g=P(t.ShortName),y=P(t.BirthName),b=P(t.BirthNamePrivate),M=[s||o,l||a].filter(Boolean).join(" ").trim(),w=[P(t.Prefix),o||s,i,a&&l&&a!==l?`(${a}) ${l}`:l||a,P(t.Suffix)].filter(Boolean).join(" ").trim(),L=[o||s,i,a].filter(Boolean).join(" ").trim(),N=d||w||p||M||r||"Unknown",S=p||N,m=g||M||S||N||r||"Unknown",h=y||L||m,x=b||h,$=He(t.BirthDate),z=He(t.DeathDate),u=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},c={BirthDate:u.BirthDate??($!=="0000-00-00"?"certain":""),DeathDate:u.DeathDate??(z!=="0000-00-00"?"certain":""),...u},k=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,v=typeof t.IsLiving=="number"?t.IsLiving:z!=="0000-00-00"?0:1,D=P(t.marriage_date)||void 0,T=P(t.marriage_location)||void 0,C=P(t.marriage_end_date)||void 0,{Parents:I,Spouses:A,Children:E,Siblings:j,...R}=t,B={...R,Id:n,Name:r,ShortName:m,BirthName:h,BirthNamePrivate:x,LongName:N,LongNamePrivate:S,RealName:s,FirstName:o,MiddleName:i,LastNameAtBirth:a,LastNameCurrent:l,Gender:P(t.Gender),BirthDate:$,DeathDate:z,BirthDateDecade:P(t.BirthDateDecade)||ve($),DeathDateDecade:P(t.DeathDateDecade)||ve(z),BirthLocation:P(t.BirthLocation),DeathLocation:P(t.DeathLocation),Father:xe(t.Father),Mother:xe(t.Mother),IsLiving:v,Privacy:k,DataStatus:c,...D?{marriage_date:D}:{},...T?{marriage_location:T}:{},...C?{marriage_end_date:C}:{}};if(e){let O=ae(I),te=ae(A),Y=ae(E),U=ae(j);O&&(B.Parents=O),te&&(B.Spouses=te),Y&&(B.Children=Y),U&&(B.Siblings=U)}return B}function de(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,DataStatus:{...t.DataStatus,...e.DataStatus,BirthDate:e.BirthDate==="0000-00-00"?t.DataStatus.BirthDate:e.DataStatus.BirthDate,DeathDate:e.DeathDate==="0000-00-00"?t.DataStatus.DeathDate:e.DataStatus.DeathDate},BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function Se(t,e,n={}){if(!t)return n.returnUnknown??"[unknown]";let r=P(t[e]),o=`${e}Decade`,i=P(t[o]),s=n.returnUnknown??"[unknown]";if(!r||r==="0000-00-00")return i&&i!=="unknown"?i:s;let a=r.split("-"),l=Number.parseInt(a[0]??"0",10),d=Number.parseInt(a[1]??"0",10),p=Number.parseInt(a[2]??"0",10);if(!Number.isFinite(l)||l<=0)return i&&i!=="unknown"?i:s;let g=n.formatString??"D MMM YYYY",y=Number.isFinite(d)&&d>=1&&d<=12,b=y&&Number.isFinite(p)&&p>=1&&p<=31,f;if(g==="YYYY")f=String(l);else if(g==="YYYY-MM-DD"){let M=y?String(d).padStart(2,"0"):"00",w=b?String(p).padStart(2,"0"):"00";f=`${String(l).padStart(4,"0")}-${M}-${w}`}else g==="MMMM D, YYYY"?b?f=`${ie[d-1]} ${p}, ${l}`:y?f=`${ie[d-1]} ${l}`:f=String(l):g==="MMM D, YYYY"?b?f=`${se[d-1]} ${p}, ${l}`:y?f=`${se[d-1]} ${l}`:f=String(l):g==="D MMMM YYYY"?b?f=`${p} ${ie[d-1]} ${l}`:y?f=`${ie[d-1]} ${l}`:f=String(l):b?f=`${p} ${se[d-1]} ${l}`:y?f=`${se[d-1]} ${l}`:f=String(l);if(n.withCertainty!==!1){let M=t.DataStatus?.[e],w=bt(M,n.statusFormat??"abbreviations");if(w)return`${w} ${f}`}return f}function bt(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function Ee(t,e={}){if(!t)return"Unknown";let n=[],r=P(t.Prefix),o=P(t.FirstName)||P(t.RealName),i=P(t.MiddleName),s=e.noNicknames?"":P(t.Nicknames),a=P(t.LastNameAtBirth),l=P(t.LastNameCurrent),d=P(t.Suffix);return r&&n.push(r),o&&n.push(o),i&&n.push(i),s&&n.push(`"${s}"`),a&&l&&a!==l?n.push(`(${a}) ${l}`):(l||a)&&n.push(l||a),d&&n.push(d),n.join(" ").trim()||P(t.LongNamePrivate)||P(t.LongName)||P(t.ShortName)||P(t.Name)||"Unknown"}var Z=class extends Error{constructor(e){super(e),this.name="ViewError"}},ue=class{close(){}},J=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function ce(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function F(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var me=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,n={}){this.ctx=e,this.callbacks=n,this.mediaCache=De(e),this.WikiTreeAPI={Person:J,getPerson:(r,o,i,s)=>this.getPerson(r,o,i,s),getPeople:(r,o,i,s)=>this.getPeople(r,o,i,s),getAncestors:(r,o,i,s)=>this.getAncestors(r,o,i,s),getRelatives:(r,o,i,s)=>this.getRelatives(r,o,i,s),postToAPI:(r,o)=>this.postToAPI(r,o),cookie:(r,o)=>this.cookie(r,o)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:r=>this.callbacks.onStatus?.("notice",r),showWarning:r=>this.callbacks.onStatus?.("warning",r),showError:r=>this.callbacks.onStatus?.("error",r),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:r=>{this.infoPanelHtml=r,this.callbacks.onInfoPanel?.(r,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:r=>{let o=this.resolveToOaksId(r);o&&(this.ctx.setRootPerson(o),this.callbacks.onNavigatePerson?.(o))},selectPerson:r=>{let o=this.resolveToOaksId(r);o&&(this.ctx.selectPerson(o),this.callbacks.onSelectPerson?.(o))}}}resolveToOaksId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;if(this.peopleByOaksId.has(n))return n;if(/^\d+$/.test(n)){let r=Number.parseInt(n,10),o=this.numericIdToOaksId.get(r);if(o)return o}return n}resolveToNumericId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;let r=this.oaksIdToNumericId.get(n);if(r!==void 0)return r;if(/^\d+$/.test(n)){let o=Number.parseInt(n,10);if(this.peopleByNumericId.has(o))return o}return null}getCachedPerson(e){let n=String(e).trim();if(n){if(this.peopleByOaksId.has(n))return this.peopleByOaksId.get(n);if(/^\d+$/.test(n))return this.peopleByNumericId.get(Number.parseInt(n,10))}}async getPhotoBlobUrl(e,n=128,r=128){let o=typeof e=="object"?e:this.getCachedPerson(e);if(!o)return null;let i=this.mediaIndex.get(o.Name)??(typeof o.Photo=="string"&&o.Photo?o.Photo:void 0);return i?this.mediaCache.get(i,{maxWidth:n,maxHeight:r}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let n={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:ue,ViewError:Z,wtDate:Se,wtCompleteName:Ee},r={};for(let o of Object.keys(n))r[o]=e[o],e[o]=n[o];this.savedGlobals=r,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,n]of Object.entries(this.savedGlobals))n===void 0?delete this.installedTarget[e]:this.installedTarget[e]=n;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e,n,r){F(n);let o=this.oaksIdToNumericId.get(e);if(o!==void 0)return String(o);let i=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n});F(n),r?.observe(i,this.ctx.init?.sourceInfo),this.ingestData(i.data);let s=this.oaksIdToNumericId.get(e);return s!==void 0?String(s):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[r,o]of Object.entries(e.mediaIndex))r&&o&&this.mediaIndex.set(r,o);let n=[];for(let r of e.people??[]){let o=le(r,!0),i=this.storePerson(o);n.push(i);for(let s of[o.Parents,o.Spouses,o.Children,o.Siblings])if(s)for(let a of Object.values(s))this.storePerson(a)}return n}storePerson(e){let n=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),r=de(n,e);return r.Id>0&&(this.peopleByNumericId.set(r.Id,r),r.Name&&(this.numericIdToOaksId.set(r.Id,r.Name),this.oaksIdToNumericId.set(r.Name,r.Id))),r.Name&&this.peopleByOaksId.set(r.Name,r),r}async getPerson(e,n,r,o,i){F(i);let s=this.resolveToOaksId(n);if(!s)return null;let a=await this.ctx.getPeople({ids:[s],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:i});F(i),this.ingestData(a.data);let l=this.getCachedPerson(n)??this.getCachedPerson(s);return l?new J(l):null}async getScopedPeople(e,n,r,o={}){let i=o.scope??new H,[,s,a]=await this.getPeople(e,n,r,{...o,scope:i});return{people:a,byKey:s,scope:i}}async getPeople(e,n,r,o={}){let{signal:i}=o;F(i);let s=ce(n);if(s.length===0)return["",{},{}];let a=s.map(m=>({rawKey:m,oaksId:this.resolveToOaksId(m)??m})),l=typeof o.ancestors=="number"&&o.ancestors>0?Math.trunc(o.ancestors):0,d=typeof o.descendants=="number"&&o.descendants>0?Math.trunc(o.descendants):0,p=typeof o.nuclear=="number"&&o.nuclear>0?Math.trunc(o.nuclear):0,g=typeof o.limit=="number"&&o.limit>0?Math.trunc(o.limit):1e3,y=new Map,b=m=>{for(let h of m){let x=h.Id>0?String(h.Id):h.Name;if(!x)continue;let $=y.get(x);y.set(x,de($,h))}},f=[];if(l>0)for(let{oaksId:m}of a)f.push(this.ctx.getAncestors({personId:m,generations:l},{signal:i}).then(h=>{F(i),o.scope?.observe(h,this.ctx.init?.sourceInfo,{requestedAncestors:l});let x=this.ingestData(h.data);b(x)}));if(d>0)for(let{oaksId:m}of a)f.push(this.ctx.getDescendants({personId:m,generations:d},{signal:i}).then(h=>{F(i),o.scope?.observe(h,this.ctx.init?.sourceInfo,{requestedDescendants:d});let x=this.ingestData(h.data);b(x)}));if(p>0||l===0&&d===0){let m=[...new Set(a.map(h=>h.oaksId))];f.push(this.ctx.getPeople({ids:m,depth:p,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:i}).then(h=>{F(i),o.scope?.observe(h,this.ctx.init?.sourceInfo);let x=this.ingestData(h.data);b(x)}))}await Promise.all(f),F(i),o.scope&&y.size>g&&(o.scope.clipped=!0);let M=new Set(a.map(m=>m.oaksId)),w=[...y].sort(([,m],[,h])=>Number(M.has(h.Name))-Number(M.has(m.Name))),L={},N=0;for(let[m,h]of w){if(N>=g)break;L[m]=h,N++}let S={};for(let{rawKey:m,oaksId:h}of a){let x=this.getCachedPerson(m)??this.getCachedPerson(h);x&&y.has(x.Id?String(x.Id):x.Name)?S[m]={Id:x.Id,Name:x.Name,status:""}:S[m]={status:"Not found"}}return["",S,L]}async getAncestors(e,n,r=5,o,i){F(i);let s=this.resolveToOaksId(n);if(!s)return[];let a=await this.ctx.getAncestors({personId:s,generations:Math.max(0,Math.trunc(r))},{signal:i});return F(i),this.ingestData(a.data)}async getRelatives(e,n,r,o={}){let{signal:i}=o;F(i);let s=ce(n);if(s.length===0)return[];let a=s.map(g=>this.resolveToOaksId(g)??g),l=o.getParents!==void 0||o.getChildren!==void 0||o.getSiblings!==void 0||o.getSpouses!==void 0,d=await this.ctx.getPeople({ids:a,depth:0,includeParents:l?!!o.getParents:!0,includeChildren:l?!!o.getChildren:!0,includeSiblings:l?!!o.getSiblings:!0,includeSpouses:l?!!o.getSpouses:!0},{signal:i});F(i),this.ingestData(d.data);let p=[];for(let g=0;g<s.length;g++){let y=this.getCachedPerson(s[g])??this.getCachedPerson(a[g]);y&&p.push({key:s[g],person:y})}return p}async postToAPI(e,n){F(n);let r=e.appId??"OAKS",o=e.action;switch(o){case"getPerson":case"getProfile":{let i=e.key??ce(e.keys)[0];if(i==null)return[{status:"Missing key"}];let s=await this.getPerson(r,i,e.fields,void 0,n);return F(n),s?[{status:"",user_name:s.getName(),person:s._data,profile:s._data}]:[{status:"Not found",user_name:String(i)}]}case"getPeople":{let[i,s,a]=await this.getPeople(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return F(n),[{status:i,resultByKey:s,people:a}]}case"getAncestors":{let i=e.key??ce(e.keys)[0];if(i==null)return[{status:"Missing key",ancestors:[]}];let s=await this.getAncestors(r,i,e.depth??5,e.fields,n);return F(n),[{status:"",ancestors:s}]}case"getRelatives":{let i=await this.getRelatives(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return F(n),[{status:"",items:i}]}default:throw new Z(`WikiTree API action "${o}" is not available in offline OAKS mode.`)}}cookie(e,n){return e===void 0?Object.fromEntries(this.cookieJar.entries()):n===void 0?this.cookieJar.get(e)??null:n===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(n)),String(n))}};function Ne(t,e){return new me(t,e)}function X(t){let e=t?.BirthDate;if(!e||e.startsWith("0000"))return Number.MAX_SAFE_INTEGER;let n=Number.parseInt(e,10);return Number.isFinite(n)&&n>0?n:Number.MAX_SAFE_INTEGER}function Q(t){let e=X(t),n=e!==Number.MAX_SAFE_INTEGER?String(e):"",r=t?.DeathDate,o=r&&!r.startsWith("0000")?Number.parseInt(r,10):NaN,i=Number.isFinite(o)&&o>0?String(o):"";return n&&i?`${n}\u2013${i}`:n?`${n}\u2013`:i?`\u2013${i}`:""}function _(t,e){let n=t.get(String(e));return n?.ShortName||n?.LongNamePrivate||n?.Name||`Profile ${e}`}function We(t){let e=t?.marriage_date;return e&&e!=="0000-00-00"?e:"9999"}function fe(t){if(!t?.Spouses)return[];let e=[];for(let[n,r]of Object.entries(t.Spouses)){let o=r?.Id!=null&&r.Id>0?r.Id:n;o==null||String(o)===String(t.Id)||e.push({id:String(o),person:typeof r=="object"?r:null})}return e.sort((n,r)=>We(n.person).localeCompare(We(r.person)))}function kt(t,e){return[...t.values()].filter(n=>String(n.Id)!==e&&(String(n.Father||"")===e||String(n.Mother||"")===e)).sort((n,r)=>X(n)-X(r)||_(t,String(n.Id)).localeCompare(_(t,String(r.Id)),void 0,{sensitivity:"base"}))}function yt(t,e,n){let r=new Map;for(let{id:i,person:s}of fe(e)){let a=t.get(i)??s;a&&r.set(i,a)}let o=String(e.Id);for(let i of n){if(String(i.Father||"")!==o&&String(i.Mother||"")!==o)continue;let s=String(i.Father||"")===o?String(i.Mother||""):String(i.Father||"");if(s&&s!=="0"&&s!==o&&!r.has(s)){let a=t.get(s);a&&r.set(s,a)}}return[...r.values()]}function wt(t,e,n,r){let o=String(e.Id),i=new Map(fe(e).map(l=>[l.id,t.get(l.id)??l.person])),s=n.filter(l=>String(l.Father||"")===o||String(l.Mother||"")===o);for(let l of s){let d=String(l.Father||"")===o?String(l.Mother||""):String(l.Father||"");d&&d!=="0"&&!i.has(d)&&i.set(d,t.get(d)??null)}return s.some(l=>{let d=String(l.Father||"")===o?String(l.Mother||""):String(l.Father||"");return!d||d==="0"})&&i.set("",null),[...i].map(([l,d])=>({spouseId:l,spouse:d,children:s.filter(p=>{if(!r.has(String(p.Id)))return!1;let g=String(p.Father||"")===o?String(p.Mother||""):String(p.Father||"");return l===(g&&g!=="0"?g:"")})}))}function Pe(t,e,n,r){let o=[],i=new Set([e]),s=t.get(e),a=s?[s]:[];for(;a.length&&o.length<n&&(o.push(a),!(o.length>=n));){let m=[];for(let h of a)for(let x of kt(t,String(h.Id))){let $=String(x.Id);i.has($)||(i.add($),m.push(x))}m.sort((h,x)=>X(h)-X(x)||_(t,String(h.Id)).localeCompare(_(t,String(x.Id)),void 0,{sensitivity:"base"})),a=m}let l=o.map((m,h)=>[h+1,m]),d=[],p=new Map,g=new Map,y=new Map,b=1;for(let[m,h]of l){d.push({type:"generation",generationNumber:m,people:h});let x=[],$=l[m]?.[1]??[];for(let z of h){let u=String(z.Id);p.set(u,b),x.push({person:z,isSpouse:!1,row:b++});for(let c of yt(t,z,$))x.push({person:c,isSpouse:!0,row:b}),y.set(`${z.Id}|${c.Id}`,b),b++}if(g.set(m,x),m<l.length){let z=new Set($.map(u=>String(u.Id)));for(let u of h)for(let c of wt(t,u,$,z).filter(k=>k.children.length>0))d.push({type:"family",generationNumber:m,person:u,spouseId:c.spouseId,spouse:(c.spouseId?t.get(c.spouseId):null)??c.spouse,children:c.children})}}let f=new Map,M=new Map,w=new Map,L=new Map;d.forEach((m,h)=>{m.type==="generation"&&L.set(m.generationNumber,h)});let N=(m,h,...x)=>{let $=`${m},${h}`,z=f.get($);z||(z={col:m,row:h,sides:new Set},f.set($,z));for(let u of x)z.sides.add(u)},S=(m,h,x)=>{let $=`${m},${h}`,z=f.get($);z||(z={col:m,row:h,sides:new Set},f.set($,z)),z.kind=x.kind,z.personId=x.personId,z.label=x.label};return d.forEach((m,h)=>{if(m.type!=="family")return;let x=String(m.person.Id),$=p.get(x),z=L.get(m.generationNumber+1);if($==null||z==null)return;let u=m.children.map(E=>p.get(String(E.Id))).filter(E=>E!=null);if(u.length===0)return;let c=Math.max(...u),k=L.get(m.generationNumber)??0;for(let E=k+1;E<h;E++)N(E,$,"bottom");let v=y.get(`${m.person.Id}|${m.spouseId}`),D=g.get(m.generationNumber+1)??[],T=Math.max(c,D.length?D[D.length-1].row:c);for(let E=$;E<=T;E++)N(h,E,"right");let C=_(t,x),I=m.spouse?.ShortName||r.unknownSpouse;S(h,$,{kind:"parent",personId:x,label:`${C} & ${I}`}),v!=null&&S(h,v,{kind:"spouse",label:`${m.spouse?.ShortName||r.spouseLabel}`});let A=M.get(x);A||(A={keys:new Set,personIds:new Set},M.set(x,A));for(let E=$;E<=c;E++)A.keys.add(`${h},${E}`);for(let E=k+1;E<h;E++)A.keys.add(`${E},${$}`);for(let E=0;E<m.children.length;E++){let j=m.children[E],R=p.get(String(j.Id));if(R==null)continue;let B=new Set;for(let O=k+1;O<h;O++)B.add(`${O},${$}`);for(let O=$;O<=R;O++)B.add(`${h},${O}`);for(let O=h;O<z;O++)A.keys.add(`${O},${R}`),B.add(`${O},${R}`),N(O,R,"bottom");A.personIds.add(String(j.Id)),w.set(String(j.Id),{parentId:x,keys:B}),S(h,R,{kind:"child",label:`${_(t,String(j.Id))}`})}}),{rootId:e,generations:l,columns:d,rowCount:Math.max(0,b-1),rowsByGeneration:g,connectors:f,highlights:M,parentLinks:w,generationColumnIndex:L}}function xt(t,e,n){let r=n.theme==="dark",o=n.backgroundColor??(r?"#0f172a":"#ffffff"),i=r?"#1e293b":"#f8fafc",s=r?"#1e293b":"#f1f5f9",a=r?"#475569":"#334155",l=r?"#334155":"#cbd5e1",d=r?"#e2e8f0":"#0f172a",p=r?"#f1f5f9":"#0f172a",g=r?"#94a3b8":"#475569",y=r?"#60a5fa":"#2563eb",b=r?"#f472b6":"#db2777",f=n.compact?22:26,M=28,w=36,L=16,N=24,S=t.columns.map(C=>{if(C.type==="family")return N;let I=t.rowsByGeneration.get(C.generationNumber)??[],A=12;for(let E of I){let j=_(e,String(E.person.Id)),R=n.showYears?Q(E.person):"",B=j.length+(R?R.length+3:0)+(E.isSpouse?3:0);B>A&&(A=B)}return Math.min(380,Math.max(145,Math.round(A*7.2+36)))}),m=[],h=L;for(let C of S)m.push(h),h+=C;let x=Math.max(400,h+L),$=L+w,z=$+M,u=Math.max(160,z+t.rowCount*f+L),c=_(e,t.rootId),k=n.title||`${n.messages.title} \u2014 ${c}`,v=n.messages.statusSummary(t.generations.length,e.size),D=[];t.columns.forEach((C,I)=>{if(C.type!=="generation")return;let A=m[I],E=S[I];D.push(`<clipPath id="lm-col-${I}"><rect x="${A+2}" y="${$}" width="${Math.max(10,E-6)}" height="${u-$}"/></clipPath>`)});let T=[`<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="${u}" viewBox="0 0 ${x} ${u}">`,`<defs>${D.join("")}</defs>`,`<rect width="100%" height="100%" fill="${o}"/>`,`<text x="${L}" y="${L+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="14" font-weight="700" fill="${p}">${W(k)}</text>`,`<text x="${x-L}" y="${L+18}" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" fill="${g}">${W(v)}</text>`];t.columns.forEach((C,I)=>{let A=m[I],E=S[I];T.push(`<rect x="${A}" y="${$}" width="${E}" height="${M}" fill="${s}" stroke="${l}" stroke-width="1"/>`),C.type==="generation"&&T.push(`<text x="${A+8}" y="${$+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="600" fill="${g}">${W(n.messages.generationHeader(C.generationNumber))}</text>`)}),t.columns.forEach((C,I)=>{if(C.type!=="generation")return;let A=m[I],E=S[I],j=t.rowsByGeneration.get(C.generationNumber)??[];for(let R of j){let B=z+(R.row-1)*f,O=String(R.person.Id)===t.rootId&&!R.isSpouse,te=O?r?"#1e3a5f":"#eff6ff":i;T.push(`<rect x="${A}" y="${B}" width="${E}" height="${f}" fill="${te}" stroke="${a}" stroke-width="1"/>`);let Y=R.isSpouse?16:6,U=R.person.Gender,Xe=U==="Male"?y:U==="Female"?b:g,Qe=U==="Male"?"\u2642":U==="Female"?"\u2640":"?",$e=_(e,String(R.person.Id)),Me=n.showYears?Q(R.person):"",et=Me?`${$e} (${Me})`:$e;T.push(`<g clip-path="url(#lm-col-${I})"><text x="${A+Y}" y="${B+f/2+4}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${Xe}">${Qe}</text><text x="${A+Y+15}" y="${B+f/2+4}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="${O?"700":"400"}" fill="${p}">${W(et)}</text></g>`)}});for(let C of t.connectors.values()){let I=m[C.col],A=S[C.col];if(I==null||A==null)continue;let E=z+(C.row-1)*f;T.push(`<rect x="${I}" y="${E}" width="${A}" height="${f}" fill="none" stroke="${l}" stroke-width="0.75"/>`),C.sides.has("right")&&T.push(`<line x1="${I+A}" y1="${E}" x2="${I+A}" y2="${E+f}" stroke="${d}" stroke-width="1.5"/>`),C.sides.has("bottom")&&T.push(`<line x1="${I}" y1="${E+f}" x2="${I+A}" y2="${E+f}" stroke="${d}" stroke-width="1.5"/>`);let j=I+A/2,R=E+f/2;C.kind==="parent"?T.push(`<polygon aria-label="${W(C.label??"")}" points="${j},${R-4.5} ${j+4.5},${R} ${j},${R+4.5} ${j-4.5},${R}" fill="${d}"/>`):C.kind==="spouse"?T.push(`<circle cx="${j}" cy="${R}" r="4.2" fill="${d}"/>`):C.kind==="child"&&T.push(`<text x="${j}" y="${R+4}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="11" fill="${d}">\u2605</text>`)}return T.push("</svg>"),T.join("")}async function Ye(t,e,n){let r=e==="print-html"?"light":t.theme,o=typeof n?.backgroundColor=="string"?n.backgroundColor:e==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#ffffff",i=xt(t.layout,t.people,{theme:r,showYears:t.showYears,compact:t.compact,messages:t.messages,title:typeof n?.title=="string"?n.title:void 0,backgroundColor:o}),s=Ge(i,t.notice),a=(t.rootOaksId||"lineage-matrix").replace(/[^a-zA-Z0-9_-]+/g,"_");if(e==="svg")return{mimeType:"image/svg+xml",data:s,filename:`${a}-lineage-matrix.svg`};if(e==="png"){let d=new DOMParser().parseFromString(s,"image/svg+xml").documentElement,p=typeof n?.scale=="number"&&Number.isFinite(n.scale)&&n.scale>0?n.scale:2;return Ue(d,p),{mimeType:"image/png",data:await Oe(d,{scale:p,backgroundColor:o,inlineBlobImages:!1}),filename:`${a}-lineage-matrix.png`}}if(e==="print-html"){let l=t.rootNumericId?_(t.people,t.rootNumericId):t.messages.title;return{mimeType:"text/html",data:`<!DOCTYPE html>
<html lang="${t.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${re(`${t.messages.title} \u2014 ${l}`)}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; }
  </style>
</head>
<body>
  ${s}
</body>
</html>`,filename:`${a}-lineage-matrix.html`}}throw new Error(`Unsupported export format: ${e}`)}var vt={lang:"en",title:"Lineage Matrix",loading:"Loading family matrix\u2026",loadingGenerations:t=>`Loading ${t} generations\u2026`,statusSummary:(t,e)=>`${t} ${t===1?"generation":"generations"} \xB7 ${e} ${e===1?"person":"people"}`,emptyNoRoot:"Select a person to display their Lineage Matrix.",emptyLoadError:t=>`Unable to load family data for profile ${t}.`,warningSpouses:"Some spouse profiles could not be loaded.",noDescendantsHint:"No descendants recorded for this person.",jumpToFather:t=>`\u2191 Father: ${t}`,jumpToMother:t=>`\u2191 Mother: ${t}`,makeRootTitle:"Make this person the starting point",focusPersonTitle:"Set as root person",unknownSpouse:"an unknown co-parent",spouseLabel:"Spouse",genderMale:"Male",genderFemale:"Female",genderUnknown:"Gender not specified",legendParent:"Parent",legendSpouse:"Spouse",legendChild:"Child",zoomIn:"Zoom in",zoomOut:"Zoom out",zoomFit:"Fit to view",zoomReset:"Reset zoom",generationHeader:t=>`Gen ${t}`,settingsGenerations:"Generations",settingsGenerationsDesc:"Number of descendant generations to include in the matrix (2\u201310).",settingsShowYears:"Show life years",settingsShowYearsDesc:"Display compact birth\u2013death years next to each person.",settingsCompact:"Compact rows",settingsCompactDesc:"Use denser row height for large multi-generation trees."},St={lang:"pl",title:"Macierz potomk\xF3w",loading:"Wczytywanie macierzy rodziny\u2026",loadingGenerations:t=>`Wczytywanie ${t} pokole\u0144\u2026`,statusSummary:(t,e)=>`${t} ${ye(t,"pokolenie","pokolenia","pokole\u0144")} \xB7 ${e} ${ye(e,"osoba","osoby","os\xF3b")}`,emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 macierz potomk\xF3w.",emptyLoadError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 danych rodziny dla profilu ${t}.`,warningSpouses:"Nie uda\u0142o si\u0119 wczyta\u0107 cz\u0119\u015Bci profili ma\u0142\u017Conk\xF3w.",noDescendantsHint:"Brak zapisanych potomk\xF3w dla tej osoby.",jumpToFather:t=>`\u2191 Ojciec: ${t}`,jumpToMother:t=>`\u2191 Matka: ${t}`,makeRootTitle:"Ustaw t\u0119 osob\u0119 jako punkt pocz\u0105tkowy",focusPersonTitle:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",unknownSpouse:"nieznany drugi rodzic",spouseLabel:"Ma\u0142\u017Conek",genderMale:"M\u0119\u017Cczyzna",genderFemale:"Kobieta",genderUnknown:"Nieznana p\u0142e\u0107",legendParent:"Rodzic",legendSpouse:"Ma\u0142\u017Conek",legendChild:"Dziecko",zoomIn:"Powi\u0119ksz",zoomOut:"Pomniejsz",zoomFit:"Dopasuj widok",zoomReset:"Resetuj powi\u0119kszenie",generationHeader:t=>`Pok. ${t}`,settingsGenerations:"Liczba pokole\u0144",settingsGenerationsDesc:"Liczba pokole\u0144 potomk\xF3w w macierzy (2\u201310).",settingsShowYears:"Poka\u017C lata \u017Cycia",settingsShowYearsDesc:"Wy\u015Bwietla lata urodzenia i \u015Bmierci obok nazwiska.",settingsCompact:"Tryb kompaktowy",settingsCompactDesc:"Mniejsza wysoko\u015B\u0107 wierszy dla rozbudowanych drzew."},Et={bg:{lang:"bg",title:"\u041C\u0430\u0442\u0440\u0438\u0446\u0430 \u043D\u0430 \u043F\u043E\u0442\u043E\u043C\u0446\u0438\u0442\u0435",loading:"\u0417\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u0441\u0435\u043C\u0435\u0439\u043D\u0430\u0442\u0430 \u043C\u0430\u0442\u0440\u0438\u0446\u0430\u2026",loadingGenerations:t=>`\u0417\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 ${t} \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F\u2026`,statusSummary:(t,e)=>`${t} ${t===1?"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435":"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F"} \xB7 ${e} ${e===1?"\u0447\u043E\u0432\u0435\u043A":"\u0434\u0443\u0448\u0438"}`,emptyNoRoot:"\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u043B\u0438\u0446\u0435, \u0437\u0430 \u0434\u0430 \u0432\u0438\u0434\u0438\u0442\u0435 \u043C\u0430\u0442\u0440\u0438\u0446\u0430\u0442\u0430 \u043D\u0430 \u043F\u043E\u0442\u043E\u043C\u0446\u0438\u0442\u0435.",emptyLoadError:t=>`\u041D\u0435\u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u0441\u0435\u043C\u0435\u0439\u043D\u0438\u0442\u0435 \u0434\u0430\u043D\u043D\u0438 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B ${t}.`,warningSpouses:"\u041D\u044F\u043A\u043E\u0438 \u043F\u0440\u043E\u0444\u0438\u043B\u0438 \u043D\u0430 \u0441\u044A\u043F\u0440\u0443\u0437\u0438 \u043D\u0435 \u043C\u043E\u0436\u0430\u0445\u0430 \u0434\u0430 \u0431\u044A\u0434\u0430\u0442 \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438.",noDescendantsHint:"\u041D\u044F\u043C\u0430 \u0437\u0430\u043F\u0438\u0441\u0430\u043D\u0438 \u043F\u043E\u0442\u043E\u043C\u0446\u0438 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435.",jumpToFather:t=>`\u2191 \u0411\u0430\u0449\u0430: ${t}`,jumpToMother:t=>`\u2191 \u041C\u0430\u0439\u043A\u0430: ${t}`,makeRootTitle:"\u0417\u0430\u0434\u0430\u0439 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435 \u043A\u0430\u0442\u043E \u043D\u0430\u0447\u0430\u043B\u043D\u0430 \u0442\u043E\u0447\u043A\u0430",focusPersonTitle:"\u0417\u0430\u0434\u0430\u0439 \u043A\u0430\u0442\u043E \u043E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435",unknownSpouse:"\u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u0435\u043D \u0432\u0442\u043E\u0440\u0438 \u0440\u043E\u0434\u0438\u0442\u0435\u043B",spouseLabel:"\u0421\u044A\u043F\u0440\u0443\u0433/\u0430",genderMale:"\u041C\u044A\u0436",genderFemale:"\u0416\u0435\u043D\u0430",genderUnknown:"\u041D\u0435\u043F\u043E\u0441\u043E\u0447\u0435\u043D \u043F\u043E\u043B",legendParent:"\u0420\u043E\u0434\u0438\u0442\u0435\u043B",legendSpouse:"\u0421\u044A\u043F\u0440\u0443\u0433/\u0430",legendChild:"\u0414\u0435\u0442\u0435",zoomIn:"\u0423\u0432\u0435\u043B\u0438\u0447\u0438",zoomOut:"\u041D\u0430\u043C\u0430\u043B\u0438",zoomFit:"\u041F\u043E\u043C\u0435\u0441\u0442\u0438 \u0432 \u0438\u0437\u0433\u043B\u0435\u0434\u0430",zoomReset:"\u041D\u0443\u043B\u0438\u0440\u0430\u0439 \u043C\u0430\u0449\u0430\u0431\u0430",generationHeader:t=>`\u041F\u043E\u043A. ${t}`,settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",settingsGenerationsDesc:"\u0411\u0440\u043E\u0439 \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F \u043F\u043E\u0442\u043E\u043C\u0446\u0438, \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0438 \u0432 \u043C\u0430\u0442\u0440\u0438\u0446\u0430\u0442\u0430 (2\u201310).",settingsShowYears:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0433\u043E\u0434\u0438\u043D\u0438\u0442\u0435 \u043D\u0430 \u0436\u0438\u0432\u043E\u0442",settingsShowYearsDesc:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430 \u043A\u043E\u043C\u043F\u0430\u043A\u0442\u043D\u043E \u0433\u043E\u0434\u0438\u043D\u0438\u0442\u0435 \u043D\u0430 \u0440\u0430\u0436\u0434\u0430\u043D\u0435 \u0438 \u0441\u043C\u044A\u0440\u0442 \u0434\u043E \u0432\u0441\u044F\u043A\u043E \u043B\u0438\u0446\u0435.",settingsCompact:"\u041A\u043E\u043C\u043F\u0430\u043A\u0442\u043D\u0438 \u0440\u0435\u0434\u043E\u0432\u0435",settingsCompactDesc:"\u0418\u0437\u043F\u043E\u043B\u0437\u0432\u0430 \u043F\u043E-\u043C\u0430\u043B\u043A\u0430 \u0432\u0438\u0441\u043E\u0447\u0438\u043D\u0430 \u043D\u0430 \u0440\u0435\u0434\u043E\u0432\u0435\u0442\u0435 \u0437\u0430 \u0433\u043E\u043B\u0435\u043C\u0438 \u0440\u043E\u0434\u043E\u0441\u043B\u043E\u0432\u0438\u044F."},cs:{lang:"cs",title:"Matice potomk\u016F",loading:"Na\u010D\xEDt\xE1n\xED rodinn\xE9 matice\u2026",loadingGenerations:t=>`Na\u010D\xEDt\xE1n\xED ${t} generac\xED\u2026`,statusSummary:(t,e)=>`${t} ${we(t,"generace","generace","generac\xED")} \xB7 ${e} ${we(e,"osoba","osoby","osob")}`,emptyNoRoot:"Vyberte osobu pro zobrazen\xED matice potomk\u016F.",emptyLoadError:t=>`Nepoda\u0159ilo se na\u010D\xEDst rodinn\xE1 data pro profil ${t}.`,warningSpouses:"N\u011Bkter\xE9 profily man\u017Eel\u016F se nepoda\u0159ilo na\u010D\xEDst.",noDescendantsHint:"Pro tuto osobu nejsou zaznamen\xE1ni \u017E\xE1dn\xED potomci.",jumpToFather:t=>`\u2191 Otec: ${t}`,jumpToMother:t=>`\u2191 Matka: ${t}`,makeRootTitle:"Nastavit tuto osobu jako v\xFDchoz\xED bod",focusPersonTitle:"Nastavit jako v\xFDchoz\xED osobu",unknownSpouse:"nezn\xE1m\xFD druh\xFD rodi\u010D",spouseLabel:"Man\u017Eel/ka",genderMale:"Mu\u017E",genderFemale:"\u017Dena",genderUnknown:"Pohlav\xED neuvedeno",legendParent:"Rodi\u010D",legendSpouse:"Man\u017Eel/ka",legendChild:"D\xEDt\u011B",zoomIn:"P\u0159ibl\xED\u017Eit",zoomOut:"Odd\xE1lit",zoomFit:"P\u0159izp\u016Fsobit zobrazen\xED",zoomReset:"Obnovit p\u0159ibl\xED\u017Een\xED",generationHeader:t=>`Gen. ${t}`,settingsGenerations:"Generace",settingsGenerationsDesc:"Po\u010Det generac\xED potomk\u016F zahrnut\xFDch v matici (2\u201310).",settingsShowYears:"Zobrazit roky \u017Eivota",settingsShowYearsDesc:"Zobraz\xED stru\u010Dn\xE9 roky narozen\xED a \xFAmrt\xED vedle ka\u017Ed\xE9 osoby.",settingsCompact:"Kompaktn\xED \u0159\xE1dky",settingsCompactDesc:"Men\u0161\xED v\xFD\u0161ka \u0159\xE1dk\u016F pro rozs\xE1hl\xE9 v\xEDcegenera\u010Dn\xED stromy."},de:{lang:"de",title:"Nachkommenmatrix",loading:"Familienmatrix wird geladen\u2026",loadingGenerations:t=>`${t} Generationen werden geladen\u2026`,statusSummary:(t,e)=>`${t} ${t===1?"Generation":"Generationen"} \xB7 ${e} ${e===1?"Person":"Personen"}`,emptyNoRoot:"W\xE4hlen Sie eine Person aus, um die Nachkommenmatrix anzuzeigen.",emptyLoadError:t=>`Familiendaten f\xFCr Profil ${t} konnten nicht geladen werden.`,warningSpouses:"Einige Ehepartnerprofile konnten nicht geladen werden.",noDescendantsHint:"F\xFCr diese Person sind keine Nachkommen erfasst.",jumpToFather:t=>`\u2191 Vater: ${t}`,jumpToMother:t=>`\u2191 Mutter: ${t}`,makeRootTitle:"Diese Person als Ausgangspunkt festlegen",focusPersonTitle:"Als Ausgangsperson festlegen",unknownSpouse:"unbekannter zweiter Elternteil",spouseLabel:"Ehepartner",genderMale:"M\xE4nnlich",genderFemale:"Weiblich",genderUnknown:"Geschlecht nicht angegeben",legendParent:"Elternteil",legendSpouse:"Ehepartner",legendChild:"Kind",zoomIn:"Vergr\xF6\xDFern",zoomOut:"Verkleinern",zoomFit:"An Ansicht anpassen",zoomReset:"Zoom zur\xFCcksetzen",generationHeader:t=>`Gen. ${t}`,settingsGenerations:"Generationen",settingsGenerationsDesc:"Anzahl der Nachkommengenerationen in der Matrix (2\u201310).",settingsShowYears:"Lebensjahre anzeigen",settingsShowYearsDesc:"Zeigt kompakte Geburts- und Sterbejahre neben jeder Person an.",settingsCompact:"Kompakte Zeilen",settingsCompactDesc:"Geringere Zeilenh\xF6he f\xFCr gro\xDFe mehrgenerationale Stammb\xE4ume."},en:vt,es:{lang:"es",title:"Matriz de linaje",loading:"Cargando matriz familiar\u2026",loadingGenerations:t=>`Cargando ${t} generaciones\u2026`,statusSummary:(t,e)=>`${t} ${t===1?"generaci\xF3n":"generaciones"} \xB7 ${e} ${e===1?"persona":"personas"}`,emptyNoRoot:"Seleccione una persona para mostrar su matriz de linaje.",emptyLoadError:t=>`No se pudieron cargar los datos familiares del perfil ${t}.`,warningSpouses:"No se pudieron cargar algunos perfiles de c\xF3nyuges.",noDescendantsHint:"No hay descendientes registrados para esta persona.",jumpToFather:t=>`\u2191 Padre: ${t}`,jumpToMother:t=>`\u2191 Madre: ${t}`,makeRootTitle:"Convertir esta persona en punto de partida",focusPersonTitle:"Establecer como persona ra\xEDz",unknownSpouse:"otro progenitor desconocido",spouseLabel:"C\xF3nyuge",genderMale:"Hombre",genderFemale:"Mujer",genderUnknown:"Sexo no especificado",legendParent:"Progenitor",legendSpouse:"C\xF3nyuge",legendChild:"Hijo/a",zoomIn:"Acercar",zoomOut:"Alejar",zoomFit:"Ajustar a la vista",zoomReset:"Restablecer zoom",generationHeader:t=>`Gen. ${t}`,settingsGenerations:"Generaciones",settingsGenerationsDesc:"N\xFAmero de generaciones de descendientes en la matriz (2\u201310).",settingsShowYears:"Mostrar a\xF1os de vida",settingsShowYearsDesc:"Muestra los a\xF1os de nacimiento y defunci\xF3n junto a cada persona.",settingsCompact:"Filas compactas",settingsCompactDesc:"Usa filas m\xE1s compactas para \xE1rboles grandes de varias generaciones."},fi:{lang:"fi",title:"Sukulinjamatriisi",loading:"Ladataan perhematriisia\u2026",loadingGenerations:t=>`Ladataan ${t} sukupolvea\u2026`,statusSummary:(t,e)=>`${t} ${t===1?"sukupolvi":"sukupolvea"} \xB7 ${e} ${e===1?"henkil\xF6":"henkil\xF6\xE4"}`,emptyNoRoot:"Valitse henkil\xF6 n\xE4hd\xE4ksesi h\xE4nen sukulinjamatriisinsa.",emptyLoadError:t=>`Perhetietojen lataaminen ep\xE4onnistui profiilille ${t}.`,warningSpouses:"Joitakin puolisoprofiileja ei voitu ladata.",noDescendantsHint:"T\xE4lle henkil\xF6lle ei ole merkitty j\xE4lkel\xE4isi\xE4.",jumpToFather:t=>`\u2191 Is\xE4: ${t}`,jumpToMother:t=>`\u2191 \xC4iti: ${t}`,makeRootTitle:"Aseta t\xE4m\xE4 henkil\xF6 aloituspisteeksi",focusPersonTitle:"Aseta p\xE4\xE4henkil\xF6ksi",unknownSpouse:"tuntematon toinen vanhempi",spouseLabel:"Puoliso",genderMale:"Mies",genderFemale:"Nainen",genderUnknown:"Sukupuoli ei tiedossa",legendParent:"Vanhempi",legendSpouse:"Puoliso",legendChild:"Lapsi",zoomIn:"L\xE4henn\xE4",zoomOut:"Loitonna",zoomFit:"Sovita n\xE4kym\xE4\xE4n",zoomReset:"Palauta zoomaus",generationHeader:t=>`Sukup. ${t}`,settingsGenerations:"Sukupolvet",settingsGenerationsDesc:"Matriisiin sis\xE4llytett\xE4vien j\xE4lkel\xE4issukupolvien m\xE4\xE4r\xE4 (2\u201310).",settingsShowYears:"N\xE4yt\xE4 elinvuodet",settingsShowYearsDesc:"N\xE4ytt\xE4\xE4 tiiviit syntym\xE4- ja kuolinvuodet jokaisen henkil\xF6n vieress\xE4.",settingsCompact:"Tiiviit rivit",settingsCompactDesc:"K\xE4ytt\xE4\xE4 matalampia rivej\xE4 suurille monisukupolvisille puille."},fr:{lang:"fr",title:"Matrice de lign\xE9e",loading:"Chargement de la matrice familiale\u2026",loadingGenerations:t=>`Chargement de ${t} g\xE9n\xE9rations\u2026`,statusSummary:(t,e)=>`${t} ${t===1?"g\xE9n\xE9ration":"g\xE9n\xE9rations"} \xB7 ${e} ${e===1?"personne":"personnes"}`,emptyNoRoot:"S\xE9lectionnez une personne pour afficher sa matrice de lign\xE9e.",emptyLoadError:t=>`Impossible de charger les donn\xE9es familiales pour le profil ${t}.`,warningSpouses:"Certains profils de conjoints n'ont pas pu \xEAtre charg\xE9s.",noDescendantsHint:"Aucun descendant enregistr\xE9 pour cette personne.",jumpToFather:t=>`\u2191 P\xE8re : ${t}`,jumpToMother:t=>`\u2191 M\xE8re : ${t}`,makeRootTitle:"D\xE9finir cette personne comme point de d\xE9part",focusPersonTitle:"D\xE9finir comme personne racine",unknownSpouse:"un autre parent inconnu",spouseLabel:"Conjoint",genderMale:"Homme",genderFemale:"Femme",genderUnknown:"Sexe non pr\xE9cis\xE9",legendParent:"Parent",legendSpouse:"Conjoint",legendChild:"Enfant",zoomIn:"Zoomer",zoomOut:"D\xE9zoomer",zoomFit:"Ajuster \xE0 la vue",zoomReset:"R\xE9initialiser le zoom",generationHeader:t=>`G\xE9n. ${t}`,settingsGenerations:"G\xE9n\xE9rations",settingsGenerationsDesc:"Nombre de g\xE9n\xE9rations de descendants \xE0 inclure dans la matrice (2\u201310).",settingsShowYears:"Afficher les ann\xE9es de vie",settingsShowYearsDesc:"Affiche les ann\xE9es de naissance et de d\xE9c\xE8s \xE0 c\xF4t\xE9 de chaque personne.",settingsCompact:"Lignes compactes",settingsCompactDesc:"R\xE9duit la hauteur des lignes pour les grands arbres."},hu:{lang:"hu",title:"Lesz\xE1rmaz\xE1si m\xE1trix",loading:"Csal\xE1di m\xE1trix bet\xF6lt\xE9se\u2026",loadingGenerations:t=>`${t} gener\xE1ci\xF3 bet\xF6lt\xE9se\u2026`,statusSummary:(t,e)=>`${t} gener\xE1ci\xF3 \xB7 ${e} szem\xE9ly`,emptyNoRoot:"V\xE1lasszon ki egy szem\xE9lyt a lesz\xE1rmaz\xE1si m\xE1trix megjelen\xEDt\xE9s\xE9hez.",emptyLoadError:t=>`Nem siker\xFClt bet\xF6lteni a csal\xE1di adatokat a(z) ${t} profilhoz.`,warningSpouses:"N\xE9h\xE1ny h\xE1zast\xE1rsi profilt nem siker\xFClt bet\xF6lteni.",noDescendantsHint:"Ehhez a szem\xE9lyhez nincsenek r\xF6gz\xEDtett lesz\xE1rmazottak.",jumpToFather:t=>`\u2191 Apa: ${t}`,jumpToMother:t=>`\u2191 Anya: ${t}`,makeRootTitle:"Legyen ez a szem\xE9ly a kiindul\xF3pont",focusPersonTitle:"Be\xE1ll\xEDt\xE1s kiindul\xF3 szem\xE9lyk\xE9nt",unknownSpouse:"ismeretlen m\xE1sik sz\xFCl\u0151",spouseLabel:"H\xE1zast\xE1rs",genderMale:"F\xE9rfi",genderFemale:"N\u0151",genderUnknown:"Nem nincs megadva",legendParent:"Sz\xFCl\u0151",legendSpouse:"H\xE1zast\xE1rs",legendChild:"Gyermek",zoomIn:"Nagy\xEDt\xE1s",zoomOut:"Kicsiny\xEDt\xE9s",zoomFit:"N\xE9zetbe illeszt\xE9s",zoomReset:"Nagy\xEDt\xE1s vissza\xE1ll\xEDt\xE1sa",generationHeader:t=>`Gen. ${t}`,settingsGenerations:"Gener\xE1ci\xF3k",settingsGenerationsDesc:"A m\xE1trixban szerepl\u0151 lesz\xE1rmazotti gener\xE1ci\xF3k sz\xE1ma (2\u201310).",settingsShowYears:"\xC9let\xE9vek megjelen\xEDt\xE9se",settingsShowYearsDesc:"A sz\xFClet\xE9si \xE9s hal\xE1loz\xE1si \xE9vek megjelen\xEDt\xE9se minden szem\xE9ly mellett.",settingsCompact:"Kompakt sorok",settingsCompactDesc:"Kisebb sormagass\xE1g a nagy, t\xF6bbgener\xE1ci\xF3s f\xE1khoz."},it:{lang:"it",title:"Matrice di discendenza",loading:"Caricamento della matrice familiare\u2026",loadingGenerations:t=>`Caricamento di ${t} generazioni\u2026`,statusSummary:(t,e)=>`${t} ${t===1?"generazione":"generazioni"} \xB7 ${e} ${e===1?"persona":"persone"}`,emptyNoRoot:"Seleziona una persona per visualizzare la matrice di discendenza.",emptyLoadError:t=>`Impossibile caricare i dati familiari per il profilo ${t}.`,warningSpouses:"Alcuni profili dei coniugi non sono stati caricati.",noDescendantsHint:"Nessun discendente registrato per questa persona.",jumpToFather:t=>`\u2191 Padre: ${t}`,jumpToMother:t=>`\u2191 Madre: ${t}`,makeRootTitle:"Imposta questa persona come punto di partenza",focusPersonTitle:"Imposta come persona radice",unknownSpouse:"un altro genitore sconosciuto",spouseLabel:"Coniuge",genderMale:"Uomo",genderFemale:"Donna",genderUnknown:"Sesso non specificato",legendParent:"Genitore",legendSpouse:"Coniuge",legendChild:"Figlio/a",zoomIn:"Ingrandisci",zoomOut:"Riduci",zoomFit:"Adatta alla vista",zoomReset:"Ripristina zoom",generationHeader:t=>`Gen. ${t}`,settingsGenerations:"Generazioni",settingsGenerationsDesc:"Numero di generazioni di discendenti da includere nella matrice (2\u201310).",settingsShowYears:"Mostra anni di vita",settingsShowYearsDesc:"Mostra gli anni di nascita e morte accanto a ciascuna persona.",settingsCompact:"Righe compatte",settingsCompactDesc:"Usa righe pi\xF9 dense per alberi grandi su pi\xF9 generazioni."},nl:{lang:"nl",title:"Afstammingsmatrix",loading:"Familiematrix laden\u2026",loadingGenerations:t=>`${t} generaties laden\u2026`,statusSummary:(t,e)=>`${t} ${t===1?"generatie":"generaties"} \xB7 ${e} ${e===1?"persoon":"personen"}`,emptyNoRoot:"Selecteer een persoon om de afstammingsmatrix weer te geven.",emptyLoadError:t=>`Kan familiegegevens voor profiel ${t} niet laden.`,warningSpouses:"Sommige partnerprofielen konden niet worden geladen.",noDescendantsHint:"Geen nakomelingen vastgelegd voor deze persoon.",jumpToFather:t=>`\u2191 Vader: ${t}`,jumpToMother:t=>`\u2191 Moeder: ${t}`,makeRootTitle:"Maak deze persoon het startpunt",focusPersonTitle:"Instellen als hoofdpersoon",unknownSpouse:"een onbekende tweede ouder",spouseLabel:"Partner",genderMale:"Man",genderFemale:"Vrouw",genderUnknown:"Geslacht niet opgegeven",legendParent:"Ouder",legendSpouse:"Partner",legendChild:"Kind",zoomIn:"Inzoomen",zoomOut:"Uitzoomen",zoomFit:"Aanpassen aan weergave",zoomReset:"Zoom opnieuw instellen",generationHeader:t=>`Gen. ${t}`,settingsGenerations:"Generaties",settingsGenerationsDesc:"Aantal generaties nakomelingen in de matrix (2\u201310).",settingsShowYears:"Levensjaren tonen",settingsShowYearsDesc:"Toont compacte geboorte- en overlijdensjaren naast elke persoon.",settingsCompact:"Compacte rijen",settingsCompactDesc:"Lagere rijhoogte voor grote stambomen met veel generaties."},pl:St,pt:{lang:"pt",title:"Matriz de linhagem",loading:"Carregando matriz familiar\u2026",loadingGenerations:t=>`Carregando ${t} gera\xE7\xF5es\u2026`,statusSummary:(t,e)=>`${t} ${t===1?"gera\xE7\xE3o":"gera\xE7\xF5es"} \xB7 ${e} ${e===1?"pessoa":"pessoas"}`,emptyNoRoot:"Selecione uma pessoa para exibir sua matriz de linhagem.",emptyLoadError:t=>`N\xE3o foi poss\xEDvel carregar os dados familiares do perfil ${t}.`,warningSpouses:"N\xE3o foi poss\xEDvel carregar alguns perfis de c\xF4njuges.",noDescendantsHint:"Nenhum descendente registrado para esta pessoa.",jumpToFather:t=>`\u2191 Pai: ${t}`,jumpToMother:t=>`\u2191 M\xE3e: ${t}`,makeRootTitle:"Tornar esta pessoa o ponto de partida",focusPersonTitle:"Definir como pessoa raiz",unknownSpouse:"outro progenitor desconhecido",spouseLabel:"C\xF4njuge",genderMale:"Masculino",genderFemale:"Feminino",genderUnknown:"Sexo n\xE3o especificado",legendParent:"Progenitor",legendSpouse:"C\xF4njuge",legendChild:"Filho(a)",zoomIn:"Ampliar",zoomOut:"Reduzir",zoomFit:"Ajustar \xE0 visualiza\xE7\xE3o",zoomReset:"Redefinir zoom",generationHeader:t=>`Ger. ${t}`,settingsGenerations:"Gera\xE7\xF5es",settingsGenerationsDesc:"N\xFAmero de gera\xE7\xF5es de descendentes a incluir na matriz (2\u201310).",settingsShowYears:"Mostrar anos de vida",settingsShowYearsDesc:"Exibe anos compactos de nascimento e falecimento ao lado de cada pessoa.",settingsCompact:"Linhas compactas",settingsCompactDesc:"Usa menor altura de linha para \xE1rvores grandes de v\xE1rias gera\xE7\xF5es."},ru:{lang:"ru",title:"\u041C\u0430\u0442\u0440\u0438\u0446\u0430 \u043F\u043E\u0442\u043E\u043C\u043A\u043E\u0432",loading:"\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0441\u0435\u043C\u0435\u0439\u043D\u043E\u0439 \u043C\u0430\u0442\u0440\u0438\u0446\u044B\u2026",loadingGenerations:t=>`\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 ${t} \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0439\u2026`,statusSummary:(t,e)=>`${t} ${V(t,"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435","\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F","\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0439")} \xB7 ${e} ${V(e,"\u0447\u0435\u043B\u043E\u0432\u0435\u043A","\u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430","\u0447\u0435\u043B\u043E\u0432\u0435\u043A")}`,emptyNoRoot:"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u044C \u043C\u0430\u0442\u0440\u0438\u0446\u0443 \u043F\u043E\u0442\u043E\u043C\u043A\u043E\u0432.",emptyLoadError:t=>`\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0441\u0435\u043C\u0435\u0439\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u0434\u043B\u044F \u043F\u0440\u043E\u0444\u0438\u043B\u044F ${t}.`,warningSpouses:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043D\u0435\u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u043F\u0440\u043E\u0444\u0438\u043B\u0438 \u0441\u0443\u043F\u0440\u0443\u0433\u043E\u0432.",noDescendantsHint:"\u0414\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430 \u043F\u043E\u0442\u043E\u043C\u043A\u0438 \u043D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D\u044B.",jumpToFather:t=>`\u2191 \u041E\u0442\u0435\u0446: ${t}`,jumpToMother:t=>`\u2191 \u041C\u0430\u0442\u044C: ${t}`,makeRootTitle:"\u0421\u0434\u0435\u043B\u0430\u0442\u044C \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430 \u043E\u0442\u043F\u0440\u0430\u0432\u043D\u043E\u0439 \u0442\u043E\u0447\u043A\u043E\u0439",focusPersonTitle:"\u0421\u0434\u0435\u043B\u0430\u0442\u044C \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u043C \u043B\u0438\u0446\u043E\u043C",unknownSpouse:"\u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0439 \u0432\u0442\u043E\u0440\u043E\u0439 \u0440\u043E\u0434\u0438\u0442\u0435\u043B\u044C",spouseLabel:"\u0421\u0443\u043F\u0440\u0443\u0433(\u0430)",genderMale:"\u041C\u0443\u0436\u0447\u0438\u043D\u0430",genderFemale:"\u0416\u0435\u043D\u0449\u0438\u043D\u0430",genderUnknown:"\u041F\u043E\u043B \u043D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D",legendParent:"\u0420\u043E\u0434\u0438\u0442\u0435\u043B\u044C",legendSpouse:"\u0421\u0443\u043F\u0440\u0443\u0433(\u0430)",legendChild:"\u0420\u0435\u0431\u0451\u043D\u043E\u043A",zoomIn:"\u0423\u0432\u0435\u043B\u0438\u0447\u0438\u0442\u044C",zoomOut:"\u0423\u043C\u0435\u043D\u044C\u0448\u0438\u0442\u044C",zoomFit:"\u041F\u043E \u0440\u0430\u0437\u043C\u0435\u0440\u0443 \u043E\u043A\u043D\u0430",zoomReset:"\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043C\u0430\u0441\u0448\u0442\u0430\u0431",generationHeader:t=>`\u041F\u043E\u043A. ${t}`,settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",settingsGenerationsDesc:"\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0439 \u043F\u043E\u0442\u043E\u043C\u043A\u043E\u0432 \u0432 \u043C\u0430\u0442\u0440\u0438\u0446\u0435 (2\u201310).",settingsShowYears:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0433\u043E\u0434\u044B \u0436\u0438\u0437\u043D\u0438",settingsShowYearsDesc:"\u041E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u0435\u0442 \u0433\u043E\u0434\u044B \u0440\u043E\u0436\u0434\u0435\u043D\u0438\u044F \u0438 \u0441\u043C\u0435\u0440\u0442\u0438 \u0440\u044F\u0434\u043E\u043C \u0441 \u043A\u0430\u0436\u0434\u044B\u043C \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u043E\u043C.",settingsCompact:"\u041A\u043E\u043C\u043F\u0430\u043A\u0442\u043D\u044B\u0435 \u0441\u0442\u0440\u043E\u043A\u0438",settingsCompactDesc:"\u041C\u0435\u043D\u044C\u0448\u0430\u044F \u0432\u044B\u0441\u043E\u0442\u0430 \u0441\u0442\u0440\u043E\u043A \u0434\u043B\u044F \u0431\u043E\u043B\u044C\u0448\u0438\u0445 \u0434\u0435\u0440\u0435\u0432\u044C\u0435\u0432 \u0438\u0437 \u043C\u043D\u043E\u0433\u0438\u0445 \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0439."},sv:{lang:"sv",title:"Sl\xE4ktmatris",loading:"L\xE4ser in sl\xE4ktmatris\u2026",loadingGenerations:t=>`L\xE4ser in ${t} generationer\u2026`,statusSummary:(t,e)=>`${t} ${t===1?"generation":"generationer"} \xB7 ${e} ${e===1?"person":"personer"}`,emptyNoRoot:"V\xE4lj en person f\xF6r att visa sl\xE4ktmatrisen.",emptyLoadError:t=>`Kunde inte l\xE4sa in familjedata f\xF6r profil ${t}.`,warningSpouses:"Vissa make/maka-profiler kunde inte laddas.",noDescendantsHint:"Inga \xE4ttlingar registrerade f\xF6r denna person.",jumpToFather:t=>`\u2191 Far: ${t}`,jumpToMother:t=>`\u2191 Mor: ${t}`,makeRootTitle:"G\xF6r denna person till startpunkt",focusPersonTitle:"Ange som huvudperson",unknownSpouse:"ok\xE4nd andra f\xF6r\xE4lder",spouseLabel:"Make/maka",genderMale:"Man",genderFemale:"Kvinna",genderUnknown:"K\xF6n ej angivet",legendParent:"F\xF6r\xE4lder",legendSpouse:"Make/maka",legendChild:"Barn",zoomIn:"Zooma in",zoomOut:"Zooma ut",zoomFit:"Anpassa till vy",zoomReset:"\xC5terst\xE4ll zoom",generationHeader:t=>`Gen. ${t}`,settingsGenerations:"Generationer",settingsGenerationsDesc:"Antal generationer av \xE4ttlingar som inkluderas i matrisen (2\u201310).",settingsShowYears:"Visa levnads\xE5r",settingsShowYearsDesc:"Visar kompakta f\xF6delse- och d\xF6ds\xE5r bredvid varje person.",settingsCompact:"Kompakta rader",settingsCompactDesc:"Anv\xE4nd t\xE4tare radh\xF6jd f\xF6r stora tr\xE4d med m\xE5nga generationer."},uk:{lang:"uk",title:"\u041C\u0430\u0442\u0440\u0438\u0446\u044F \u043D\u0430\u0449\u0430\u0434\u043A\u0456\u0432",loading:"\u0417\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043D\u044F \u0441\u0456\u043C\u0435\u0439\u043D\u043E\u0457 \u043C\u0430\u0442\u0440\u0438\u0446\u0456\u2026",loadingGenerations:t=>`\u0417\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043D\u044F ${t} \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u044C\u2026`,statusSummary:(t,e)=>`${t} ${V(t,"\u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F","\u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F","\u043F\u043E\u043A\u043E\u043B\u0456\u043D\u044C")} \xB7 ${e} ${V(e,"\u043E\u0441\u043E\u0431\u0430","\u043E\u0441\u043E\u0431\u0438","\u043E\u0441\u0456\u0431")}`,emptyNoRoot:"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043E\u0441\u043E\u0431\u0443, \u0449\u043E\u0431 \u0432\u0456\u0434\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u0438 \u043C\u0430\u0442\u0440\u0438\u0446\u044E \u043D\u0430\u0449\u0430\u0434\u043A\u0456\u0432.",emptyLoadError:t=>`\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0441\u0456\u043C\u0435\u0439\u043D\u0456 \u0434\u0430\u043D\u0456 \u0434\u043B\u044F \u043F\u0440\u043E\u0444\u0456\u043B\u044E ${t}.`,warningSpouses:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0435\u044F\u043A\u0456 \u043F\u0440\u043E\u0444\u0456\u043B\u0456 \u043F\u043E\u0434\u0440\u0443\u0436\u0436\u044F.",noDescendantsHint:"\u0414\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438 \u043D\u0430\u0449\u0430\u0434\u043A\u0456\u0432 \u043D\u0435 \u0437\u0430\u043F\u0438\u0441\u0430\u043D\u043E.",jumpToFather:t=>`\u2191 \u0411\u0430\u0442\u044C\u043A\u043E: ${t}`,jumpToMother:t=>`\u2191 \u041C\u0430\u0442\u0438: ${t}`,makeRootTitle:"\u0417\u0440\u043E\u0431\u0438\u0442\u0438 \u0446\u044E \u043E\u0441\u043E\u0431\u0443 \u043F\u043E\u0447\u0430\u0442\u043A\u043E\u0432\u043E\u044E \u0442\u043E\u0447\u043A\u043E\u044E",focusPersonTitle:"\u0417\u0440\u043E\u0431\u0438\u0442\u0438 \u0433\u043E\u043B\u043E\u0432\u043D\u043E\u044E \u043E\u0441\u043E\u0431\u043E\u044E",unknownSpouse:"\u043D\u0435\u0432\u0456\u0434\u043E\u043C\u0438\u0439 \u0434\u0440\u0443\u0433\u0438\u0439 \u0437 \u0431\u0430\u0442\u044C\u043A\u0456\u0432",spouseLabel:"\u041F\u043E\u0434\u0440\u0443\u0436\u0436\u044F",genderMale:"\u0427\u043E\u043B\u043E\u0432\u0456\u043A",genderFemale:"\u0416\u0456\u043D\u043A\u0430",genderUnknown:"\u0421\u0442\u0430\u0442\u044C \u043D\u0435 \u0432\u043A\u0430\u0437\u0430\u043D\u043E",legendParent:"\u0411\u0430\u0442\u044C\u043A\u043E/\u043C\u0430\u0442\u0438",legendSpouse:"\u041F\u043E\u0434\u0440\u0443\u0436\u0436\u044F",legendChild:"\u0414\u0438\u0442\u0438\u043D\u0430",zoomIn:"\u0417\u0431\u0456\u043B\u044C\u0448\u0438\u0442\u0438",zoomOut:"\u0417\u043C\u0435\u043D\u0448\u0438\u0442\u0438",zoomFit:"\u0423\u043C\u0456\u0441\u0442\u0438\u0442\u0438 \u0443 \u0432\u0456\u043A\u043D\u043E",zoomReset:"\u0421\u043A\u0438\u043D\u0443\u0442\u0438 \u043C\u0430\u0441\u0448\u0442\u0430\u0431",generationHeader:t=>`\u041F\u043E\u043A. ${t}`,settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F",settingsGenerationsDesc:"\u041A\u0456\u043B\u044C\u043A\u0456\u0441\u0442\u044C \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u044C \u043D\u0430\u0449\u0430\u0434\u043A\u0456\u0432 \u0443 \u043C\u0430\u0442\u0440\u0438\u0446\u0456 (2\u201310).",settingsShowYears:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u0440\u043E\u043A\u0438 \u0436\u0438\u0442\u0442\u044F",settingsShowYearsDesc:"\u041F\u043E\u043A\u0430\u0437\u0443\u0454 \u0441\u0442\u0438\u0441\u043B\u0456 \u0440\u043E\u043A\u0438 \u043D\u0430\u0440\u043E\u0434\u0436\u0435\u043D\u043D\u044F \u0442\u0430 \u0441\u043C\u0435\u0440\u0442\u0456 \u043F\u043E\u0440\u0443\u0447 \u0456\u0437 \u043A\u043E\u0436\u043D\u043E\u044E \u043E\u0441\u043E\u0431\u043E\u044E.",settingsCompact:"\u041A\u043E\u043C\u043F\u0430\u043A\u0442\u043D\u0456 \u0440\u044F\u0434\u043A\u0438",settingsCompactDesc:"\u041C\u0435\u043D\u0448\u0430 \u0432\u0438\u0441\u043E\u0442\u0430 \u0440\u044F\u0434\u043A\u0456\u0432 \u0434\u043B\u044F \u0432\u0435\u043B\u0438\u043A\u0438\u0445 \u0434\u0435\u0440\u0435\u0432 \u0456\u0437 \u0431\u0430\u0433\u0430\u0442\u044C\u043C\u0430 \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F\u043C\u0438."}};function ee(t){return Et[q(t)]}var Ke=2,qe=10,ze=5;function pe(t){let e=ee(t);return{sections:[{id:"matrix",title:e.title,fields:[{key:"generations",type:"number",label:e.settingsGenerations,description:e.settingsGenerationsDesc,default:ze,min:Ke,max:qe,step:1},{key:"showYears",type:"boolean",label:e.settingsShowYears,description:e.settingsShowYearsDesc,default:!0},{key:"compact",type:"boolean",label:e.settingsCompact,description:e.settingsCompactDesc,default:!1}]}]}}function Ce(t){let e=Number(t?.generations??ze);return{generations:Number.isInteger(e)&&e>=Ke&&e<=qe?e:ze,showYears:t?.showYears!==!1,compact:t?.compact===!0}}var Ve=`/* WikiTree Lineage Matrix \u2014 OAKS v1 Plugin Styles */

:root {
  --lm-bg: #ffffff;
  --lm-surface: #f8fafc;
  --lm-surface-alt: #f1f5f9;
  --lm-text: #0f172a;
  --lm-text-muted: #64748b;
  --lm-link: #174e70;
  --lm-border: #334155;
  --lm-grid-border: #cbd5e1;
  --lm-line: #0f172a;
  --lm-highlight: #fff3b0;
  --lm-focus-bg: #eff6ff;
  --lm-selected-bg: var(--oaks-selection-soft, rgba(15, 23, 42, 0.14));
  --lm-selected-ring: var(--oaks-selection, #0f172a);
  --lm-male: #2563eb;
  --lm-female: #db2777;
  --lm-unknown: #64748b;
  --lm-toolbar-bg: rgba(255, 255, 255, 0.94);
  --lm-toolbar-border: #cbd5e1;
  --lm-toolbar-shadow: 0 2px 10px rgba(15, 23, 42, 0.1);
  --lm-warning-bg: #fef3c7;
  --lm-warning-text: #92400e;
  --lm-error-bg: #fee2e2;
  --lm-error-text: #991b1b;
  --lm-row-height: 26px;
}

[data-theme='dark'] {
  --lm-bg: #0f172a;
  --lm-surface: #1e293b;
  --lm-surface-alt: #172033;
  --lm-text: #f1f5f9;
  --lm-text-muted: #94a3b8;
  --lm-link: #7dd3fc;
  --lm-border: #64748b;
  --lm-grid-border: #334155;
  --lm-line: #e2e8f0;
  --lm-highlight: rgba(250, 204, 21, 0.24);
  --lm-focus-bg: #1e3a5f;
  --lm-selected-bg: var(--oaks-selection-soft, rgba(248, 250, 252, 0.22));
  --lm-selected-ring: var(--oaks-selection, #f8fafc);
  --lm-male: #60a5fa;
  --lm-female: #f472b6;
  --lm-unknown: #94a3b8;
  --lm-toolbar-bg: rgba(30, 41, 59, 0.94);
  --lm-toolbar-border: #475569;
  --lm-toolbar-shadow: 0 2px 12px rgba(0, 0, 0, 0.4);
  --lm-warning-bg: rgba(245, 158, 11, 0.18);
  --lm-warning-text: #fde68a;
  --lm-error-bg: rgba(239, 68, 68, 0.18);
  --lm-error-text: #fecaca;
}

[hidden] {
  display: none !important;
}

html,
body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--lm-bg);
  color: var(--lm-text);
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    sans-serif;
  font-size: 13px;
}

.lm-root {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: var(--lm-bg);
  color: var(--lm-text);
  overflow: hidden;
}

.lm-root.is-compact {
  --lm-row-height: 20px;
}

/* Header Status & Legend Bar */
.lm-header {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 14px;
  padding: 7px 12px;
  background: var(--lm-surface);
  border-bottom: 1px solid var(--lm-grid-border);
}

.lm-status {
  margin: 0;
  font-size: 12.5px;
  color: var(--lm-text-muted);
}

.lm-legend {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-size: 11.5px;
  color: var(--lm-text-muted);
}

.lm-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

/* Alert Banner */
.lm-banner {
  flex: 0 0 auto;
  padding: 6px 12px;
  font-size: 12.5px;
  border-bottom: 1px solid var(--lm-grid-border);
}

.lm-banner.is-warning {
  background: var(--lm-warning-bg);
  color: var(--lm-warning-text);
}

.lm-banner.is-error {
  background: var(--lm-error-bg);
  color: var(--lm-error-text);
}

/* Parent Quick-Jump Bar (when root is a leaf with 0 descendants) */
.lm-parent-bar {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  background: var(--lm-surface-alt);
  border-bottom: 1px solid var(--lm-grid-border);
  font-size: 12.5px;
  color: var(--lm-text-muted);
}

.lm-parent-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid var(--lm-grid-border);
  background: var(--lm-bg);
  color: var(--lm-link);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color 0.12s ease,
    border-color 0.12s ease;
}

.lm-parent-btn:hover {
  background: var(--lm-focus-bg);
  border-color: var(--lm-selected-ring);
}

/* Scrollable & Pannable Viewport */
.lm-scroller {
  position: relative;
  flex: 1 1 auto;
  overflow: auto;
  padding: 12px;
  background: var(--lm-bg);
  cursor: grab;
  user-select: none;
}

.lm-scroller.is-panning {
  cursor: grabbing;
}

.lm-zoom-sizer {
  position: relative;
  display: inline-block;
  min-width: 100%;
}

.lm-zoom-stage {
  display: inline-block;
  transform-origin: 0 0;
  min-width: 100%;
}

/* Orthogonal Matrix Grid */
.lm-grid {
  display: grid;
  grid-template-columns: repeat(var(--column-count), max-content);
  grid-template-rows: 26px repeat(var(--person-count), var(--lm-row-height));
  gap: 0;
  width: max-content;
  min-width: 100%;
  padding: 1px 0 0 1px;
  box-sizing: border-box;
}

.lm-col-header {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  padding: 0 8px;
  background: var(--lm-surface-alt);
  border: 1px solid var(--lm-grid-border);
  margin: -1px 0 0 -1px;
  font-size: 11px;
  font-weight: 600;
  color: var(--lm-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.lm-col-header.is-family {
  justify-content: center;
  padding: 0;
  min-width: 24px;
}

.lm-person-cell,
.lm-family-cell {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  margin: -1px 0 0 -1px;
}

.lm-person-cell {
  justify-content: flex-start;
  gap: 5px;
  padding: 0 6px;
  background: var(--lm-surface);
  border: 1px solid var(--lm-border);
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 0.08s ease;
}

.lm-person-cell.is-focus {
  background: var(--lm-focus-bg);
  font-weight: 700;
}

.lm-person-cell.is-spouse {
  padding-left: 18px;
  background: var(--lm-bg);
}

.lm-person-cell.is-selected {
  background: var(--lm-selected-bg);
  box-shadow: inset 0 0 0 1.5px var(--lm-selected-ring);
  z-index: 2;
}

.lm-person-cell.is-highlighted,
.lm-family-cell.is-highlighted {
  background: var(--lm-highlight);
}

.lm-person-cell.is-selected.is-highlighted {
  background: var(--lm-selected-bg);
}

.lm-gender {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 15px;
  width: 15px;
  height: 15px;
}

.lm-gender.is-male {
  color: var(--lm-male);
}

.lm-gender.is-female {
  color: var(--lm-female);
}

.lm-gender.is-unknown {
  color: var(--lm-unknown);
  font-size: 11px;
  font-weight: 700;
}

.lm-person-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--lm-link);
  font-size: 12.5px;
  text-decoration: none;
}

.lm-person-cell:hover .lm-person-name {
  text-decoration: underline;
}

.lm-person-years {
  flex: 0 0 auto;
  font-size: 11px;
  font-weight: 400;
  color: var(--lm-text-muted);
  white-space: nowrap;
}

.lm-focus-btn {
  margin-left: auto;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--lm-text-muted);
  font-size: 12px;
  cursor: pointer;
  opacity: 0;
  transition:
    opacity 0.1s ease,
    background-color 0.1s ease,
    color 0.1s ease;
}

.lm-person-cell:hover .lm-focus-btn,
.lm-person-cell:focus-within .lm-focus-btn {
  opacity: 1;
}

.lm-focus-btn:hover {
  background: var(--lm-selected-bg);
  color: var(--lm-selected-ring);
}

/* Family / Union Connector Cells */
.lm-family-cell {
  justify-content: center;
  min-width: 24px;
  padding: 0;
  border: 1px solid var(--lm-grid-border);
  background: transparent;
}

.lm-family-cell.b-top {
  border-top: 1.5px solid var(--lm-line);
}

.lm-family-cell.b-right {
  border-right: 1.5px solid var(--lm-line);
}

.lm-family-cell.b-bottom {
  border-bottom: 1.5px solid var(--lm-line);
}

.lm-family-cell.b-left {
  border-left: 1.5px solid var(--lm-line);
}

.lm-family-cell[data-person-id] {
  cursor: pointer;
}

.lm-family-cell[data-person-id]:hover {
  background: var(--lm-highlight);
}

.lm-marker-diamond {
  display: block;
  width: 8px;
  height: 8px;
  background: var(--lm-line);
  transform: rotate(45deg);
}

.lm-marker-circle {
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--lm-line);
}

.lm-marker-star {
  font-size: 11px;
  line-height: 1;
  color: var(--lm-line);
}

/* Empty / Loading Overlay */
.lm-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  font-size: 14px;
  color: var(--lm-text-muted);
  pointer-events: none;
  z-index: 4;
}

/* Floating Zoom Toolbar */
.lm-toolbar {
  position: absolute;
  right: 14px;
  bottom: 14px;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: 8px;
  background: var(--lm-toolbar-bg);
  border: 1px solid var(--lm-toolbar-border);
  box-shadow: var(--lm-toolbar-shadow);
  z-index: 10;
}

.lm-toolbar-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 26px;
  padding: 0 6px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--lm-text);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.lm-toolbar-btn:hover {
  background: var(--lm-surface-alt);
}

.lm-zoom-label {
  min-width: 40px;
  text-align: center;
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  color: var(--lm-text-muted);
}

@media print {
  .lm-header,
  .lm-parent-bar,
  .lm-toolbar {
    display: none !important;
  }
  .lm-scroller {
    overflow: visible !important;
    padding: 0 !important;
  }
}

#app {
  height: 100%;
}
#app :focus:not(:focus-visible) {
  outline: none;
}
#app :focus-visible {
  outline: 2px solid var(--oaks-accent);
  outline-offset: 1px;
}
.wt-promote {
  align-self: flex-start;
  margin: 4px 12px;
  padding: 4px 8px;
  color: var(--oaks-accent);
  background: transparent;
  border: 1px solid currentColor;
  border-radius: 6px;
  cursor: pointer;
}
.lm-person-name {
  font: inherit;
  padding: 0;
  background: transparent;
  border: none;
  cursor: pointer;
}
`;var Ze="LineageMatrix",Je=["Id","Name","Derived.ShortName","FirstName","LastNameAtBirth","Gender","BirthDate","DeathDate","Father","Mother","Parents","Spouses"],Pt=.5,zt=2,ge=.15;function Ct(t,e){let n=document.createElement("span");if(t==="Male"){n.className="lm-gender is-male",n.setAttribute("role","img"),n.setAttribute("aria-label",e.genderMale),n.title=e.genderMale;let r=document.createElementNS("http://www.w3.org/2000/svg","svg");r.setAttribute("width","13"),r.setAttribute("height","13"),r.setAttribute("viewBox","0 0 16 16"),r.setAttribute("fill","none"),r.setAttribute("stroke","currentColor"),r.setAttribute("stroke-width","1.8"),r.setAttribute("stroke-linecap","round"),r.setAttribute("stroke-linejoin","round");let o=document.createElementNS("http://www.w3.org/2000/svg","circle");o.setAttribute("cx","6.5"),o.setAttribute("cy","9.5"),o.setAttribute("r","4");let i=document.createElementNS("http://www.w3.org/2000/svg","path");return i.setAttribute("d","M9.5 6.5L14 2M10.5 2H14V5.5"),r.append(o,i),n.append(r),n}if(t==="Female"){n.className="lm-gender is-female",n.setAttribute("role","img"),n.setAttribute("aria-label",e.genderFemale),n.title=e.genderFemale;let r=document.createElementNS("http://www.w3.org/2000/svg","svg");r.setAttribute("width","13"),r.setAttribute("height","13"),r.setAttribute("viewBox","0 0 16 16"),r.setAttribute("fill","none"),r.setAttribute("stroke","currentColor"),r.setAttribute("stroke-width","1.8"),r.setAttribute("stroke-linecap","round"),r.setAttribute("stroke-linejoin","round");let o=document.createElementNS("http://www.w3.org/2000/svg","circle");o.setAttribute("cx","8"),o.setAttribute("cy","6"),o.setAttribute("r","4");let i=document.createElementNS("http://www.w3.org/2000/svg","path");return i.setAttribute("d","M8 10V15M5.5 12.5H10.5"),r.append(o,i),n.append(r),n}return n.className="lm-gender is-unknown",n.setAttribute("role","img"),n.setAttribute("aria-label",e.genderUnknown),n.title=e.genderUnknown,n.textContent="?",n}var he=class{ctx;bridge;scope=new H;chrome=new oe;style;get notice(){return this.scope.notice(this.messages.lang)}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=Re();rootEl;statusEl;legendEl;bannerEl;parentBarEl;scrollerEl;zoomSizerEl;zoomStageEl;emptyEl;zoomLabelEl;resizeObserver;userAdjustedZoom=!1;settings;theme;messages;currentRootOaksId;currentRootNumericId=null;selectedOaksId;people=new Map;layout=null;zoom=1;destroyed=!1;isDragging=!1;didDrag=!1;dragStartX=0;dragStartY=0;dragScrollLeft=0;dragScrollTop=0;constructor(e,n){this.ctx=n,this.settings=Ce(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=ee(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=Ne(n,{onStatus:(r,o)=>this.showBanner(r,o),onClearStatus:()=>this.clearBanner()})}mount(){this.style=be(Ve,"lineage-matrix-oaks-styles"),ke(this.theme),this.buildShell(),this.chrome.mount(()=>{this.selectedOaksId&&this.ctx.setRootPerson(this.selectedOaksId)}),this.refreshChrome(),this.bindInteractions(),this.resizeObserver=new ResizeObserver(([e])=>{!this.destroyed&&!this.userAdjustedZoom&&e&&e.contentRect.width>0&&e.contentRect.height>0&&this.fitZoomToViewport()}),this.resizeObserver.observe(this.scrollerEl),this.applySettingsToDom(),this.loadRoot(this.currentRootOaksId)}async setRoot(e){this.currentRootOaksId=e,await this.loadRoot(e)}setSelected(e){this.selectedOaksId=e,this.refreshChrome(),this.syncSelectedClasses()}async updateSettings(e){let n=this.settings.generations;this.settings=Ce(e),this.applySettingsToDom(),this.settings.generations!==n?await this.loadRoot(this.currentRootOaksId):this.layout&&this.renderMatrix()}setTheme(e){this.theme=e==="dark"?"dark":"light",ke(this.theme)}setLocale(e){this.messages=ee(e),this.refreshChrome(),this.ctx.setSettingsSchema(pe(e)),this.refreshLocalizedChrome(),this.layout&&this.currentRootNumericId?(this.layout=Pe(this.people,this.currentRootNumericId,this.settings.generations,this.messages),this.renderMatrix(),this.renderParentJumpBar(this.people.get(this.currentRootNumericId))):this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,n){if(!this.layout||this.people.size===0)throw new Error("No Lineage Matrix data available to export.");return Ye({layout:this.layout,people:this.people,rootOaksId:this.currentRootOaksId,notice:this.notice,rootNumericId:this.currentRootNumericId,theme:this.theme,showYears:this.settings.showYears,compact:this.settings.compact,messages:this.messages},e,n)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.resizeObserver?.disconnect(),this.style?.remove(),this.chrome.destroy(),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),window.removeEventListener("pointercancel",this.onPointerUp)}buildShell(){let e=document.getElementById("app");this.rootEl=document.createElement("section"),this.rootEl.className="lm-root",this.rootEl.setAttribute("aria-label",this.messages.title);let n=document.createElement("header");n.className="lm-header",this.statusEl=document.createElement("p"),this.statusEl.className="lm-status",this.statusEl.setAttribute("role","status"),this.legendEl=document.createElement("div"),this.legendEl.className="lm-legend",this.renderLegend(),n.append(this.statusEl,this.legendEl),this.bannerEl=document.createElement("div"),this.bannerEl.className="lm-banner",this.bannerEl.hidden=!0,this.parentBarEl=document.createElement("div"),this.parentBarEl.className="lm-parent-bar",this.parentBarEl.hidden=!0,this.scrollerEl=document.createElement("div"),this.scrollerEl.className="lm-scroller",this.zoomSizerEl=document.createElement("div"),this.zoomSizerEl.className="lm-zoom-sizer",this.zoomStageEl=document.createElement("div"),this.zoomStageEl.className="lm-zoom-stage",this.zoomSizerEl.append(this.zoomStageEl),this.scrollerEl.append(this.zoomSizerEl),this.emptyEl=document.createElement("div"),this.emptyEl.className="lm-empty",this.emptyEl.hidden=!0;let r=document.createElement("div");r.className="lm-toolbar";let o=document.createElement("button");o.type="button",o.className="lm-toolbar-btn",o.textContent="\u2212",o.title=this.messages.zoomOut,o.setAttribute("aria-label",this.messages.zoomOut),o.addEventListener("click",()=>this.setZoom(this.zoom-ge,!0)),this.zoomLabelEl=document.createElement("button"),this.zoomLabelEl.type="button",this.zoomLabelEl.className="lm-toolbar-btn lm-zoom-label",this.zoomLabelEl.textContent="100%",this.zoomLabelEl.title=this.messages.zoomReset,this.zoomLabelEl.setAttribute("aria-label",this.messages.zoomReset),this.zoomLabelEl.addEventListener("click",()=>this.setZoom(1,!0));let i=document.createElement("button");i.type="button",i.className="lm-toolbar-btn",i.textContent="+",i.title=this.messages.zoomIn,i.setAttribute("aria-label",this.messages.zoomIn),i.addEventListener("click",()=>this.setZoom(this.zoom+ge,!0));let s=document.createElement("button");s.type="button",s.className="lm-toolbar-btn",s.textContent="\u2922",s.title=this.messages.zoomFit,s.setAttribute("aria-label",this.messages.zoomFit),s.addEventListener("click",()=>{this.userAdjustedZoom=!1,this.scrollerEl.scrollTop=this.scrollerEl.scrollLeft=0,this.fitZoomToViewport()}),r.append(o,this.zoomLabelEl,i,s),this.rootEl.append(n,this.bannerEl,this.parentBarEl,this.scrollerEl,this.emptyEl,r),e.replaceChildren(this.rootEl)}renderLegend(){this.legendEl.replaceChildren();let e=[{markerClass:"lm-marker-diamond",label:this.messages.legendParent},{markerClass:"lm-marker-circle",label:this.messages.legendSpouse},{markerClass:"lm-marker-star",text:"\u2605",label:this.messages.legendChild}];for(let n of e){let r=document.createElement("span");r.className="lm-legend-item";let o=document.createElement("span");o.className=n.markerClass,o.setAttribute("aria-hidden","true"),n.text&&(o.textContent=n.text);let i=document.createElement("span");i.textContent=n.label,r.append(o,i),this.legendEl.append(r)}}refreshLocalizedChrome(){this.rootEl.setAttribute("aria-label",this.messages.title),this.renderLegend();let e=[this.messages.zoomOut,this.messages.zoomReset,this.messages.zoomIn,this.messages.zoomFit];this.rootEl.querySelectorAll(".lm-toolbar-btn").forEach((n,r)=>{n.title=e[r],n.setAttribute("aria-label",n.title)})}applySettingsToDom(){this.rootEl.classList.toggle("is-compact",this.settings.compact)}setZoom(e,n=!1){n&&(this.userAdjustedZoom=!0);let r=Math.round(Math.min(zt,Math.max(Pt,e))*100)/100;this.zoom=r,this.zoomStageEl.style.transform=r===1?"":`scale(${r})`,this.zoomLabelEl.textContent=`${Math.round(r*100)}%`,this.syncZoomSizer()}syncZoomSizer(){let e=this.zoomStageEl.firstElementChild;if(!e){this.zoomSizerEl.style.width="",this.zoomSizerEl.style.height="";return}let n=e.scrollWidth||e.offsetWidth,r=e.scrollHeight||e.offsetHeight;this.zoom===1?(this.zoomSizerEl.style.width="",this.zoomSizerEl.style.height=""):(this.zoomSizerEl.style.width=`${Math.ceil(n*this.zoom)}px`,this.zoomSizerEl.style.height=`${Math.ceil(r*this.zoom)}px`)}fitZoomToViewport(){let e=this.zoomStageEl.firstElementChild;if(!e||this.scrollerEl.clientWidth<=0)return;let n=Math.max(200,this.scrollerEl.clientWidth-28),r=e.scrollWidth||e.offsetWidth;if(r>n){let o=Math.max(.55,Math.min(1,n/r));this.setZoom(o,!1)}else this.setZoom(1,!1)}showEmpty(e){this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}showBanner(e,n){if(e==="notice"){this.statusEl.textContent=n;return}this.bannerEl.className=`lm-banner ${e==="error"?"is-error":"is-warning"}`,this.bannerEl.textContent=n,this.bannerEl.hidden=!1}clearBanner(){this.bannerEl.hidden=!0,this.bannerEl.textContent=""}bindInteractions(){this.scrollerEl.addEventListener("click",e=>{if(this.didDrag){this.didDrag=!1;return}let n=e.target;if(!n)return;let r=n.closest(".lm-focus-btn[data-oaks-id]");if(r?.dataset.oaksId){e.stopPropagation(),this.navigateToRoot(r.dataset.oaksId);return}let o=n.closest(".lm-family-cell[data-person-id]");if(o?.dataset.personId){let s=o.dataset.personId;if(s!==this.currentRootNumericId){let a=this.bridge.resolveToOaksId(s);a&&this.navigateToRoot(a)}return}let i=n.closest(".lm-person-cell[data-oaks-id]");if(i?.dataset.oaksId){let s=i.dataset.oaksId;this.selectedOaksId=s,this.refreshChrome(),this.syncSelectedClasses(),this.ctx.selectPerson(s)}}),this.scrollerEl.addEventListener("dblclick",e=>{let r=e.target?.closest(".lm-person-cell[data-oaks-id]");r?.dataset.oaksId&&r.dataset.oaksId!==this.currentRootOaksId&&this.navigateToRoot(r.dataset.oaksId)}),this.scrollerEl.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();let n=e.deltaY<0?ge:-ge;this.setZoom(this.zoom+n,!0)},{passive:!1}),this.scrollerEl.addEventListener("pointerdown",e=>{e.button!==0||e.target?.closest("button, select, input, a")||(this.isDragging=!0,this.didDrag=!1,this.dragStartX=e.clientX,this.dragStartY=e.clientY,this.dragScrollLeft=this.scrollerEl.scrollLeft,this.dragScrollTop=this.scrollerEl.scrollTop)}),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),window.addEventListener("pointercancel",this.onPointerUp)}onPointerMove=e=>{if(!this.isDragging)return;let n=e.clientX-this.dragStartX,r=e.clientY-this.dragStartY;!this.didDrag&&Math.hypot(n,r)>4&&(this.userAdjustedZoom=!0,this.didDrag=!0,this.scrollerEl.classList.add("is-panning")),this.didDrag&&(this.scrollerEl.scrollLeft=this.dragScrollLeft-n,this.scrollerEl.scrollTop=this.dragScrollTop-r)};onPointerUp=()=>{this.isDragging&&(this.isDragging=!1,this.scrollerEl.classList.remove("is-panning"))};navigateToRoot(e){e!==this.currentRootOaksId&&this.ctx.setRootPerson(e)}addPeople(e,n){for(let r of Object.values(n))if(r?.Id!=null&&r.Id>0){let o=String(r.Id),i=e.get(o);e.set(o,i?{...i,...r}:r)}}async loadSpouses(e,n,r,o,i){let s=o.flatMap(l=>fe(l).map(({id:d})=>d)),a=[...new Set(s.filter(l=>!e.has(l)))];if(a.length!==0)try{let{people:l}=await this.bridge.getScopedPeople(Ze,a,Je,{signal:n,scope:r,limit:1e3});if(!i()||this.destroyed)return;this.addPeople(e,l),a.some(d=>!e.has(d))&&(r.missingRelatives=!0)}catch(l){if(K(l)||!i()||this.destroyed)return;r.missingRelatives=!0}}async loadRoot(e){let{isCurrent:n,signal:r}=this.renderCtrl.begin(),o=new H;if(this.scope=o,this.bridge.clearCache(),this.people.clear(),this.layout=null,this.currentRootNumericId=null,this.refreshChrome(),this.zoomStageEl.replaceChildren(),this.clearBanner(),this.parentBarEl.hidden=!0,!e){this.zoomStageEl.replaceChildren(),this.statusEl.textContent="",this.showEmpty(this.messages.emptyNoRoot);return}let i=this.settings.generations;this.statusEl.textContent=this.messages.loadingGenerations(i),this.showEmpty(this.messages.loading);try{let s=await this.bridge.resolveNumericRootId(e,r,o);if(!n()||this.destroyed)return;let{people:a}=await this.bridge.getScopedPeople(Ze,[s],Je,{signal:r,scope:o,descendants:i-1,limit:1e3});if(!n()||this.destroyed)return;let l=Object.values(a);if(l.length===0)throw new Error(`No family data returned for ${e}`);let d=new Map;if(this.addPeople(d,a),!d.has(s))throw new Error("Missing requested root");if(await this.loadSpouses(d,r,o,l,n),!n()||this.destroyed)return;this.people=d,this.currentRootNumericId=s,this.layout=Pe(this.people,s,i,this.messages),this.refreshChrome(),this.hideEmpty(),this.renderMatrix(),this.renderParentJumpBar(this.people.get(s))}catch(s){if(K(s)||!n()||this.destroyed)return;this.people.clear(),this.layout=null,this.zoomStageEl.replaceChildren();let a=this.messages.emptyLoadError(e);this.statusEl.textContent=a,this.showBanner("error",a),this.showEmpty(a)}}renderParentJumpBar(e){if(this.parentBarEl.replaceChildren(),!this.layout||this.layout.generations.length>1||!e){this.parentBarEl.hidden=!0;return}let n=e.Parents??{},r=(e.Father?n[String(e.Father)]??this.bridge.getCachedPerson(e.Father):void 0)??Object.values(n).find(s=>s.Gender==="Male"),o=(e.Mother?n[String(e.Mother)]??this.bridge.getCachedPerson(e.Mother):void 0)??Object.values(n).find(s=>s.Gender==="Female"),i=document.createElement("span");if(i.textContent=this.messages.noDescendantsHint,this.parentBarEl.append(i),r?.Name){let s=document.createElement("button");s.type="button",s.className="lm-parent-btn",s.textContent=this.messages.jumpToFather(r.ShortName||r.Name),s.addEventListener("click",()=>this.navigateToRoot(r.Name)),this.parentBarEl.append(s)}if(o?.Name){let s=document.createElement("button");s.type="button",s.className="lm-parent-btn",s.textContent=this.messages.jumpToMother(o.ShortName||o.Name),s.addEventListener("click",()=>this.navigateToRoot(o.Name)),this.parentBarEl.append(s)}this.parentBarEl.hidden=!1}renderMatrix(){if(!this.layout||this.destroyed)return;let e=this.layout,n=document.createElement("div");n.className="lm-grid",n.setAttribute("role","table"),n.setAttribute("aria-label",this.messages.title),n.style.setProperty("--column-count",String(e.columns.length)),n.style.setProperty("--person-count",String(e.rowCount)),e.columns.forEach((a,l)=>{let d=document.createElement("div");d.className=`lm-col-header${a.type==="family"?" is-family":""}`,d.setAttribute("role","columnheader"),d.style.gridColumn=String(l+1),d.style.gridRow="1",a.type==="generation"&&(d.textContent=this.messages.generationHeader(a.generationNumber)),n.append(d)});let r=new Map,o=new Map;e.columns.forEach((a,l)=>{if(a.type!=="generation")return;let d=e.rowsByGeneration.get(a.generationNumber)??[];for(let p of d){let g=p.person,y=String(g.Id),b=g.Name||this.bridge.resolveToOaksId(y)||y,f=y===e.rootId&&!p.isSpouse,M=!!(this.selectedOaksId&&b===this.selectedOaksId),w=document.createElement("div");w.className=`lm-person-cell${p.isSpouse?" is-spouse":""}${f?" is-focus":""}${M?" is-selected":""}`,w.setAttribute("role","rowheader"),w.dataset.personId=y,w.dataset.oaksId=b,w.style.gridColumn=String(l+1),w.style.gridRow=String(p.row+1);let L=Ct(g.Gender,this.messages),N=document.createElement("button");if(N.type="button",N.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),!S.repeat&&!f&&this.navigateToRoot(b))}),N.className="lm-person-name",N.textContent=_(this.people,y),N.title=g.LongNamePrivate||N.textContent,w.append(L,N),this.settings.showYears){let S=Q(g);if(S){let m=document.createElement("span");m.className="lm-person-years",m.textContent=`(${S})`,w.append(m)}}if(!f){let S=document.createElement("button");S.type="button",S.className="lm-focus-btn",S.dataset.oaksId=b,S.title=this.messages.focusPersonTitle,S.setAttribute("aria-label",this.messages.focusPersonTitle),S.textContent="\u25CE",w.append(S)}p.isSpouse||r.set(y,w),n.append(w)}});for(let a of e.connectors.values()){let l=[...a.sides].map(p=>` b-${p}`).join(""),d=document.createElement("div");if(d.className=`lm-family-cell${a.label?" has-marker":""}${l}`,d.setAttribute("role","cell"),d.style.gridColumn=String(a.col+1),d.style.gridRow=String(a.row+1),a.label){d.setAttribute("aria-label",a.label),a.kind==="parent"&&a.personId&&(d.dataset.personId=a.personId,d.title=this.messages.makeRootTitle,a.personId!==this.currentRootNumericId&&(d.tabIndex=0,d.setAttribute("role","button"),d.addEventListener("keydown",g=>{(g.key==="Enter"||g.key===" ")&&(g.preventDefault(),g.repeat||d.click())})));let p=document.createElement("span");p.className=a.kind==="child"?"lm-marker-star":a.kind==="spouse"?"lm-marker-circle":"lm-marker-diamond",p.setAttribute("aria-hidden","true"),a.kind==="child"&&(p.textContent="\u2605"),d.append(p)}o.set(`${a.col},${a.row}`,d),n.append(d)}for(let[a,l]of r){let d=new Set([l]),p=e.highlights.get(a);if(p){for(let b of p.keys){let f=o.get(b);f&&d.add(f)}for(let b of p.personIds){let f=r.get(b);f&&d.add(f)}}let g=new Set([a]);for(let b=e.parentLinks.get(a);b&&!g.has(b.parentId);b=e.parentLinks.get(b.parentId)){g.add(b.parentId);let f=r.get(b.parentId);f&&d.add(f);for(let M of b.keys){let w=o.get(M);w&&d.add(w)}}let y=b=>{for(let f of d)f.classList.toggle("is-highlighted",b)};l.addEventListener("focusin",()=>y(!0)),l.addEventListener("focusout",()=>y(!1)),l.addEventListener("mouseenter",()=>y(!0)),l.addEventListener("mouseleave",()=>y(!1))}let i=[...n.querySelectorAll('button,[role="button"]')];i.forEach((a,l)=>{a.tabIndex=l===0?0:-1,a.addEventListener("keydown",d=>{if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(d.key))return;d.preventDefault();let p=d.key==="ArrowUp"||d.key==="ArrowLeft"?-1:1,g=i[(l+p+i.length)%i.length];for(let y of i)y.tabIndex=y===g?0:-1;g.focus()})}),this.zoomStageEl.replaceChildren(n);let s=getComputedStyle(n).gridTemplateColumns.split(" ").map(a=>Number.parseFloat(a));s.length===e.columns.length&&s.every(Number.isFinite)&&(n.style.gridTemplateColumns=s.map(a=>`${Math.ceil(a)}px`).join(" ")),this.userAdjustedZoom?this.syncZoomSizer():this.fitZoomToViewport(),this.statusEl.textContent=this.messages.statusSummary(e.generations.length,this.people.size)}syncSelectedClasses(){let e=this.zoomStageEl.querySelectorAll(".lm-person-cell[data-oaks-id]");for(let n of e)n.classList.toggle("is-selected",!!(this.selectedOaksId&&n.dataset.oaksId===this.selectedOaksId))}};function $t(){let t=null;return{onInit(e,n){return t=new he(e,n),t.mount(),{settingsSchema:pe(e.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(e){t?.setRoot(e)},onSelectedPersonChange(e){t?.setSelected(e)},onSettingsChange(e){t?.updateSettings(e)},onThemeChange(e){t?.setTheme(e)},onLocaleChange(e){t?.setLocale(e)},async onExport(e,n){if(!t)throw new Error("Plugin not initialized");return t.handleExport(e,n)},onDestroy(){t?.destroy(),t=null}}}Fe($t);})();
/*!
 * lineage-matrix-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/lineageMatrix/LineageMatrixView.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
