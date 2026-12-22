"use strict";(()=>{var j=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},Q=new Map;function Ie(t){return Q.get(t)}function Me(t,e){let r=null,n=d=>{e?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=d)},o=!1,i=0,s=null,a=new Map,l=new Map,c=new Set,h=null,g=null,w=(d,u)=>{!r||o||(u&&u.length>0?r.postMessage(d,u):r.postMessage(d))},y=d=>w(d),f=(d,u,p)=>{if(o||!r)return Promise.reject(new j({code:"CANCELLED",message:"Plugin session is not active"}));if(p?.aborted)return Promise.reject(new j({code:"CANCELLED",message:"Request aborted"}));let v=`p_${++i}`;return new Promise((D,R)=>{let A;if(p){let P=()=>{a.get(v)&&(a.delete(v),y({kind:"notification",method:"cancelRequest",params:{requestId:v}}),R(new j({code:"CANCELLED",message:"Request cancelled"})))};p.addEventListener("abort",P,{once:!0}),A=()=>p.removeEventListener("abort",P)}a.set(v,{resolve:D,reject:R,cleanupAbort:A}),w({kind:"request",requestId:v,method:d,params:u})})},C=d=>({get init(){return s??d},getPeople:(u,p)=>f("getPeople",u,p?.signal),getAncestors:(u,p)=>f("getAncestors",u,p?.signal),getDescendants:(u,p)=>f("getDescendants",u,p?.signal),getAll:u=>f("getAll",{},u?.signal),getMedia:(u,p)=>f("getMedia",u,p?.signal),async getMediaObjectUrl(u,p){let v=await f("getMedia",{mediaId:u,maxWidth:p?.maxWidth,maxHeight:p?.maxHeight},p?.signal),D=new Blob([v.data],{type:v.mimeType||"application/octet-stream"}),R=URL.createObjectURL(D);return c.add(R),Q.set(R,D),R},revokeMediaObjectUrl(u){if(c.delete(u)){Q.delete(u);try{URL.revokeObjectURL(u)}catch{}}},openPersonLink:(u,p)=>f("openPersonLink",{personId:u,url:p}),selectPerson:u=>y({kind:"notification",method:"selectPerson",params:{personId:u}}),setRootPerson:u=>y({kind:"notification",method:"requestRootPerson",params:{personId:u}}),setPluginState:u=>y({kind:"notification",method:"updatePluginState",params:{pluginState:u}}),setSettingsSchema:u=>y({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:u}}),reportFatalError:(u,p)=>y({kind:"notification",method:"fatalError",params:{message:u,stack:p}})}),k=null,L=!1,I=[],S=Promise.resolve(),m=async d=>{if(!o)try{switch(d.method){case"setRootPerson":{s&&(s={...s,rootPersonId:d.params.personId}),k&&t.onRootPersonChange&&await t.onRootPersonChange(d.params.personId,k);break}case"setSelectedPerson":{s&&(s={...s,selectedPersonId:d.params.personId}),k&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(d.params.personId,k);break}case"setSettings":{s&&(s={...s,settings:d.params.settings}),k&&t.onSettingsChange&&await t.onSettingsChange(d.params.settings,k);break}case"setLocale":{n(d.params.locale),s&&(s={...s,locale:d.params.locale}),k&&t.onLocaleChange&&await t.onLocaleChange(d.params.locale,k);break}case"setTheme":{s&&(s={...s,theme:d.params.theme}),k&&t.onThemeChange&&await t.onThemeChange(d.params.theme,k);break}}}catch(u){let p=u instanceof Error?u.message:String(u),v=u instanceof Error?u.stack:void 0;y({kind:"notification",method:"fatalError",params:{message:p,stack:v}})}},b=d=>{S=S.then(()=>m(d))},x=async d=>{if(o)return;let u=d.data;if(!(!u||typeof u!="object")){if(u.kind==="response"){let p=a.get(u.requestId);if(!p)return;a.delete(u.requestId),p.cleanupAbort?.();let v=u.payload;v.ok?p.resolve(v.result):p.reject(new j(v.error));return}if(u.kind==="request"&&u.method==="export"){if(!k||!t.onExport){w({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${u.params.format}" is not implemented`}}});return}let p=new AbortController;l.set(u.requestId,p);try{let v=p.signal;if(await new Promise(A=>{let P=()=>{v.removeEventListener("abort",P),A()};v.addEventListener("abort",P,{once:!0}),S.then(P)}),v.aborted)throw new DOMException("Export cancelled","AbortError");let D=await t.onExport(u.params.format,u.params.options,k,p.signal);if(p.signal.aborted){w({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let R=D.data instanceof ArrayBuffer?[D.data]:[];w({kind:"response",requestId:u.requestId,payload:{ok:!0,result:D}},R)}catch(v){if(p.signal.aborted||v instanceof DOMException&&v.name==="AbortError"){w({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let D=v instanceof Error?v.message:String(v),R=v instanceof j?{code:v.code,message:v.message,...v.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:D};w({kind:"response",requestId:u.requestId,payload:{ok:!1,error:R}})}finally{l.get(u.requestId)===p&&l.delete(u.requestId)}return}if(u.kind==="notification"){if(u.method==="cancelRequest"){let p=l.get(u.params.requestId);p&&(p.abort(),l.delete(u.params.requestId));return}if(u.method==="init"){try{n(u.params.locale),s=u.params,k=C(u.params);let p=await t.onInit(u.params,k);if(o)return;y({kind:"notification",method:"ready",params:p}),L=!0;let v=I.splice(0);for(let D of v)b(D)}catch(p){let v=p instanceof Error?p.message:String(p),D=p instanceof Error?p.stack:void 0;y({kind:"notification",method:"fatalError",params:{message:v,stack:D}})}return}L?b(u):I.push(u)}}},N=d=>{r||o||(r=d,r.onmessage=u=>{x(u)},r.start(),y({kind:"notification",method:"booted"}))};if(e?.port)N(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)N(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(N),h=d=>{if(d.source!==window.parent)return;let u=d.data;!u||u.type!=="oaks:bootstrap"||u.protocolVersion!=="1"||!d.ports?.[0]||(h&&(window.removeEventListener("message",h),h=null),N(d.ports[0]))},window.addEventListener("message",h);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(g=d=>{if(o||!r||d.defaultPrevented)return;let u=d.target;if(u){let A=u.tagName?.toUpperCase();if(A==="INPUT"||A==="TEXTAREA"||A==="SELECT"||u.isContentEditable||u.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let p=d.key==="Escape"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,v=d.key==="/"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,D=(d.key==="k"||d.key==="K")&&(d.metaKey||d.ctrlKey)&&!d.altKey,R=d.altKey&&!d.ctrlKey&&!d.metaKey&&(d.key==="1"||d.key==="2"||d.key==="3"||d.code==="Digit1"||d.code==="Digit2"||d.code==="Digit3");!p&&!v&&!D&&!R||(d.preventDefault(),y({kind:"notification",method:"hostShortcut",params:{key:d.key,...d.code?{code:d.code}:{},...d.ctrlKey?{ctrlKey:!0}:{},...d.metaKey?{metaKey:!0}:{},...d.altKey?{altKey:!0}:{},...d.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",g)),{destroy(){if(!o){if(o=!0,I.length=0,typeof window<"u"&&(h&&(window.removeEventListener("message",h),h=null),g&&(window.removeEventListener("keydown",g),g=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let d=window.__OAKS_PORT_CALLBACKS__.indexOf(N);d!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(d,1)}for(let[,d]of l)d.abort();l.clear();for(let[,d]of a)d.cleanupAbort?.(),d.reject(new j({code:"CANCELLED",message:"Plugin destroyed"}));a.clear();for(let d of c){Q.delete(d);try{URL.revokeObjectURL(d)}catch{}}if(c.clear(),r){try{r.close()}catch{}r=null}t.onDestroy?.()}}}}var qe={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Ve={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},Ze=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function ee(t){return t.replace(/[&<>"']/g,e=>qe[e]??e)}function G(t){return t.replace(Ze,"").replace(/[&<>"']/g,e=>Ve[e]??e)}function he(t,e){if(e){let n=document.getElementById(e);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=t,n}let r=document.createElement("style");return e&&(r.id=e),r.textContent=t,(document.head??document.documentElement).appendChild(r),r}function Le(t,e={}){let r=new Map,n=new Map,o=0,i=(s,a)=>{let l=a?.maxWidth??e.maxWidth??"",c=a?.maxHeight??e.maxHeight??"";return`${s}@${l}x${c}`};return{peek(s,a){return r.get(i(s,a))},async get(s,a){let l=a?.signal;if(l?.aborted)return null;let c=i(s,a);if(r.has(c))return r.get(c)??null;let h=n.get(c),g=h??{controller:new AbortController,subscribers:new Set},{controller:w,subscribers:y}=g,f=new Promise(L=>{let I=m=>{l?.removeEventListener("abort",S),y.delete(I),L(m)},S=()=>{I(null),y.size||(n.delete(c),w.abort())};y.add(I),l?.addEventListener("abort",S,{once:!0})});if(h)return f;n.set(c,g);let C=o;return(async()=>{let L=null;try{let I=await t.getMediaObjectUrl(s,{maxWidth:a?.maxWidth??e.maxWidth,maxHeight:a?.maxHeight??e.maxHeight,signal:w.signal});C!==o||w.signal.aborted?t.revokeMediaObjectUrl(I):(r.set(c,I),L=I)}catch(I){C===o&&!w.signal.aborted&&!K(I)&&r.set(c,null)}finally{n.get(c)===g&&n.delete(c);for(let I of y)I(L)}})(),f},clear(){o+=1;for(let s of r.values())s&&t.revokeMediaObjectUrl(s);r.clear();for(let{controller:s,subscribers:a}of n.values()){for(let l of a)l(null);s.abort()}n.clear()}}}function K(t){return!!(t instanceof j&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function $e(){let t=0,e=null,r=()=>{t+=1,e?.abort(),e=null},n=()=>{e?.abort();let o=++t,i=new AbortController;return e=i,{seq:o,signal:i.signal,isCurrent:()=>o===t&&!i.signal.aborted}};return{begin:n,cancel:r,async run(o){let i=n();try{let s=await o(i);return i.isCurrent()?s:void 0}catch(s){if(!i.isCurrent()||K(s))return;throw s}}}}function Pe(t){return new Promise((e,r)=>{let n=new FileReader;n.onload=()=>{typeof n.result=="string"?e(n.result):r(new Error("Failed to encode blob as data URL"))},n.onerror=()=>r(n.error??new Error("FileReader error")),n.readAsDataURL(t)})}function Xe(t){return new Promise((e,r)=>{let n=new Image;n.onload=()=>{let o=n.naturalWidth||n.width,i=n.naturalHeight||n.height;if(o<=0||i<=0){r(new Error("Image has zero dimensions"));return}let s=document.createElement("canvas");s.width=o,s.height=i;let a=s.getContext("2d");if(!a){r(new Error("Could not obtain 2D canvas context"));return}a.drawImage(n,0,0);try{e(s.toDataURL("image/png"))}catch(l){r(l instanceof Error?l:new Error(String(l)))}},n.onerror=()=>r(new Error("Failed to load blob image")),n.src=t})}async function Je(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=Ie(t);if(e)return Pe(e);if(typeof Image<"u"&&typeof document<"u")return Xe(t);let r=await fetch(t);if(!r.ok)throw new Error(`Failed to read blob URL (${r.status})`);return Pe(await r.blob())}async function Qe(t){let e=t.cloneNode(!0),r=new Map,n=s=>{let a=r.get(s);return a||(a=Je(s),r.set(s,a)),a},o=Array.from(e.querySelectorAll("image")),i=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...o.map(async s=>{let a=s.getAttribute("href")??s.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(a.startsWith("blob:"))try{let l=await n(a);s.setAttribute("href",l),s.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&s.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",l)}catch{}}),...i.map(async s=>{let a=s.getAttribute("src")??"";if(a.startsWith("blob:"))try{let l=await n(a);s.setAttribute("src",l)}catch{}})]),e}var et={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},tt={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function rt(t){let e=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",n=(t??e)==="dark"?tt:et,o=!t&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,i=[];for(let[s,a]of Object.entries(n)){let l=o?.getPropertyValue(s).trim();i.push(`${s}: ${l||a};`)}return`:root, svg {
  ${i.join(`
  `)}
}`}async function nt(t,e={}){let n=e.inlineBlobImages??!0?await Qe(t):t.cloneNode(!0);for(let i of e.stripSelectors??[])n.querySelectorAll(i).forEach(s=>s.remove());let o=[];if(e.resolveCssVariables&&o.push(rt(e.theme)),e.css&&o.push(e.css),o.length>0){let i=document.createElementNS("http://www.w3.org/2000/svg","style");i.textContent=o.join(`
`),n.insertBefore(i,n.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&n.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&n.setAttribute("height",String(Math.round(e.height))),n.getAttribute("xmlns")||n.setAttribute("xmlns","http://www.w3.org/2000/svg"),n.getAttribute("xmlns:xlink")||n.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(n)}function Ce(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let r=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!r)return;let n=Number(r[1]);return Number.isFinite(n)&&n>0?n:void 0}function ot(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let r=Ce(t.getAttribute("width")),n=Ce(t.getAttribute("height"));if(r!==void 0&&n!==void 0)return{width:r,height:n};let o=t.getBoundingClientRect();return{width:Math.max(1,Math.round(o.width||800)),height:Math.max(1,Math.round(o.height||600))}}async function st(t,e={}){let r=ot(t),n=e.width??r.width,o=e.height??r.height,i=e.scale??2;if(!Number.isFinite(n)||!Number.isFinite(o)||n<=0||o<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(i)||i<=0)throw new Error("SVG rasterization scale must be a positive finite number");let s=Math.max(1,Math.round(n)),a=Math.max(1,Math.round(o)),l=Math.max(.25,i),c=e.maxCanvasPixels??64e6;s*l*(a*l)>c&&(l=Math.sqrt(c/(s*a)));let g=await nt(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,resolveCssVariables:e.resolveCssVariables??!0,theme:e.theme,stripSelectors:e.stripSelectors,width:s,height:a}),w=new Blob([g],{type:"image/svg+xml;charset=utf-8"}),y=URL.createObjectURL(w);try{let f=await new Promise((L,I)=>{let S=new Image;S.onload=()=>L(S),S.onerror=()=>I(new Error("Failed to load serialized SVG into Image")),S.src=y}),C=document.createElement("canvas");C.width=Math.max(1,Math.round(s*l)),C.height=Math.max(1,Math.round(a*l));let k=C.getContext("2d");if(!k)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(k.fillStyle=e.backgroundColor,k.fillRect(0,0,C.width,C.height)),k.scale(l,l),k.drawImage(f,0,0,s,a),C}finally{URL.revokeObjectURL(y)}}async function Ae(t,e={}){let r=await st(t,e);return(await new Promise((o,i)=>{r.toBlob(s=>s?o(s):i(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var it=`:root {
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
`;function pe(t){let e=t==="dark"?"dark":"light";he(it,"oaks-theme-tokens"),document.documentElement.dataset.theme=e,document.documentElement.style.colorScheme=e}function ze(t,e){return t.scope?.truncated===!0?!0:t.scope?.truncated===!1?!1:!!(e&&e.isEager===!1&&t.complete===!1)}function Te(t){let e=globalThis;return typeof window>"u"||e.__vitest_worker__||e.process?.env?.VITEST?null:Me(t())}var H=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(e,r){this.sourcePartial||=ze(e,r)}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(e){let r=e==="pl";return[this.sourcePartial&&(r?"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.":"Source data may be incomplete."),this.clipped&&(r?"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.":"Profile limit reached. Results are partial."),this.missingRelatives&&(r?"Brakuje danych o krewnych.":"Some relatives could not be loaded.")].filter(Boolean).join(" ")}};function De(t,e){if(!e)return t;let r=t.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!r)throw new Error("Missing SVG dimensions");let n=Math.max(Number(r[1]),e.length*9+32),o=Number(r[2])+32;return t.replace(r[0],r[0].replace(/width="\d+" height="\d+"/,`width="${n}" height="${o}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${n} ${o}"`)).replace("</svg>",`<rect y="${o-32}" width="${n}" height="32" fill="#f1f5f9"/><text x="12" y="${o-11}" font-family="sans-serif" font-size="13" fill="#334155">${ee(e)}</text></svg>`)}function Re(t,e){let r=Number(t.getAttribute("width"))*e,n=Number(t.getAttribute("height"))*e;if(!(r>0&&n>0&&r<=16384&&n<=16384&&r*n<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var te=class{notice=document.createElement("div");promote=document.createElement("button");section;mount(e){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=e,this.section.prepend(this.notice,this.promote)}update(e,r,n,o){this.section.lang=e.lang,this.section.setAttribute("aria-label",e.title),this.notice.textContent=r,this.notice.hidden=!r,this.promote.hidden=!n||n===o,this.promote.textContent=e.lang==="pl"?"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105":"Show chart for this person"}destroy(){this.section?.remove()}};var re=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],ne=["January","February","March","April","May","June","July","August","September","October","November","December"];function M(t){return typeof t=="string"?t.trim():""}function ge(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function be(t){let e=M(t);if(!e||e.startsWith("0000"))return"unknown";let r=/^(\d{3,4})/.exec(e);if(!r)return"unknown";let n=Number.parseInt(r[1],10);return!Number.isFinite(n)||n<=0?"unknown":`${Math.floor(n/10)*10}s`}function Be(t){let e=M(t);return e||"0000-00-00"}function oe(t){if(!t)return;let e=Array.isArray(t)?t.map(n=>[String(n.Id??n.Name??""),n]):Object.entries(t);if(e.length===0)return;let r={};for(let[n,o]of e){if(!o||typeof o!="object")continue;let i=se(o,!1),s=i.Id>0?String(i.Id):n;s&&(r[s]=i)}return Object.keys(r).length>0?r:void 0}function se(t,e=!0){let r=ge(t.Id),n=M(t.Name)||(r>0?String(r):""),o=M(t.FirstName),i=M(t.MiddleName),s=M(t.RealName)||o,a=M(t.LastNameAtBirth),l=M(t.LastNameCurrent)||a,c=M(t.LongName),h=M(t.LongNamePrivate),g=M(t.ShortName),w=M(t.BirthName),y=M(t.BirthNamePrivate),C=[s||o,l||a].filter(Boolean).join(" ").trim(),k=[M(t.Prefix),o||s,i,a&&l&&a!==l?`(${a}) ${l}`:l||a,M(t.Suffix)].filter(Boolean).join(" ").trim(),L=[o||s,i,a].filter(Boolean).join(" ").trim(),I=c||k||h||C||n||"Unknown",S=h||I,m=g||C||S||I||n||"Unknown",b=w||L||m,x=y||b,N=Be(t.BirthDate),d=Be(t.DeathDate),u=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},p={BirthDate:u.BirthDate??(N!=="0000-00-00"?"certain":""),DeathDate:u.DeathDate??(d!=="0000-00-00"?"certain":""),...u},v=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,D=typeof t.IsLiving=="number"?t.IsLiving:d!=="0000-00-00"?0:1,R=M(t.marriage_date)||void 0,A=M(t.marriage_location)||void 0,P=M(t.marriage_end_date)||void 0,{Parents:T,Spouses:$,Children:E,Siblings:F,...z}=t,O={...z,Id:r,Name:n,ShortName:m,BirthName:b,BirthNamePrivate:x,LongName:I,LongNamePrivate:S,RealName:s,FirstName:o,MiddleName:i,LastNameAtBirth:a,LastNameCurrent:l,Gender:M(t.Gender),BirthDate:N,DeathDate:d,BirthDateDecade:M(t.BirthDateDecade)||be(N),DeathDateDecade:M(t.DeathDateDecade)||be(d),BirthLocation:M(t.BirthLocation),DeathLocation:M(t.DeathLocation),Father:ge(t.Father),Mother:ge(t.Mother),IsLiving:D,Privacy:v,DataStatus:p,...R?{marriage_date:R}:{},...A?{marriage_location:A}:{},...P?{marriage_end_date:P}:{}};if(e){let B=oe(T),J=oe($),Y=oe(E),U=oe(F);B&&(O.Parents=B),J&&(O.Spouses=J),Y&&(O.Children=Y),U&&(O.Siblings=U)}return O}function ie(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,DataStatus:{...t.DataStatus,...e.DataStatus,BirthDate:e.BirthDate==="0000-00-00"?t.DataStatus.BirthDate:e.DataStatus.BirthDate,DeathDate:e.DeathDate==="0000-00-00"?t.DataStatus.DeathDate:e.DataStatus.DeathDate},BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function ye(t,e,r={}){if(!t)return r.returnUnknown??"[unknown]";let n=M(t[e]),o=`${e}Decade`,i=M(t[o]),s=r.returnUnknown??"[unknown]";if(!n||n==="0000-00-00")return i&&i!=="unknown"?i:s;let a=n.split("-"),l=Number.parseInt(a[0]??"0",10),c=Number.parseInt(a[1]??"0",10),h=Number.parseInt(a[2]??"0",10);if(!Number.isFinite(l)||l<=0)return i&&i!=="unknown"?i:s;let g=r.formatString??"D MMM YYYY",w=Number.isFinite(c)&&c>=1&&c<=12,y=w&&Number.isFinite(h)&&h>=1&&h<=31,f;if(g==="YYYY")f=String(l);else if(g==="YYYY-MM-DD"){let C=w?String(c).padStart(2,"0"):"00",k=y?String(h).padStart(2,"0"):"00";f=`${String(l).padStart(4,"0")}-${C}-${k}`}else g==="MMMM D, YYYY"?y?f=`${ne[c-1]} ${h}, ${l}`:w?f=`${ne[c-1]} ${l}`:f=String(l):g==="MMM D, YYYY"?y?f=`${re[c-1]} ${h}, ${l}`:w?f=`${re[c-1]} ${l}`:f=String(l):g==="D MMMM YYYY"?y?f=`${h} ${ne[c-1]} ${l}`:w?f=`${ne[c-1]} ${l}`:f=String(l):y?f=`${h} ${re[c-1]} ${l}`:w?f=`${re[c-1]} ${l}`:f=String(l);if(r.withCertainty!==!1){let C=t.DataStatus?.[e],k=at(C,r.statusFormat??"abbreviations");if(k)return`${k} ${f}`}return f}function at(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function we(t,e={}){if(!t)return"Unknown";let r=[],n=M(t.Prefix),o=M(t.FirstName)||M(t.RealName),i=M(t.MiddleName),s=e.noNicknames?"":M(t.Nicknames),a=M(t.LastNameAtBirth),l=M(t.LastNameCurrent),c=M(t.Suffix);return n&&r.push(n),o&&r.push(o),i&&r.push(i),s&&r.push(`"${s}"`),a&&l&&a!==l?r.push(`(${a}) ${l}`):(l||a)&&r.push(l||a),c&&r.push(c),r.join(" ").trim()||M(t.LongNamePrivate)||M(t.LongName)||M(t.ShortName)||M(t.Name)||"Unknown"}var q=class extends Error{constructor(e){super(e),this.name="ViewError"}},le=class{close(){}},V=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function ae(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function _(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var ce=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,r={}){this.ctx=e,this.callbacks=r,this.mediaCache=Le(e),this.WikiTreeAPI={Person:V,getPerson:(n,o,i,s)=>this.getPerson(n,o,i,s),getPeople:(n,o,i,s)=>this.getPeople(n,o,i,s),getAncestors:(n,o,i,s)=>this.getAncestors(n,o,i,s),getRelatives:(n,o,i,s)=>this.getRelatives(n,o,i,s),postToAPI:(n,o)=>this.postToAPI(n,o),cookie:(n,o)=>this.cookie(n,o)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:n=>this.callbacks.onStatus?.("notice",n),showWarning:n=>this.callbacks.onStatus?.("warning",n),showError:n=>this.callbacks.onStatus?.("error",n),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:n=>{this.infoPanelHtml=n,this.callbacks.onInfoPanel?.(n,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:n=>{let o=this.resolveToOaksId(n);o&&(this.ctx.setRootPerson(o),this.callbacks.onNavigatePerson?.(o))},selectPerson:n=>{let o=this.resolveToOaksId(n);o&&(this.ctx.selectPerson(o),this.callbacks.onSelectPerson?.(o))}}}resolveToOaksId(e){if(e==null)return null;let r=String(e).trim();if(!r)return null;if(this.peopleByOaksId.has(r))return r;if(/^\d+$/.test(r)){let n=Number.parseInt(r,10),o=this.numericIdToOaksId.get(n);if(o)return o}return r}resolveToNumericId(e){if(e==null)return null;let r=String(e).trim();if(!r)return null;let n=this.oaksIdToNumericId.get(r);if(n!==void 0)return n;if(/^\d+$/.test(r)){let o=Number.parseInt(r,10);if(this.peopleByNumericId.has(o))return o}return null}getCachedPerson(e){let r=String(e).trim();if(r){if(this.peopleByOaksId.has(r))return this.peopleByOaksId.get(r);if(/^\d+$/.test(r))return this.peopleByNumericId.get(Number.parseInt(r,10))}}async getPhotoBlobUrl(e,r=128,n=128){let o=typeof e=="object"?e:this.getCachedPerson(e);if(!o)return null;let i=this.mediaIndex.get(o.Name)??(typeof o.Photo=="string"&&o.Photo?o.Photo:void 0);return i?this.mediaCache.get(i,{maxWidth:r,maxHeight:n}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let r={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:le,ViewError:q,wtDate:ye,wtCompleteName:we},n={};for(let o of Object.keys(r))n[o]=e[o],e[o]=r[o];this.savedGlobals=n,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,r]of Object.entries(this.savedGlobals))r===void 0?delete this.installedTarget[e]:this.installedTarget[e]=r;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e,r,n){_(r);let o=this.oaksIdToNumericId.get(e);if(o!==void 0)return String(o);let i=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:r});_(r),n?.observe(i,this.ctx.init?.sourceInfo),this.ingestData(i.data);let s=this.oaksIdToNumericId.get(e);return s!==void 0?String(s):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[n,o]of Object.entries(e.mediaIndex))n&&o&&this.mediaIndex.set(n,o);let r=[];for(let n of e.people??[]){let o=se(n,!0),i=this.storePerson(o);r.push(i);for(let s of[o.Parents,o.Spouses,o.Children,o.Siblings])if(s)for(let a of Object.values(s))this.storePerson(a)}return r}storePerson(e){let r=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),n=ie(r,e);return n.Id>0&&(this.peopleByNumericId.set(n.Id,n),n.Name&&(this.numericIdToOaksId.set(n.Id,n.Name),this.oaksIdToNumericId.set(n.Name,n.Id))),n.Name&&this.peopleByOaksId.set(n.Name,n),n}async getPerson(e,r,n,o,i){_(i);let s=this.resolveToOaksId(r);if(!s)return null;let a=await this.ctx.getPeople({ids:[s],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:i});_(i),this.ingestData(a.data);let l=this.getCachedPerson(r)??this.getCachedPerson(s);return l?new V(l):null}async getScopedPeople(e,r,n,o={}){let i=o.scope??new H,[,s,a]=await this.getPeople(e,r,n,{...o,scope:i});return{people:a,byKey:s,scope:i}}async getPeople(e,r,n,o={}){let{signal:i}=o;_(i);let s=ae(r);if(s.length===0)return["",{},{}];let a=s.map(m=>({rawKey:m,oaksId:this.resolveToOaksId(m)??m})),l=typeof o.ancestors=="number"&&o.ancestors>0?Math.trunc(o.ancestors):0,c=typeof o.descendants=="number"&&o.descendants>0?Math.trunc(o.descendants):0,h=typeof o.nuclear=="number"&&o.nuclear>0?Math.trunc(o.nuclear):0,g=typeof o.limit=="number"&&o.limit>0?Math.trunc(o.limit):1e3,w=new Map,y=m=>{for(let b of m){let x=b.Id>0?String(b.Id):b.Name;if(!x)continue;let N=w.get(x);w.set(x,ie(N,b))}},f=[];if(l>0)for(let{oaksId:m}of a)f.push(this.ctx.getAncestors({personId:m,generations:l},{signal:i}).then(b=>{_(i),o.scope?.observe(b,this.ctx.init?.sourceInfo);let x=this.ingestData(b.data);y(x)}));if(c>0)for(let{oaksId:m}of a)f.push(this.ctx.getDescendants({personId:m,generations:c},{signal:i}).then(b=>{_(i),o.scope?.observe(b,this.ctx.init?.sourceInfo);let x=this.ingestData(b.data);y(x)}));if(h>0||l===0&&c===0){let m=[...new Set(a.map(b=>b.oaksId))];f.push(this.ctx.getPeople({ids:m,depth:h,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:i}).then(b=>{_(i),o.scope?.observe(b,this.ctx.init?.sourceInfo);let x=this.ingestData(b.data);y(x)}))}await Promise.all(f),_(i),o.scope&&w.size>g&&(o.scope.clipped=!0);let C=new Set(a.map(m=>m.oaksId)),k=[...w].sort(([,m],[,b])=>Number(C.has(b.Name))-Number(C.has(m.Name))),L={},I=0;for(let[m,b]of k){if(I>=g)break;L[m]=b,I++}let S={};for(let{rawKey:m,oaksId:b}of a){let x=this.getCachedPerson(m)??this.getCachedPerson(b);x&&w.has(x.Id?String(x.Id):x.Name)?S[m]={Id:x.Id,Name:x.Name,status:""}:S[m]={status:"Not found"}}return["",S,L]}async getAncestors(e,r,n=5,o,i){_(i);let s=this.resolveToOaksId(r);if(!s)return[];let a=await this.ctx.getAncestors({personId:s,generations:Math.max(0,Math.trunc(n))},{signal:i});return _(i),this.ingestData(a.data)}async getRelatives(e,r,n,o={}){let{signal:i}=o;_(i);let s=ae(r);if(s.length===0)return[];let a=s.map(g=>this.resolveToOaksId(g)??g),l=o.getParents!==void 0||o.getChildren!==void 0||o.getSiblings!==void 0||o.getSpouses!==void 0,c=await this.ctx.getPeople({ids:a,depth:0,includeParents:l?!!o.getParents:!0,includeChildren:l?!!o.getChildren:!0,includeSiblings:l?!!o.getSiblings:!0,includeSpouses:l?!!o.getSpouses:!0},{signal:i});_(i),this.ingestData(c.data);let h=[];for(let g=0;g<s.length;g++){let w=this.getCachedPerson(s[g])??this.getCachedPerson(a[g]);w&&h.push({key:s[g],person:w})}return h}async postToAPI(e,r){_(r);let n=e.appId??"OAKS",o=e.action;switch(o){case"getPerson":case"getProfile":{let i=e.key??ae(e.keys)[0];if(i==null)return[{status:"Missing key"}];let s=await this.getPerson(n,i,e.fields,void 0,r);return _(r),s?[{status:"",user_name:s.getName(),person:s._data,profile:s._data}]:[{status:"Not found",user_name:String(i)}]}case"getPeople":{let[i,s,a]=await this.getPeople(n,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:r,ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return _(r),[{status:i,resultByKey:s,people:a}]}case"getAncestors":{let i=e.key??ae(e.keys)[0];if(i==null)return[{status:"Missing key",ancestors:[]}];let s=await this.getAncestors(n,i,e.depth??5,e.fields,r);return _(r),[{status:"",ancestors:s}]}case"getRelatives":{let i=await this.getRelatives(n,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:r,getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return _(r),[{status:"",items:i}]}default:throw new q(`WikiTree API action "${o}" is not available in offline OAKS mode.`)}}cookie(e,r){return e===void 0?Object.fromEntries(this.cookieJar.entries()):r===void 0?this.cookieJar.get(e)??null:r===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(r)),String(r))}};function ke(t,e){return new ce(t,e)}function Z(t){let e=t?.BirthDate;if(!e||e.startsWith("0000"))return Number.MAX_SAFE_INTEGER;let r=Number.parseInt(e,10);return Number.isFinite(r)&&r>0?r:Number.MAX_SAFE_INTEGER}function X(t){let e=Z(t),r=e!==Number.MAX_SAFE_INTEGER?String(e):"",n=t?.DeathDate,o=n&&!n.startsWith("0000")?Number.parseInt(n,10):NaN,i=Number.isFinite(o)&&o>0?String(o):"";return r&&i?`${r}\u2013${i}`:r?`${r}\u2013`:i?`\u2013${i}`:""}function W(t,e){let r=t.get(String(e));return r?.ShortName||r?.LongNamePrivate||r?.Name||`Profile ${e}`}function Oe(t){let e=t?.marriage_date;return e&&e!=="0000-00-00"?e:"9999"}function de(t){if(!t?.Spouses)return[];let e=[];for(let[r,n]of Object.entries(t.Spouses)){let o=n?.Id!=null&&n.Id>0?n.Id:r;o==null||String(o)===String(t.Id)||e.push({id:String(o),person:typeof n=="object"?n:null})}return e.sort((r,n)=>Oe(r.person).localeCompare(Oe(n.person)))}function lt(t,e){return[...t.values()].filter(r=>String(r.Id)!==e&&(String(r.Father||"")===e||String(r.Mother||"")===e)).sort((r,n)=>Z(r)-Z(n)||W(t,String(r.Id)).localeCompare(W(t,String(n.Id)),void 0,{sensitivity:"base"}))}function ct(t,e,r){let n=new Map;for(let{id:i,person:s}of de(e)){let a=t.get(i)??s;a&&n.set(i,a)}let o=String(e.Id);for(let i of r){if(String(i.Father||"")!==o&&String(i.Mother||"")!==o)continue;let s=String(i.Father||"")===o?String(i.Mother||""):String(i.Father||"");if(s&&s!=="0"&&s!==o&&!n.has(s)){let a=t.get(s);a&&n.set(s,a)}}return[...n.values()]}function dt(t,e,r,n){let o=String(e.Id),i=new Map(de(e).map(l=>[l.id,t.get(l.id)??l.person])),s=r.filter(l=>String(l.Father||"")===o||String(l.Mother||"")===o);for(let l of s){let c=String(l.Father||"")===o?String(l.Mother||""):String(l.Father||"");c&&c!=="0"&&!i.has(c)&&i.set(c,t.get(c)??null)}return s.some(l=>{let c=String(l.Father||"")===o?String(l.Mother||""):String(l.Father||"");return!c||c==="0"})&&i.set("",null),[...i].map(([l,c])=>({spouseId:l,spouse:c,children:s.filter(h=>{if(!n.has(String(h.Id)))return!1;let g=String(h.Father||"")===o?String(h.Mother||""):String(h.Father||"");return l===(g&&g!=="0"?g:"")})}))}function xe(t,e,r,n){let o=[],i=new Set([e]),s=t.get(e),a=s?[s]:[];for(;a.length&&o.length<r&&(o.push(a),!(o.length>=r));){let m=[];for(let b of a)for(let x of lt(t,String(b.Id))){let N=String(x.Id);i.has(N)||(i.add(N),m.push(x))}m.sort((b,x)=>Z(b)-Z(x)||W(t,String(b.Id)).localeCompare(W(t,String(x.Id)),void 0,{sensitivity:"base"})),a=m}let l=o.map((m,b)=>[b+1,m]),c=[],h=new Map,g=new Map,w=new Map,y=1;for(let[m,b]of l){c.push({type:"generation",generationNumber:m,people:b});let x=[],N=l[m]?.[1]??[];for(let d of b){let u=String(d.Id);h.set(u,y),x.push({person:d,isSpouse:!1,row:y++});for(let p of ct(t,d,N))x.push({person:p,isSpouse:!0,row:y}),w.set(`${d.Id}|${p.Id}`,y),y++}if(g.set(m,x),m<l.length){let d=new Set(N.map(u=>String(u.Id)));for(let u of b)for(let p of dt(t,u,N,d).filter(v=>v.children.length>0))c.push({type:"family",generationNumber:m,person:u,spouseId:p.spouseId,spouse:(p.spouseId?t.get(p.spouseId):null)??p.spouse,children:p.children})}}let f=new Map,C=new Map,k=new Map,L=new Map;c.forEach((m,b)=>{m.type==="generation"&&L.set(m.generationNumber,b)});let I=(m,b,...x)=>{let N=`${m},${b}`,d=f.get(N);d||(d={col:m,row:b,sides:new Set},f.set(N,d));for(let u of x)d.sides.add(u)},S=(m,b,x)=>{let N=`${m},${b}`,d=f.get(N);d||(d={col:m,row:b,sides:new Set},f.set(N,d)),d.kind=x.kind,d.personId=x.personId,d.label=x.label};return c.forEach((m,b)=>{if(m.type!=="family")return;let x=String(m.person.Id),N=h.get(x),d=L.get(m.generationNumber+1);if(N==null||d==null)return;let u=m.children.map(E=>h.get(String(E.Id))).filter(E=>E!=null);if(u.length===0)return;let p=Math.max(...u),v=L.get(m.generationNumber)??0;for(let E=v+1;E<b;E++)I(E,N,"bottom");let D=w.get(`${m.person.Id}|${m.spouseId}`),R=g.get(m.generationNumber+1)??[],A=Math.max(p,R.length?R[R.length-1].row:p);for(let E=N;E<=A;E++)I(b,E,"right");let P=W(t,x),T=m.spouse?.ShortName||n.unknownSpouse;S(b,N,{kind:"parent",personId:x,label:`${P} & ${T}`}),D!=null&&S(b,D,{kind:"spouse",label:`${m.spouse?.ShortName||n.spouseLabel}`});let $=C.get(x);$||($={keys:new Set,personIds:new Set},C.set(x,$));for(let E=N;E<=p;E++)$.keys.add(`${b},${E}`);for(let E=v+1;E<b;E++)$.keys.add(`${E},${N}`);for(let E=0;E<m.children.length;E++){let F=m.children[E],z=h.get(String(F.Id));if(z==null)continue;let O=new Set;for(let B=v+1;B<b;B++)O.add(`${B},${N}`);for(let B=N;B<=z;B++)O.add(`${b},${B}`);for(let B=b;B<d;B++)$.keys.add(`${B},${z}`),O.add(`${B},${z}`),I(B,z,"bottom");$.personIds.add(String(F.Id)),k.set(String(F.Id),{parentId:x,keys:O}),S(b,z,{kind:"child",label:`${W(t,String(F.Id))}`})}}),{rootId:e,generations:l,columns:c,rowCount:Math.max(0,y-1),rowsByGeneration:g,connectors:f,highlights:C,parentLinks:k,generationColumnIndex:L}}function ut(t,e,r){let n=r.theme==="dark",o=r.backgroundColor??(n?"#0f172a":"#ffffff"),i=n?"#1e293b":"#f8fafc",s=n?"#1e293b":"#f1f5f9",a=n?"#475569":"#334155",l=n?"#334155":"#cbd5e1",c=n?"#e2e8f0":"#0f172a",h=n?"#f1f5f9":"#0f172a",g=n?"#94a3b8":"#475569",w=n?"#60a5fa":"#2563eb",y=n?"#f472b6":"#db2777",f=r.compact?22:26,C=28,k=36,L=16,I=24,S=t.columns.map(P=>{if(P.type==="family")return I;let T=t.rowsByGeneration.get(P.generationNumber)??[],$=12;for(let E of T){let F=W(e,String(E.person.Id)),z=r.showYears?X(E.person):"",O=F.length+(z?z.length+3:0)+(E.isSpouse?3:0);O>$&&($=O)}return Math.min(380,Math.max(145,Math.round($*7.2+36)))}),m=[],b=L;for(let P of S)m.push(b),b+=P;let x=Math.max(400,b+L),N=L+k,d=N+C,u=Math.max(160,d+t.rowCount*f+L),p=W(e,t.rootId),v=r.title||`${r.messages.title} \u2014 ${p}`,D=r.messages.statusSummary(t.generations.length,e.size),R=[];t.columns.forEach((P,T)=>{if(P.type!=="generation")return;let $=m[T],E=S[T];R.push(`<clipPath id="lm-col-${T}"><rect x="${$+2}" y="${N}" width="${Math.max(10,E-6)}" height="${u-N}"/></clipPath>`)});let A=[`<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="${u}" viewBox="0 0 ${x} ${u}">`,`<defs>${R.join("")}</defs>`,`<rect width="100%" height="100%" fill="${o}"/>`,`<text x="${L}" y="${L+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="14" font-weight="700" fill="${h}">${G(v)}</text>`,`<text x="${x-L}" y="${L+18}" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" fill="${g}">${G(D)}</text>`];t.columns.forEach((P,T)=>{let $=m[T],E=S[T];A.push(`<rect x="${$}" y="${N}" width="${E}" height="${C}" fill="${s}" stroke="${l}" stroke-width="1"/>`),P.type==="generation"&&A.push(`<text x="${$+8}" y="${N+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="600" fill="${g}">${G(r.messages.generationHeader(P.generationNumber))}</text>`)}),t.columns.forEach((P,T)=>{if(P.type!=="generation")return;let $=m[T],E=S[T],F=t.rowsByGeneration.get(P.generationNumber)??[];for(let z of F){let O=d+(z.row-1)*f,B=String(z.person.Id)===t.rootId&&!z.isSpouse,J=B?n?"#1e3a5f":"#eff6ff":i;A.push(`<rect x="${$}" y="${O}" width="${E}" height="${f}" fill="${J}" stroke="${a}" stroke-width="1"/>`);let Y=z.isSpouse?16:6,U=z.person.Gender,He=U==="Male"?w:U==="Female"?y:g,Ge=U==="Male"?"\u2642":U==="Female"?"\u2640":"?",Ee=W(e,String(z.person.Id)),Ne=r.showYears?X(z.person):"",Ye=Ne?`${Ee} (${Ne})`:Ee;A.push(`<g clip-path="url(#lm-col-${T})"><text x="${$+Y}" y="${O+f/2+4}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${He}">${Ge}</text><text x="${$+Y+15}" y="${O+f/2+4}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="${B?"700":"400"}" fill="${h}">${G(Ye)}</text></g>`)}});for(let P of t.connectors.values()){let T=m[P.col],$=S[P.col];if(T==null||$==null)continue;let E=d+(P.row-1)*f;A.push(`<rect x="${T}" y="${E}" width="${$}" height="${f}" fill="none" stroke="${l}" stroke-width="0.75"/>`),P.sides.has("right")&&A.push(`<line x1="${T+$}" y1="${E}" x2="${T+$}" y2="${E+f}" stroke="${c}" stroke-width="1.5"/>`),P.sides.has("bottom")&&A.push(`<line x1="${T}" y1="${E+f}" x2="${T+$}" y2="${E+f}" stroke="${c}" stroke-width="1.5"/>`);let F=T+$/2,z=E+f/2;P.kind==="parent"?A.push(`<polygon aria-label="${G(P.label??"")}" points="${F},${z-4.5} ${F+4.5},${z} ${F},${z+4.5} ${F-4.5},${z}" fill="${c}"/>`):P.kind==="spouse"?A.push(`<circle cx="${F}" cy="${z}" r="4.2" fill="${c}"/>`):P.kind==="child"&&A.push(`<text x="${F}" y="${z+4}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="11" fill="${c}">\u2605</text>`)}return A.push("</svg>"),A.join("")}async function _e(t,e,r){let n=e==="print-html"?"light":t.theme,o=typeof r?.backgroundColor=="string"?r.backgroundColor:e==="print-html"?"#ffffff":n==="dark"?"#0f172a":"#ffffff",i=ut(t.layout,t.people,{theme:n,showYears:t.showYears,compact:t.compact,messages:t.messages,title:typeof r?.title=="string"?r.title:void 0,backgroundColor:o}),s=De(i,t.notice),a=(t.rootOaksId||"lineage-matrix").replace(/[^a-zA-Z0-9_-]+/g,"_");if(e==="svg")return{mimeType:"image/svg+xml",data:s,filename:`${a}-lineage-matrix.svg`};if(e==="png"){let c=new DOMParser().parseFromString(s,"image/svg+xml").documentElement,h=typeof r?.scale=="number"&&Number.isFinite(r.scale)&&r.scale>0?r.scale:2;return Re(c,h),{mimeType:"image/png",data:await Ae(c,{scale:h,backgroundColor:o,inlineBlobImages:!1}),filename:`${a}-lineage-matrix.png`}}if(e==="print-html"){let l=t.rootNumericId?W(t.people,t.rootNumericId):t.messages.title;return{mimeType:"text/html",data:`<!DOCTYPE html>
<html lang="${t.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${ee(`${t.messages.title} \u2014 ${l}`)}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; }
  </style>
</head>
<body>
  ${s}
</body>
</html>`,filename:`${a}-lineage-matrix.html`}}throw new Error(`Unsupported export format: ${e}`)}function Fe(t,e,r,n){if(t===1)return e;let o=t%10,i=t%100;return o>=2&&o<=4&&(i<12||i>14)?r:n}var mt={lang:"en",title:"Lineage Matrix",loading:"Loading family matrix\u2026",loadingGenerations:t=>`Loading ${t} generations\u2026`,statusSummary:(t,e)=>`${t} ${t===1?"generation":"generations"} \xB7 ${e} ${e===1?"person":"people"}`,emptyNoRoot:"Select a person to display their Lineage Matrix.",emptyLoadError:t=>`Unable to load family data for profile ${t}.`,warningSpouses:"Some spouse profiles could not be loaded.",noDescendantsHint:"No descendants recorded for this person.",jumpToFather:t=>`\u2191 Father: ${t}`,jumpToMother:t=>`\u2191 Mother: ${t}`,makeRootTitle:"Make this person the starting point",focusPersonTitle:"Set as root person",unknownSpouse:"an unknown co-parent",spouseLabel:"Spouse",genderMale:"Male",genderFemale:"Female",genderUnknown:"Gender not specified",legendParent:"Parent",legendSpouse:"Spouse",legendChild:"Child",zoomIn:"Zoom in",zoomOut:"Zoom out",zoomFit:"Fit to view",zoomReset:"Reset zoom",generationHeader:t=>`Gen ${t}`},ft={lang:"pl",title:"Macierz potomk\xF3w",loading:"Wczytywanie macierzy rodziny\u2026",loadingGenerations:t=>`Wczytywanie ${t} pokole\u0144\u2026`,statusSummary:(t,e)=>`${t} ${Fe(t,"pokolenie","pokolenia","pokole\u0144")} \xB7 ${e} ${Fe(e,"osoba","osoby","os\xF3b")}`,emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 macierz potomk\xF3w.",emptyLoadError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 danych rodziny dla profilu ${t}.`,warningSpouses:"Nie uda\u0142o si\u0119 wczyta\u0107 cz\u0119\u015Bci profili ma\u0142\u017Conk\xF3w.",noDescendantsHint:"Brak zapisanych potomk\xF3w dla tej osoby.",jumpToFather:t=>`\u2191 Ojciec: ${t}`,jumpToMother:t=>`\u2191 Matka: ${t}`,makeRootTitle:"Ustaw t\u0119 osob\u0119 jako punkt pocz\u0105tkowy",focusPersonTitle:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",unknownSpouse:"nieznany drugi rodzic",spouseLabel:"Ma\u0142\u017Conek",genderMale:"M\u0119\u017Cczyzna",genderFemale:"Kobieta",genderUnknown:"Nieznana p\u0142e\u0107",legendParent:"Rodzic",legendSpouse:"Ma\u0142\u017Conek",legendChild:"Dziecko",zoomIn:"Powi\u0119ksz",zoomOut:"Pomniejsz",zoomFit:"Dopasuj widok",zoomReset:"Resetuj powi\u0119kszenie",generationHeader:t=>`Pok. ${t}`};function ve(t){return(t??"en").toLowerCase().startsWith("pl")?ft:mt}function ue(t){let e=t.toLowerCase().startsWith("pl");return{sections:[{id:"matrix",title:e?"Macierz potomk\xF3w":"Lineage Matrix",fields:[{key:"generations",type:"number",label:e?"Liczba pokole\u0144":"Generations",description:e?"Liczba pokole\u0144 potomk\xF3w w macierzy (2\u201310).":"Number of descendant generations to include in the matrix (2\u201310).",default:5,min:2,max:10,step:1},{key:"showYears",type:"boolean",label:e?"Poka\u017C lata \u017Cycia":"Show life years",description:e?"Wy\u015Bwietla lata urodzenia i \u015Bmierci obok nazwiska.":"Display compact birth\u2013death years next to each person.",default:!0},{key:"compact",type:"boolean",label:e?"Tryb kompaktowy":"Compact rows",description:e?"Mniejsza wysoko\u015B\u0107 wierszy dla rozbudowanych drzew.":"Use denser row height for large multi-generation trees.",default:!1}]}]}}function Se(t){let e=Number(t?.generations??5);return{generations:Number.isInteger(e)&&e>=2&&e<=10?e:5,showYears:t?.showYears!==!1,compact:t?.compact===!0}}var We=`/* WikiTree Lineage Matrix \u2014 OAKS v1 Plugin Styles */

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
  --lm-selected-bg: #dbeafe;
  --lm-selected-ring: var(--oaks-accent);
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
  --lm-selected-bg: #1d4ed8;
  --lm-selected-ring: var(--oaks-accent);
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
  color: inherit;
  background: transparent;
  border: none;
  cursor: pointer;
}
`;var je="LineageMatrix",Ue=["Id","Name","Derived.ShortName","FirstName","LastNameAtBirth","Gender","BirthDate","DeathDate","Father","Mother","Parents","Spouses"],pt=.5,gt=2,me=.15;function bt(t,e){let r=document.createElement("span");if(t==="Male"){r.className="lm-gender is-male",r.setAttribute("role","img"),r.setAttribute("aria-label",e.genderMale),r.title=e.genderMale;let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("width","13"),n.setAttribute("height","13"),n.setAttribute("viewBox","0 0 16 16"),n.setAttribute("fill","none"),n.setAttribute("stroke","currentColor"),n.setAttribute("stroke-width","1.8"),n.setAttribute("stroke-linecap","round"),n.setAttribute("stroke-linejoin","round");let o=document.createElementNS("http://www.w3.org/2000/svg","circle");o.setAttribute("cx","6.5"),o.setAttribute("cy","9.5"),o.setAttribute("r","4");let i=document.createElementNS("http://www.w3.org/2000/svg","path");return i.setAttribute("d","M9.5 6.5L14 2M10.5 2H14V5.5"),n.append(o,i),r.append(n),r}if(t==="Female"){r.className="lm-gender is-female",r.setAttribute("role","img"),r.setAttribute("aria-label",e.genderFemale),r.title=e.genderFemale;let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("width","13"),n.setAttribute("height","13"),n.setAttribute("viewBox","0 0 16 16"),n.setAttribute("fill","none"),n.setAttribute("stroke","currentColor"),n.setAttribute("stroke-width","1.8"),n.setAttribute("stroke-linecap","round"),n.setAttribute("stroke-linejoin","round");let o=document.createElementNS("http://www.w3.org/2000/svg","circle");o.setAttribute("cx","8"),o.setAttribute("cy","6"),o.setAttribute("r","4");let i=document.createElementNS("http://www.w3.org/2000/svg","path");return i.setAttribute("d","M8 10V15M5.5 12.5H10.5"),n.append(o,i),r.append(n),r}return r.className="lm-gender is-unknown",r.setAttribute("role","img"),r.setAttribute("aria-label",e.genderUnknown),r.title=e.genderUnknown,r.textContent="?",r}var fe=class{ctx;bridge;scope=new H;chrome=new te;style;get notice(){return this.scope.notice(this.messages.lang)}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=$e();rootEl;statusEl;legendEl;bannerEl;parentBarEl;scrollerEl;zoomSizerEl;zoomStageEl;emptyEl;zoomLabelEl;resizeObserver;userAdjustedZoom=!1;settings;theme;messages;currentRootOaksId;currentRootNumericId=null;selectedOaksId;people=new Map;layout=null;zoom=1;destroyed=!1;isDragging=!1;didDrag=!1;dragStartX=0;dragStartY=0;dragScrollLeft=0;dragScrollTop=0;constructor(e,r){this.ctx=r,this.settings=Se(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=ve(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=ke(r,{onStatus:(n,o)=>this.showBanner(n,o),onClearStatus:()=>this.clearBanner()})}mount(){this.style=he(We,"lineage-matrix-oaks-styles"),pe(this.theme),this.buildShell(),this.chrome.mount(()=>{this.selectedOaksId&&this.ctx.setRootPerson(this.selectedOaksId)}),this.refreshChrome(),this.bindInteractions(),this.resizeObserver=new ResizeObserver(([e])=>{!this.destroyed&&!this.userAdjustedZoom&&e&&e.contentRect.width>0&&e.contentRect.height>0&&this.fitZoomToViewport()}),this.resizeObserver.observe(this.scrollerEl),this.applySettingsToDom(),this.loadRoot(this.currentRootOaksId)}async setRoot(e){this.currentRootOaksId=e,await this.loadRoot(e)}setSelected(e){this.selectedOaksId=e,this.refreshChrome(),this.syncSelectedClasses()}async updateSettings(e){let r=this.settings.generations;this.settings=Se(e),this.applySettingsToDom(),this.settings.generations!==r?await this.loadRoot(this.currentRootOaksId):this.layout&&this.renderMatrix()}setTheme(e){this.theme=e==="dark"?"dark":"light",pe(this.theme)}setLocale(e){this.messages=ve(e),this.refreshChrome(),this.ctx.setSettingsSchema(ue(e)),this.refreshLocalizedChrome(),this.layout&&this.currentRootNumericId?(this.layout=xe(this.people,this.currentRootNumericId,this.settings.generations,this.messages),this.renderMatrix(),this.renderParentJumpBar(this.people.get(this.currentRootNumericId))):this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,r){if(!this.layout||this.people.size===0)throw new Error("No Lineage Matrix data available to export.");return _e({layout:this.layout,people:this.people,rootOaksId:this.currentRootOaksId,notice:this.notice,rootNumericId:this.currentRootNumericId,theme:this.theme,showYears:this.settings.showYears,compact:this.settings.compact,messages:this.messages},e,r)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.resizeObserver?.disconnect(),this.style?.remove(),this.chrome.destroy(),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),window.removeEventListener("pointercancel",this.onPointerUp)}buildShell(){let e=document.getElementById("app");this.rootEl=document.createElement("section"),this.rootEl.className="lm-root",this.rootEl.setAttribute("aria-label",this.messages.title);let r=document.createElement("header");r.className="lm-header",this.statusEl=document.createElement("p"),this.statusEl.className="lm-status",this.statusEl.setAttribute("role","status"),this.legendEl=document.createElement("div"),this.legendEl.className="lm-legend",this.renderLegend(),r.append(this.statusEl,this.legendEl),this.bannerEl=document.createElement("div"),this.bannerEl.className="lm-banner",this.bannerEl.hidden=!0,this.parentBarEl=document.createElement("div"),this.parentBarEl.className="lm-parent-bar",this.parentBarEl.hidden=!0,this.scrollerEl=document.createElement("div"),this.scrollerEl.className="lm-scroller",this.zoomSizerEl=document.createElement("div"),this.zoomSizerEl.className="lm-zoom-sizer",this.zoomStageEl=document.createElement("div"),this.zoomStageEl.className="lm-zoom-stage",this.zoomSizerEl.append(this.zoomStageEl),this.scrollerEl.append(this.zoomSizerEl),this.emptyEl=document.createElement("div"),this.emptyEl.className="lm-empty",this.emptyEl.hidden=!0;let n=document.createElement("div");n.className="lm-toolbar";let o=document.createElement("button");o.type="button",o.className="lm-toolbar-btn",o.textContent="\u2212",o.title=this.messages.zoomOut,o.setAttribute("aria-label",this.messages.zoomOut),o.addEventListener("click",()=>this.setZoom(this.zoom-me,!0)),this.zoomLabelEl=document.createElement("button"),this.zoomLabelEl.type="button",this.zoomLabelEl.className="lm-toolbar-btn lm-zoom-label",this.zoomLabelEl.textContent="100%",this.zoomLabelEl.title=this.messages.zoomReset,this.zoomLabelEl.setAttribute("aria-label",this.messages.zoomReset),this.zoomLabelEl.addEventListener("click",()=>this.setZoom(1,!0));let i=document.createElement("button");i.type="button",i.className="lm-toolbar-btn",i.textContent="+",i.title=this.messages.zoomIn,i.setAttribute("aria-label",this.messages.zoomIn),i.addEventListener("click",()=>this.setZoom(this.zoom+me,!0));let s=document.createElement("button");s.type="button",s.className="lm-toolbar-btn",s.textContent="\u2922",s.title=this.messages.zoomFit,s.setAttribute("aria-label",this.messages.zoomFit),s.addEventListener("click",()=>{this.userAdjustedZoom=!1,this.scrollerEl.scrollTop=this.scrollerEl.scrollLeft=0,this.fitZoomToViewport()}),n.append(o,this.zoomLabelEl,i,s),this.rootEl.append(r,this.bannerEl,this.parentBarEl,this.scrollerEl,this.emptyEl,n),e.replaceChildren(this.rootEl)}renderLegend(){this.legendEl.replaceChildren();let e=[{markerClass:"lm-marker-diamond",label:this.messages.legendParent},{markerClass:"lm-marker-circle",label:this.messages.legendSpouse},{markerClass:"lm-marker-star",text:"\u2605",label:this.messages.legendChild}];for(let r of e){let n=document.createElement("span");n.className="lm-legend-item";let o=document.createElement("span");o.className=r.markerClass,o.setAttribute("aria-hidden","true"),r.text&&(o.textContent=r.text);let i=document.createElement("span");i.textContent=r.label,n.append(o,i),this.legendEl.append(n)}}refreshLocalizedChrome(){this.rootEl.setAttribute("aria-label",this.messages.title),this.renderLegend();let e=[this.messages.zoomOut,this.messages.zoomReset,this.messages.zoomIn,this.messages.zoomFit];this.rootEl.querySelectorAll(".lm-toolbar-btn").forEach((r,n)=>{r.title=e[n],r.setAttribute("aria-label",r.title)})}applySettingsToDom(){this.rootEl.classList.toggle("is-compact",this.settings.compact)}setZoom(e,r=!1){r&&(this.userAdjustedZoom=!0);let n=Math.round(Math.min(gt,Math.max(pt,e))*100)/100;this.zoom=n,this.zoomStageEl.style.transform=n===1?"":`scale(${n})`,this.zoomLabelEl.textContent=`${Math.round(n*100)}%`,this.syncZoomSizer()}syncZoomSizer(){let e=this.zoomStageEl.firstElementChild;if(!e){this.zoomSizerEl.style.width="",this.zoomSizerEl.style.height="";return}let r=e.scrollWidth||e.offsetWidth,n=e.scrollHeight||e.offsetHeight;this.zoom===1?(this.zoomSizerEl.style.width="",this.zoomSizerEl.style.height=""):(this.zoomSizerEl.style.width=`${Math.ceil(r*this.zoom)}px`,this.zoomSizerEl.style.height=`${Math.ceil(n*this.zoom)}px`)}fitZoomToViewport(){let e=this.zoomStageEl.firstElementChild;if(!e||this.scrollerEl.clientWidth<=0)return;let r=Math.max(200,this.scrollerEl.clientWidth-28),n=e.scrollWidth||e.offsetWidth;if(n>r){let o=Math.max(.55,Math.min(1,r/n));this.setZoom(o,!1)}else this.setZoom(1,!1)}showEmpty(e){this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}showBanner(e,r){if(e==="notice"){this.statusEl.textContent=r;return}this.bannerEl.className=`lm-banner ${e==="error"?"is-error":"is-warning"}`,this.bannerEl.textContent=r,this.bannerEl.hidden=!1}clearBanner(){this.bannerEl.hidden=!0,this.bannerEl.textContent=""}bindInteractions(){this.scrollerEl.addEventListener("click",e=>{if(this.didDrag){this.didDrag=!1;return}let r=e.target;if(!r)return;let n=r.closest(".lm-focus-btn[data-oaks-id]");if(n?.dataset.oaksId){e.stopPropagation(),this.navigateToRoot(n.dataset.oaksId);return}let o=r.closest(".lm-family-cell[data-person-id]");if(o?.dataset.personId){let s=o.dataset.personId;if(s!==this.currentRootNumericId){let a=this.bridge.resolveToOaksId(s);a&&this.navigateToRoot(a)}return}let i=r.closest(".lm-person-cell[data-oaks-id]");if(i?.dataset.oaksId){let s=i.dataset.oaksId;this.selectedOaksId=s,this.refreshChrome(),this.syncSelectedClasses(),this.ctx.selectPerson(s)}}),this.scrollerEl.addEventListener("dblclick",e=>{let n=e.target?.closest(".lm-person-cell[data-oaks-id]");n?.dataset.oaksId&&n.dataset.oaksId!==this.currentRootOaksId&&this.navigateToRoot(n.dataset.oaksId)}),this.scrollerEl.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();let r=e.deltaY<0?me:-me;this.setZoom(this.zoom+r,!0)},{passive:!1}),this.scrollerEl.addEventListener("pointerdown",e=>{e.button!==0||e.target?.closest("button, select, input, a")||(this.isDragging=!0,this.didDrag=!1,this.dragStartX=e.clientX,this.dragStartY=e.clientY,this.dragScrollLeft=this.scrollerEl.scrollLeft,this.dragScrollTop=this.scrollerEl.scrollTop)}),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),window.addEventListener("pointercancel",this.onPointerUp)}onPointerMove=e=>{if(!this.isDragging)return;let r=e.clientX-this.dragStartX,n=e.clientY-this.dragStartY;!this.didDrag&&Math.hypot(r,n)>4&&(this.userAdjustedZoom=!0,this.didDrag=!0,this.scrollerEl.classList.add("is-panning")),this.didDrag&&(this.scrollerEl.scrollLeft=this.dragScrollLeft-r,this.scrollerEl.scrollTop=this.dragScrollTop-n)};onPointerUp=()=>{this.isDragging&&(this.isDragging=!1,this.scrollerEl.classList.remove("is-panning"))};navigateToRoot(e){e!==this.currentRootOaksId&&this.ctx.setRootPerson(e)}addPeople(e,r){for(let n of Object.values(r))if(n?.Id!=null&&n.Id>0){let o=String(n.Id),i=e.get(o);e.set(o,i?{...i,...n}:n)}}async loadSpouses(e,r,n,o,i){let s=o.flatMap(l=>de(l).map(({id:c})=>c)),a=[...new Set(s.filter(l=>!e.has(l)))];if(a.length!==0)try{let{people:l}=await this.bridge.getScopedPeople(je,a,Ue,{signal:r,scope:n,limit:1e3});if(!i()||this.destroyed)return;this.addPeople(e,l),a.some(c=>!e.has(c))&&(n.missingRelatives=!0)}catch(l){if(K(l)||!i()||this.destroyed)return;n.missingRelatives=!0}}async loadRoot(e){let{isCurrent:r,signal:n}=this.renderCtrl.begin(),o=new H;if(this.scope=o,this.bridge.clearCache(),this.people.clear(),this.layout=null,this.currentRootNumericId=null,this.refreshChrome(),this.zoomStageEl.replaceChildren(),this.clearBanner(),this.parentBarEl.hidden=!0,!e){this.zoomStageEl.replaceChildren(),this.statusEl.textContent="",this.showEmpty(this.messages.emptyNoRoot);return}let i=this.settings.generations;this.statusEl.textContent=this.messages.loadingGenerations(i),this.showEmpty(this.messages.loading);try{let s=await this.bridge.resolveNumericRootId(e,n,o);if(!r()||this.destroyed)return;let{people:a}=await this.bridge.getScopedPeople(je,[s],Ue,{signal:n,scope:o,descendants:i-1,limit:1e3});if(!r()||this.destroyed)return;let l=Object.values(a);if(l.length===0)throw new Error(`No family data returned for ${e}`);let c=new Map;if(this.addPeople(c,a),!c.has(s))throw new Error("Missing requested root");if(await this.loadSpouses(c,n,o,l,r),!r()||this.destroyed)return;this.people=c,this.currentRootNumericId=s,this.layout=xe(this.people,s,i,this.messages),this.refreshChrome(),this.hideEmpty(),this.renderMatrix(),this.renderParentJumpBar(this.people.get(s))}catch(s){if(K(s)||!r()||this.destroyed)return;this.people.clear(),this.layout=null,this.zoomStageEl.replaceChildren();let a=this.messages.emptyLoadError(e);this.statusEl.textContent=a,this.showBanner("error",a),this.showEmpty(a)}}renderParentJumpBar(e){if(this.parentBarEl.replaceChildren(),!this.layout||this.layout.generations.length>1||!e){this.parentBarEl.hidden=!0;return}let r=e.Parents??{},n=(e.Father?r[String(e.Father)]??this.bridge.getCachedPerson(e.Father):void 0)??Object.values(r).find(s=>s.Gender==="Male"),o=(e.Mother?r[String(e.Mother)]??this.bridge.getCachedPerson(e.Mother):void 0)??Object.values(r).find(s=>s.Gender==="Female"),i=document.createElement("span");if(i.textContent=this.messages.noDescendantsHint,this.parentBarEl.append(i),n?.Name){let s=document.createElement("button");s.type="button",s.className="lm-parent-btn",s.textContent=this.messages.jumpToFather(n.ShortName||n.Name),s.addEventListener("click",()=>this.navigateToRoot(n.Name)),this.parentBarEl.append(s)}if(o?.Name){let s=document.createElement("button");s.type="button",s.className="lm-parent-btn",s.textContent=this.messages.jumpToMother(o.ShortName||o.Name),s.addEventListener("click",()=>this.navigateToRoot(o.Name)),this.parentBarEl.append(s)}this.parentBarEl.hidden=!1}renderMatrix(){if(!this.layout||this.destroyed)return;let e=this.layout,r=document.createElement("div");r.className="lm-grid",r.setAttribute("role","table"),r.setAttribute("aria-label",this.messages.title),r.style.setProperty("--column-count",String(e.columns.length)),r.style.setProperty("--person-count",String(e.rowCount)),e.columns.forEach((a,l)=>{let c=document.createElement("div");c.className=`lm-col-header${a.type==="family"?" is-family":""}`,c.setAttribute("role","columnheader"),c.style.gridColumn=String(l+1),c.style.gridRow="1",a.type==="generation"&&(c.textContent=this.messages.generationHeader(a.generationNumber)),r.append(c)});let n=new Map,o=new Map;e.columns.forEach((a,l)=>{if(a.type!=="generation")return;let c=e.rowsByGeneration.get(a.generationNumber)??[];for(let h of c){let g=h.person,w=String(g.Id),y=g.Name||this.bridge.resolveToOaksId(w)||w,f=w===e.rootId&&!h.isSpouse,C=!!(this.selectedOaksId&&y===this.selectedOaksId),k=document.createElement("div");k.className=`lm-person-cell${h.isSpouse?" is-spouse":""}${f?" is-focus":""}${C?" is-selected":""}`,k.setAttribute("role","rowheader"),k.dataset.personId=w,k.dataset.oaksId=y,k.style.gridColumn=String(l+1),k.style.gridRow=String(h.row+1);let L=bt(g.Gender,this.messages),I=document.createElement("button");if(I.type="button",I.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),!S.repeat&&!f&&this.navigateToRoot(y))}),I.className="lm-person-name",I.textContent=W(this.people,w),I.title=g.LongNamePrivate||I.textContent,k.append(L,I),this.settings.showYears){let S=X(g);if(S){let m=document.createElement("span");m.className="lm-person-years",m.textContent=`(${S})`,k.append(m)}}if(!f){let S=document.createElement("button");S.type="button",S.className="lm-focus-btn",S.dataset.oaksId=y,S.title=this.messages.focusPersonTitle,S.setAttribute("aria-label",this.messages.focusPersonTitle),S.textContent="\u25CE",k.append(S)}h.isSpouse||n.set(w,k),r.append(k)}});for(let a of e.connectors.values()){let l=[...a.sides].map(h=>` b-${h}`).join(""),c=document.createElement("div");if(c.className=`lm-family-cell${a.label?" has-marker":""}${l}`,c.setAttribute("role","cell"),c.style.gridColumn=String(a.col+1),c.style.gridRow=String(a.row+1),a.label){c.setAttribute("aria-label",a.label),a.kind==="parent"&&a.personId&&(c.dataset.personId=a.personId,c.title=this.messages.makeRootTitle,a.personId!==this.currentRootNumericId&&(c.tabIndex=0,c.setAttribute("role","button"),c.addEventListener("keydown",g=>{(g.key==="Enter"||g.key===" ")&&(g.preventDefault(),g.repeat||c.click())})));let h=document.createElement("span");h.className=a.kind==="child"?"lm-marker-star":a.kind==="spouse"?"lm-marker-circle":"lm-marker-diamond",h.setAttribute("aria-hidden","true"),a.kind==="child"&&(h.textContent="\u2605"),c.append(h)}o.set(`${a.col},${a.row}`,c),r.append(c)}for(let[a,l]of n){let c=new Set([l]),h=e.highlights.get(a);if(h){for(let y of h.keys){let f=o.get(y);f&&c.add(f)}for(let y of h.personIds){let f=n.get(y);f&&c.add(f)}}let g=new Set([a]);for(let y=e.parentLinks.get(a);y&&!g.has(y.parentId);y=e.parentLinks.get(y.parentId)){g.add(y.parentId);let f=n.get(y.parentId);f&&c.add(f);for(let C of y.keys){let k=o.get(C);k&&c.add(k)}}let w=y=>{for(let f of c)f.classList.toggle("is-highlighted",y)};l.addEventListener("focusin",()=>w(!0)),l.addEventListener("focusout",()=>w(!1)),l.addEventListener("mouseenter",()=>w(!0)),l.addEventListener("mouseleave",()=>w(!1))}let i=[...r.querySelectorAll('button,[role="button"]')];i.forEach((a,l)=>{a.tabIndex=l===0?0:-1,a.addEventListener("keydown",c=>{if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(c.key))return;c.preventDefault();let h=c.key==="ArrowUp"||c.key==="ArrowLeft"?-1:1,g=i[(l+h+i.length)%i.length];for(let w of i)w.tabIndex=w===g?0:-1;g.focus()})}),this.zoomStageEl.replaceChildren(r);let s=getComputedStyle(r).gridTemplateColumns.split(" ").map(a=>Number.parseFloat(a));s.length===e.columns.length&&s.every(Number.isFinite)&&(r.style.gridTemplateColumns=s.map(a=>`${Math.ceil(a)}px`).join(" ")),this.userAdjustedZoom?this.syncZoomSizer():this.fitZoomToViewport(),this.statusEl.textContent=this.messages.statusSummary(e.generations.length,this.people.size)}syncSelectedClasses(){let e=this.zoomStageEl.querySelectorAll(".lm-person-cell[data-oaks-id]");for(let r of e)r.classList.toggle("is-selected",!!(this.selectedOaksId&&r.dataset.oaksId===this.selectedOaksId))}};function yt(){let t=null;return{onInit(e,r){return t=new fe(e,r),t.mount(),{settingsSchema:ue(e.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(e){t?.setRoot(e)},onSelectedPersonChange(e){t?.setSelected(e)},onSettingsChange(e){t?.updateSettings(e)},onThemeChange(e){t?.setTheme(e)},onLocaleChange(e){t?.setLocale(e)},async onExport(e,r){if(!t)throw new Error("Plugin not initialized");return t.handleExport(e,r)},onDestroy(){t?.destroy(),t=null}}}Te(yt);})();
/*!
 * lineage-matrix-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/lineageMatrix/LineageMatrixView.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
