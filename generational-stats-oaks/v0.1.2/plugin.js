"use strict";(()=>{var j=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},J=new Map;function ve(t){return J.get(t)}function Se(t,e){let n=null,r=d=>{e?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=d)},o=!1,a=0,s=null,i=new Map,l=new Map,b=new Set,w=null,x=null,E=(d,u)=>{!n||o||(u&&u.length>0?n.postMessage(d,u):n.postMessage(d))},f=d=>E(d),g=(d,u,k)=>{if(o||!n)return Promise.reject(new j({code:"CANCELLED",message:"Plugin session is not active"}));if(k?.aborted)return Promise.reject(new j({code:"CANCELLED",message:"Request aborted"}));let P=`p_${++a}`;return new Promise((c,p)=>{let C;if(k){let N=()=>{i.get(P)&&(i.delete(P),f({kind:"notification",method:"cancelRequest",params:{requestId:P}}),p(new j({code:"CANCELLED",message:"Request cancelled"})))};k.addEventListener("abort",N,{once:!0}),C=()=>k.removeEventListener("abort",N)}i.set(P,{resolve:c,reject:p,cleanupAbort:C}),E({kind:"request",requestId:P,method:d,params:u})})},h=d=>({get init(){return s??d},getPeople:(u,k)=>g("getPeople",u,k?.signal),getAncestors:(u,k)=>g("getAncestors",u,k?.signal),getDescendants:(u,k)=>g("getDescendants",u,k?.signal),getAll:u=>g("getAll",{},u?.signal),getMedia:(u,k)=>g("getMedia",u,k?.signal),async getMediaObjectUrl(u,k){let P=await g("getMedia",{mediaId:u,maxWidth:k?.maxWidth,maxHeight:k?.maxHeight},k?.signal),c=new Blob([P.data],{type:P.mimeType||"application/octet-stream"}),p=URL.createObjectURL(c);return b.add(p),J.set(p,c),p},revokeMediaObjectUrl(u){if(b.delete(u)){J.delete(u);try{URL.revokeObjectURL(u)}catch{}}},openPersonLink:(u,k)=>g("openPersonLink",{personId:u,url:k}),selectPerson:u=>f({kind:"notification",method:"selectPerson",params:{personId:u}}),setRootPerson:u=>f({kind:"notification",method:"requestRootPerson",params:{personId:u}}),setPluginState:u=>f({kind:"notification",method:"updatePluginState",params:{pluginState:u}}),setSettingsSchema:u=>f({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:u}}),reportFatalError:(u,k)=>f({kind:"notification",method:"fatalError",params:{message:u,stack:k}})}),m=null,I=!1,y=[],v=Promise.resolve(),A=async d=>{if(!o)try{switch(d.method){case"setRootPerson":{s&&(s={...s,rootPersonId:d.params.personId}),m&&t.onRootPersonChange&&await t.onRootPersonChange(d.params.personId,m);break}case"setSelectedPerson":{s&&(s={...s,selectedPersonId:d.params.personId}),m&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(d.params.personId,m);break}case"setSettings":{s&&(s={...s,settings:d.params.settings}),m&&t.onSettingsChange&&await t.onSettingsChange(d.params.settings,m);break}case"setLocale":{r(d.params.locale),s&&(s={...s,locale:d.params.locale}),m&&t.onLocaleChange&&await t.onLocaleChange(d.params.locale,m);break}case"setTheme":{s&&(s={...s,theme:d.params.theme}),m&&t.onThemeChange&&await t.onThemeChange(d.params.theme,m);break}}}catch(u){let k=u instanceof Error?u.message:String(u),P=u instanceof Error?u.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:k,stack:P}})}},$=d=>{v=v.then(()=>A(d))},D=async d=>{if(o)return;let u=d.data;if(!(!u||typeof u!="object")){if(u.kind==="response"){let k=i.get(u.requestId);if(!k)return;i.delete(u.requestId),k.cleanupAbort?.();let P=u.payload;P.ok?k.resolve(P.result):k.reject(new j(P.error));return}if(u.kind==="request"&&u.method==="export"){if(!m||!t.onExport){E({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${u.params.format}" is not implemented`}}});return}let k=new AbortController;l.set(u.requestId,k);try{let P=k.signal;if(await new Promise(C=>{let N=()=>{P.removeEventListener("abort",N),C()};P.addEventListener("abort",N,{once:!0}),v.then(N)}),P.aborted)throw new DOMException("Export cancelled","AbortError");let c=await t.onExport(u.params.format,u.params.options,m,k.signal);if(k.signal.aborted){E({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let p=c.data instanceof ArrayBuffer?[c.data]:[];E({kind:"response",requestId:u.requestId,payload:{ok:!0,result:c}},p)}catch(P){if(k.signal.aborted||P instanceof DOMException&&P.name==="AbortError"){E({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let c=P instanceof Error?P.message:String(P),p=P instanceof j?{code:P.code,message:P.message,...P.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:c};E({kind:"response",requestId:u.requestId,payload:{ok:!1,error:p}})}finally{l.get(u.requestId)===k&&l.delete(u.requestId)}return}if(u.kind==="notification"){if(u.method==="cancelRequest"){let k=l.get(u.params.requestId);k&&(k.abort(),l.delete(u.params.requestId));return}if(u.method==="init"){try{r(u.params.locale),s=u.params,m=h(u.params);let k=await t.onInit(u.params,m);if(o)return;f({kind:"notification",method:"ready",params:k}),I=!0;let P=y.splice(0);for(let c of P)$(c)}catch(k){let P=k instanceof Error?k.message:String(k),c=k instanceof Error?k.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:P,stack:c}})}return}I?$(u):y.push(u)}}},_=d=>{n||o||(n=d,n.onmessage=u=>{D(u)},n.start(),f({kind:"notification",method:"booted"}))};if(e?.port)_(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)_(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(_),w=d=>{if(d.source!==window.parent)return;let u=d.data;!u||u.type!=="oaks:bootstrap"||u.protocolVersion!=="1"||!d.ports?.[0]||(w&&(window.removeEventListener("message",w),w=null),_(d.ports[0]))},window.addEventListener("message",w);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(x=d=>{if(o||!n||d.defaultPrevented)return;let u=d.target;if(u){let C=u.tagName?.toUpperCase();if(C==="INPUT"||C==="TEXTAREA"||C==="SELECT"||u.isContentEditable||u.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let k=d.key==="Escape"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,P=d.key==="/"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,c=(d.key==="k"||d.key==="K")&&(d.metaKey||d.ctrlKey)&&!d.altKey,p=d.altKey&&!d.ctrlKey&&!d.metaKey&&(d.key==="1"||d.key==="2"||d.key==="3"||d.code==="Digit1"||d.code==="Digit2"||d.code==="Digit3");!k&&!P&&!c&&!p||(d.preventDefault(),f({kind:"notification",method:"hostShortcut",params:{key:d.key,...d.code?{code:d.code}:{},...d.ctrlKey?{ctrlKey:!0}:{},...d.metaKey?{metaKey:!0}:{},...d.altKey?{altKey:!0}:{},...d.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",x)),{destroy(){if(!o){if(o=!0,y.length=0,typeof window<"u"&&(w&&(window.removeEventListener("message",w),w=null),x&&(window.removeEventListener("keydown",x),x=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let d=window.__OAKS_PORT_CALLBACKS__.indexOf(_);d!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(d,1)}for(let[,d]of l)d.abort();l.clear();for(let[,d]of i)d.cleanupAbort?.(),d.reject(new j({code:"CANCELLED",message:"Plugin destroyed"}));i.clear();for(let d of b){J.delete(d);try{URL.revokeObjectURL(d)}catch{}}if(b.clear(),n){try{n.close()}catch{}n=null}t.onDestroy?.()}}}}var qe={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Ye={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},We=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function Ae(t){return t.replace(/[&<>"']/g,e=>qe[e]??e)}function V(t){return t.replace(We,"").replace(/[&<>"']/g,e=>Ye[e]??e)}function fe(t,e){if(e){let r=document.getElementById(e);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=t,r}let n=document.createElement("style");return e&&(n.id=e),n.textContent=t,(document.head??document.documentElement).appendChild(n),n}function me(t){return!!(t instanceof j&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Ne(){let t=0,e=null,n=()=>{t+=1,e?.abort(),e=null},r=()=>{e?.abort();let o=++t,a=new AbortController;return e=a,{seq:o,signal:a.signal,isCurrent:()=>o===t&&!a.signal.aborted}};return{begin:r,cancel:n,async run(o){let a=r();try{let s=await o(a);return a.isCurrent()?s:void 0}catch(s){if(!a.isCurrent()||me(s))return;throw s}}}}function Ce(t){return new Promise((e,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?e(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(t)})}function Ve(t){return new Promise((e,n)=>{let r=new Image;r.onload=()=>{let o=r.naturalWidth||r.width,a=r.naturalHeight||r.height;if(o<=0||a<=0){n(new Error("Image has zero dimensions"));return}let s=document.createElement("canvas");s.width=o,s.height=a;let i=s.getContext("2d");if(!i){n(new Error("Could not obtain 2D canvas context"));return}i.drawImage(r,0,0);try{e(s.toDataURL("image/png"))}catch(l){n(l instanceof Error?l:new Error(String(l)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=t})}async function He(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=ve(t);if(e)return Ce(e);if(typeof Image<"u"&&typeof document<"u")return Ve(t);let n=await fetch(t);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Ce(await n.blob())}async function Xe(t){let e=t.cloneNode(!0),n=new Map,r=s=>{let i=n.get(s);return i||(i=He(s),n.set(s,i)),i},o=Array.from(e.querySelectorAll("image")),a=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...o.map(async s=>{let i=s.getAttribute("href")??s.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(i.startsWith("blob:"))try{let l=await r(i);s.setAttribute("href",l),s.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&s.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",l)}catch{}}),...a.map(async s=>{let i=s.getAttribute("src")??"";if(i.startsWith("blob:"))try{let l=await r(i);s.setAttribute("src",l)}catch{}})]),e}var Je={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-selection":"#0f172a","--oaks-selection-soft":"rgba(15, 23, 42, 0.14)","--oaks-selection-shadow":"drop-shadow(0 0 4px rgba(15, 23, 42, 0.48))","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},Ze={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-selection":"#f8fafc","--oaks-selection-soft":"rgba(248, 250, 252, 0.22)","--oaks-selection-shadow":"drop-shadow(0 0 5px rgba(248, 250, 252, 0.55))","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function Qe(t){let e=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",r=(t??e)==="dark"?Ze:Je,o=!t&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,a=[];for(let[s,i]of Object.entries(r)){let l=o?.getPropertyValue(s).trim();a.push(`${s}: ${l||i};`)}return`:root, svg {
  ${a.join(`
  `)}
}`}async function et(t,e={}){let r=e.inlineBlobImages??!0?await Xe(t):t.cloneNode(!0);for(let a of e.stripSelectors??[])r.querySelectorAll(a).forEach(s=>s.remove());let o=[];if(e.resolveCssVariables&&o.push(Qe(e.theme)),e.css&&o.push(e.css),o.length>0){let a=document.createElementNS("http://www.w3.org/2000/svg","style");a.textContent=o.join(`
`),r.insertBefore(a,r.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&r.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&r.setAttribute("height",String(Math.round(e.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Ee(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function tt(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let n=Ee(t.getAttribute("width")),r=Ee(t.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let o=t.getBoundingClientRect();return{width:Math.max(1,Math.round(o.width||800)),height:Math.max(1,Math.round(o.height||600))}}async function nt(t,e={}){let n=tt(t),r=e.width??n.width,o=e.height??n.height,a=e.scale??2;if(!Number.isFinite(r)||!Number.isFinite(o)||r<=0||o<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(a)||a<=0)throw new Error("SVG rasterization scale must be a positive finite number");let s=Math.max(1,Math.round(r)),i=Math.max(1,Math.round(o)),l=Math.max(.25,a),b=e.maxCanvasPixels??64e6;s*l*(i*l)>b&&(l=Math.sqrt(b/(s*i)));let x=await et(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,resolveCssVariables:e.resolveCssVariables??!0,theme:e.theme,stripSelectors:e.stripSelectors,width:s,height:i}),E=new Blob([x],{type:"image/svg+xml;charset=utf-8"}),f=URL.createObjectURL(E);try{let g=await new Promise((I,y)=>{let v=new Image;v.onload=()=>I(v),v.onerror=()=>y(new Error("Failed to load serialized SVG into Image")),v.src=f}),h=document.createElement("canvas");h.width=Math.max(1,Math.round(s*l)),h.height=Math.max(1,Math.round(i*l));let m=h.getContext("2d");if(!m)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(m.fillStyle=e.backgroundColor,m.fillRect(0,0,h.width,h.height)),m.scale(l,l),m.drawImage(g,0,0,s,i),h}finally{URL.revokeObjectURL(f)}}async function Pe(t,e={}){let n=await nt(t,e);return(await new Promise((o,a)=>{n.toBlob(s=>s?o(s):a(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var rt=`:root {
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
`;function he(t){let e=t==="dark"?"dark":"light";fe(rt,"oaks-theme-tokens"),document.documentElement.dataset.theme=e,document.documentElement.style.colorScheme=e}function Ie(t){let e=globalThis;return typeof window>"u"||e.__vitest_worker__||e.process?.env?.VITEST?null:Se(t())}var Z=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}};var ot={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function Le(t){return t.replace(/[&<>"']/g,e=>ot[e]??e)}function Me(t,e={}){let n=new Map,r=new Map,o=0,a=(s,i)=>{let l=i?.maxWidth??e.maxWidth??"",b=i?.maxHeight??e.maxHeight??"";return`${s}@${l}x${b}`};return{peek(s,i){return n.get(a(s,i))},async get(s,i){let l=i?.signal;if(l?.aborted)return null;let b=a(s,i);if(n.has(b))return n.get(b)??null;let w=r.get(b),x=w??{controller:new AbortController,subscribers:new Set},{controller:E,subscribers:f}=x,g=new Promise(I=>{let y=A=>{l?.removeEventListener("abort",v),f.delete(y),I(A)},v=()=>{y(null),f.size||(r.delete(b),E.abort())};f.add(y),l?.addEventListener("abort",v,{once:!0})});if(w)return g;r.set(b,x);let h=o;return(async()=>{let I=null;try{let y=await t.getMediaObjectUrl(s,{maxWidth:i?.maxWidth??e.maxWidth,maxHeight:i?.maxHeight??e.maxHeight,signal:E.signal});h!==o||E.signal.aborted?t.revokeMediaObjectUrl(y):(n.set(b,y),I=y)}catch(y){h===o&&!E.signal.aborted&&!st(y)&&n.set(b,null)}finally{r.get(b)===x&&r.delete(b);for(let y of f)y(I)}})(),g},clear(){o+=1;for(let s of n.values())s&&t.revokeMediaObjectUrl(s);n.clear();for(let{controller:s,subscribers:i}of r.values()){for(let l of i)l(null);s.abort()}r.clear()}}}function st(t){return!!(t instanceof Z&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function $e(t,e){return t.scope?.truncated===!0?!0:t.scope?.truncated===!1?!1:!!(e&&e.isEager===!1&&t.complete===!1)}var q=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(e,n){this.sourcePartial||=$e(e,n)}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(e){let n=e==="pl";return[this.sourcePartial&&(n?"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.":"Source data may be incomplete."),this.clipped&&(n?"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.":"Profile limit reached. Results are partial."),this.missingRelatives&&(n?"Brakuje danych o krewnych.":"Some relatives could not be loaded.")].filter(Boolean).join(" ")}};function De(t,e){if(!e)return t;let n=t.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!n)throw new Error("Missing SVG dimensions");let r=Math.max(Number(n[1]),e.length*9+32),o=Number(n[2])+32;return t.replace(n[0],n[0].replace(/width="\d+" height="\d+"/,`width="${r}" height="${o}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${r} ${o}"`)).replace("</svg>",`<rect y="${o-32}" width="${r}" height="32" fill="#f1f5f9"/><text x="12" y="${o-11}" font-family="sans-serif" font-size="13" fill="#334155">${Le(e)}</text></svg>`)}function Re(t,e){let n=Number(t.getAttribute("width"))*e,r=Number(t.getAttribute("height"))*e;if(!(n>0&&r>0&&n<=16384&&r<=16384&&n*r<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var Q=class{notice=document.createElement("div");promote=document.createElement("button");section;mount(e){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=e,this.section.prepend(this.notice,this.promote)}update(e,n,r,o){this.section.lang=e.lang,this.section.setAttribute("aria-label",e.title),this.notice.textContent=n,this.notice.hidden=!n,this.promote.hidden=!r||r===o,this.promote.textContent=e.lang==="pl"?"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105":"Show chart for this person"}destroy(){this.section?.remove()}};var ee=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],te=["January","February","March","April","May","June","July","August","September","October","November","December"];function M(t){return typeof t=="string"?t.trim():""}function pe(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function ge(t){let e=M(t);if(!e||e.startsWith("0000"))return"unknown";let n=/^(\d{3,4})/.exec(e);if(!n)return"unknown";let r=Number.parseInt(n[1],10);return!Number.isFinite(r)||r<=0?"unknown":`${Math.floor(r/10)*10}s`}function Oe(t){let e=M(t);return e||"0000-00-00"}function ne(t){if(!t)return;let e=Array.isArray(t)?t.map(r=>[String(r.Id??r.Name??""),r]):Object.entries(t);if(e.length===0)return;let n={};for(let[r,o]of e){if(!o||typeof o!="object")continue;let a=re(o,!1),s=a.Id>0?String(a.Id):r;s&&(n[s]=a)}return Object.keys(n).length>0?n:void 0}function re(t,e=!0){let n=pe(t.Id),r=M(t.Name)||(n>0?String(n):""),o=M(t.FirstName),a=M(t.MiddleName),s=M(t.RealName)||o,i=M(t.LastNameAtBirth),l=M(t.LastNameCurrent)||i,b=M(t.LongName),w=M(t.LongNamePrivate),x=M(t.ShortName),E=M(t.BirthName),f=M(t.BirthNamePrivate),h=[s||o,l||i].filter(Boolean).join(" ").trim(),m=[M(t.Prefix),o||s,a,i&&l&&i!==l?`(${i}) ${l}`:l||i,M(t.Suffix)].filter(Boolean).join(" ").trim(),I=[o||s,a,i].filter(Boolean).join(" ").trim(),y=b||m||w||h||r||"Unknown",v=w||y,A=x||h||v||y||r||"Unknown",$=E||I||A,D=f||$,_=Oe(t.BirthDate),d=Oe(t.DeathDate),u=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},k={BirthDate:u.BirthDate??(_!=="0000-00-00"?"certain":""),DeathDate:u.DeathDate??(d!=="0000-00-00"?"certain":""),...u},P=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,c=typeof t.IsLiving=="number"?t.IsLiving:d!=="0000-00-00"?0:1,p=M(t.marriage_date)||void 0,C=M(t.marriage_location)||void 0,N=M(t.marriage_end_date)||void 0,{Parents:R,Spouses:S,Children:L,Siblings:O,...U}=t,F={...U,Id:n,Name:r,ShortName:A,BirthName:$,BirthNamePrivate:D,LongName:y,LongNamePrivate:v,RealName:s,FirstName:o,MiddleName:a,LastNameAtBirth:i,LastNameCurrent:l,Gender:M(t.Gender),BirthDate:_,DeathDate:d,BirthDateDecade:M(t.BirthDateDecade)||ge(_),DeathDateDecade:M(t.DeathDateDecade)||ge(d),BirthLocation:M(t.BirthLocation),DeathLocation:M(t.DeathLocation),Father:pe(t.Father),Mother:pe(t.Mother),IsLiving:c,Privacy:P,DataStatus:k,...p?{marriage_date:p}:{},...C?{marriage_location:C}:{},...N?{marriage_end_date:N}:{}};if(e){let K=ne(R),G=ne(S),z=ne(L),B=ne(O);K&&(F.Parents=K),G&&(F.Spouses=G),z&&(F.Children=z),B&&(F.Siblings=B)}return F}function oe(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,DataStatus:{...t.DataStatus,...e.DataStatus,BirthDate:e.BirthDate==="0000-00-00"?t.DataStatus.BirthDate:e.DataStatus.BirthDate,DeathDate:e.DeathDate==="0000-00-00"?t.DataStatus.DeathDate:e.DataStatus.DeathDate},BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function be(t,e,n={}){if(!t)return n.returnUnknown??"[unknown]";let r=M(t[e]),o=`${e}Decade`,a=M(t[o]),s=n.returnUnknown??"[unknown]";if(!r||r==="0000-00-00")return a&&a!=="unknown"?a:s;let i=r.split("-"),l=Number.parseInt(i[0]??"0",10),b=Number.parseInt(i[1]??"0",10),w=Number.parseInt(i[2]??"0",10);if(!Number.isFinite(l)||l<=0)return a&&a!=="unknown"?a:s;let x=n.formatString??"D MMM YYYY",E=Number.isFinite(b)&&b>=1&&b<=12,f=E&&Number.isFinite(w)&&w>=1&&w<=31,g;if(x==="YYYY")g=String(l);else if(x==="YYYY-MM-DD"){let h=E?String(b).padStart(2,"0"):"00",m=f?String(w).padStart(2,"0"):"00";g=`${String(l).padStart(4,"0")}-${h}-${m}`}else x==="MMMM D, YYYY"?f?g=`${te[b-1]} ${w}, ${l}`:E?g=`${te[b-1]} ${l}`:g=String(l):x==="MMM D, YYYY"?f?g=`${ee[b-1]} ${w}, ${l}`:E?g=`${ee[b-1]} ${l}`:g=String(l):x==="D MMMM YYYY"?f?g=`${w} ${te[b-1]} ${l}`:E?g=`${te[b-1]} ${l}`:g=String(l):f?g=`${w} ${ee[b-1]} ${l}`:E?g=`${ee[b-1]} ${l}`:g=String(l);if(n.withCertainty!==!1){let h=t.DataStatus?.[e],m=at(h,n.statusFormat??"abbreviations");if(m)return`${m} ${g}`}return g}function at(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function ye(t,e={}){if(!t)return"Unknown";let n=[],r=M(t.Prefix),o=M(t.FirstName)||M(t.RealName),a=M(t.MiddleName),s=e.noNicknames?"":M(t.Nicknames),i=M(t.LastNameAtBirth),l=M(t.LastNameCurrent),b=M(t.Suffix);return r&&n.push(r),o&&n.push(o),a&&n.push(a),s&&n.push(`"${s}"`),i&&l&&i!==l?n.push(`(${i}) ${l}`):(l||i)&&n.push(l||i),b&&n.push(b),n.join(" ").trim()||M(t.LongNamePrivate)||M(t.LongName)||M(t.ShortName)||M(t.Name)||"Unknown"}var H=class extends Error{constructor(e){super(e),this.name="ViewError"}},ae=class{close(){}},X=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function se(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function T(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var ie=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,n={}){this.ctx=e,this.callbacks=n,this.mediaCache=Me(e),this.WikiTreeAPI={Person:X,getPerson:(r,o,a,s)=>this.getPerson(r,o,a,s),getPeople:(r,o,a,s)=>this.getPeople(r,o,a,s),getAncestors:(r,o,a,s)=>this.getAncestors(r,o,a,s),getRelatives:(r,o,a,s)=>this.getRelatives(r,o,a,s),postToAPI:(r,o)=>this.postToAPI(r,o),cookie:(r,o)=>this.cookie(r,o)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:r=>this.callbacks.onStatus?.("notice",r),showWarning:r=>this.callbacks.onStatus?.("warning",r),showError:r=>this.callbacks.onStatus?.("error",r),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:r=>{this.infoPanelHtml=r,this.callbacks.onInfoPanel?.(r,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:r=>{let o=this.resolveToOaksId(r);o&&(this.ctx.setRootPerson(o),this.callbacks.onNavigatePerson?.(o))},selectPerson:r=>{let o=this.resolveToOaksId(r);o&&(this.ctx.selectPerson(o),this.callbacks.onSelectPerson?.(o))}}}resolveToOaksId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;if(this.peopleByOaksId.has(n))return n;if(/^\d+$/.test(n)){let r=Number.parseInt(n,10),o=this.numericIdToOaksId.get(r);if(o)return o}return n}resolveToNumericId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;let r=this.oaksIdToNumericId.get(n);if(r!==void 0)return r;if(/^\d+$/.test(n)){let o=Number.parseInt(n,10);if(this.peopleByNumericId.has(o))return o}return null}getCachedPerson(e){let n=String(e).trim();if(n){if(this.peopleByOaksId.has(n))return this.peopleByOaksId.get(n);if(/^\d+$/.test(n))return this.peopleByNumericId.get(Number.parseInt(n,10))}}async getPhotoBlobUrl(e,n=128,r=128){let o=typeof e=="object"?e:this.getCachedPerson(e);if(!o)return null;let a=this.mediaIndex.get(o.Name)??(typeof o.Photo=="string"&&o.Photo?o.Photo:void 0);return a?this.mediaCache.get(a,{maxWidth:n,maxHeight:r}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let n={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:ae,ViewError:H,wtDate:be,wtCompleteName:ye},r={};for(let o of Object.keys(n))r[o]=e[o],e[o]=n[o];this.savedGlobals=r,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,n]of Object.entries(this.savedGlobals))n===void 0?delete this.installedTarget[e]:this.installedTarget[e]=n;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e,n,r){T(n);let o=this.oaksIdToNumericId.get(e);if(o!==void 0)return String(o);let a=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n});T(n),r?.observe(a,this.ctx.init?.sourceInfo),this.ingestData(a.data);let s=this.oaksIdToNumericId.get(e);return s!==void 0?String(s):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[r,o]of Object.entries(e.mediaIndex))r&&o&&this.mediaIndex.set(r,o);let n=[];for(let r of e.people??[]){let o=re(r,!0),a=this.storePerson(o);n.push(a);for(let s of[o.Parents,o.Spouses,o.Children,o.Siblings])if(s)for(let i of Object.values(s))this.storePerson(i)}return n}storePerson(e){let n=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),r=oe(n,e);return r.Id>0&&(this.peopleByNumericId.set(r.Id,r),r.Name&&(this.numericIdToOaksId.set(r.Id,r.Name),this.oaksIdToNumericId.set(r.Name,r.Id))),r.Name&&this.peopleByOaksId.set(r.Name,r),r}async getPerson(e,n,r,o,a){T(a);let s=this.resolveToOaksId(n);if(!s)return null;let i=await this.ctx.getPeople({ids:[s],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:a});T(a),this.ingestData(i.data);let l=this.getCachedPerson(n)??this.getCachedPerson(s);return l?new X(l):null}async getScopedPeople(e,n,r,o={}){let a=o.scope??new q,[,s,i]=await this.getPeople(e,n,r,{...o,scope:a});return{people:i,byKey:s,scope:a}}async getPeople(e,n,r,o={}){let{signal:a}=o;T(a);let s=se(n);if(s.length===0)return["",{},{}];let i=s.map(A=>({rawKey:A,oaksId:this.resolveToOaksId(A)??A})),l=typeof o.ancestors=="number"&&o.ancestors>0?Math.trunc(o.ancestors):0,b=typeof o.descendants=="number"&&o.descendants>0?Math.trunc(o.descendants):0,w=typeof o.nuclear=="number"&&o.nuclear>0?Math.trunc(o.nuclear):0,x=typeof o.limit=="number"&&o.limit>0?Math.trunc(o.limit):1e3,E=new Map,f=A=>{for(let $ of A){let D=$.Id>0?String($.Id):$.Name;if(!D)continue;let _=E.get(D);E.set(D,oe(_,$))}},g=[];if(l>0)for(let{oaksId:A}of i)g.push(this.ctx.getAncestors({personId:A,generations:l},{signal:a}).then($=>{T(a),o.scope?.observe($,this.ctx.init?.sourceInfo);let D=this.ingestData($.data);f(D)}));if(b>0)for(let{oaksId:A}of i)g.push(this.ctx.getDescendants({personId:A,generations:b},{signal:a}).then($=>{T(a),o.scope?.observe($,this.ctx.init?.sourceInfo);let D=this.ingestData($.data);f(D)}));if(w>0||l===0&&b===0){let A=[...new Set(i.map($=>$.oaksId))];g.push(this.ctx.getPeople({ids:A,depth:w,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:a}).then($=>{T(a),o.scope?.observe($,this.ctx.init?.sourceInfo);let D=this.ingestData($.data);f(D)}))}await Promise.all(g),T(a),o.scope&&E.size>x&&(o.scope.clipped=!0);let h=new Set(i.map(A=>A.oaksId)),m=[...E].sort(([,A],[,$])=>Number(h.has($.Name))-Number(h.has(A.Name))),I={},y=0;for(let[A,$]of m){if(y>=x)break;I[A]=$,y++}let v={};for(let{rawKey:A,oaksId:$}of i){let D=this.getCachedPerson(A)??this.getCachedPerson($);D&&E.has(D.Id?String(D.Id):D.Name)?v[A]={Id:D.Id,Name:D.Name,status:""}:v[A]={status:"Not found"}}return["",v,I]}async getAncestors(e,n,r=5,o,a){T(a);let s=this.resolveToOaksId(n);if(!s)return[];let i=await this.ctx.getAncestors({personId:s,generations:Math.max(0,Math.trunc(r))},{signal:a});return T(a),this.ingestData(i.data)}async getRelatives(e,n,r,o={}){let{signal:a}=o;T(a);let s=se(n);if(s.length===0)return[];let i=s.map(x=>this.resolveToOaksId(x)??x),l=o.getParents!==void 0||o.getChildren!==void 0||o.getSiblings!==void 0||o.getSpouses!==void 0,b=await this.ctx.getPeople({ids:i,depth:0,includeParents:l?!!o.getParents:!0,includeChildren:l?!!o.getChildren:!0,includeSiblings:l?!!o.getSiblings:!0,includeSpouses:l?!!o.getSpouses:!0},{signal:a});T(a),this.ingestData(b.data);let w=[];for(let x=0;x<s.length;x++){let E=this.getCachedPerson(s[x])??this.getCachedPerson(i[x]);E&&w.push({key:s[x],person:E})}return w}async postToAPI(e,n){T(n);let r=e.appId??"OAKS",o=e.action;switch(o){case"getPerson":case"getProfile":{let a=e.key??se(e.keys)[0];if(a==null)return[{status:"Missing key"}];let s=await this.getPerson(r,a,e.fields,void 0,n);return T(n),s?[{status:"",user_name:s.getName(),person:s._data,profile:s._data}]:[{status:"Not found",user_name:String(a)}]}case"getPeople":{let[a,s,i]=await this.getPeople(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return T(n),[{status:a,resultByKey:s,people:i}]}case"getAncestors":{let a=e.key??se(e.keys)[0];if(a==null)return[{status:"Missing key",ancestors:[]}];let s=await this.getAncestors(r,a,e.depth??5,e.fields,n);return T(n),[{status:"",ancestors:s}]}case"getRelatives":{let a=await this.getRelatives(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return T(n),[{status:"",items:a}]}default:throw new H(`WikiTree API action "${o}" is not available in offline OAKS mode.`)}}cookie(e,n){return e===void 0?Object.fromEntries(this.cookieJar.entries()):n===void 0?this.cookieJar.get(e)??null:n===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(n)),String(n))}};function ke(t,e){return new ie(t,e)}function it(t,e,n,r,o){let a=e==="dark",s=o??(a?"#0f172a":"#ffffff"),i=a?"#1e293b":"#f8fafc",l=a?"#1e293b":"#f1f5f9",b=a?"#334155":"#cbd5e1",w=a?"#f1f5f9":"#0f172a",x=a?"#94a3b8":"#475569",E=a?"#38bdf8":"#0369a1",f=20,g=[44,195,92,78,70,70,76,86,76,82,78,78],h=g.reduce((S,L)=>S+L,0),m=h+f*2,I=30,y=54,v=56,A=y+v+18,$=A+34+t.rows.length*I+f,D=t.mode==="ancestors"?n.ancestors:n.descendants,_=r||n.summaryTitle(t.rootName,D),d=[{label:n.avgGenLength,value:t.overallAvgGenLength!==null?`${t.overallAvgGenLength} ${n.yearsUnit}`:"\u2014"},{label:n.avgLifespan,value:t.overallAvgLifespan!==null?`${t.overallAvgLifespan} ${n.yearsUnit}`:"\u2014"},{label:n.oldestRelative,value:t.oldestOverall?`${t.oldestOverall.displayName} (${n.yearsOld(t.oldestOverall.age.annotatedAge)})`:"\u2014"}],u=12,k=(h-u*(d.length-1))/d.length,P=[];d.forEach((S,L)=>{let O=f+L*(k+u);P.push(`<clipPath id="st-card-${L}"><rect x="${O+6}" y="${y}" width="${Math.max(20,k-14)}" height="${v}"/></clipPath>`)});let c=f;g.forEach((S,L)=>{P.push(`<clipPath id="st-col-${L}"><rect x="${c+2}" y="${A}" width="${Math.max(10,S-6)}" height="${$-A}"/></clipPath>`),c+=S});let p=[`<svg xmlns="http://www.w3.org/2000/svg" width="${m}" height="${$}" viewBox="0 0 ${m} ${$}">`,`<defs>${P.join("")}</defs>`,`<rect width="100%" height="100%" fill="${s}"/>`,`<text x="${f}" y="${f+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" font-weight="700" fill="${w}">${V(_)}</text>`];d.forEach((S,L)=>{let O=f+L*(k+u);p.push(`<rect x="${O}" y="${y}" width="${k}" height="${v}" rx="8" fill="${i}" stroke="${b}"/>`,`<g clip-path="url(#st-card-${L})"><text x="${O+12}" y="${y+20}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" fill="${x}">${V(S.label)}</text><text x="${O+12}" y="${y+42}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="13.5" font-weight="700" fill="${E}">${V(S.value)}</text></g>`)});let C=[n.colGen,n.colRelation,n.colProfiles,n.colWithBirth,n.colEarliest,n.colLatest,n.colAvgBirth,n.colAvgMarrAge,n.colGenLength,n.colAvgLifespan,n.colAvgChildren,n.colAvgSiblings],N=f;p.push(`<rect x="${f}" y="${A}" width="${h}" height="34" fill="${l}" stroke="${b}"/>`),C.forEach((S,L)=>{p.push(`<g clip-path="url(#st-col-${L})"><text x="${N+8}" y="${A+21}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="${x}">${V(S)}</text></g>`),N+=g[L]});let R=S=>S===null?"\u2014":String(S);return t.rows.forEach((S,L)=>{let O=A+34+L*I,U=L%2===1?i:s;p.push(`<rect x="${f}" y="${O}" width="${h}" height="${I}" fill="${U}" stroke="${b}" stroke-width="0.75"/>`);let F=t.mode==="ancestors"&&!t.includeSiblings?`${S.profileCount} (${S.uniqueCount}) / ${S.expectedCount}`:String(S.uniqueCount),K=[String(S.generationNumber),S.relationLabel,F,`${S.withBirthYear}/${S.uniqueCount}`,R(S.earliestBirthYear),R(S.latestBirthYear),R(S.avgBirthYear),R(S.avgMarriageAge),R(S.genLength),R(S.avgLifespan),R(S.avgChildren),R(S.avgSiblings)],G=f;K.forEach((z,B)=>{p.push(`<g clip-path="url(#st-col-${B})"><text x="${G+8}" y="${O+19}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="${B===1?"600":"400"}" fill="${B===1?E:w}">${V(z)}</text></g>`),G+=g[B]})}),p.push("</svg>"),p.join("")}async function Be(t,e,n){let r=e==="print-html"?"light":t.theme,o=typeof n?.backgroundColor=="string"?n.backgroundColor:e==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#ffffff",a=it(t.report,r,t.messages,typeof n?.title=="string"?n.title:void 0,o),s=De(a,t.notice),i=(t.rootOaksId||"stats").replace(/[^a-zA-Z0-9_-]+/g,"_");if(e==="svg")return{mimeType:"image/svg+xml",data:s,filename:`${i}-stats.svg`};if(e==="png"){let l=new DOMParser().parseFromString(s,"image/svg+xml").documentElement,b=typeof n?.scale=="number"&&Number.isFinite(n.scale)&&n.scale>0?n.scale:2;return Re(l,b),{mimeType:"image/png",data:await Pe(l,{scale:b,backgroundColor:o,inlineBlobImages:!1}),filename:`${i}-stats.png`}}if(e==="print-html"){let l=Ae(`${t.messages.title} \u2014 ${t.report.rootName}`);return{mimeType:"text/html",data:`<!doctype html>
<html lang="${t.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${l}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; }
  </style>
</head>
<body>${s}</body>
</html>`,filename:`${i}-stats.html`}}throw new Error(`Unsupported export format: ${e}`)}var lt={lang:"en",title:"Generational Statistics",ancestors:"Ancestors",descendants:"Descendants",loading:"Calculating generational statistics\u2026",emptyNoRoot:"Select a person to compute generational statistics.",emptyError:t=>`Unable to load profiles for ${t}.`,summaryTitle:(t,e)=>`Statistics for ${t} (${e})`,avgGenLength:"Avg. Generation Length",avgLifespan:"Avg. Lifespan",oldestRelative:"Oldest Relative",oldestMale:"Oldest Male",oldestFemale:"Oldest Female",yearsOld:t=>`${t} yrs`,yearsUnit:"yrs",colGen:"Gen",colRelation:"Relation",colProfiles:"Profiles",colWithBirth:"w/ Birth Yr",colEarliest:"Earliest",colLatest:"Latest",colAvgBirth:"Avg Birth",colAvgMarrAge:"Marr. Age",colGenLength:"Gen Len",colAvgLifespan:"Lifespan",colAvgChildren:"Children",colAvgSiblings:"Siblings",drilldownHint:"Click a relation to inspect people in that generation.",closeDrilldown:"Close",drillColName:"Name",drillColBirth:"Birth",drillColMarrAge:"Marr. Age",drillColMarriage:"Marriage",drillColDeathAge:"Lifespan",drillColDeath:"Death",drillColChildren:"Children",drillColSiblings:"Siblings",focusPerson:"Set as root",relationName(t,e,n){let r=e==="ancestors"&&n?" & siblings":"";return t===0?e==="ancestors"&&n?"Self & siblings":"Self":e==="ancestors"?t===1?`Parents${r}`:t===2?`Grandparents${r}`:t===3?`Great-Grandparents${r}`:`${t-2}\xD7 Great-Grandparents${r}`:t===1?"Children":t===2?"Grandchildren":t===3?"Great-Grandchildren":`${t-2}\xD7 Great-Grandchildren`}},ct={lang:"pl",title:"Statystyki pokoleniowe",ancestors:"Przodkowie",descendants:"Potomkowie",loading:"Obliczanie statystyk pokoleniowych\u2026",emptyNoRoot:"Wybierz osob\u0119, aby obliczy\u0107 statystyki pokoleniowe.",emptyError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 profili dla ${t}.`,summaryTitle:(t,e)=>`Statystyki dla: ${t} (${e})`,avgGenLength:"\u015Ar. d\u0142ugo\u015B\u0107 pokolenia",avgLifespan:"\u015Ar. d\u0142ugo\u015B\u0107 \u017Cycia",oldestRelative:"Najstarsza osoba",oldestMale:"Najstarszy m\u0119\u017Cczyzna",oldestFemale:"Najstarsza kobieta",yearsOld:t=>`${t} lat`,yearsUnit:"lat",colGen:"Pok.",colRelation:"Relacja",colProfiles:"Profile",colWithBirth:"Z rokiem ur.",colEarliest:"Najwcz. ur.",colLatest:"Najp\xF3\u017An. ur.",colAvgBirth:"\u015Ar. rok ur.",colAvgMarrAge:"\u015Ar. wiek \u015Bl.",colGenLength:"D\u0142. pokol.",colAvgLifespan:"\u015Ar. \u017Cycie",colAvgChildren:"\u015Ar. dzieci",colAvgSiblings:"\u015Ar. rodz.",drilldownHint:"Kliknij relacj\u0119, aby zobaczy\u0107 osoby w danym pokoleniu.",closeDrilldown:"Zamknij",drillColName:"Osoba",drillColBirth:"Urodzenie",drillColMarrAge:"Wiek \u015Bl.",drillColMarriage:"\u015Alub",drillColDeathAge:"Wiek",drillColDeath:"\u015Amier\u0107",drillColChildren:"Dzieci",drillColSiblings:"Rodz.",focusPerson:"Ustaw jako korze\u0144",relationName(t,e,n){let r=e==="ancestors"&&n?" i rodze\u0144stwo":"";return t===0?e==="ancestors"&&n?"Osoba g\u0142\xF3wna i rodze\u0144stwo":"Osoba g\u0142\xF3wna":e==="ancestors"?t===1?`Rodzice${r}`:t===2?`Dziadkowie${r}`:t===3?`Pradziadkowie${r}`:`${t-2}\xD7 Pradziadkowie${r}`:t===1?"Dzieci":t===2?"Wnuki":t===3?"Prawnuki":`${t-2}\xD7 Prawnuki`}};function we(t){return(t??"en").toLowerCase().startsWith("pl")?ct:lt}function le(t){let e=t.toLowerCase().startsWith("pl");return{sections:[{id:"stats",title:e?"Statystyki pokoleniowe":"Generational Statistics",fields:[{key:"mode",type:"select",label:e?"Tryb":"Mode",default:"ancestors",options:[{value:"ancestors",label:e?"Przodkowie":"Ancestors"},{value:"descendants",label:e?"Potomkowie":"Descendants"}]},{key:"generations",type:"number",label:e?"Maks. pokole\u0144":"Max generations",default:5,min:2,max:10,step:1},{key:"gender",type:"select",label:e?"P\u0142e\u0107":"Gender filter",default:"",options:[{value:"",label:e?"Wszystkie":"All"},{value:"Male",label:e?"Tylko m\u0119\u017Cczy\u017Ani":"Males only"},{value:"Female",label:e?"Tylko kobiety":"Females only"}]},{key:"includeSiblings",type:"boolean",label:e?"Uwzgl\u0119dnij rodze\u0144stwo":"Include siblings (ancestors)",default:!1}]}]}}function xe(t){let e=t?.mode==="descendants"?"descendants":"ancestors",n=Number(t?.generations??5),r=Number.isInteger(n)&&n>=2&&n<=10?n:5,o=t?.gender==="Male"||t?.gender==="Female"?t.gender:"";return{mode:e,generations:r,gender:o,includeSiblings:t?.includeSiblings===!0}}var _e=["","<",">","~","<~",">~"],dt=[["","<",">","~","<~",">~"],[">","~",">",">~","~",">~"],["<","<","~","<~","<~","~"],["~","<~",">~","~","<~",">~"],[">~","~",">~",">~","~",">~"],["<~","<~","~","<~","<~","~"]];function ce(t,e="",n=""){let r=(t||"").trim()||"0000-00-00",o="",a=r;if(r==="0000-00-00"||!/^\d{4}-\d{2}-\d{2}$/.test(r)){let w=(e||"").trim();if(w&&w!=="unknown"&&/^\d{3,4}0s$/.test(w))r=w.replace(/0s$/,"5-01-01"),o="~",a=w;else return{date:"0000-00-00",annotation:"",display:""}}let s=r.split("-"),i=s[0]??"0000",l=s[1]??"00",b=s[2]??"00";return i==="0000"?{date:"0000-00-00",annotation:"",display:""}:(l==="00"?(r=`${i}-07-02`,o="~",a=i):b==="00"&&(r=`${i}-${l}-15`,o="~",a=`${i}-${l}`),n&&((n==="certain"||n==="")&&o!=="~"?o="":n==="guess"?o="~":n==="before"?o=`<${o}`:n==="after"?o=`>${o}`:o!=="~"&&(o="~")),{date:r,annotation:o,display:o+a})}function ut(t){if(!t.Spouses)return{date:"0000-00-00",annotation:"",display:""};let e="0000-00-00",n="",r=Number.POSITIVE_INFINITY;for(let o of Object.values(t.Spouses)){let a=typeof o.marriage_date=="string"&&o.marriage_date||typeof o.MarriageDate=="string"&&String(o.MarriageDate)||"0000-00-00",s=ce(a);if(s.date==="0000-00-00")continue;let i=Date.parse(`${s.date}T00:00:00Z`);Number.isFinite(i)&&i<r&&(r=i,e=a,n=o.DataStatus?.MarriageDate??o.DataStatus?.marriage_date??"")}return ce(e,"",n)}function ft(t,e){let n=Date.parse(`${t}T00:00:00Z`),r=Date.parse(`${e}T00:00:00Z`);if(!Number.isFinite(n)||!Number.isFinite(r))return null;let o=(r-n)/(365.2425*24*60*60*1e3);return o<0||o>130?null:o}function mt(t,e){let n=_e.indexOf(t),r=_e.indexOf(e);return n>=0&&r>=0?dt[n][r]:"~"}function Te(t,e){if(t.date==="0000-00-00"||e.date==="0000-00-00")return{age:null,annotation:"",annotatedAge:"",sortValue:-9999};let n=ft(t.date,e.date);if(n===null)return{age:null,annotation:"",annotatedAge:"",sortValue:-9999};let r=Number(e.date.slice(0,4))-Number(t.date.slice(0,4))-+(e.date.slice(5)<t.date.slice(5)),o=mt(t.annotation,e.annotation);return{age:n,annotation:o,annotatedAge:`${o}${r}`,sortValue:n}}function Y(t){if(t.length===0)return null;let e=t.reduce((n,r)=>n+r,0);return Math.round(e/t.length)}function Fe(t){return t.BirthName||t.BirthNamePrivate||t.ShortName||t.LongNamePrivate||t.Name||`Profile ${t.Id}`}function ze(t){let{people:e,rootNumericId:n,maxGenerations:r,mode:o,gender:a,includeSiblings:s,messages:i}=t,l=e.get(n),b=Math.max(0,r-1);if(!l)return{rootName:String(n),rootOaksId:String(n),mode:o,gender:a,includeSiblings:s,rows:[],overallAvgGenLength:null,overallAvgLifespan:null,oldestOverall:null,oldestMale:null,oldestFemale:null};let w=new Map,x=new Map,E=new Map,f=(c,p)=>{if(!c||!p||c===p)return;let C=x.get(c);C||(C=new Set,x.set(c,C)),C.add(p);let N=w.get(p)??new Set;N.add(c),w.set(p,N)},g=(c,p)=>{if(!c||!p||c===p)return;let C=E.get(c);C||(C=new Set,E.set(c,C)),C.add(p)};for(let c of e.values()){if(c.Father&&f(c.Father,c.Id),c.Mother&&f(c.Mother,c.Id),c.Children)for(let p of Object.values(c.Children))p.Id&&f(c.Id,p.Id);if(c.Parents)for(let p of Object.values(c.Parents))p.Id&&f(p.Id,c.Id);if(c.Siblings)for(let p of Object.values(c.Siblings))p.Id&&(g(c.Id,p.Id),g(p.Id,c.Id))}function h(c){let p=new Set(E.get(c));for(let C of w.get(c)??[])for(let N of x.get(C)??[])N!==c&&p.add(N);return p}let m=new Map,I=new Set,y=(c,p)=>{let C=m.get(c);C||(C=new Map,m.set(c,C)),C.set(p,(C.get(p)??0)+1)},v=0;if(o==="ancestors"){I.add(l.Id),y(l.Id,0);let c=[{id:l.Id,degree:0,path:new Set([l.Id])}];for(;c.length>0;){let{id:p,degree:C,path:N}=c.shift();if(C>=b)continue;let R=e.get(p);if(!R)continue;let S=[R.Father,R.Mother].filter(L=>L>0&&e.has(L));for(let L of S){if(N.has(L))continue;let O=C+1;v=Math.max(v,O),I.add(L),y(L,O);let U=new Set(N);U.add(L),c.push({id:L,degree:O,path:U})}}if(s){let p=[...I];for(let C of p){let N=m.get(C);if(!N)continue;let R=h(C);if(R){for(let S of R)if(!(I.has(S)||!e.has(S)))for(let L of N.keys()){let O=m.get(S);O||(O=new Map,m.set(S,O)),O.has(L)||O.set(L,1)}}}}}else{let c=new Set([l.Id]);y(l.Id,0);let p=[{id:l.Id,degree:0}];for(;p.length>0;){let{id:C,degree:N}=p.shift();if(N>=b)continue;let R=x.get(C);if(R)for(let S of R){if(c.has(S)||!e.has(S))continue;c.add(S);let L=N+1;v=Math.max(v,L),y(S,L),p.push({id:S,degree:L})}}}let A=new Map,$=c=>{let p=A.get(c.Id);if(p)return p;let C=ce(c.BirthDate,c.BirthDateDecade,c.DataStatus?.BirthDate),N=ce(c.DeathDate,c.DeathDateDecade,c.DataStatus?.DeathDate),R=ut(c),S=m.get(c.Id),L=S?[...S.values()].reduce((U,F)=>U+F,0):1,O={person:c,displayName:Fe(c),oaksId:c.Name||String(c.Id),isDirectAncestor:I.has(c.Id),isDuplicate:L>1,birth:C,marriage:R,death:N,ageAtMarriage:Te(C,R),ageAtDeath:Te(C,N),childrenCount:x.get(c.Id)?.size??0,siblingsCount:h(c.Id).size};return A.set(c.Id,O),O},D=null,_=null,d=null,u=new Map,k=[];for(let c=0;c<=v;c++){let p=[],C=0,N=[],R=[],S=[],L=[],O=[];for(let[F,K]of m){let G=K.get(c);if(!G)continue;let z=e.get(F);if(!z||a&&z.Gender!==a&&z.Id!==l.Id)continue;let B=$(z);p.push(B),C+=G;let ue=B.birth.date!=="0000-00-00"?Number.parseInt(B.birth.date.slice(0,4),10):NaN;if(Number.isFinite(ue)&&ue>0&&N.push(ue),B.ageAtMarriage.age!==null&&B.ageAtMarriage.age>=10&&R.push(B.ageAtMarriage.age),B.ageAtDeath.age!==null&&B.ageAtDeath.age>=0){S.push(B.ageAtDeath.age),u.set(z.Id,B.ageAtDeath.age);let W={displayName:B.displayName,oaksId:B.oaksId,age:B.ageAtDeath};(!D||W.age.sortValue>D.age.sortValue)&&(D=W),z.Gender==="Male"&&(!_||W.age.sortValue>_.age.sortValue)&&(_=W),z.Gender==="Female"&&(!d||W.age.sortValue>d.age.sortValue)&&(d=W)}(o==="descendants"||B.isDirectAncestor)&&L.push(B.childrenCount),O.push(B.siblingsCount)}N.sort((F,K)=>F-K),p.sort((F,K)=>F.birth.date.localeCompare(K.birth.date));let U=Y(N);k.push({degree:c,generationNumber:c+1,relationLabel:i.relationName(c,o,s),profileCount:C,uniqueCount:p.length,expectedCount:Math.pow(2,c),withBirthYear:N.length,earliestBirthYear:N.length>0?N[0]:null,latestBirthYear:N.length>0?N[N.length-1]:null,avgBirthYear:U,avgMarriageAge:Y(R),genLength:null,avgLifespan:Y(S),avgChildren:t.incompleteRelatives||c===0&&o==="ancestors"?null:Y(L),avgSiblings:t.incompleteRelatives||c===0&&o==="descendants"?null:Y(O),people:p})}let P=[];for(let c=0;c<k.length;c++){let p=k[c];if(c>0){let C=k[c-1];if(C.avgBirthYear!==null&&p.avgBirthYear!==null){let N=o==="ancestors"?C.avgBirthYear-p.avgBirthYear:p.avgBirthYear-C.avgBirthYear;N>0&&(p.genLength=N,P.push(N))}}}return{rootName:Fe(l),rootOaksId:l.Name||String(l.Id),mode:o,gender:a,includeSiblings:s,rows:k,overallAvgGenLength:Y(P),overallAvgLifespan:Y([...u.values()]),oldestOverall:D,oldestMale:_,oldestFemale:d}}var Ue=`/* Generational Statistics \u2014 OAKS v1 Plugin Styles */

:root {
  --st-bg: #ffffff;
  --st-surface: #f8fafc;
  --st-surface-alt: #f1f5f9;
  --st-text: #0f172a;
  --st-muted: #475569;
  --st-border: #cbd5e1;
  --st-accent: var(--oaks-accent);
  --st-accent-bg: #e0f2fe;
  --st-row-hover: #f1f5f9;
  --st-selected: #dbeafe;
  --st-danger-bg: #fee2e2;
  --st-danger-text: #991b1b;
}

[data-theme='dark'] {
  --st-bg: #0f172a;
  --st-surface: #1e293b;
  --st-surface-alt: #172033;
  --st-text: #f1f5f9;
  --st-muted: #94a3b8;
  --st-border: #334155;
  --st-accent: var(--oaks-accent);
  --st-accent-bg: rgba(56, 189, 248, 0.16);
  --st-row-hover: #1e293b;
  --st-selected: #1e3a5f;
  --st-danger-bg: rgba(239, 68, 68, 0.2);
  --st-danger-text: #fecaca;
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
  background: var(--st-bg);
  color: var(--st-text);
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    sans-serif;
  font-size: 13px;
}

.st-root {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.st-body {
  position: relative;
  flex: 1 1 auto;
  overflow: auto;
  padding: 14px 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.st-heading {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
}

.st-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 10px;
}

.st-card {
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--st-surface);
  border: 1px solid var(--st-border);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.st-card-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--st-muted);
}

.st-card-value {
  font-size: 14px;
  font-weight: 700;
  color: var(--st-accent);
}

.st-card-link {
  padding: 0;
  border: none;
  background: transparent;
  color: var(--st-accent);
  font: inherit;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.st-card-link:hover {
  text-decoration: underline;
}

.st-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--st-border);
  border-radius: 8px;
  background: var(--st-bg);
}

.st-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.st-table th {
  position: sticky;
  top: 0;
  padding: 7px 6px;
  text-align: left;
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  color: var(--st-muted);
  background: var(--st-surface-alt);
  border-bottom: 1px solid var(--st-border);
  white-space: nowrap;
}

.st-table td {
  padding: 6px 6px;
  border-bottom: 1px solid var(--st-border);
  white-space: nowrap;
}

.st-table tbody tr:last-child td {
  border-bottom: none;
}

.st-table tbody tr:hover {
  background: var(--st-row-hover);
}

.st-table tbody tr.is-active-gen {
  background: var(--st-accent-bg);
}

.st-relation-btn {
  padding: 0;
  border: none;
  background: transparent;
  color: var(--st-accent);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}

.st-relation-btn:hover {
  text-decoration: underline;
}

.st-hint {
  margin: 0;
  font-size: 12px;
  color: var(--st-muted);
}

/* Drill-down Panel */
.st-drilldown {
  border: 1px solid var(--st-border);
  border-radius: 8px;
  background: var(--st-surface);
  overflow: hidden;
}

.st-drilldown-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: var(--st-surface-alt);
  border-bottom: 1px solid var(--st-border);
}

.st-drilldown-title {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
}

.st-close-btn {
  padding: 3px 9px;
  border-radius: 5px;
  border: 1px solid var(--st-border);
  background: var(--st-bg);
  color: var(--st-text);
  font-size: 12px;
  cursor: pointer;
}

.st-sort-th {
  cursor: pointer;
  user-select: none;
}

.st-sort-th:hover {
  color: var(--st-text);
}

.st-person-btn {
  padding: 0;
  border: none;
  background: transparent;
  color: var(--st-accent);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}

.st-person-btn:hover {
  text-decoration: underline;
}

.st-focus-mini {
  margin-left: 6px;
  padding: 1px 5px;
  border: 1px solid var(--st-border);
  border-radius: 4px;
  background: var(--st-bg);
  color: var(--st-muted);
  font-size: 11px;
  cursor: pointer;
}

.st-focus-mini:hover {
  color: var(--st-accent);
  border-color: var(--st-accent);
}

.st-table tbody tr.is-selected-person {
  background: var(--st-selected);
}

.st-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  color: var(--st-muted);
  font-size: 14px;
  pointer-events: none;
}

.st-error {
  padding: 8px 12px;
  border-radius: 6px;
  background: var(--st-danger-bg);
  color: var(--st-danger-text);
  font-size: 12.5px;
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
.st-sort-th button {
  font: inherit;
  padding: 0;
  color: inherit;
  background: transparent;
  border: none;
  cursor: pointer;
}
`;var Ke="Stats",je=["Id","Name","BirthDate","BirthDateDecade","DeathDate","DeathDateDecade","Father","Mother","Derived.BirthName","Derived.BirthNamePrivate","Gender","Spouses","Parents","Children","Siblings"],de=class{ctx;bridge;scope=new q;chrome=new Q;style;get notice(){return this.scope.notice(this.messages.lang)}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=Ne();bodyEl;emptyEl;settings;theme;messages;currentRootOaksId;currentRootNumericId=null;selectedOaksId;people=new Map;report=null;openDrillDegree=null;drillSortKey="birth";drillSortAsc=!0;destroyed=!1;constructor(e,n){this.ctx=n,this.settings=xe(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=we(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=ke(n)}mount(){this.style=fe(Ue,"generational-stats-oaks-styles"),he(this.theme),this.buildShell(),this.chrome.mount(()=>{this.selectedOaksId&&this.ctx.setRootPerson(this.selectedOaksId)}),this.refreshChrome(),this.loadData()}async setRoot(e){this.currentRootOaksId=e,this.openDrillDegree=null,await this.loadData()}setSelected(e){this.selectedOaksId=e,this.refreshChrome(),this.syncSelectedRows()}async updateSettings(e){let n=this.settings;this.settings=xe(e),n.mode!==this.settings.mode||n.generations!==this.settings.generations||n.includeSiblings!==this.settings.includeSiblings?(this.openDrillDegree=null,await this.loadData()):this.recomputeAndRender()}setTheme(e){this.theme=e==="dark"?"dark":"light",he(this.theme)}setLocale(e){this.messages=we(e),this.refreshChrome(),this.ctx.setSettingsSchema(le(e)),this.currentRootNumericId&&this.people.size>0?this.recomputeAndRender():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,n){if(!this.report||this.report.rows.length===0)throw new Error("No statistics available to export.");return Be({report:this.report,rootOaksId:this.currentRootOaksId,notice:this.notice,theme:this.theme,messages:this.messages},e,n)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.style?.remove(),this.chrome.destroy()}buildShell(){let e=document.getElementById("app"),n=document.createElement("section");n.className="st-root",n.setAttribute("aria-label",this.messages.title),this.bodyEl=document.createElement("div"),this.bodyEl.className="st-body",this.emptyEl=document.createElement("div"),this.emptyEl.className="st-empty",this.emptyEl.hidden=!0,n.append(this.bodyEl,this.emptyEl),e.replaceChildren(n)}showEmpty(e){this.bodyEl.replaceChildren(),this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:e,signal:n}=this.renderCtrl.begin(),r=new q;if(this.scope=r,this.bridge.clearCache(),this.people.clear(),this.report=null,this.currentRootNumericId=null,this.refreshChrome(),!this.currentRootOaksId){this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let o=await this.bridge.resolveNumericRootId(this.currentRootOaksId,n,r);if(!e()||this.destroyed)return;let a=this.settings.mode==="ancestors"?this.settings.generations-1:this.settings.generations,{people:s}=await this.bridge.getScopedPeople(Ke,[o],je,this.settings.mode==="ancestors"?{signal:n,scope:r,ancestors:a,limit:2e3}:{signal:n,scope:r,descendants:a,limit:2e3});if(!e()||this.destroyed)return;let i=new Map;if((w=>{for(let x of Object.values(w))x.Id>0&&i.set(x.Id,x)})(s),this.settings.mode==="ancestors"){let w=[...new Set([...i.values()].map(x=>x.Name))];w.length>500&&(r.clipped=!0);for(let x=0;x<Math.min(w.length,500);x+=50)try{let{people:E,byKey:f}=await this.bridge.getScopedPeople(Ke,w.slice(x,x+50),je,{signal:n,scope:r,nuclear:1,limit:2e3});if(!e()||this.destroyed)return;Object.values(f).some(g=>g.status)&&(r.missingRelatives=!0);for(let g of Object.values(E))for(let h of[g,...Object.values(g.Children??{}),...Object.values(g.Siblings??{})])if(h.Id){if(!i.has(h.Id)&&i.size>=2e3){r.clipped=!0;continue}(h===g||!i.has(h.Id))&&i.set(h.Id,h)}}catch{if(n.aborted||!e())return;r.missingRelatives=!0;break}}if(i.size===0)throw new Error("No profiles returned");let b=Number(o);if(!i.has(b))throw new Error("Missing requested root");this.people=i,this.currentRootNumericId=b,this.refreshChrome(),this.hideEmpty(),this.recomputeAndRender()}catch(o){if(me(o)||!e()||this.destroyed)return;this.people.clear(),this.report=null,this.bodyEl.replaceChildren(),this.refreshChrome(),this.hideEmpty();let a=document.createElement("div");a.className="st-error",a.textContent=this.messages.emptyError(this.currentRootOaksId),this.bodyEl.append(a)}}recomputeAndRender(){this.currentRootNumericId===null||this.people.size===0||(this.report=ze({incompleteRelatives:this.scope.incomplete,people:this.people,rootNumericId:this.currentRootNumericId,maxGenerations:this.settings.generations,mode:this.settings.mode,gender:this.settings.gender,includeSiblings:this.settings.includeSiblings,messages:this.messages}),this.renderReport())}renderReport(){if(!this.report)return;let e=this.report;this.bodyEl.replaceChildren();let n=e.mode==="ancestors"?this.messages.ancestors:this.messages.descendants,r=document.createElement("h2");r.className="st-heading",r.textContent=this.messages.summaryTitle(e.rootName,n),this.bodyEl.append(r);let o=document.createElement("div");o.className="st-cards";let a=(h,m)=>{let I=document.createElement("div");I.className="st-card";let y=document.createElement("span");y.className="st-card-label",y.textContent=h;let v=document.createElement("span");return v.className="st-card-value",v.textContent=m,I.append(y,v),I},s=(h,m)=>{let I=document.createElement("div");I.className="st-card";let y=document.createElement("span");if(y.className="st-card-label",y.textContent=h,I.append(y),m){let v=document.createElement("button");v.type="button",v.className="st-card-link",v.textContent=`${m.displayName} (${this.messages.yearsOld(m.age.annotatedAge)})`,v.addEventListener("click",()=>this.selectOaksPerson(m.oaksId)),v.addEventListener("keydown",A=>{A.key==="Enter"&&(A.preventDefault(),!A.repeat&&m.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(m.oaksId))}),v.addEventListener("dblclick",()=>{m.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(m.oaksId)}),I.append(v)}else{let v=document.createElement("span");v.className="st-card-value",v.textContent="\u2014",I.append(v)}return I};o.append(a(this.messages.avgGenLength,e.overallAvgGenLength!==null?`${e.overallAvgGenLength} ${this.messages.yearsUnit}`:"\u2014"),a(this.messages.avgLifespan,e.overallAvgLifespan!==null?`${e.overallAvgLifespan} ${this.messages.yearsUnit}`:"\u2014"),s(this.messages.oldestRelative,e.oldestOverall)),e.gender||o.append(s(this.messages.oldestMale,e.oldestMale),s(this.messages.oldestFemale,e.oldestFemale)),this.bodyEl.append(o);let i=document.createElement("div");i.className="st-table-wrap";let l=document.createElement("table");l.className="st-table";let b=document.createElement("thead"),w=document.createElement("tr"),x=[this.messages.colGen,this.messages.colRelation,this.messages.colProfiles,this.messages.colWithBirth,this.messages.colEarliest,this.messages.colLatest,this.messages.colAvgBirth,this.messages.colAvgMarrAge,this.messages.colGenLength,this.messages.colAvgLifespan,this.messages.colAvgChildren,this.messages.colAvgSiblings];for(let h of x){let m=document.createElement("th");m.textContent=h,w.append(m)}b.append(w);let E=document.createElement("tbody"),f=h=>h===null?"\u2014":String(h);for(let h of e.rows){let m=document.createElement("tr");this.openDrillDegree===h.degree&&m.classList.add("is-active-gen");let I=document.createElement("td");I.textContent=String(h.generationNumber);let y=document.createElement("td"),v=document.createElement("button");v.type="button",v.className="st-relation-btn",v.dataset.degree=String(h.degree),v.textContent=h.relationLabel,v.addEventListener("click",()=>{this.openDrillDegree=this.openDrillDegree===h.degree?null:h.degree,this.renderReport()}),y.append(v);let A=document.createElement("td");A.textContent=e.mode==="ancestors"&&!e.includeSiblings?`${h.profileCount} (${h.uniqueCount}) / ${h.expectedCount}`:String(h.uniqueCount);let $=[`${h.withBirthYear}/${h.uniqueCount}`,f(h.earliestBirthYear),f(h.latestBirthYear),f(h.avgBirthYear),f(h.avgMarriageAge),f(h.genLength),f(h.avgLifespan),f(h.avgChildren),f(h.avgSiblings)];m.append(I,y,A);for(let D of $){let _=document.createElement("td");_.textContent=D,m.append(_)}E.append(m)}l.append(b,E),i.append(l),this.bodyEl.append(i);let g=document.createElement("p");if(g.className="st-hint",g.textContent=this.messages.drilldownHint,this.bodyEl.append(g),this.openDrillDegree!==null){let h=e.rows.find(m=>m.degree===this.openDrillDegree);h&&this.bodyEl.append(this.buildDrilldownPanel(h))}}buildDrilldownPanel(e){let n=document.createElement("div");n.className="st-drilldown";let r=document.createElement("div");r.className="st-drilldown-header";let o=document.createElement("h3");o.className="st-drilldown-title",o.textContent=`${this.report?.rootName??""} \u2014 ${e.relationLabel} (${e.people.length})`;let a=document.createElement("button");a.type="button",a.className="st-close-btn",a.textContent=this.messages.closeDrilldown,a.addEventListener("click",()=>{this.openDrillDegree=null,this.renderReport()}),r.append(o,a);let s=document.createElement("div");s.className="st-table-wrap",s.style.border="none",s.style.borderRadius="0";let i=document.createElement("table");i.className="st-table";let l=[{key:"name",label:this.messages.drillColName},{key:"birth",label:this.messages.drillColBirth},{key:"marrAge",label:this.messages.drillColMarrAge},{key:"marriage",label:this.messages.drillColMarriage},{key:"deathAge",label:this.messages.drillColDeathAge},{key:"death",label:this.messages.drillColDeath},{key:"children",label:this.messages.drillColChildren},{key:"siblings",label:this.messages.drillColSiblings}],b=document.createElement("thead"),w=document.createElement("tr");for(let f of l){let g=document.createElement("th");g.className="st-sort-th";let h=this.drillSortKey===f.key?this.drillSortAsc?" \u25B2":" \u25BC":"",m=document.createElement("button");m.type="button",m.dataset.sort=f.key,m.textContent=`${f.label}${h}`,g.append(m),g.setAttribute("aria-sort",this.drillSortKey===f.key?this.drillSortAsc?"ascending":"descending":"none"),m.addEventListener("click",()=>{this.drillSortKey===f.key?this.drillSortAsc=!this.drillSortAsc:(this.drillSortKey=f.key,this.drillSortAsc=!0),this.renderReport(),this.bodyEl.querySelector(`[data-sort="${f.key}"]`)?.focus()}),w.append(g)}b.append(w);let x=[...e.people].sort((f,g)=>this.compareDrillEntries(f,g)),E=document.createElement("tbody");for(let f of x){let g=document.createElement("tr");g.dataset.oaksId=f.oaksId,this.selectedOaksId&&this.selectedOaksId===f.oaksId&&g.classList.add("is-selected-person");let h=document.createElement("td"),m=document.createElement("button");if(m.type="button",m.className="st-person-btn",m.textContent=`${f.isDuplicate?"* ":""}${f.displayName}`,m.addEventListener("click",()=>this.selectOaksPerson(f.oaksId)),m.addEventListener("keydown",y=>{y.key==="Enter"&&(y.preventDefault(),!y.repeat&&f.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(f.oaksId))}),m.addEventListener("dblclick",()=>{f.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(f.oaksId)}),h.append(m),f.oaksId!==this.currentRootOaksId){let y=document.createElement("button");y.type="button",y.className="st-focus-mini",y.title=this.messages.focusPerson,y.setAttribute("aria-label",y.title),y.textContent="\u25CE",y.addEventListener("click",()=>{this.ctx.setRootPerson(f.oaksId)}),h.append(y)}let I=[f.birth.display||"\u2014",f.ageAtMarriage.annotatedAge||"\u2014",f.marriage.display||"\u2014",f.ageAtDeath.annotatedAge||"\u2014",f.death.display||"\u2014",this.scope.incomplete?"\u2014":String(f.childrenCount),this.scope.incomplete?"\u2014":String(f.siblingsCount)];g.append(h);for(let y of I){let v=document.createElement("td");v.textContent=y,g.append(v)}E.append(g)}return i.append(b,E),s.append(i),n.append(r,s),n}compareDrillEntries(e,n){let r=this.drillSortAsc?1:-1;switch(this.drillSortKey){case"name":return r*e.displayName.localeCompare(n.displayName);case"birth":return r*e.birth.date.localeCompare(n.birth.date);case"marrAge":return r*(e.ageAtMarriage.sortValue-n.ageAtMarriage.sortValue);case"marriage":return r*e.marriage.date.localeCompare(n.marriage.date);case"deathAge":return r*(e.ageAtDeath.sortValue-n.ageAtDeath.sortValue);case"death":return r*e.death.date.localeCompare(n.death.date);case"children":return r*(e.childrenCount-n.childrenCount);case"siblings":return r*(e.siblingsCount-n.siblingsCount)}}selectOaksPerson(e){this.selectedOaksId=e,this.refreshChrome(),this.syncSelectedRows(),this.ctx.selectPerson(e)}syncSelectedRows(){for(let e of this.bodyEl.querySelectorAll("tr[data-oaks-id]"))e.classList.toggle("is-selected-person",!!(this.selectedOaksId&&e.dataset.oaksId===this.selectedOaksId))}};function pt(){let t=null;return{onInit(e,n){return t=new de(e,n),t.mount(),{settingsSchema:le(e.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(e){t?.setRoot(e)},onSelectedPersonChange(e){t?.setSelected(e)},onSettingsChange(e){t?.updateSettings(e)},onThemeChange(e){t?.setTheme(e)},onLocaleChange(e){t?.setLocale(e)},async onExport(e,n){if(!t)throw new Error("Plugin not initialized");return t.handleExport(e,n)},onDestroy(){t?.destroy(),t=null}}}Ie(pt);})();
/*!
 * generational-stats-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/stats/stats.js & views/shared/Utils.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
