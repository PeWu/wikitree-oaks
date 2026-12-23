"use strict";(()=>{var R=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},X=new Map;function xe(t){return X.get(t)}function ve(t,e){let n=null,r=d=>{e?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=d)},o=!1,a=0,s=null,l=new Map,i=new Map,u=new Set,g=null,p=null,y=(d,c)=>{!n||o||(c&&c.length>0?n.postMessage(d,c):n.postMessage(d))},f=d=>y(d),m=(d,c,h)=>{if(o||!n)return Promise.reject(new R({code:"CANCELLED",message:"Plugin session is not active"}));if(h?.aborted)return Promise.reject(new R({code:"CANCELLED",message:"Request aborted"}));let k=`p_${++a}`;return new Promise((I,A)=>{let D;if(h){let T=()=>{l.get(k)&&(l.delete(k),f({kind:"notification",method:"cancelRequest",params:{requestId:k}}),A(new R({code:"CANCELLED",message:"Request cancelled"})))};h.addEventListener("abort",T,{once:!0}),D=()=>h.removeEventListener("abort",T)}l.set(k,{resolve:I,reject:A,cleanupAbort:D}),y({kind:"request",requestId:k,method:d,params:c})})},b=d=>({get init(){return s??d},getPeople:(c,h)=>m("getPeople",c,h?.signal),getAncestors:(c,h)=>m("getAncestors",c,h?.signal),getDescendants:(c,h)=>m("getDescendants",c,h?.signal),getAll:c=>m("getAll",{},c?.signal),getMedia:(c,h)=>m("getMedia",c,h?.signal),async getMediaObjectUrl(c,h){let k=await m("getMedia",{mediaId:c,maxWidth:h?.maxWidth,maxHeight:h?.maxHeight},h?.signal),I=new Blob([k.data],{type:k.mimeType||"application/octet-stream"}),A=URL.createObjectURL(I);return u.add(A),X.set(A,I),A},revokeMediaObjectUrl(c){if(u.delete(c)){X.delete(c);try{URL.revokeObjectURL(c)}catch{}}},openPersonLink:(c,h)=>m("openPersonLink",{personId:c,url:h}),selectPerson:c=>f({kind:"notification",method:"selectPerson",params:{personId:c}}),setRootPerson:c=>f({kind:"notification",method:"requestRootPerson",params:{personId:c}}),setPluginState:c=>f({kind:"notification",method:"updatePluginState",params:{pluginState:c}}),setSettingsSchema:c=>f({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:c}}),reportFatalError:(c,h)=>f({kind:"notification",method:"fatalError",params:{message:c,stack:h}})}),w=null,E=!1,N=[],C=Promise.resolve(),v=async d=>{if(!o)try{switch(d.method){case"setRootPerson":{s&&(s={...s,rootPersonId:d.params.personId}),w&&t.onRootPersonChange&&await t.onRootPersonChange(d.params.personId,w);break}case"setSelectedPerson":{s&&(s={...s,selectedPersonId:d.params.personId}),w&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(d.params.personId,w);break}case"setSettings":{s&&(s={...s,settings:d.params.settings}),w&&t.onSettingsChange&&await t.onSettingsChange(d.params.settings,w);break}case"setLocale":{r(d.params.locale),s&&(s={...s,locale:d.params.locale}),w&&t.onLocaleChange&&await t.onLocaleChange(d.params.locale,w);break}case"setTheme":{s&&(s={...s,theme:d.params.theme}),w&&t.onThemeChange&&await t.onThemeChange(d.params.theme,w);break}}}catch(c){let h=c instanceof Error?c.message:String(c),k=c instanceof Error?c.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:h,stack:k}})}},S=d=>{C=C.then(()=>v(d))},P=async d=>{if(o)return;let c=d.data;if(!(!c||typeof c!="object")){if(c.kind==="response"){let h=l.get(c.requestId);if(!h)return;l.delete(c.requestId),h.cleanupAbort?.();let k=c.payload;k.ok?h.resolve(k.result):h.reject(new R(k.error));return}if(c.kind==="request"&&c.method==="export"){if(!w||!t.onExport){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${c.params.format}" is not implemented`}}});return}let h=new AbortController;i.set(c.requestId,h);try{let k=h.signal;if(await new Promise(D=>{let T=()=>{k.removeEventListener("abort",T),D()};k.addEventListener("abort",T,{once:!0}),C.then(T)}),k.aborted)throw new DOMException("Export cancelled","AbortError");let I=await t.onExport(c.params.format,c.params.options,w,h.signal);if(h.signal.aborted){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let A=I.data instanceof ArrayBuffer?[I.data]:[];y({kind:"response",requestId:c.requestId,payload:{ok:!0,result:I}},A)}catch(k){if(h.signal.aborted||k instanceof DOMException&&k.name==="AbortError"){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let I=k instanceof Error?k.message:String(k),A=k instanceof R?{code:k.code,message:k.message,...k.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:I};y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:A}})}finally{i.get(c.requestId)===h&&i.delete(c.requestId)}return}if(c.kind==="notification"){if(c.method==="cancelRequest"){let h=i.get(c.params.requestId);h&&(h.abort(),i.delete(c.params.requestId));return}if(c.method==="init"){try{r(c.params.locale),s=c.params,w=b(c.params);let h=await t.onInit(c.params,w);if(o)return;f({kind:"notification",method:"ready",params:h}),E=!0;let k=N.splice(0);for(let I of k)S(I)}catch(h){let k=h instanceof Error?h.message:String(h),I=h instanceof Error?h.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:k,stack:I}})}return}E?S(c):N.push(c)}}},M=d=>{n||o||(n=d,n.onmessage=c=>{P(c)},n.start(),f({kind:"notification",method:"booted"}))};if(e?.port)M(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)M(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(M),g=d=>{if(d.source!==window.parent)return;let c=d.data;!c||c.type!=="oaks:bootstrap"||c.protocolVersion!=="1"||!d.ports?.[0]||(g&&(window.removeEventListener("message",g),g=null),M(d.ports[0]))},window.addEventListener("message",g);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(p=d=>{if(o||!n||d.defaultPrevented)return;let c=d.target;if(c){let D=c.tagName?.toUpperCase();if(D==="INPUT"||D==="TEXTAREA"||D==="SELECT"||c.isContentEditable||c.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let h=d.key==="Escape"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,k=d.key==="/"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,I=(d.key==="k"||d.key==="K")&&(d.metaKey||d.ctrlKey)&&!d.altKey,A=d.altKey&&!d.ctrlKey&&!d.metaKey&&(d.key==="1"||d.key==="2"||d.key==="3"||d.code==="Digit1"||d.code==="Digit2"||d.code==="Digit3");!h&&!k&&!I&&!A||(d.preventDefault(),f({kind:"notification",method:"hostShortcut",params:{key:d.key,...d.code?{code:d.code}:{},...d.ctrlKey?{ctrlKey:!0}:{},...d.metaKey?{metaKey:!0}:{},...d.altKey?{altKey:!0}:{},...d.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",p)),{destroy(){if(!o){if(o=!0,N.length=0,typeof window<"u"&&(g&&(window.removeEventListener("message",g),g=null),p&&(window.removeEventListener("keydown",p),p=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let d=window.__OAKS_PORT_CALLBACKS__.indexOf(M);d!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(d,1)}for(let[,d]of i)d.abort();i.clear();for(let[,d]of l)d.cleanupAbort?.(),d.reject(new R({code:"CANCELLED",message:"Plugin destroyed"}));l.clear();for(let d of u){X.delete(d);try{URL.revokeObjectURL(d)}catch{}}if(u.clear(),n){try{n.close()}catch{}n=null}t.onDestroy?.()}}}}var Je={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Ze={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},Qe=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function Ne(t){return t.replace(/[&<>"']/g,e=>Je[e]??e)}function U(t){return t.replace(Qe,"").replace(/[&<>"']/g,e=>Ze[e]??e)}function ce(t,e){if(e){let r=document.getElementById(e);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=t,r}let n=document.createElement("style");return e&&(n.id=e),n.textContent=t,(document.head??document.documentElement).appendChild(n),n}function de(t){return!!(t instanceof R&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Ce(){let t=0,e=null,n=()=>{t+=1,e?.abort(),e=null},r=()=>{e?.abort();let o=++t,a=new AbortController;return e=a,{seq:o,signal:a.signal,isCurrent:()=>o===t&&!a.signal.aborted}};return{begin:r,cancel:n,async run(o){let a=r();try{let s=await o(a);return a.isCurrent()?s:void 0}catch(s){if(!a.isCurrent()||de(s))return;throw s}}}}function Se(t){return new Promise((e,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?e(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(t)})}function et(t){return new Promise((e,n)=>{let r=new Image;r.onload=()=>{let o=r.naturalWidth||r.width,a=r.naturalHeight||r.height;if(o<=0||a<=0){n(new Error("Image has zero dimensions"));return}let s=document.createElement("canvas");s.width=o,s.height=a;let l=s.getContext("2d");if(!l){n(new Error("Could not obtain 2D canvas context"));return}l.drawImage(r,0,0);try{e(s.toDataURL("image/png"))}catch(i){n(i instanceof Error?i:new Error(String(i)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=t})}async function tt(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=xe(t);if(e)return Se(e);if(typeof Image<"u"&&typeof document<"u")return et(t);let n=await fetch(t);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Se(await n.blob())}async function nt(t){let e=t.cloneNode(!0),n=new Map,r=s=>{let l=n.get(s);return l||(l=tt(s),n.set(s,l)),l},o=Array.from(e.querySelectorAll("image")),a=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...o.map(async s=>{let l=s.getAttribute("href")??s.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(l.startsWith("blob:"))try{let i=await r(l);s.setAttribute("href",i),s.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&s.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",i)}catch{}}),...a.map(async s=>{let l=s.getAttribute("src")??"";if(l.startsWith("blob:"))try{let i=await r(l);s.setAttribute("src",i)}catch{}})]),e}var rt={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-selection":"#0f172a","--oaks-selection-soft":"rgba(15, 23, 42, 0.14)","--oaks-selection-shadow":"drop-shadow(0 0 4px rgba(15, 23, 42, 0.48))","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},ot={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-selection":"#f8fafc","--oaks-selection-soft":"rgba(248, 250, 252, 0.22)","--oaks-selection-shadow":"drop-shadow(0 0 5px rgba(248, 250, 252, 0.55))","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function st(t){let e=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",r=(t??e)==="dark"?ot:rt,o=!t&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,a=[];for(let[s,l]of Object.entries(r)){let i=o?.getPropertyValue(s).trim();a.push(`${s}: ${i||l};`)}return`:root, svg {
  ${a.join(`
  `)}
}`}async function at(t,e={}){let r=e.inlineBlobImages??!0?await nt(t):t.cloneNode(!0);for(let a of e.stripSelectors??[])r.querySelectorAll(a).forEach(s=>s.remove());let o=[];if(e.resolveCssVariables&&o.push(st(e.theme)),e.css&&o.push(e.css),o.length>0){let a=document.createElementNS("http://www.w3.org/2000/svg","style");a.textContent=o.join(`
`),r.insertBefore(a,r.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&r.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&r.setAttribute("height",String(Math.round(e.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Ee(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function it(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let n=Ee(t.getAttribute("width")),r=Ee(t.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let o=t.getBoundingClientRect();return{width:Math.max(1,Math.round(o.width||800)),height:Math.max(1,Math.round(o.height||600))}}async function lt(t,e={}){let n=it(t),r=e.width??n.width,o=e.height??n.height,a=e.scale??2;if(!Number.isFinite(r)||!Number.isFinite(o)||r<=0||o<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(a)||a<=0)throw new Error("SVG rasterization scale must be a positive finite number");let s=Math.max(1,Math.round(r)),l=Math.max(1,Math.round(o)),i=Math.max(.25,a),u=e.maxCanvasPixels??64e6;s*i*(l*i)>u&&(i=Math.sqrt(u/(s*l)));let p=await at(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,resolveCssVariables:e.resolveCssVariables??!0,theme:e.theme,stripSelectors:e.stripSelectors,width:s,height:l}),y=new Blob([p],{type:"image/svg+xml;charset=utf-8"}),f=URL.createObjectURL(y);try{let m=await new Promise((E,N)=>{let C=new Image;C.onload=()=>E(C),C.onerror=()=>N(new Error("Failed to load serialized SVG into Image")),C.src=f}),b=document.createElement("canvas");b.width=Math.max(1,Math.round(s*i)),b.height=Math.max(1,Math.round(l*i));let w=b.getContext("2d");if(!w)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(w.fillStyle=e.backgroundColor,w.fillRect(0,0,b.width,b.height)),w.scale(i,i),w.drawImage(m,0,0,s,l),b}finally{URL.revokeObjectURL(f)}}async function Pe(t,e={}){let n=await lt(t,e);return(await new Promise((o,a)=>{n.toBlob(s=>s?o(s):a(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var ct=`:root {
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
`;function ue(t){let e=t==="dark"?"dark":"light";ce(ct,"oaks-theme-tokens"),document.documentElement.dataset.theme=e,document.documentElement.style.colorScheme=e}function Ie(t){let e=globalThis;return typeof window>"u"||e.__vitest_worker__||e.process?.env?.VITEST?null:ve(t())}var J=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}};var dt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function Ae(t){return t.replace(/[&<>"']/g,e=>dt[e]??e)}function Le(t,e={}){let n=new Map,r=new Map,o=0,a=(s,l)=>{let i=l?.maxWidth??e.maxWidth??"",u=l?.maxHeight??e.maxHeight??"";return`${s}@${i}x${u}`};return{peek(s,l){return n.get(a(s,l))},async get(s,l){let i=l?.signal;if(i?.aborted)return null;let u=a(s,l);if(n.has(u))return n.get(u)??null;let g=r.get(u),p=g??{controller:new AbortController,subscribers:new Set},{controller:y,subscribers:f}=p,m=new Promise(E=>{let N=v=>{i?.removeEventListener("abort",C),f.delete(N),E(v)},C=()=>{N(null),f.size||(r.delete(u),y.abort())};f.add(N),i?.addEventListener("abort",C,{once:!0})});if(g)return m;r.set(u,p);let b=o;return(async()=>{let E=null;try{let N=await t.getMediaObjectUrl(s,{maxWidth:l?.maxWidth??e.maxWidth,maxHeight:l?.maxHeight??e.maxHeight,signal:y.signal});b!==o||y.signal.aborted?t.revokeMediaObjectUrl(N):(n.set(u,N),E=N)}catch(N){b===o&&!y.signal.aborted&&!ut(N)&&n.set(u,null)}finally{r.get(u)===p&&r.delete(u);for(let N of f)N(E)}})(),m},clear(){o+=1;for(let s of n.values())s&&t.revokeMediaObjectUrl(s);n.clear();for(let{controller:s,subscribers:l}of r.values()){for(let i of l)i(null);s.abort()}r.clear()}}}function ut(t){return!!(t instanceof J&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function $e(t,e){return t.scope?.truncated===!0?!0:t.scope?.truncated===!1?!1:!!(e&&e.isEager===!1&&t.complete===!1)}var W=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(e,n){this.sourcePartial||=$e(e,n)}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(e){let n=e==="pl";return[this.sourcePartial&&(n?"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.":"Source data may be incomplete."),this.clipped&&(n?"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.":"Profile limit reached. Results are partial."),this.missingRelatives&&(n?"Brakuje danych o krewnych.":"Some relatives could not be loaded.")].filter(Boolean).join(" ")}};function Me(t,e){if(!e)return t;let n=t.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!n)throw new Error("Missing SVG dimensions");let r=Math.max(Number(n[1]),e.length*9+32),o=Number(n[2])+32;return t.replace(n[0],n[0].replace(/width="\d+" height="\d+"/,`width="${r}" height="${o}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${r} ${o}"`)).replace("</svg>",`<rect y="${o-32}" width="${r}" height="32" fill="#f1f5f9"/><text x="12" y="${o-11}" font-family="sans-serif" font-size="13" fill="#334155">${Ae(e)}</text></svg>`)}function _e(t,e){let n=Number(t.getAttribute("width"))*e,r=Number(t.getAttribute("height"))*e;if(!(n>0&&r>0&&n<=16384&&r<=16384&&n*r<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var Z=class{notice=document.createElement("div");promote=document.createElement("button");section;mount(e){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=e,this.section.prepend(this.notice,this.promote)}update(e,n,r,o){this.section.lang=e.lang,this.section.setAttribute("aria-label",e.title),this.notice.textContent=n,this.notice.hidden=!n,this.promote.hidden=!r||r===o,this.promote.textContent=e.lang==="pl"?"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105":"Show chart for this person"}destroy(){this.section?.remove()}};var Q=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],ee=["January","February","March","April","May","June","July","August","September","October","November","December"];function x(t){return typeof t=="string"?t.trim():""}function fe(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function me(t){let e=x(t);if(!e||e.startsWith("0000"))return"unknown";let n=/^(\d{3,4})/.exec(e);if(!n)return"unknown";let r=Number.parseInt(n[1],10);return!Number.isFinite(r)||r<=0?"unknown":`${Math.floor(r/10)*10}s`}function De(t){let e=x(t);return e||"0000-00-00"}function te(t){if(!t)return;let e=Array.isArray(t)?t.map(r=>[String(r.Id??r.Name??""),r]):Object.entries(t);if(e.length===0)return;let n={};for(let[r,o]of e){if(!o||typeof o!="object")continue;let a=ne(o,!1),s=a.Id>0?String(a.Id):r;s&&(n[s]=a)}return Object.keys(n).length>0?n:void 0}function ne(t,e=!0){let n=fe(t.Id),r=x(t.Name)||(n>0?String(n):""),o=x(t.FirstName),a=x(t.MiddleName),s=x(t.RealName)||o,l=x(t.LastNameAtBirth),i=x(t.LastNameCurrent)||l,u=x(t.LongName),g=x(t.LongNamePrivate),p=x(t.ShortName),y=x(t.BirthName),f=x(t.BirthNamePrivate),b=[s||o,i||l].filter(Boolean).join(" ").trim(),w=[x(t.Prefix),o||s,a,l&&i&&l!==i?`(${l}) ${i}`:i||l,x(t.Suffix)].filter(Boolean).join(" ").trim(),E=[o||s,a,l].filter(Boolean).join(" ").trim(),N=u||w||g||b||r||"Unknown",C=g||N,v=p||b||C||N||r||"Unknown",S=y||E||v,P=f||S,M=De(t.BirthDate),d=De(t.DeathDate),c=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},h={BirthDate:c.BirthDate??(M!=="0000-00-00"?"certain":""),DeathDate:c.DeathDate??(d!=="0000-00-00"?"certain":""),...c},k=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,I=typeof t.IsLiving=="number"?t.IsLiving:d!=="0000-00-00"?0:1,A=x(t.marriage_date)||void 0,D=x(t.marriage_location)||void 0,T=x(t.marriage_end_date)||void 0,{Parents:z,Spouses:F,Children:$,Siblings:_,...K}=t,O={...K,Id:n,Name:r,ShortName:v,BirthName:S,BirthNamePrivate:P,LongName:N,LongNamePrivate:C,RealName:s,FirstName:o,MiddleName:a,LastNameAtBirth:l,LastNameCurrent:i,Gender:x(t.Gender),BirthDate:M,DeathDate:d,BirthDateDecade:x(t.BirthDateDecade)||me(M),DeathDateDecade:x(t.DeathDateDecade)||me(d),BirthLocation:x(t.BirthLocation),DeathLocation:x(t.DeathLocation),Father:fe(t.Father),Mother:fe(t.Mother),IsLiving:I,Privacy:k,DataStatus:h,...A?{marriage_date:A}:{},...D?{marriage_location:D}:{},...T?{marriage_end_date:T}:{}};if(e){let q=te(z),B=te(F),j=te($),H=te(_);q&&(O.Parents=q),B&&(O.Spouses=B),j&&(O.Children=j),H&&(O.Siblings=H)}return O}function re(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,DataStatus:{...t.DataStatus,...e.DataStatus,BirthDate:e.BirthDate==="0000-00-00"?t.DataStatus.BirthDate:e.DataStatus.BirthDate,DeathDate:e.DeathDate==="0000-00-00"?t.DataStatus.DeathDate:e.DataStatus.DeathDate},BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function he(t,e,n={}){if(!t)return n.returnUnknown??"[unknown]";let r=x(t[e]),o=`${e}Decade`,a=x(t[o]),s=n.returnUnknown??"[unknown]";if(!r||r==="0000-00-00")return a&&a!=="unknown"?a:s;let l=r.split("-"),i=Number.parseInt(l[0]??"0",10),u=Number.parseInt(l[1]??"0",10),g=Number.parseInt(l[2]??"0",10);if(!Number.isFinite(i)||i<=0)return a&&a!=="unknown"?a:s;let p=n.formatString??"D MMM YYYY",y=Number.isFinite(u)&&u>=1&&u<=12,f=y&&Number.isFinite(g)&&g>=1&&g<=31,m;if(p==="YYYY")m=String(i);else if(p==="YYYY-MM-DD"){let b=y?String(u).padStart(2,"0"):"00",w=f?String(g).padStart(2,"0"):"00";m=`${String(i).padStart(4,"0")}-${b}-${w}`}else p==="MMMM D, YYYY"?f?m=`${ee[u-1]} ${g}, ${i}`:y?m=`${ee[u-1]} ${i}`:m=String(i):p==="MMM D, YYYY"?f?m=`${Q[u-1]} ${g}, ${i}`:y?m=`${Q[u-1]} ${i}`:m=String(i):p==="D MMMM YYYY"?f?m=`${g} ${ee[u-1]} ${i}`:y?m=`${ee[u-1]} ${i}`:m=String(i):f?m=`${g} ${Q[u-1]} ${i}`:y?m=`${Q[u-1]} ${i}`:m=String(i);if(n.withCertainty!==!1){let b=t.DataStatus?.[e],w=ft(b,n.statusFormat??"abbreviations");if(w)return`${w} ${m}`}return m}function ft(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function pe(t,e={}){if(!t)return"Unknown";let n=[],r=x(t.Prefix),o=x(t.FirstName)||x(t.RealName),a=x(t.MiddleName),s=e.noNicknames?"":x(t.Nicknames),l=x(t.LastNameAtBirth),i=x(t.LastNameCurrent),u=x(t.Suffix);return r&&n.push(r),o&&n.push(o),a&&n.push(a),s&&n.push(`"${s}"`),l&&i&&l!==i?n.push(`(${l}) ${i}`):(i||l)&&n.push(i||l),u&&n.push(u),n.join(" ").trim()||x(t.LongNamePrivate)||x(t.LongName)||x(t.ShortName)||x(t.Name)||"Unknown"}var G=class extends Error{constructor(e){super(e),this.name="ViewError"}},se=class{close(){}},V=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function oe(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function L(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var ae=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,n={}){this.ctx=e,this.callbacks=n,this.mediaCache=Le(e),this.WikiTreeAPI={Person:V,getPerson:(r,o,a,s)=>this.getPerson(r,o,a,s),getPeople:(r,o,a,s)=>this.getPeople(r,o,a,s),getAncestors:(r,o,a,s)=>this.getAncestors(r,o,a,s),getRelatives:(r,o,a,s)=>this.getRelatives(r,o,a,s),postToAPI:(r,o)=>this.postToAPI(r,o),cookie:(r,o)=>this.cookie(r,o)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:r=>this.callbacks.onStatus?.("notice",r),showWarning:r=>this.callbacks.onStatus?.("warning",r),showError:r=>this.callbacks.onStatus?.("error",r),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:r=>{this.infoPanelHtml=r,this.callbacks.onInfoPanel?.(r,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:r=>{let o=this.resolveToOaksId(r);o&&(this.ctx.setRootPerson(o),this.callbacks.onNavigatePerson?.(o))},selectPerson:r=>{let o=this.resolveToOaksId(r);o&&(this.ctx.selectPerson(o),this.callbacks.onSelectPerson?.(o))}}}resolveToOaksId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;if(this.peopleByOaksId.has(n))return n;if(/^\d+$/.test(n)){let r=Number.parseInt(n,10),o=this.numericIdToOaksId.get(r);if(o)return o}return n}resolveToNumericId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;let r=this.oaksIdToNumericId.get(n);if(r!==void 0)return r;if(/^\d+$/.test(n)){let o=Number.parseInt(n,10);if(this.peopleByNumericId.has(o))return o}return null}getCachedPerson(e){let n=String(e).trim();if(n){if(this.peopleByOaksId.has(n))return this.peopleByOaksId.get(n);if(/^\d+$/.test(n))return this.peopleByNumericId.get(Number.parseInt(n,10))}}async getPhotoBlobUrl(e,n=128,r=128){let o=typeof e=="object"?e:this.getCachedPerson(e);if(!o)return null;let a=this.mediaIndex.get(o.Name)??(typeof o.Photo=="string"&&o.Photo?o.Photo:void 0);return a?this.mediaCache.get(a,{maxWidth:n,maxHeight:r}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let n={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:se,ViewError:G,wtDate:he,wtCompleteName:pe},r={};for(let o of Object.keys(n))r[o]=e[o],e[o]=n[o];this.savedGlobals=r,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,n]of Object.entries(this.savedGlobals))n===void 0?delete this.installedTarget[e]:this.installedTarget[e]=n;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e,n,r){L(n);let o=this.oaksIdToNumericId.get(e);if(o!==void 0)return String(o);let a=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n});L(n),r?.observe(a,this.ctx.init?.sourceInfo),this.ingestData(a.data);let s=this.oaksIdToNumericId.get(e);return s!==void 0?String(s):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[r,o]of Object.entries(e.mediaIndex))r&&o&&this.mediaIndex.set(r,o);let n=[];for(let r of e.people??[]){let o=ne(r,!0),a=this.storePerson(o);n.push(a);for(let s of[o.Parents,o.Spouses,o.Children,o.Siblings])if(s)for(let l of Object.values(s))this.storePerson(l)}return n}storePerson(e){let n=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),r=re(n,e);return r.Id>0&&(this.peopleByNumericId.set(r.Id,r),r.Name&&(this.numericIdToOaksId.set(r.Id,r.Name),this.oaksIdToNumericId.set(r.Name,r.Id))),r.Name&&this.peopleByOaksId.set(r.Name,r),r}async getPerson(e,n,r,o,a){L(a);let s=this.resolveToOaksId(n);if(!s)return null;let l=await this.ctx.getPeople({ids:[s],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:a});L(a),this.ingestData(l.data);let i=this.getCachedPerson(n)??this.getCachedPerson(s);return i?new V(i):null}async getScopedPeople(e,n,r,o={}){let a=o.scope??new W,[,s,l]=await this.getPeople(e,n,r,{...o,scope:a});return{people:l,byKey:s,scope:a}}async getPeople(e,n,r,o={}){let{signal:a}=o;L(a);let s=oe(n);if(s.length===0)return["",{},{}];let l=s.map(v=>({rawKey:v,oaksId:this.resolveToOaksId(v)??v})),i=typeof o.ancestors=="number"&&o.ancestors>0?Math.trunc(o.ancestors):0,u=typeof o.descendants=="number"&&o.descendants>0?Math.trunc(o.descendants):0,g=typeof o.nuclear=="number"&&o.nuclear>0?Math.trunc(o.nuclear):0,p=typeof o.limit=="number"&&o.limit>0?Math.trunc(o.limit):1e3,y=new Map,f=v=>{for(let S of v){let P=S.Id>0?String(S.Id):S.Name;if(!P)continue;let M=y.get(P);y.set(P,re(M,S))}},m=[];if(i>0)for(let{oaksId:v}of l)m.push(this.ctx.getAncestors({personId:v,generations:i},{signal:a}).then(S=>{L(a),o.scope?.observe(S,this.ctx.init?.sourceInfo);let P=this.ingestData(S.data);f(P)}));if(u>0)for(let{oaksId:v}of l)m.push(this.ctx.getDescendants({personId:v,generations:u},{signal:a}).then(S=>{L(a),o.scope?.observe(S,this.ctx.init?.sourceInfo);let P=this.ingestData(S.data);f(P)}));if(g>0||i===0&&u===0){let v=[...new Set(l.map(S=>S.oaksId))];m.push(this.ctx.getPeople({ids:v,depth:g,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:a}).then(S=>{L(a),o.scope?.observe(S,this.ctx.init?.sourceInfo);let P=this.ingestData(S.data);f(P)}))}await Promise.all(m),L(a),o.scope&&y.size>p&&(o.scope.clipped=!0);let b=new Set(l.map(v=>v.oaksId)),w=[...y].sort(([,v],[,S])=>Number(b.has(S.Name))-Number(b.has(v.Name))),E={},N=0;for(let[v,S]of w){if(N>=p)break;E[v]=S,N++}let C={};for(let{rawKey:v,oaksId:S}of l){let P=this.getCachedPerson(v)??this.getCachedPerson(S);P&&y.has(P.Id?String(P.Id):P.Name)?C[v]={Id:P.Id,Name:P.Name,status:""}:C[v]={status:"Not found"}}return["",C,E]}async getAncestors(e,n,r=5,o,a){L(a);let s=this.resolveToOaksId(n);if(!s)return[];let l=await this.ctx.getAncestors({personId:s,generations:Math.max(0,Math.trunc(r))},{signal:a});return L(a),this.ingestData(l.data)}async getRelatives(e,n,r,o={}){let{signal:a}=o;L(a);let s=oe(n);if(s.length===0)return[];let l=s.map(p=>this.resolveToOaksId(p)??p),i=o.getParents!==void 0||o.getChildren!==void 0||o.getSiblings!==void 0||o.getSpouses!==void 0,u=await this.ctx.getPeople({ids:l,depth:0,includeParents:i?!!o.getParents:!0,includeChildren:i?!!o.getChildren:!0,includeSiblings:i?!!o.getSiblings:!0,includeSpouses:i?!!o.getSpouses:!0},{signal:a});L(a),this.ingestData(u.data);let g=[];for(let p=0;p<s.length;p++){let y=this.getCachedPerson(s[p])??this.getCachedPerson(l[p]);y&&g.push({key:s[p],person:y})}return g}async postToAPI(e,n){L(n);let r=e.appId??"OAKS",o=e.action;switch(o){case"getPerson":case"getProfile":{let a=e.key??oe(e.keys)[0];if(a==null)return[{status:"Missing key"}];let s=await this.getPerson(r,a,e.fields,void 0,n);return L(n),s?[{status:"",user_name:s.getName(),person:s._data,profile:s._data}]:[{status:"Not found",user_name:String(a)}]}case"getPeople":{let[a,s,l]=await this.getPeople(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return L(n),[{status:a,resultByKey:s,people:l}]}case"getAncestors":{let a=e.key??oe(e.keys)[0];if(a==null)return[{status:"Missing key",ancestors:[]}];let s=await this.getAncestors(r,a,e.depth??5,e.fields,n);return L(n),[{status:"",ancestors:s}]}case"getRelatives":{let a=await this.getRelatives(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return L(n),[{status:"",items:a}]}default:throw new G(`WikiTree API action "${o}" is not available in offline OAKS mode.`)}}cookie(e,n){return e===void 0?Object.fromEntries(this.cookieJar.entries()):n===void 0?this.cookieJar.get(e)??null:n===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(n)),String(n))}};function ge(t,e){return new ae(t,e)}function Te(t,e,n){if(t.length===0)return[];let r=[],o=[],a=0,s=e*1.15;for(let l of t){let i=l.person?e*.62:Math.min(e,12)*.62,u=Math.max(24,l.surname.length*i+8);o.length>0&&a+s+u>n?(r.push(o),o=[l],a=u):(a+=(o.length>0?s:0)+u,o.push(l))}return o.length>0&&r.push(o),r}function mt(t,e,n,r,o,a){let s=n==="dark",l=a??(s?"#0f172a":"#ffffff"),i=s?"#1e2948":"#eef2ff",u=s?"#3b1d2e":"#fff1f2",g=s?"#334155":"#cbd5e1",p=s?"#f1f5f9":"#0f172a",y=s?"#94a3b8":"#475569",f=s?"#93c5fd":"#1d4ed8",m=s?"#f9a8d4":"#be185d",b=20,w=54,E=420,N=14,C=b+w+N,v=C+E+N,S=v+E+b,P=$=>Math.max(12,26-$*2.5),M=$=>e?$:$.filter(_=>_.person!==null),d=t.rows.map($=>{let _=P($.generation),K=Math.round(_*1.45),O=Te(M($.paternal),_,E-24),q=Te(M($.maternal),_,E-24),B=Math.max(O.length,q.length,1),j=Math.max(46,B*K+22);return{row:$,fs:_,lineH:K,patLines:O,matLines:q,height:j}}),c=56,h=54,k=c+h+14,I=k+26,A=I+d.reduce(($,_)=>$+_.height+10,0)+b,D=o||r.heading(t.rootName),T=r.summary(t.uniqueSurnames.length,t.knownCount),z=[`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${A}" viewBox="0 0 ${S} ${A}">`,`<rect width="100%" height="100%" fill="${l}"/>`,`<text x="${b}" y="${b+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" font-weight="700" fill="${p}">${U(D)}</text>`,`<text x="${S-b}" y="${b+18}" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" fill="${y}">${U(T)}</text>`,`<rect x="${b}" y="${c}" width="${S-b*2}" height="${h}" rx="8" fill="${s?"#1e293b":"#f8fafc"}" stroke="${g}"/>`,`<text x="${S/2}" y="${c+36}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="28" font-weight="800" fill="${p}">${U(t.rootSlot.surname)}</text>`,`<text x="${C+E/2}" y="${k+16}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${f}">${U(r.paternal.toUpperCase())}</text>`,`<text x="${v+E/2}" y="${k+16}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${m}">${U(r.maternal.toUpperCase())}</text>`],F=I;for(let{row:$,fs:_,lineH:K,patLines:O,matLines:q,height:B}of d){z.push(`<text x="${b+w/2}" y="${F+B/2+4}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="${y}">${U(r.genLabel($.generation).toUpperCase())}</text>`,`<rect x="${C}" y="${F}" width="${E}" height="${B}" rx="6" fill="${i}" stroke="${g}" stroke-width="0.75"/>`,`<rect x="${v}" y="${F}" width="${E}" height="${B}" rx="6" fill="${u}" stroke="${g}" stroke-width="0.75"/>`);let j=(H,ye,Fe)=>{if(H.length===0){z.push(`<text x="${ye+E/2}" y="${F+B/2+4}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="13" fill="${y}">\u2014</text>`);return}let Ue=H.length*K,Ke=F+(B-Ue)/2+_*.88;H.forEach((qe,je)=>{let We=Ke+je*K,He=qe.map((Y,Ge)=>{let ke=Ge>0?`<tspan font-size="${Math.max(11,_-2)}" font-weight="400" fill="${y}" fill-opacity="0.6">  \xB7  </tspan>`:"";if(!Y.person)return`${ke}<tspan font-size="12" font-weight="400" fill="${y}" fill-opacity="0.6">[?]</tspan>`;let Ve=Y.isNew?"800":"400",Ye=Y.isNew?"1":"0.72";return`${ke}<tspan font-size="${_}" font-weight="${Ve}" fill="${Fe}" fill-opacity="${Ye}">${U(Y.surname)}</tspan>`}).join("");z.push(`<text x="${ye+E/2}" y="${We}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif">${He}</text>`)})};j(O,C,f),j(q,v,m),F+=B+10}return z.push("</svg>"),z.join("")}async function Be(t,e,n){let r=e==="print-html"?"light":t.theme,o=typeof n?.backgroundColor=="string"?n.backgroundColor:e==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#ffffff",a=mt(t.model,t.showUnknowns,r,t.messages,typeof n?.title=="string"?n.title:void 0,o),s=Me(a,t.notice),l=(t.rootOaksId||"surnames").replace(/[^a-zA-Z0-9_-]+/g,"_");if(e==="svg")return{mimeType:"image/svg+xml",data:s,filename:`${l}-surnames.svg`};if(e==="png"){let i=new DOMParser().parseFromString(s,"image/svg+xml").documentElement,u=typeof n?.scale=="number"&&Number.isFinite(n.scale)&&n.scale>0?n.scale:2;return _e(i,u),{mimeType:"image/png",data:await Pe(i,{scale:u,backgroundColor:o,inlineBlobImages:!1}),filename:`${l}-surnames.png`}}if(e==="print-html"){let i=Ne(t.messages.heading(t.model.rootName));return{mimeType:"text/html",data:`<!doctype html>
<html lang="${t.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${i}</title>
  <style>
    @page { margin: 12mm; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  </style>
</head>
<body>${s}</body>
</html>`,filename:`${l}-surnames.html`}}throw new Error(`Unsupported export format: ${e}`)}function Oe(t,e,n,r){if(t===1)return e;let o=t%10,a=t%100;return o>=2&&o<=4&&(a<12||a>14)?n:r}var ht={lang:"en",title:"Ancestor Surnames",paternal:"Paternal",maternal:"Maternal",loading:"Gathering ancestor surnames\u2026",emptyNoRoot:"Select a person to display their ancestor surnames.",emptyError:t=>`Unable to load ancestors for profile ${t}.`,summary:(t,e)=>`${t} unique ${t===1?"surname":"surnames"} \xB7 ${e} known ${e===1?"profile":"profiles"}`,genLabel:t=>t===0?"Root":`Gen ${t}`,uniqueSurnamesLabel:"Unique surnames:",heading:t=>`Ancestor Surnames for ${t}`,focusHint:"Click to select \xB7 double-click to set as root"},pt={lang:"pl",title:"Nazwiska przodk\xF3w",paternal:"Ze strony ojca",maternal:"Ze strony matki",loading:"Zbieranie nazwisk przodk\xF3w\u2026",emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 nazwiska jej przodk\xF3w.",emptyError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 przodk\xF3w dla profilu ${t}.`,summary:(t,e)=>`${t} ${Oe(t,"unikalne nazwisko","unikalne nazwiska","unikalnych nazwisk")} \xB7 ${e} ${Oe(e,"znany profil","znane profile","znanych profili")}`,genLabel:t=>t===0?"Korze\u0144":`Pok. ${t}`,uniqueSurnamesLabel:"Unikalne nazwiska:",heading:t=>`Nazwiska przodk\xF3w: ${t}`,focusHint:"Kliknij, aby zaznaczy\u0107 \xB7 kliknij dwukrotnie, aby ustawi\u0107 jako korze\u0144"};function be(t){return(t??"en").toLowerCase().startsWith("pl")?pt:ht}function ie(t){let e=t.toLowerCase().startsWith("pl");return{sections:[{id:"surnames",title:e?"Nazwiska przodk\xF3w":"Ancestor Surnames",fields:[{key:"generations",type:"number",label:e?"Pokolenia przodk\xF3w":"Ancestor generations",default:6,min:2,max:8,step:1},{key:"showUnknowns",type:"boolean",label:e?"Poka\u017C nieznane [?]":"Show unknown [?] placeholders",default:!0}]}]}}function we(t){let e=Number(t?.generations??6);return{generations:Number.isInteger(e)&&e>=2&&e<=8?e:6,showUnknowns:t?.showUnknowns!==!1}}var Re=`/* WikiTree Surnames List \u2014 OAKS v1 Plugin Styles */

:root {
  --sn-bg: #ffffff;
  --sn-surface: #f8fafc;
  --sn-text: #0f172a;
  --sn-muted: #64748b;
  --sn-border: #cbd5e1;
  --sn-pat-bg: #eef2ff;
  --sn-pat-border: #c7d2fe;
  --sn-pat-text: #1e40af;
  --sn-mat-bg: #fff1f2;
  --sn-mat-border: #fecdd3;
  --sn-mat-text: #be123c;
  --sn-highlight-bg: #fef08a;
  --sn-highlight-ring: #ca8a04;
  --sn-selected-bg: var(--oaks-selection-soft, rgba(15, 23, 42, 0.14));
  --sn-selected-ring: var(--oaks-selection, #0f172a);
}

[data-theme='dark'] {
  --sn-bg: #0f172a;
  --sn-surface: #1e293b;
  --sn-text: #f1f5f9;
  --sn-muted: #94a3b8;
  --sn-border: #334155;
  --sn-pat-bg: rgba(59, 130, 246, 0.14);
  --sn-pat-border: rgba(96, 165, 250, 0.35);
  --sn-pat-text: #93c5fd;
  --sn-mat-bg: rgba(244, 63, 94, 0.14);
  --sn-mat-border: rgba(251, 113, 133, 0.35);
  --sn-mat-text: #fda4af;
  --sn-highlight-bg: rgba(250, 204, 21, 0.28);
  --sn-highlight-ring: #eab308;
  --sn-selected-bg: var(--oaks-selection-soft, rgba(248, 250, 252, 0.22));
  --sn-selected-ring: var(--oaks-selection, #f8fafc);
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
  background: var(--sn-bg);
  color: var(--sn-text);
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    sans-serif;
  font-size: 13px;
}

.sn-root {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.sn-summary {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--sn-muted);
}

.sn-body {
  position: relative;
  flex: 1 1 auto;
  overflow: auto;
  padding: 16px 18px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sn-root-banner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 16px;
  border-radius: 10px;
  background: var(--sn-surface);
  border: 1px solid var(--sn-border);
}

.sn-root-name {
  font-size: 12px;
  color: var(--sn-muted);
}

.sn-col-headers {
  display: grid;
  grid-template-columns: 56px 1fr 1fr;
  gap: 10px;
  align-items: center;
}

.sn-col-title {
  text-align: center;
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 4px 0;
}

.sn-col-title.is-pat {
  color: var(--sn-pat-text);
}

.sn-col-title.is-mat {
  color: var(--sn-mat-text);
}

.sn-gen-row {
  display: grid;
  grid-template-columns: 56px 1fr 1fr;
  gap: 10px;
  align-items: stretch;
}

.sn-gen-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  color: var(--sn-muted);
  text-transform: uppercase;
}

.sn-col {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px 12px;
  padding: 10px 12px;
  border-radius: 8px;
}

.sn-col.is-pat {
  background: var(--sn-pat-bg);
  border: 1px solid var(--sn-pat-border);
}

.sn-col.is-mat {
  background: var(--sn-mat-bg);
  border: 1px solid var(--sn-mat-border);
}

.sn-item {
  display: inline-flex;
  align-items: baseline;
  padding: 2px 7px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font-family: inherit;
  line-height: 1.2;
  cursor: pointer;
  transition:
    background-color 0.1s ease,
    border-color 0.1s ease;
}

.sn-col.is-pat .sn-item {
  color: var(--sn-pat-text);
}

.sn-col.is-mat .sn-item {
  color: var(--sn-mat-text);
}

.sn-item.is-new {
  font-weight: 800;
}

.sn-item.is-repeat {
  font-weight: 400;
  opacity: 0.72;
}

.sn-item.is-unknown {
  font-size: 12px;
  color: var(--sn-muted);
  opacity: 0.55;
  cursor: default;
}

.sn-item.gen-0 {
  font-size: 34px;
}
.sn-item.gen-1 {
  font-size: 26px;
}
.sn-item.gen-2 {
  font-size: 21px;
}
.sn-item.gen-3 {
  font-size: 17px;
}
.sn-item.gen-4 {
  font-size: 15px;
}
.sn-item.gen-5 {
  font-size: 13.5px;
}
.sn-item.gen-6 {
  font-size: 12.5px;
}

.sn-item.is-surname-match {
  background: var(--sn-highlight-bg);
  border-color: var(--sn-highlight-ring);
  opacity: 1;
}

.sn-item.is-selected {
  background: var(--sn-selected-bg);
  border-color: var(--sn-selected-ring);
  opacity: 1;
}

.sn-ribbon {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--sn-surface);
  border: 1px solid var(--sn-border);
}

.sn-ribbon-label {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--sn-muted);
  margin-right: 4px;
}

.sn-chip {
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid var(--sn-border);
  background: var(--sn-bg);
  color: var(--sn-text);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}

.sn-chip.is-surname-match {
  background: var(--sn-highlight-bg);
  border-color: var(--sn-highlight-ring);
}

.sn-hint {
  margin: 0;
  text-align: center;
  font-size: 11.5px;
  color: var(--sn-muted);
}

.sn-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  font-size: 14px;
  color: var(--sn-muted);
  pointer-events: none;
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
`;function bt(t){return t?t.LastNameAtBirth.trim()||t.LastNameCurrent.trim():""}function ze(t,e,n){let r=t.get(e)??null,o=new Map,a=(f,m)=>{if(!f)return{person:null,surname:"[?]",normalizedKey:"",oaksId:null,displayName:"",isNew:!1,generation:m};s.add(f.Id);let b=bt(f),w=b.toLocaleLowerCase(),E=o.get(w),N=!E&&!!w;return w&&(E?E.count+=1:o.set(w,{surname:b,count:1,firstGen:m})),{person:f,surname:b||"[?]",normalizedKey:w,oaksId:f.Name||String(f.Id),displayName:f.ShortName||f.LongNamePrivate||f.Name,isNew:N,generation:m}},s=new Set,l=a(r,0),i=(f,m)=>{if(!f)return null;let b=f[m];return b>0?t.get(b)??null:null},u=[],g=[i(r,"Father")],p=[i(r,"Mother")];for(let f=1;f<=n;f++){let m=g.some(Boolean)||p.some(Boolean);if(!m)break;let b=[],w=[];for(let C of g)b.push(a(C,f)),w.push(i(C,"Father"),i(C,"Mother"));let E=[],N=[];for(let C of p)E.push(a(C,f)),N.push(i(C,"Father"),i(C,"Mother"));u.push({generation:f,paternal:b,maternal:E,hasAnyKnown:m}),g=w,p=N}let y=[...o.entries()].map(([f,m])=>({normalizedKey:f,...m})).sort((f,m)=>f.firstGen-m.firstGen||f.surname.localeCompare(m.surname));return{rootName:r?.ShortName||r?.LongNamePrivate||r?.Name||String(e),rootSlot:l,rows:u,uniqueSurnames:y,knownCount:s.size}}var wt="SurnamesList",yt=["Id","Name","FirstName","RealName","LastNameAtBirth","LastNameCurrent","Gender","Father","Mother"],le=class{ctx;bridge;scope=new W;chrome=new Z;style;get notice(){return this.scope.notice(this.messages.lang)}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=Ce();bodyEl;emptyEl;settings;theme;messages;currentRootOaksId;selectedOaksId;people=new Map;rootNumericId=null;model=null;destroyed=!1;constructor(e,n){this.ctx=n,this.settings=we(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=be(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=ge(n)}mount(){this.style=ce(Re,"surnames-list-oaks-styles"),ue(this.theme),this.buildShell(),this.chrome.mount(()=>{this.selectedOaksId&&this.ctx.setRootPerson(this.selectedOaksId)}),this.refreshChrome(),this.loadData()}async setRoot(e){this.currentRootOaksId=e,await this.loadData()}setSelected(e){this.selectedOaksId=e,this.refreshChrome(),this.syncSelected()}async updateSettings(e){let n=this.settings.generations;this.settings=we(e),n!==this.settings.generations?await this.loadData():this.model&&this.renderModel()}setTheme(e){this.theme=e==="dark"?"dark":"light",ue(this.theme)}setLocale(e){this.messages=be(e),this.refreshChrome(),this.ctx.setSettingsSchema(ie(e)),this.model?this.renderModel():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,n){if(!this.model)throw new Error("No surname data available to export.");return Be({model:this.model,rootOaksId:this.currentRootOaksId,notice:this.notice,showUnknowns:this.settings.showUnknowns,theme:this.theme,messages:this.messages},e,n)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.style?.remove(),this.chrome.destroy()}buildShell(){let e=document.getElementById("app"),n=document.createElement("section");n.className="sn-root",n.setAttribute("aria-label",this.messages.title),this.bodyEl=document.createElement("div"),this.bodyEl.className="sn-body",this.emptyEl=document.createElement("div"),this.emptyEl.className="sn-empty",this.emptyEl.hidden=!0,n.append(this.bodyEl,this.emptyEl),e.replaceChildren(n)}showEmpty(e){this.bodyEl.replaceChildren(),this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:e,signal:n}=this.renderCtrl.begin(),r=new W;if(this.scope=r,this.bridge.clearCache(),this.people.clear(),this.model=null,this.rootNumericId=null,this.refreshChrome(),!this.currentRootOaksId){this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let o=await this.bridge.resolveNumericRootId(this.currentRootOaksId,n,r);if(!e()||this.destroyed)return;let{people:a}=await this.bridge.getScopedPeople(wt,[o],yt,{signal:n,scope:r,ancestors:this.settings.generations,limit:1e3});if(!e()||this.destroyed)return;let s=new Map;for(let i of Object.values(a))i.Id>0&&s.set(i.Id,i);if(s.size===0)throw new Error("No profiles returned");let l=Number(o);if(!s.has(l))throw new Error("Missing requested root");this.rootNumericId=l,this.people=s,this.model=ze(this.people,this.rootNumericId,this.settings.generations),this.refreshChrome(),this.hideEmpty(),this.renderModel()}catch(o){if(de(o)||!e()||this.destroyed)return;this.people.clear(),this.rootNumericId=null,this.model=null,this.showEmpty(this.messages.emptyError(this.currentRootOaksId))}}highlightSurname(e){let n=this.bodyEl.querySelectorAll("[data-surname-key]");for(let r of n)r.classList.toggle("is-surname-match",!!(e&&r.dataset.surnameKey===e))}createSlotButton(e){if(!e.person){let a=document.createElement("span");return a.className="sn-item is-unknown",a.textContent="[?]",a}let n=document.createElement("button");n.type="button";let r=`gen-${Math.min(6,e.generation)}`,o=!!(this.selectedOaksId&&e.oaksId===this.selectedOaksId);return n.className=`sn-item ${r} ${e.isNew?"is-new":"is-repeat"}${o?" is-selected":""}`,n.textContent=e.surname,e.normalizedKey||n.setAttribute("aria-label",this.messages.lang==="pl"?"Nieznane nazwisko":"Unknown surname"),n.addEventListener("keydown",a=>{a.key==="Enter"&&(a.preventDefault(),!a.repeat&&e.oaksId&&e.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(e.oaksId))}),n.title=`${e.displayName} (${this.messages.genLabel(e.generation)})`,n.dataset.surnameKey=e.normalizedKey,e.oaksId&&(n.dataset.oaksId=e.oaksId),n.addEventListener("focus",()=>this.highlightSurname(e.normalizedKey)),n.addEventListener("blur",()=>this.highlightSurname(null)),n.addEventListener("mouseenter",()=>this.highlightSurname(e.normalizedKey)),n.addEventListener("mouseleave",()=>this.highlightSurname(null)),n.addEventListener("click",()=>{e.oaksId&&(this.selectedOaksId=e.oaksId,this.refreshChrome(),this.syncSelected(),this.ctx.selectPerson(e.oaksId))}),n.addEventListener("dblclick",()=>{e.oaksId&&e.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(e.oaksId)}),n}renderModel(){if(!this.model)return;let e=this.model;this.bodyEl.replaceChildren();let n=document.createElement("div");n.className="sn-root-banner";let r=document.createElement("span");r.className="sn-root-name",r.textContent=this.messages.heading(e.rootName);let o=document.createElement("p");if(o.className="sn-summary",o.setAttribute("role","status"),o.textContent=this.messages.summary(e.uniqueSurnames.length,e.knownCount),n.append(r,this.createSlotButton(e.rootSlot),o),this.bodyEl.append(n),e.rows.length>0){let s=document.createElement("div");s.className="sn-col-headers";let l=document.createElement("div"),i=document.createElement("div");i.className="sn-col-title is-pat",i.textContent=this.messages.paternal;let u=document.createElement("div");u.className="sn-col-title is-mat",u.textContent=this.messages.maternal,s.append(l,i,u),this.bodyEl.append(s)}for(let s of e.rows){let l=document.createElement("div");l.className="sn-gen-row";let i=document.createElement("div");i.className="sn-gen-badge",i.textContent=this.messages.genLabel(s.generation);let u=document.createElement("div");u.className="sn-col is-pat";for(let p of s.paternal)!this.settings.showUnknowns&&!p.person||u.append(this.createSlotButton(p));let g=document.createElement("div");g.className="sn-col is-mat";for(let p of s.maternal)!this.settings.showUnknowns&&!p.person||g.append(this.createSlotButton(p));l.append(i,u,g),this.bodyEl.append(l)}if(e.uniqueSurnames.length>0){let s=document.createElement("div");s.className="sn-ribbon";let l=document.createElement("span");l.className="sn-ribbon-label",l.textContent=this.messages.uniqueSurnamesLabel,s.append(l);for(let i of e.uniqueSurnames){let u=document.createElement("button");u.type="button",u.className="sn-chip",u.dataset.surnameKey=i.normalizedKey,u.textContent=i.count>1?`${i.surname} \xD7${i.count}`:i.surname,u.addEventListener("focus",()=>this.highlightSurname(i.normalizedKey)),u.addEventListener("blur",()=>this.highlightSurname(null)),u.addEventListener("mouseenter",()=>this.highlightSurname(i.normalizedKey)),u.addEventListener("mouseleave",()=>this.highlightSurname(null)),s.append(u)}this.bodyEl.append(s)}let a=document.createElement("p");a.className="sn-hint",a.textContent=this.messages.focusHint,this.bodyEl.append(a)}syncSelected(){for(let e of this.bodyEl.querySelectorAll(".sn-item[data-oaks-id]"))e.classList.toggle("is-selected",!!(this.selectedOaksId&&e.dataset.oaksId===this.selectedOaksId))}};function kt(){let t=null;return{onInit(e,n){return t=new le(e,n),t.mount(),{settingsSchema:ie(e.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(e){t?.setRoot(e)},onSelectedPersonChange(e){t?.setSelected(e)},onSettingsChange(e){t?.updateSettings(e)},onThemeChange(e){t?.setTheme(e)},onLocaleChange(e){t?.setLocale(e)},async onExport(e,n){if(!t)throw new Error("Plugin not initialized");return t.handleExport(e,n)},onDestroy(){t?.destroy(),t=null}}}Ie(kt);})();
/*!
 * surnames-list-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/surnames/surnames.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
