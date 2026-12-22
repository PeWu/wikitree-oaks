"use strict";(()=>{var R=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},V=new Map;function Ee(t){return V.get(t)}function Se(t,e){let r=null,n=d=>{e?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=d)},o=!1,a=0,s=null,l=new Map,c=new Map,f=new Set,g=null,h=null,y=(d,i)=>{!r||o||(i&&i.length>0?r.postMessage(d,i):r.postMessage(d))},b=d=>y(d),x=(d,i,u)=>{if(o||!r)return Promise.reject(new R({code:"CANCELLED",message:"Plugin session is not active"}));if(u?.aborted)return Promise.reject(new R({code:"CANCELLED",message:"Request aborted"}));let m=`p_${++a}`;return new Promise((E,v)=>{let N;if(u){let L=()=>{l.get(m)&&(l.delete(m),b({kind:"notification",method:"cancelRequest",params:{requestId:m}}),v(new R({code:"CANCELLED",message:"Request cancelled"})))};u.addEventListener("abort",L,{once:!0}),N=()=>u.removeEventListener("abort",L)}l.set(m,{resolve:E,reject:v,cleanupAbort:N}),y({kind:"request",requestId:m,method:d,params:i})})},I=d=>({get init(){return s??d},getPeople:(i,u)=>x("getPeople",i,u?.signal),getAncestors:(i,u)=>x("getAncestors",i,u?.signal),getDescendants:(i,u)=>x("getDescendants",i,u?.signal),getAll:i=>x("getAll",{},i?.signal),getMedia:(i,u)=>x("getMedia",i,u?.signal),async getMediaObjectUrl(i,u){let m=await x("getMedia",{mediaId:i,maxWidth:u?.maxWidth,maxHeight:u?.maxHeight},u?.signal),E=new Blob([m.data],{type:m.mimeType||"application/octet-stream"}),v=URL.createObjectURL(E);return f.add(v),V.set(v,E),v},revokeMediaObjectUrl(i){if(f.delete(i)){V.delete(i);try{URL.revokeObjectURL(i)}catch{}}},openPersonLink:(i,u)=>x("openPersonLink",{personId:i,url:u}),selectPerson:i=>b({kind:"notification",method:"selectPerson",params:{personId:i}}),setRootPerson:i=>b({kind:"notification",method:"requestRootPerson",params:{personId:i}}),setPluginState:i=>b({kind:"notification",method:"updatePluginState",params:{pluginState:i}}),setSettingsSchema:i=>b({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:i}}),reportFatalError:(i,u)=>b({kind:"notification",method:"fatalError",params:{message:i,stack:u}})}),w=null,A=!1,C=[],M=Promise.resolve(),k=async d=>{if(!o)try{switch(d.method){case"setRootPerson":{s&&(s={...s,rootPersonId:d.params.personId}),w&&t.onRootPersonChange&&await t.onRootPersonChange(d.params.personId,w);break}case"setSelectedPerson":{s&&(s={...s,selectedPersonId:d.params.personId}),w&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(d.params.personId,w);break}case"setSettings":{s&&(s={...s,settings:d.params.settings}),w&&t.onSettingsChange&&await t.onSettingsChange(d.params.settings,w);break}case"setLocale":{n(d.params.locale),s&&(s={...s,locale:d.params.locale}),w&&t.onLocaleChange&&await t.onLocaleChange(d.params.locale,w);break}case"setTheme":{s&&(s={...s,theme:d.params.theme}),w&&t.onThemeChange&&await t.onThemeChange(d.params.theme,w);break}}}catch(i){let u=i instanceof Error?i.message:String(i),m=i instanceof Error?i.stack:void 0;b({kind:"notification",method:"fatalError",params:{message:u,stack:m}})}},p=d=>{M=M.then(()=>k(d))},P=async d=>{if(o)return;let i=d.data;if(!(!i||typeof i!="object")){if(i.kind==="response"){let u=l.get(i.requestId);if(!u)return;l.delete(i.requestId),u.cleanupAbort?.();let m=i.payload;m.ok?u.resolve(m.result):u.reject(new R(m.error));return}if(i.kind==="request"&&i.method==="export"){if(!w||!t.onExport){y({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${i.params.format}" is not implemented`}}});return}let u=new AbortController;c.set(i.requestId,u);try{let m=u.signal;if(await new Promise(N=>{let L=()=>{m.removeEventListener("abort",L),N()};m.addEventListener("abort",L,{once:!0}),M.then(L)}),m.aborted)throw new DOMException("Export cancelled","AbortError");let E=await t.onExport(i.params.format,i.params.options,w,u.signal);if(u.signal.aborted){y({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let v=E.data instanceof ArrayBuffer?[E.data]:[];y({kind:"response",requestId:i.requestId,payload:{ok:!0,result:E}},v)}catch(m){if(u.signal.aborted||m instanceof DOMException&&m.name==="AbortError"){y({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let E=m instanceof Error?m.message:String(m),v=m instanceof R?{code:m.code,message:m.message,...m.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:E};y({kind:"response",requestId:i.requestId,payload:{ok:!1,error:v}})}finally{c.get(i.requestId)===u&&c.delete(i.requestId)}return}if(i.kind==="notification"){if(i.method==="cancelRequest"){let u=c.get(i.params.requestId);u&&(u.abort(),c.delete(i.params.requestId));return}if(i.method==="init"){try{n(i.params.locale),s=i.params,w=I(i.params);let u=await t.onInit(i.params,w);if(o)return;b({kind:"notification",method:"ready",params:u}),A=!0;let m=C.splice(0);for(let E of m)p(E)}catch(u){let m=u instanceof Error?u.message:String(u),E=u instanceof Error?u.stack:void 0;b({kind:"notification",method:"fatalError",params:{message:m,stack:E}})}return}A?p(i):C.push(i)}}},T=d=>{r||o||(r=d,r.onmessage=i=>{P(i)},r.start(),b({kind:"notification",method:"booted"}))};if(e?.port)T(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)T(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(T),g=d=>{if(d.source!==window.parent)return;let i=d.data;!i||i.type!=="oaks:bootstrap"||i.protocolVersion!=="1"||!d.ports?.[0]||(g&&(window.removeEventListener("message",g),g=null),T(d.ports[0]))},window.addEventListener("message",g);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(h=d=>{if(o||!r||d.defaultPrevented)return;let i=d.target;if(i){let N=i.tagName?.toUpperCase();if(N==="INPUT"||N==="TEXTAREA"||N==="SELECT"||i.isContentEditable||i.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let u=d.key==="Escape"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,m=d.key==="/"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,E=(d.key==="k"||d.key==="K")&&(d.metaKey||d.ctrlKey)&&!d.altKey,v=d.altKey&&!d.ctrlKey&&!d.metaKey&&(d.key==="1"||d.key==="2"||d.key==="3"||d.code==="Digit1"||d.code==="Digit2"||d.code==="Digit3");!u&&!m&&!E&&!v||(d.preventDefault(),b({kind:"notification",method:"hostShortcut",params:{key:d.key,...d.code?{code:d.code}:{},...d.ctrlKey?{ctrlKey:!0}:{},...d.metaKey?{metaKey:!0}:{},...d.altKey?{altKey:!0}:{},...d.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",h)),{destroy(){if(!o){if(o=!0,C.length=0,typeof window<"u"&&(g&&(window.removeEventListener("message",g),g=null),h&&(window.removeEventListener("keydown",h),h=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let d=window.__OAKS_PORT_CALLBACKS__.indexOf(T);d!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(d,1)}for(let[,d]of c)d.abort();c.clear();for(let[,d]of l)d.cleanupAbort?.(),d.reject(new R({code:"CANCELLED",message:"Plugin destroyed"}));l.clear();for(let d of f){V.delete(d);try{URL.revokeObjectURL(d)}catch{}}if(f.clear(),r){try{r.close()}catch{}r=null}t.onDestroy?.()}}}}var We={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Ve={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},qe=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function q(t){return t.replace(/[&<>"']/g,e=>We[e]??e)}function X(t){return t.replace(qe,"").replace(/[&<>"']/g,e=>Ve[e]??e)}function de(t,e){if(e){let n=document.getElementById(e);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=t,n}let r=document.createElement("style");return e&&(r.id=e),r.textContent=t,(document.head??document.documentElement).appendChild(r),r}function Ie(t,e={}){let r=new Map,n=new Map,o=0,a=(s,l)=>{let c=l?.maxWidth??e.maxWidth??"",f=l?.maxHeight??e.maxHeight??"";return`${s}@${c}x${f}`};return{peek(s,l){return r.get(a(s,l))},async get(s,l){let c=l?.signal;if(c?.aborted)return null;let f=a(s,l);if(r.has(f))return r.get(f)??null;let g=n.get(f),h=g??{controller:new AbortController,subscribers:new Set},{controller:y,subscribers:b}=h,x=new Promise(A=>{let C=k=>{c?.removeEventListener("abort",M),b.delete(C),A(k)},M=()=>{C(null),b.size||(n.delete(f),y.abort())};b.add(C),c?.addEventListener("abort",M,{once:!0})});if(g)return x;n.set(f,h);let I=o;return(async()=>{let A=null;try{let C=await t.getMediaObjectUrl(s,{maxWidth:l?.maxWidth??e.maxWidth,maxHeight:l?.maxHeight??e.maxHeight,signal:y.signal});I!==o||y.signal.aborted?t.revokeMediaObjectUrl(C):(r.set(f,C),A=C)}catch(C){I===o&&!y.signal.aborted&&!Y(C)&&r.set(f,null)}finally{n.get(f)===h&&n.delete(f);for(let C of b)C(A)}})(),x},clear(){o+=1;for(let s of r.values())s&&t.revokeMediaObjectUrl(s);r.clear();for(let{controller:s,subscribers:l}of n.values()){for(let c of l)c(null);s.abort()}n.clear()}}}function Y(t){return!!(t instanceof R&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Ce(){let t=0,e=null,r=()=>{t+=1,e?.abort(),e=null},n=()=>{e?.abort();let o=++t,a=new AbortController;return e=a,{seq:o,signal:a.signal,isCurrent:()=>o===t&&!a.signal.aborted}};return{begin:n,cancel:r,async run(o){let a=n();try{let s=await o(a);return a.isCurrent()?s:void 0}catch(s){if(!a.isCurrent()||Y(s))return;throw s}}}}function Ne(t){return new Promise((e,r)=>{let n=new FileReader;n.onload=()=>{typeof n.result=="string"?e(n.result):r(new Error("Failed to encode blob as data URL"))},n.onerror=()=>r(n.error??new Error("FileReader error")),n.readAsDataURL(t)})}function Ye(t){return new Promise((e,r)=>{let n=new Image;n.onload=()=>{let o=n.naturalWidth||n.width,a=n.naturalHeight||n.height;if(o<=0||a<=0){r(new Error("Image has zero dimensions"));return}let s=document.createElement("canvas");s.width=o,s.height=a;let l=s.getContext("2d");if(!l){r(new Error("Could not obtain 2D canvas context"));return}l.drawImage(n,0,0);try{e(s.toDataURL("image/png"))}catch(c){r(c instanceof Error?c:new Error(String(c)))}},n.onerror=()=>r(new Error("Failed to load blob image")),n.src=t})}async function He(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=Ee(t);if(e)return Ne(e);if(typeof Image<"u"&&typeof document<"u")return Ye(t);let r=await fetch(t);if(!r.ok)throw new Error(`Failed to read blob URL (${r.status})`);return Ne(await r.blob())}async function Ze(t){let e=t.cloneNode(!0),r=new Map,n=s=>{let l=r.get(s);return l||(l=He(s),r.set(s,l)),l},o=Array.from(e.querySelectorAll("image")),a=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...o.map(async s=>{let l=s.getAttribute("href")??s.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(l.startsWith("blob:"))try{let c=await n(l);s.setAttribute("href",c),s.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&s.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",c)}catch{}}),...a.map(async s=>{let l=s.getAttribute("src")??"";if(l.startsWith("blob:"))try{let c=await n(l);s.setAttribute("src",c)}catch{}})]),e}var Je={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},Qe={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function et(t){let e=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",n=(t??e)==="dark"?Qe:Je,o=!t&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,a=[];for(let[s,l]of Object.entries(n)){let c=o?.getPropertyValue(s).trim();a.push(`${s}: ${c||l};`)}return`:root, svg {
  ${a.join(`
  `)}
}`}async function tt(t,e={}){let n=e.inlineBlobImages??!0?await Ze(t):t.cloneNode(!0);for(let a of e.stripSelectors??[])n.querySelectorAll(a).forEach(s=>s.remove());let o=[];if(e.resolveCssVariables&&o.push(et(e.theme)),e.css&&o.push(e.css),o.length>0){let a=document.createElementNS("http://www.w3.org/2000/svg","style");a.textContent=o.join(`
`),n.insertBefore(a,n.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&n.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&n.setAttribute("height",String(Math.round(e.height))),n.getAttribute("xmlns")||n.setAttribute("xmlns","http://www.w3.org/2000/svg"),n.getAttribute("xmlns:xlink")||n.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(n)}function Pe(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let r=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!r)return;let n=Number(r[1]);return Number.isFinite(n)&&n>0?n:void 0}function nt(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let r=Pe(t.getAttribute("width")),n=Pe(t.getAttribute("height"));if(r!==void 0&&n!==void 0)return{width:r,height:n};let o=t.getBoundingClientRect();return{width:Math.max(1,Math.round(o.width||800)),height:Math.max(1,Math.round(o.height||600))}}async function rt(t,e={}){let r=nt(t),n=e.width??r.width,o=e.height??r.height,a=e.scale??2;if(!Number.isFinite(n)||!Number.isFinite(o)||n<=0||o<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(a)||a<=0)throw new Error("SVG rasterization scale must be a positive finite number");let s=Math.max(1,Math.round(n)),l=Math.max(1,Math.round(o)),c=Math.max(.25,a),f=e.maxCanvasPixels??64e6;s*c*(l*c)>f&&(c=Math.sqrt(f/(s*l)));let h=await tt(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,resolveCssVariables:e.resolveCssVariables??!0,theme:e.theme,stripSelectors:e.stripSelectors,width:s,height:l}),y=new Blob([h],{type:"image/svg+xml;charset=utf-8"}),b=URL.createObjectURL(y);try{let x=await new Promise((A,C)=>{let M=new Image;M.onload=()=>A(M),M.onerror=()=>C(new Error("Failed to load serialized SVG into Image")),M.src=b}),I=document.createElement("canvas");I.width=Math.max(1,Math.round(s*c)),I.height=Math.max(1,Math.round(l*c));let w=I.getContext("2d");if(!w)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(w.fillStyle=e.backgroundColor,w.fillRect(0,0,I.width,I.height)),w.scale(c,c),w.drawImage(x,0,0,s,l),I}finally{URL.revokeObjectURL(b)}}async function Le(t,e={}){let r=await rt(t,e);return(await new Promise((o,a)=>{r.toBlob(s=>s?o(s):a(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var ot=`:root {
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
`;function ue(t){let e=t==="dark"?"dark":"light";de(ot,"oaks-theme-tokens"),document.documentElement.dataset.theme=e,document.documentElement.style.colorScheme=e}function Me(t,e){return t.scope?.truncated===!0?!0:t.scope?.truncated===!1?!1:!!(e&&e.isEager===!1&&t.complete===!1)}function Ae(t){let e=globalThis;return typeof window>"u"||e.__vitest_worker__||e.process?.env?.VITEST?null:Se(t())}var F=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(e,r){this.sourcePartial||=Me(e,r)}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(e){let r=e==="pl";return[this.sourcePartial&&(r?"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.":"Source data may be incomplete."),this.clipped&&(r?"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.":"Profile limit reached. Results are partial."),this.missingRelatives&&(r?"Brakuje danych o krewnych.":"Some relatives could not be loaded.")].filter(Boolean).join(" ")}};function Te(t,e){if(!e)return t;let r=t.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!r)throw new Error("Missing SVG dimensions");let n=Math.max(Number(r[1]),e.length*9+32),o=Number(r[2])+32;return t.replace(r[0],r[0].replace(/width="\d+" height="\d+"/,`width="${n}" height="${o}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${n} ${o}"`)).replace("</svg>",`<rect y="${o-32}" width="${n}" height="32" fill="#f1f5f9"/><text x="12" y="${o-11}" font-family="sans-serif" font-size="13" fill="#334155">${q(e)}</text></svg>`)}function $e(t,e){let r=Number(t.getAttribute("width"))*e,n=Number(t.getAttribute("height"))*e;if(!(r>0&&n>0&&r<=16384&&n<=16384&&r*n<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var H=class{notice=document.createElement("div");promote=document.createElement("button");section;mount(e){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=e,this.section.prepend(this.notice,this.promote)}update(e,r,n,o){this.section.lang=e.lang,this.section.setAttribute("aria-label",e.title),this.notice.textContent=r,this.notice.hidden=!r,this.promote.hidden=!n||n===o,this.promote.textContent=e.lang==="pl"?"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105":"Show chart for this person"}destroy(){this.section?.remove()}};var Z=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],J=["January","February","March","April","May","June","July","August","September","October","November","December"];function S(t){return typeof t=="string"?t.trim():""}function me(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function fe(t){let e=S(t);if(!e||e.startsWith("0000"))return"unknown";let r=/^(\d{3,4})/.exec(e);if(!r)return"unknown";let n=Number.parseInt(r[1],10);return!Number.isFinite(n)||n<=0?"unknown":`${Math.floor(n/10)*10}s`}function De(t){let e=S(t);return e||"0000-00-00"}function Q(t){if(!t)return;let e=Array.isArray(t)?t.map(n=>[String(n.Id??n.Name??""),n]):Object.entries(t);if(e.length===0)return;let r={};for(let[n,o]of e){if(!o||typeof o!="object")continue;let a=ee(o,!1),s=a.Id>0?String(a.Id):n;s&&(r[s]=a)}return Object.keys(r).length>0?r:void 0}function ee(t,e=!0){let r=me(t.Id),n=S(t.Name)||(r>0?String(r):""),o=S(t.FirstName),a=S(t.MiddleName),s=S(t.RealName)||o,l=S(t.LastNameAtBirth),c=S(t.LastNameCurrent)||l,f=S(t.LongName),g=S(t.LongNamePrivate),h=S(t.ShortName),y=S(t.BirthName),b=S(t.BirthNamePrivate),I=[s||o,c||l].filter(Boolean).join(" ").trim(),w=[S(t.Prefix),o||s,a,l&&c&&l!==c?`(${l}) ${c}`:c||l,S(t.Suffix)].filter(Boolean).join(" ").trim(),A=[o||s,a,l].filter(Boolean).join(" ").trim(),C=f||w||g||I||n||"Unknown",M=g||C,k=h||I||M||C||n||"Unknown",p=y||A||k,P=b||p,T=De(t.BirthDate),d=De(t.DeathDate),i=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},u={BirthDate:i.BirthDate??(T!=="0000-00-00"?"certain":""),DeathDate:i.DeathDate??(d!=="0000-00-00"?"certain":""),...i},m=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,E=typeof t.IsLiving=="number"?t.IsLiving:d!=="0000-00-00"?0:1,v=S(t.marriage_date)||void 0,N=S(t.marriage_location)||void 0,L=S(t.marriage_end_date)||void 0,{Parents:B,Spouses:$,Children:z,Siblings:O,...Ge}=t,U={...Ge,Id:r,Name:n,ShortName:k,BirthName:p,BirthNamePrivate:P,LongName:C,LongNamePrivate:M,RealName:s,FirstName:o,MiddleName:a,LastNameAtBirth:l,LastNameCurrent:c,Gender:S(t.Gender),BirthDate:T,DeathDate:d,BirthDateDecade:S(t.BirthDateDecade)||fe(T),DeathDateDecade:S(t.DeathDateDecade)||fe(d),BirthLocation:S(t.BirthLocation),DeathLocation:S(t.DeathLocation),Father:me(t.Father),Mother:me(t.Mother),IsLiving:E,Privacy:m,DataStatus:u,...v?{marriage_date:v}:{},...N?{marriage_location:N}:{},...L?{marriage_end_date:L}:{}};if(e){let ye=Q(B),we=Q($),ke=Q(z),ve=Q(O);ye&&(U.Parents=ye),we&&(U.Spouses=we),ke&&(U.Children=ke),ve&&(U.Siblings=ve)}return U}function te(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,DataStatus:{...t.DataStatus,...e.DataStatus,BirthDate:e.BirthDate==="0000-00-00"?t.DataStatus.BirthDate:e.DataStatus.BirthDate,DeathDate:e.DeathDate==="0000-00-00"?t.DataStatus.DeathDate:e.DataStatus.DeathDate},BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function j(t,e,r={}){if(!t)return r.returnUnknown??"[unknown]";let n=S(t[e]),o=`${e}Decade`,a=S(t[o]),s=r.returnUnknown??"[unknown]";if(!n||n==="0000-00-00")return a&&a!=="unknown"?a:s;let l=n.split("-"),c=Number.parseInt(l[0]??"0",10),f=Number.parseInt(l[1]??"0",10),g=Number.parseInt(l[2]??"0",10);if(!Number.isFinite(c)||c<=0)return a&&a!=="unknown"?a:s;let h=r.formatString??"D MMM YYYY",y=Number.isFinite(f)&&f>=1&&f<=12,b=y&&Number.isFinite(g)&&g>=1&&g<=31,x;if(h==="YYYY")x=String(c);else if(h==="YYYY-MM-DD"){let I=y?String(f).padStart(2,"0"):"00",w=b?String(g).padStart(2,"0"):"00";x=`${String(c).padStart(4,"0")}-${I}-${w}`}else h==="MMMM D, YYYY"?b?x=`${J[f-1]} ${g}, ${c}`:y?x=`${J[f-1]} ${c}`:x=String(c):h==="MMM D, YYYY"?b?x=`${Z[f-1]} ${g}, ${c}`:y?x=`${Z[f-1]} ${c}`:x=String(c):h==="D MMMM YYYY"?b?x=`${g} ${J[f-1]} ${c}`:y?x=`${J[f-1]} ${c}`:x=String(c):b?x=`${g} ${Z[f-1]} ${c}`:y?x=`${Z[f-1]} ${c}`:x=String(c);if(r.withCertainty!==!1){let I=t.DataStatus?.[e],w=st(I,r.statusFormat??"abbreviations");if(w)return`${w} ${x}`}return x}function st(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function he(t,e={}){if(!t)return"Unknown";let r=[],n=S(t.Prefix),o=S(t.FirstName)||S(t.RealName),a=S(t.MiddleName),s=e.noNicknames?"":S(t.Nicknames),l=S(t.LastNameAtBirth),c=S(t.LastNameCurrent),f=S(t.Suffix);return n&&r.push(n),o&&r.push(o),a&&r.push(a),s&&r.push(`"${s}"`),l&&c&&l!==c?r.push(`(${l}) ${c}`):(c||l)&&r.push(c||l),f&&r.push(f),r.join(" ").trim()||S(t.LongNamePrivate)||S(t.LongName)||S(t.ShortName)||S(t.Name)||"Unknown"}var G=class extends Error{constructor(e){super(e),this.name="ViewError"}},re=class{close(){}},K=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function ne(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function D(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var oe=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,r={}){this.ctx=e,this.callbacks=r,this.mediaCache=Ie(e),this.WikiTreeAPI={Person:K,getPerson:(n,o,a,s)=>this.getPerson(n,o,a,s),getPeople:(n,o,a,s)=>this.getPeople(n,o,a,s),getAncestors:(n,o,a,s)=>this.getAncestors(n,o,a,s),getRelatives:(n,o,a,s)=>this.getRelatives(n,o,a,s),postToAPI:(n,o)=>this.postToAPI(n,o),cookie:(n,o)=>this.cookie(n,o)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:n=>this.callbacks.onStatus?.("notice",n),showWarning:n=>this.callbacks.onStatus?.("warning",n),showError:n=>this.callbacks.onStatus?.("error",n),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:n=>{this.infoPanelHtml=n,this.callbacks.onInfoPanel?.(n,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:n=>{let o=this.resolveToOaksId(n);o&&(this.ctx.setRootPerson(o),this.callbacks.onNavigatePerson?.(o))},selectPerson:n=>{let o=this.resolveToOaksId(n);o&&(this.ctx.selectPerson(o),this.callbacks.onSelectPerson?.(o))}}}resolveToOaksId(e){if(e==null)return null;let r=String(e).trim();if(!r)return null;if(this.peopleByOaksId.has(r))return r;if(/^\d+$/.test(r)){let n=Number.parseInt(r,10),o=this.numericIdToOaksId.get(n);if(o)return o}return r}resolveToNumericId(e){if(e==null)return null;let r=String(e).trim();if(!r)return null;let n=this.oaksIdToNumericId.get(r);if(n!==void 0)return n;if(/^\d+$/.test(r)){let o=Number.parseInt(r,10);if(this.peopleByNumericId.has(o))return o}return null}getCachedPerson(e){let r=String(e).trim();if(r){if(this.peopleByOaksId.has(r))return this.peopleByOaksId.get(r);if(/^\d+$/.test(r))return this.peopleByNumericId.get(Number.parseInt(r,10))}}async getPhotoBlobUrl(e,r=128,n=128){let o=typeof e=="object"?e:this.getCachedPerson(e);if(!o)return null;let a=this.mediaIndex.get(o.Name)??(typeof o.Photo=="string"&&o.Photo?o.Photo:void 0);return a?this.mediaCache.get(a,{maxWidth:r,maxHeight:n}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let r={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:re,ViewError:G,wtDate:j,wtCompleteName:he},n={};for(let o of Object.keys(r))n[o]=e[o],e[o]=r[o];this.savedGlobals=n,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,r]of Object.entries(this.savedGlobals))r===void 0?delete this.installedTarget[e]:this.installedTarget[e]=r;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e,r,n){D(r);let o=this.oaksIdToNumericId.get(e);if(o!==void 0)return String(o);let a=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:r});D(r),n?.observe(a,this.ctx.init?.sourceInfo),this.ingestData(a.data);let s=this.oaksIdToNumericId.get(e);return s!==void 0?String(s):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[n,o]of Object.entries(e.mediaIndex))n&&o&&this.mediaIndex.set(n,o);let r=[];for(let n of e.people??[]){let o=ee(n,!0),a=this.storePerson(o);r.push(a);for(let s of[o.Parents,o.Spouses,o.Children,o.Siblings])if(s)for(let l of Object.values(s))this.storePerson(l)}return r}storePerson(e){let r=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),n=te(r,e);return n.Id>0&&(this.peopleByNumericId.set(n.Id,n),n.Name&&(this.numericIdToOaksId.set(n.Id,n.Name),this.oaksIdToNumericId.set(n.Name,n.Id))),n.Name&&this.peopleByOaksId.set(n.Name,n),n}async getPerson(e,r,n,o,a){D(a);let s=this.resolveToOaksId(r);if(!s)return null;let l=await this.ctx.getPeople({ids:[s],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:a});D(a),this.ingestData(l.data);let c=this.getCachedPerson(r)??this.getCachedPerson(s);return c?new K(c):null}async getScopedPeople(e,r,n,o={}){let a=o.scope??new F,[,s,l]=await this.getPeople(e,r,n,{...o,scope:a});return{people:l,byKey:s,scope:a}}async getPeople(e,r,n,o={}){let{signal:a}=o;D(a);let s=ne(r);if(s.length===0)return["",{},{}];let l=s.map(k=>({rawKey:k,oaksId:this.resolveToOaksId(k)??k})),c=typeof o.ancestors=="number"&&o.ancestors>0?Math.trunc(o.ancestors):0,f=typeof o.descendants=="number"&&o.descendants>0?Math.trunc(o.descendants):0,g=typeof o.nuclear=="number"&&o.nuclear>0?Math.trunc(o.nuclear):0,h=typeof o.limit=="number"&&o.limit>0?Math.trunc(o.limit):1e3,y=new Map,b=k=>{for(let p of k){let P=p.Id>0?String(p.Id):p.Name;if(!P)continue;let T=y.get(P);y.set(P,te(T,p))}},x=[];if(c>0)for(let{oaksId:k}of l)x.push(this.ctx.getAncestors({personId:k,generations:c},{signal:a}).then(p=>{D(a),o.scope?.observe(p,this.ctx.init?.sourceInfo);let P=this.ingestData(p.data);b(P)}));if(f>0)for(let{oaksId:k}of l)x.push(this.ctx.getDescendants({personId:k,generations:f},{signal:a}).then(p=>{D(a),o.scope?.observe(p,this.ctx.init?.sourceInfo);let P=this.ingestData(p.data);b(P)}));if(g>0||c===0&&f===0){let k=[...new Set(l.map(p=>p.oaksId))];x.push(this.ctx.getPeople({ids:k,depth:g,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:a}).then(p=>{D(a),o.scope?.observe(p,this.ctx.init?.sourceInfo);let P=this.ingestData(p.data);b(P)}))}await Promise.all(x),D(a),o.scope&&y.size>h&&(o.scope.clipped=!0);let I=new Set(l.map(k=>k.oaksId)),w=[...y].sort(([,k],[,p])=>Number(I.has(p.Name))-Number(I.has(k.Name))),A={},C=0;for(let[k,p]of w){if(C>=h)break;A[k]=p,C++}let M={};for(let{rawKey:k,oaksId:p}of l){let P=this.getCachedPerson(k)??this.getCachedPerson(p);P&&y.has(P.Id?String(P.Id):P.Name)?M[k]={Id:P.Id,Name:P.Name,status:""}:M[k]={status:"Not found"}}return["",M,A]}async getAncestors(e,r,n=5,o,a){D(a);let s=this.resolveToOaksId(r);if(!s)return[];let l=await this.ctx.getAncestors({personId:s,generations:Math.max(0,Math.trunc(n))},{signal:a});return D(a),this.ingestData(l.data)}async getRelatives(e,r,n,o={}){let{signal:a}=o;D(a);let s=ne(r);if(s.length===0)return[];let l=s.map(h=>this.resolveToOaksId(h)??h),c=o.getParents!==void 0||o.getChildren!==void 0||o.getSiblings!==void 0||o.getSpouses!==void 0,f=await this.ctx.getPeople({ids:l,depth:0,includeParents:c?!!o.getParents:!0,includeChildren:c?!!o.getChildren:!0,includeSiblings:c?!!o.getSiblings:!0,includeSpouses:c?!!o.getSpouses:!0},{signal:a});D(a),this.ingestData(f.data);let g=[];for(let h=0;h<s.length;h++){let y=this.getCachedPerson(s[h])??this.getCachedPerson(l[h]);y&&g.push({key:s[h],person:y})}return g}async postToAPI(e,r){D(r);let n=e.appId??"OAKS",o=e.action;switch(o){case"getPerson":case"getProfile":{let a=e.key??ne(e.keys)[0];if(a==null)return[{status:"Missing key"}];let s=await this.getPerson(n,a,e.fields,void 0,r);return D(r),s?[{status:"",user_name:s.getName(),person:s._data,profile:s._data}]:[{status:"Not found",user_name:String(a)}]}case"getPeople":{let[a,s,l]=await this.getPeople(n,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:r,ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return D(r),[{status:a,resultByKey:s,people:l}]}case"getAncestors":{let a=e.key??ne(e.keys)[0];if(a==null)return[{status:"Missing key",ancestors:[]}];let s=await this.getAncestors(n,a,e.depth??5,e.fields,r);return D(r),[{status:"",ancestors:s}]}case"getRelatives":{let a=await this.getRelatives(n,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:r,getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return D(r),[{status:"",items:a}]}default:throw new G(`WikiTree API action "${o}" is not available in offline OAKS mode.`)}}cookie(e,r){return e===void 0?Object.fromEntries(this.cookieJar.entries()):r===void 0?this.cookieJar.get(e)??null:r===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(r)),String(r))}};function pe(t,e){return new oe(t,e)}var Be=["#3b82f6","#ec4899","#10b981","#f59e0b","#8b5cf6","#06b6d4","#ef4444","#84cc16","#f97316","#6366f1","#14b8a6","#d946ef","#eab308","#0ea5e9","#22c55e","#e11d48","#a855f7","#2dd4bf","#fb923c","#60a5fa","#f472b6","#34d399","#facc15","#a78bfa"],ze=["#93c5fd","#f9a8d4","#6ee7b7","#fcd34d","#c4b5fd","#67e8f9","#fca5a5","#bef264","#fdba74","#a5b4fc","#5eead4","#f0abfc","#fef08a","#7dd3fc","#86efac","#fda4af","#d8b4fe","#99f6e4","#fed7aa","#bfdbfe","#fbcfe8","#a7f3d0","#fef9c3","#ddd6fe"];function at(t,e){let r=2**Math.max(1,e),n=new Set([1]),o=a=>{if(a>=r)return;n.add(a);let s=a===1?t:a%2===1,l=2*a+1,c=2*a;s&&c<r&&o(c),l<r&&o(l)};return o(1),[...n].sort((a,s)=>a-s)}function it(t,e,r){let n=[];for(let o of t){let a=Math.max(o.start,e),s=Math.min(o.end,r);s-a>1e-6&&n.push({start:a,end:s,color:o.color,sourceAhnen:o.sourceAhnen})}return n}function Re(t){let e=[];for(let r of t){let n=e[e.length-1];n&&n.color===r.color&&n.sourceAhnen===r.sourceAhnen&&Math.abs(n.end-r.start)<1e-6?n.end=r.end:e.push({...r})}return e}function lt(t){let e=t>>>0||1;return()=>(e=e*1664525+1013904223>>>0,e/4294967296)}function ct(t,e,r,n){if(r==="probability"){let h=t.map(b=>({...b,start:b.start/2,end:b.end/2})),y=e.map(b=>({...b,start:.5+b.start/2,end:.5+b.end/2}));return{segments:Re([...h,...y]),breakpoints:[]}}let o=n()*100;if(o>93)return{segments:t.map(h=>({...h})),breakpoints:[]};if(o>86)return{segments:e.map(h=>({...h})),breakpoints:[]};let a=n()<.5,s=[],l=0,c=4+Math.floor(o/12);for(;l<14;){let h=l+Math.round(2+c*n());if(h>=15)break;s.push(h/16),l=h}s.length===0&&s.push(.5);let f=[0,...s,1],g=[];for(let h=0;h<f.length-1;h++){let y=f[h],b=f[h+1],x=a?t:e;g.push(...it(x,y,b)),a=!a}return{segments:Re(g),breakpoints:s}}var _=136,se=16,Oe=96,W=120,ge=10;function Xe(t){let{people:e,rootNumericId:r,maxGenerations:n,mode:o,showUnknowns:a,seed:s,unknownLabel:l}=t,c=e.get(r)??null;if(c?.Gender!=="Female"&&c?.Gender!=="Male")throw new Error("Unsupported X inheritance scenario");let f=c.Gender==="Female",g=lt(s),h=new Map;if(c){h.set(1,c);let i=2**n;for(let u=1;u<i/2;u++){let m=h.get(u);m&&((!m.FatherPedigree||m.FatherPedigree==="birth")&&m.Father>0&&e.has(m.Father)&&h.set(2*u,e.get(m.Father)),(!m.MotherPedigree||m.MotherPedigree==="birth")&&m.Mother>0&&e.has(m.Mother)&&h.set(2*u+1,e.get(m.Mother)))}}let y=at(f,n),b=0;for(let i of y)h.has(i)&&(b=Math.max(b,Math.floor(Math.log2(i))));let x=a?Math.min(n,Math.max(1,b+1)):Math.max(1,b+1),I=Array.from({length:x},()=>[]);for(let i of y){let u=Math.floor(Math.log2(i));u>=x||!a&&i>1&&!h.has(i)||I[u].push(i)}let w=new Map,A=0;for(let i=0;i<x;i++)for(let u of I[i]){let m=h.get(u)??null,E=u===1?f:u%2===1,v=m!==null,N=v?Be[A%Be.length]:"#94a3b8",L=v?ze[A%ze.length]:"#cbd5e1";v&&A++;let B=m?m.FirstName||m.RealName||m.ShortName||m.Name:l,$=m&&(m.LastNameAtBirth||m.LastNameCurrent)||"",z=m?m.ShortName||m.LongNamePrivate||m.Name:l;w.set(u,{ahnen:u,generation:i,isFemale:E,person:m,oaksId:m?m.Name||String(m.Id):null,firstName:B,lastName:$,displayName:z,x:0,y:0,chr1:[{start:0,end:1,color:N,sourceAhnen:u}],chr2:E?[{start:0,end:1,color:L,sourceAhnen:u}]:[],recombinationPoints:[],fatherAhnen:null,motherAhnen:null})}let C=[];for(let i=x-1;i>=0;i--)for(let u of I[i]){let m=w.get(u),E=w.get(2*u+1),v=m.isFemale?w.get(2*u):void 0;if(E){m.motherAhnen=E.ahnen,C.push({fromAhnen:E.ahnen,toAhnen:m.ahnen,kind:"maternal"});let N=ct(E.chr1,E.chr2,o,g);m.chr1=N.segments,E.recombinationPoints=N.breakpoints}v&&m.isFemale&&(m.fatherAhnen=v.ahnen,C.push({fromAhnen:v.ahnen,toAhnen:m.ahnen,kind:"paternal"}),m.chr2=v.chr1.map(N=>({...N})))}let M=28,k=30,p=Math.max(1,...I.map(i=>i.length)),P=p*_+Math.max(0,p-1)*se,T=Math.max(460,P+M*2),d=k+x*Oe+24;for(let i=x-1;i>=0;i--){let u=I[i],m=k+(x-1-i)*Oe,E=u.length*_+Math.max(0,u.length-1)*se,v=(T-E)/2;u.forEach((L,B)=>{let $=w.get(L);$.y=m;let z=$.fatherAhnen?w.get($.fatherAhnen):void 0,O=$.motherAhnen?w.get($.motherAhnen):void 0;z&&O?$.x=(z.x+O.x)/2:O?$.x=O.x:z?$.x=z.x:$.x=v+B*(_+se)});let N=_+se;for(let L=1;L<u.length;L++){let B=w.get(u[L-1]),$=w.get(u[L]);$.x<B.x+N&&($.x=B.x+N)}if(u.length>0){let L=w.get(u[0]).x,B=w.get(u[u.length-1]).x+_;if(B>T-M||L<M){let $=B-L,z=(T-$)/2-L;for(let O of u)w.get(O).x+=z}}}return{rootName:c?.ShortName||c?.LongNamePrivate||c?.Name||String(r),rootIsFemale:f,mode:o,generationsRendered:x,nodes:[...w.values()],nodesByAhnen:w,edges:C,width:T,height:d}}function _e(t,e){let r=[];for(;t>=e&&e>0;){if(r.push(t),t===e)return r;t=Math.floor(t/2)}return[]}function ae(t,e,r,n={}){let o=e==="dark",a=o?"#0f172a":"#ffffff",s=o?"#1e293b":"#f8fafc",l=o?"#475569":"#cbd5e1",c=o?"#60a5fa":"#2563eb",f=o?"#f1f5f9":"#0f172a",g=o?"#94a3b8":"#64748b",h=o?"#f472b6":"#db2777",y=o?"#60a5fa":"#2563eb",b=o?"#0f172a":"#1e293b",x=n.standalone?42:0,I=n.standalone?n.title||(t.mode==="probability"?r.headingProbability(t.rootName):r.headingRandom(t.rootName)):"",w=n.standalone?Math.ceil(I.length*8.8+48):0,A=Math.max(t.width,w),C=Math.round((A-t.width)/2),M=t.height+x,k=[`<svg xmlns="http://www.w3.org/2000/svg" class="xt-svg" width="${A}" height="${M}" viewBox="0 0 ${A} ${M}">`];n.standalone&&k.push(`<rect width="100%" height="100%" fill="${a}"/>`,`<text x="${(A/2).toFixed(1)}" y="28" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="15" font-weight="700" fill="${f}">${X(I)}</text>`),k.push(`<g transform="translate(${C}, ${x})">`);for(let p of t.edges){let P=t.nodesByAhnen.get(p.fromAhnen),T=t.nodesByAhnen.get(p.toAhnen);if(!P||!T)continue;let d=P.x+_/2,i=P.y+(P.isFemale?64:50),u=T.x+_/2,m=T.y,E=(i+m)/2,v=p.kind==="maternal"?h:y;k.push(`<path d="M ${d} ${i} C ${d} ${E}, ${u} ${E}, ${u} ${m}" fill="none" stroke="${v}" stroke-width="2" stroke-opacity="0.75"/>`)}for(let p of t.nodes){let P=!!(n.selectedOaksId&&p.oaksId===n.selectedOaksId),T=p.isFemale?64:50,d=p.person!==null,i=P?c:l,u=P?2.2:1;k.push(`<g ${!n.standalone&&d?`role="button" tabindex="${p.ahnen===1?0:-1}" aria-label="${X(p.displayName)}"`:""} class="xt-node${d?" is-known":" is-unknown"}${P?" is-selected":""}" data-ahnen="${p.ahnen}"${p.oaksId?` data-oaks-id="${X(p.oaksId)}"`:""} transform="translate(${p.x}, ${p.y})">`,`<rect x="0" y="0" width="${_}" height="${T}" rx="7" fill="${s}" stroke="${i}" stroke-width="${u}"/>`,`<text x="8" y="16" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="700" fill="${d?f:g}">${X(Fe(p.firstName,17))}</text>`,`<text x="8" y="29" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="10.5" fill="${g}">${X(Fe(p.lastName,19))}</text>`);let m=8,E=35;for(let v of p.chr1){let N=m+v.start*W,L=Math.max(1,(v.end-v.start)*W);k.push(`<rect class="xt-seg" data-source-ahnen="${v.sourceAhnen}" data-path="${_e(v.sourceAhnen,p.ahnen).join(" ")}" x="${N.toFixed(1)}" y="${E}" width="${L.toFixed(1)}" height="${ge}" fill="${v.color}" stroke="${b}" stroke-width="0.6"/>`)}if(p.isFemale&&p.chr2.length>0)for(let N of p.chr2){let L=m+N.start*W,B=Math.max(1,(N.end-N.start)*W);k.push(`<rect class="xt-seg" data-source-ahnen="${N.sourceAhnen}" data-path="${_e(N.sourceAhnen,p.ahnen).join(" ")}" x="${L.toFixed(1)}" y="49" width="${B.toFixed(1)}" height="${ge}" fill="${N.color}" stroke="${b}" stroke-width="0.6"/>`)}if(t.mode==="random"&&p.recombinationPoints.length>0)for(let v of p.recombinationPoints){let N=m+v*W;k.push(`<line x1="${N.toFixed(1)}" y1="${E-2}" x2="${N.toFixed(1)}" y2="${E+ge+16}" stroke="#ef4444" stroke-width="1.6"/>`)}k.push("</g>")}return k.push("</g></svg>"),k.join("")}function Fe(t,e){return t.length>e?`${t.slice(0,e-1)}\u2026`:t}async function je(t){let{layout:e,rootOaksId:r,theme:n,messages:o,format:a,options:s}=t;if(!e)throw new Error("No X-Chromosome Tree available to export.");let l=a==="print-html"?"light":n,c=ae(e,l,o,{standalone:!0,title:typeof s?.title=="string"?s.title:void 0}),f=Te(c,t.notice),g=(r||"xtree").replace(/[^a-zA-Z0-9_-]+/g,"_");if(a==="svg")return{mimeType:"image/svg+xml",data:f,filename:`${g}-xtree.svg`};if(a==="png"){let h=new DOMParser().parseFromString(f,"image/svg+xml").documentElement,y=typeof s?.scale=="number"&&s.scale>0?s.scale:2,b=typeof s?.backgroundColor=="string"?s.backgroundColor:l==="dark"?"#0f172a":"#ffffff";return $e(h,y),{mimeType:"image/png",data:await Le(h,{scale:y,backgroundColor:b,inlineBlobImages:!1}),filename:`${g}-xtree.png`}}if(a==="print-html"){let h=e.mode==="probability"?o.headingProbability(e.rootName):o.headingRandom(e.rootName);return{mimeType:"text/html",data:`<!doctype html>
<html lang="${t.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${q(h)}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  </style>
</head>
<body>${f}</body>
</html>`,filename:`${g}-xtree.html`}}throw new Error(`Unsupported export format: ${a}`)}var dt={lang:"en",title:"X-Chromosome Tree",randomizeBtn:"Randomize",loading:"Building X-chromosome inheritance tree\u2026",emptyNoRoot:"Select a person to display their X-Chromosome Tree.",emptyError:t=>`Unable to load ancestor data for profile ${t}.`,headingProbability:t=>`X-Chromosome Probability Tree for ${t}`,headingRandom:t=>`X-Chromosome Random Simulation for ${t}`,subtitleProbability:"Theoretical X-chromosome shares (50/50 maternal recombination per generation; fathers pass their X intact to daughters only).",subtitleRandom:"Simulated random X-chromosome inheritance path. Red ticks mark simulated maternal recombination crossovers.",unknownAncestor:"Unknown",bornPrefix:"b.",diedPrefix:"d.",setAsRoot:"Show chart for this person",closeDetail:"Close",ahnenLabel:t=>`Ahnentafel #${t}`,zoomIn:"Zoom in",zoomOut:"Zoom out",zoomReset:"Reset zoom (100%)",zoomFit:"Fit to view",legendMaternal:"Maternal X (recombines)",legendPaternal:"Paternal X (intact)",legendRecombination:"Crossover point"},ut={lang:"pl",title:"Drzewo chromosomu X",randomizeBtn:"Losuj ponownie",loading:"Budowanie drzewa dziedziczenia chromosomu X\u2026",emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 drzewo chromosomu X.",emptyError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 przodk\xF3w dla profilu ${t}.`,headingProbability:t=>`Drzewo prawdopodobie\u0144stwa chromosomu X: ${t}`,headingRandom:t=>`Symulacja dziedziczenia chromosomu X: ${t}`,subtitleProbability:"Teoretyczny udzia\u0142 chromosomu X (rekombinacja 50/50 u matki w ka\u017Cdym pokoleniu; ojciec przekazuje sw\xF3j X bez zmian wy\u0142\u0105cznie c\xF3rkom).",subtitleRandom:"Losowa symulacja dziedziczenia chromosomu X. Czerwone kreski oznaczaj\u0105 punkty rekombinacji.",unknownAncestor:"Nieznany",bornPrefix:"ur.",diedPrefix:"zm.",setAsRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",closeDetail:"Zamknij",ahnenLabel:t=>`Ahnentafel #${t}`,zoomIn:"Powi\u0119ksz",zoomOut:"Pomniejsz",zoomReset:"Przywr\xF3\u0107 100%",zoomFit:"Dopasuj widok",legendMaternal:"Chromosom X matki (rekombinacja)",legendPaternal:"Chromosom X ojca (w ca\u0142o\u015Bci)",legendRecombination:"Punkt rekombinacji"};function be(t){return(t??"en").toLowerCase().startsWith("pl")?ut:dt}function ie(t){let e=t.toLowerCase().startsWith("pl");return{sections:[{id:"xtree",title:e?"Drzewo chromosomu X":"X-Chromosome Tree",fields:[{key:"mode",type:"select",label:e?"Tryb":"Mode",default:"probability",options:[{value:"probability",label:e?"Drzewo prawdopodobie\u0144stwa":"Probability tree"},{value:"random",label:e?"Symulacja losowa":"Random simulation"}]},{key:"generations",type:"number",label:e?"Pokolenia":"Generations",default:5,min:2,max:7,step:1},{key:"showUnknowns",type:"boolean",label:e?"Poka\u017C nieznane miejsca":"Show unknown ancestor slots",default:!1}]}]}}function xe(t){let e=Number(t?.generations??5);return{mode:t?.mode==="random"?"random":"probability",generations:Number.isInteger(e)&&e>=2&&e<=7?e:5,showUnknowns:t?.showUnknowns===!0}}var Ue=`/* X-Chromosome Tree \u2014 OAKS v1 Plugin Styles */

:root {
  --xt-bg: #ffffff;
  --xt-surface: #f8fafc;
  --xt-surface-alt: #f1f5f9;
  --xt-text: #0f172a;
  --xt-muted: #64748b;
  --xt-border: #cbd5e1;
  --xt-accent: #0369a1;
  --xt-sel-border: var(--oaks-accent);
  --xt-mat: #db2777;
  --xt-pat: #2563eb;
  --xt-recomb: #ef4444;
  --xt-toolbar-bg: rgba(255, 255, 255, 0.94);
  --xt-shadow: 0 2px 12px rgba(15, 23, 42, 0.12);
}

[data-theme='dark'] {
  --xt-bg: #0f172a;
  --xt-surface: #1e293b;
  --xt-surface-alt: #172033;
  --xt-text: #f1f5f9;
  --xt-muted: #94a3b8;
  --xt-border: #334155;
  --xt-accent: #38bdf8;
  --xt-sel-border: var(--oaks-accent);
  --xt-mat: #f472b6;
  --xt-pat: #60a5fa;
  --xt-recomb: #f87171;
  --xt-toolbar-bg: rgba(30, 41, 59, 0.94);
  --xt-shadow: 0 2px 14px rgba(0, 0, 0, 0.45);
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
  background: var(--xt-bg);
  color: var(--xt-text);
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    sans-serif;
  font-size: 13px;
}

.xt-root {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.xt-infobar {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 14px;
  padding: 6px 14px;
  background: var(--xt-surface);
  border-bottom: 1px solid var(--xt-border);
}

.xt-infobar-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  min-width: 0;
}

.xt-subtitle {
  font-size: 11.5px;
  color: var(--xt-muted);
}

.xt-rand-btn {
  padding: 3px 10px;
  border-radius: 6px;
  border: 1px solid var(--xt-accent);
  background: var(--xt-bg);
  color: var(--xt-accent);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.xt-rand-btn:hover {
  background: var(--xt-accent);
  color: #ffffff;
}

.xt-legend {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  font-size: 11.5px;
  color: var(--xt-muted);
}

.xt-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}

.xt-swatch {
  display: inline-block;
  width: 14px;
  height: 3px;
  border-radius: 2px;
}

.xt-swatch.is-mat {
  background: var(--xt-mat);
}
.xt-swatch.is-pat {
  background: var(--xt-pat);
}
.xt-swatch.is-recomb {
  width: 3px;
  height: 12px;
  background: var(--xt-recomb);
}

.xt-scroller {
  position: relative;
  flex: 1 1 auto;
  overflow: auto;
  padding: 12px;
  cursor: grab;
  user-select: none;
}

.xt-scroller.is-panning {
  cursor: grabbing;
}

.xt-stage {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-width: max-content;
}

.xt-svg {
  display: block;
}

.xt-node.is-known {
  cursor: pointer;
}

.xt-node.is-known:hover > rect:first-child {
  stroke: var(--xt-accent);
  stroke-width: 2;
}

.xt-node.is-selected > rect:first-child {
  stroke: var(--xt-sel-border);
  stroke-width: 2.2;
}

.xt-svg.is-tracing .xt-seg {
  opacity: 0.22;
}

.xt-svg.is-tracing .xt-seg.is-traced {
  opacity: 1;
  stroke: var(--xt-text);
  stroke-width: 1.4;
}

/* Detail Popover Card */
.xt-detail {
  position: absolute;
  left: 14px;
  bottom: 14px;
  max-width: 300px;
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--xt-toolbar-bg);
  border: 1px solid var(--xt-border);
  box-shadow: var(--xt-shadow);
  z-index: 12;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.xt-detail-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.xt-detail-name {
  margin: 0;
  font-size: 13.5px;
  font-weight: 700;
}

.xt-detail-meta {
  font-size: 11.5px;
  color: var(--xt-muted);
}

.xt-detail-actions {
  display: flex;
  gap: 6px;
  margin-top: 4px;
}

.xt-detail-btn {
  padding: 4px 9px;
  border-radius: 5px;
  border: 1px solid var(--xt-border);
  background: var(--xt-bg);
  color: var(--xt-text);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}

.xt-detail-btn.is-primary {
  border-color: var(--xt-accent);
  color: var(--xt-accent);
}

.xt-detail-btn.is-primary:hover {
  background: var(--xt-accent);
  color: #ffffff;
}

/* Floating Zoom Toolbar */
.xt-toolbar {
  position: absolute;
  right: 14px;
  bottom: 14px;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: 8px;
  background: var(--xt-toolbar-bg);
  border: 1px solid var(--xt-border);
  box-shadow: var(--xt-shadow);
  z-index: 10;
}

.xt-toolbar-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 26px;
  padding: 0 6px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--xt-text);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.xt-toolbar-btn:hover {
  background: var(--xt-surface-alt);
}

.xt-zoom-label {
  min-width: 40px;
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  color: var(--xt-muted);
}

.xt-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  font-size: 14px;
  color: var(--xt-muted);
  pointer-events: none;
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
`;var ft="XTree",ht=["Id","Name","FirstName","LastNameAtBirth","LastNameCurrent","RealName","Gender","BirthDate","DeathDate","BirthLocation","DeathLocation","Father","Mother"],pt=.45,gt=3,le=.15,ce=class{ctx;bridge;scope=new F;chrome=new H;style;get notice(){let e=this.rootNumericId?this.people.get(this.rootNumericId)?.Gender:null,r=this.messages.lang==="pl",n=e==="Female"?"XX":e==="Male"?"XY":"",o=n?r?`Model ${n}. Nieopisane wi\u0119zi uznano za biologiczne. To nie jest wynik badania DNA.`:`${n} model. Unspecified links assumed biological. Not a DNA result.`:"";return[this.scope.notice(this.messages.lang),o].filter(Boolean).join(" ")}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=Ce();infobarLeftEl;legendEl;scrollerEl;stageEl;detailEl;emptyEl;zoomLabelEl;outBtnEl;inBtnEl;fitBtnEl;settings;theme;messages;currentRootOaksId;selectedOaksId;people=new Map;rootNumericId=null;layout=null;randomSeed=42;zoom=1;resizeObserver;userAdjustedZoom=!1;destroyed=!1;isDragging=!1;didDrag=!1;dragStartX=0;dragStartY=0;dragScrollLeft=0;dragScrollTop=0;constructor(e,r){this.ctx=r,this.settings=xe(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=be(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=pe(r)}mount(){this.style=de(Ue,"x-chromosome-tree-oaks-styles"),ue(this.theme),this.buildShell(),this.chrome.mount(()=>{this.selectedOaksId&&this.ctx.setRootPerson(this.selectedOaksId)}),this.refreshChrome(),this.bindInteractions(),this.resizeObserver=new ResizeObserver(([e])=>{!this.destroyed&&!this.userAdjustedZoom&&e&&e.contentRect.width>0&&e.contentRect.height>0&&this.fitZoomToViewport()}),this.resizeObserver.observe(this.scrollerEl),this.renderInfoBar(),this.loadData()}async setRoot(e){this.currentRootOaksId=e,this.detailEl.hidden=!0,await this.loadData()}setSelected(e){this.selectedOaksId=e,this.refreshChrome(),this.syncSelectionInPlace()}async updateSettings(e){let r=this.settings.generations;this.settings=xe(e),this.renderInfoBar(),r!==this.settings.generations?await this.loadData():this.rootNumericId&&this.people.size>0&&this.rebuildAndRender()}setTheme(e){this.theme=e==="dark"?"dark":"light",ue(this.theme),this.layout&&this.renderSvg()}setLocale(e){this.messages=be(e),this.refreshChrome(),this.ctx.setSettingsSchema(ie(e)),this.renderInfoBar(),this.updateToolbarTitles(),this.rootNumericId&&this.people.size>0?this.rebuildAndRender():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,r){return je({layout:this.layout,rootOaksId:this.currentRootOaksId,notice:this.notice,theme:this.theme,messages:this.messages,format:e,options:r})}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.resizeObserver?.disconnect(),this.style?.remove(),this.chrome.destroy(),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),window.removeEventListener("pointercancel",this.onPointerUp)}buildShell(){let e=document.createElement("section");e.className="xt-root",e.setAttribute("aria-label",this.messages.title);let r=document.createElement("header");r.className="xt-infobar",this.infobarLeftEl=document.createElement("div"),this.infobarLeftEl.className="xt-infobar-left",this.legendEl=document.createElement("div"),this.legendEl.className="xt-legend",r.append(this.infobarLeftEl,this.legendEl),this.scrollerEl=document.createElement("div"),this.scrollerEl.className="xt-scroller",this.stageEl=document.createElement("div"),this.stageEl.className="xt-stage",this.scrollerEl.append(this.stageEl),this.detailEl=document.createElement("div"),this.detailEl.className="xt-detail",this.detailEl.hidden=!0,this.emptyEl=document.createElement("div"),this.emptyEl.className="xt-empty",this.emptyEl.hidden=!0;let n=document.createElement("div");n.className="xt-toolbar",this.outBtnEl=document.createElement("button"),this.outBtnEl.type="button",this.outBtnEl.className="xt-toolbar-btn",this.outBtnEl.textContent="\u2212",this.outBtnEl.addEventListener("click",()=>this.setZoom(this.zoom-le,!0)),this.zoomLabelEl=document.createElement("button"),this.zoomLabelEl.type="button",this.zoomLabelEl.className="xt-toolbar-btn xt-zoom-label",this.zoomLabelEl.textContent="100%",this.zoomLabelEl.addEventListener("click",()=>this.setZoom(1,!0)),this.inBtnEl=document.createElement("button"),this.inBtnEl.type="button",this.inBtnEl.className="xt-toolbar-btn",this.inBtnEl.textContent="+",this.inBtnEl.addEventListener("click",()=>this.setZoom(this.zoom+le,!0)),this.fitBtnEl=document.createElement("button"),this.fitBtnEl.type="button",this.fitBtnEl.className="xt-toolbar-btn",this.fitBtnEl.textContent="\u2922",this.fitBtnEl.addEventListener("click",()=>{this.userAdjustedZoom=!1,this.fitZoomToViewport()}),this.updateToolbarTitles(),n.append(this.outBtnEl,this.zoomLabelEl,this.inBtnEl,this.fitBtnEl),e.append(r,this.scrollerEl,this.detailEl,this.emptyEl,n),document.getElementById("app").replaceChildren(e)}updateToolbarTitles(){this.outBtnEl.title=this.messages.zoomOut,this.zoomLabelEl.title=this.messages.zoomReset,this.inBtnEl.title=this.messages.zoomIn,this.fitBtnEl.title=this.messages.zoomFit;for(let e of[this.outBtnEl,this.zoomLabelEl,this.inBtnEl,this.fitBtnEl])e.setAttribute("aria-label",e.title)}renderInfoBar(){if(this.infobarLeftEl.replaceChildren(),this.settings.mode==="random"){let n=document.createElement("button");n.type="button",n.className="xt-rand-btn",n.textContent=`\u{1F3B2} ${this.messages.randomizeBtn}`,n.addEventListener("click",()=>{this.randomSeed=this.randomSeed*1103515245+12345>>>0,this.rootNumericId&&this.people.size>0&&this.rebuildAndRender()}),this.infobarLeftEl.append(n)}let e=document.createElement("span");e.className="xt-subtitle",e.textContent=this.settings.mode==="probability"?this.messages.subtitleProbability:this.messages.subtitleRandom,this.infobarLeftEl.append(e),this.legendEl.replaceChildren();let r=[["is-mat",this.messages.legendMaternal],["is-pat",this.messages.legendPaternal]];this.settings.mode==="random"&&r.push(["is-recomb",this.messages.legendRecombination]);for(let[n,o]of r){let a=document.createElement("span");a.className="xt-legend-item";let s=document.createElement("span");s.className=`xt-swatch ${n}`;let l=document.createElement("span");l.textContent=o,a.append(s,l),this.legendEl.append(a)}}bindInteractions(){this.scrollerEl.addEventListener("click",e=>{if(this.didDrag){this.didDrag=!1;return}let n=e.target?.closest(".xt-node.is-known");if(!n){this.detailEl.hidden=!0;return}let o=Number(n.dataset.ahnen),a=this.layout?.nodesByAhnen.get(o);a?.oaksId&&(this.selectedOaksId=a.oaksId,this.refreshChrome(),this.ctx.selectPerson(a.oaksId),this.syncSelectionInPlace(),this.showDetail(a))}),this.scrollerEl.addEventListener("dblclick",e=>{let o=e.target?.closest(".xt-node.is-known")?.dataset.oaksId;o&&o!==this.currentRootOaksId&&(this.detailEl.hidden=!0,this.ctx.setRootPerson(o))}),this.scrollerEl.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();let r=e.deltaY<0?le:-le;this.setZoom(this.zoom+r,!0)},{passive:!1}),this.scrollerEl.addEventListener("pointerdown",e=>{e.button!==0||e.target?.closest("button, select, input")||(this.isDragging=!0,this.didDrag=!1,this.dragStartX=e.clientX,this.dragStartY=e.clientY,this.dragScrollLeft=this.scrollerEl.scrollLeft,this.dragScrollTop=this.scrollerEl.scrollTop)}),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),window.addEventListener("pointercancel",this.onPointerUp)}onPointerMove=e=>{if(!this.isDragging)return;let r=e.clientX-this.dragStartX,n=e.clientY-this.dragStartY;!this.didDrag&&Math.hypot(r,n)>4&&(this.userAdjustedZoom=!0,this.didDrag=!0,this.scrollerEl.classList.add("is-panning")),this.didDrag&&(this.scrollerEl.scrollLeft=this.dragScrollLeft-r,this.scrollerEl.scrollTop=this.dragScrollTop-n)};onPointerUp=()=>{this.isDragging&&(this.isDragging=!1,this.scrollerEl.classList.remove("is-panning"))};setZoom(e,r=!1){r&&(this.userAdjustedZoom=!0);let n=Math.round(Math.min(gt,Math.max(pt,e))*100)/100;this.zoom=n,this.zoomLabelEl.textContent=`${Math.round(n*100)}%`,this.applySvgZoom()}applySvgZoom(){let e=this.stageEl.querySelector("svg.xt-svg");!e||!this.layout||(e.setAttribute("width",String(Math.round(this.layout.width*this.zoom))),e.setAttribute("height",String(Math.round(this.layout.height*this.zoom))))}fitZoomToViewport(){if(!this.layout)return;let e=Math.max(240,this.scrollerEl.clientWidth-24),r=Math.max(180,this.scrollerEl.clientHeight-24),n=e/this.layout.width,o=r/this.layout.height,a=Math.max(.5,Math.min(1,n,o));this.setZoom(a,!1)}showEmpty(e){this.stageEl.replaceChildren(),this.detailEl.hidden=!0,this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:e,signal:r}=this.renderCtrl.begin(),n=new F;if(this.scope=n,this.bridge.clearCache(),this.people.clear(),this.layout=null,this.rootNumericId=null,this.refreshChrome(),this.detailEl.hidden=!0,!this.currentRootOaksId){this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let o=await this.bridge.resolveNumericRootId(this.currentRootOaksId,r,n);if(!e()||this.destroyed)return;let{people:a}=await this.bridge.getScopedPeople(ft,[o],ht,{signal:r,scope:n,ancestors:this.settings.generations,limit:1e3});if(!e()||this.destroyed)return;let s=new Map;for(let c of Object.values(a))c.Id>0&&s.set(c.Id,c);if(s.size===0)throw new Error("No profiles returned");let l=Number(o);if(!s.has(l))throw new Error("Missing requested root");this.rootNumericId=l,this.people=s,this.refreshChrome(),this.hideEmpty(),this.rebuildAndRender()}catch(o){if(Y(o)||!e()||this.destroyed)return;this.people.clear(),this.rootNumericId=null,this.layout=null,this.showEmpty(this.messages.emptyError(this.currentRootOaksId))}}rebuildAndRender(){if(this.rootNumericId===null||this.people.size===0)return;let e=this.people.get(this.rootNumericId)?.Gender;if(e!=="Male"&&e!=="Female"){this.layout=null,this.showEmpty(this.messages.lang==="pl"?"Brak danych do wyboru modelu dziedziczenia chromosomu X.":"No supported X inheritance scenario for this profile.");return}this.layout=Xe({people:this.people,rootNumericId:this.rootNumericId,maxGenerations:this.settings.generations,mode:this.settings.mode,showUnknowns:this.settings.showUnknowns,seed:this.randomSeed,unknownLabel:this.messages.unknownAncestor}),this.renderSvg(),this.userAdjustedZoom?this.applySvgZoom():this.fitZoomToViewport()}syncSelectionInPlace(){let e=this.stageEl.querySelector("svg.xt-svg");if(!e)return;let r=this.theme==="dark",n=r?"#475569":"#cbd5e1",o=r?"#38bdf8":"#2563eb";for(let a of e.querySelectorAll(".xt-node")){let s=!!(this.selectedOaksId&&a.dataset.oaksId===this.selectedOaksId);a.classList.toggle("is-selected",s);let l=a.querySelector("rect:first-child");l&&(l.setAttribute("stroke",s?o:n),l.setAttribute("stroke-width",s?"2.2":"1"))}}renderSvg(){if(!this.layout)return;let e=ae(this.layout,this.theme,this.messages,{standalone:!1,selectedOaksId:this.selectedOaksId}),r=new DOMParser().parseFromString(e,"image/svg+xml"),n=document.importNode(r.documentElement,!0),o=[...n.querySelectorAll(".xt-node.is-known")],a=()=>{n.classList.remove("is-tracing"),n.querySelectorAll(".xt-seg.is-traced").forEach(s=>s.classList.remove("is-traced"))};o.forEach((s,l)=>{let c=()=>{a();let f=n.querySelectorAll(`.xt-seg[data-path~="${s.dataset.ahnen}"]`);f.length&&n.classList.add("is-tracing"),f.forEach(g=>g.classList.add("is-traced"))};s.addEventListener("mouseenter",c),s.addEventListener("mouseleave",a),s.addEventListener("focus",c),s.addEventListener("blur",a),s.addEventListener("keydown",f=>{let g=s.dataset.oaksId;if(!(!g||f.repeat)){if(f.key==="Enter")f.preventDefault(),g!==this.currentRootOaksId&&this.ctx.setRootPerson(g);else if(f.key===" ")f.preventDefault(),s.dispatchEvent(new MouseEvent("click",{bubbles:!0}));else if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(f.key)){f.preventDefault();let h=f.key==="ArrowUp"||f.key==="ArrowLeft"?-1:1,y=o[(l+h+o.length)%o.length];s.tabIndex=-1,y.tabIndex=0,y.focus()}}})}),this.stageEl.replaceChildren(n),this.applySvgZoom()}showDetail(e){if(!e.person||!e.oaksId){this.detailEl.hidden=!0;return}let r=e.person;this.detailEl.replaceChildren();let n=document.createElement("div");n.className="xt-detail-top";let o=document.createElement("h3");o.className="xt-detail-name",o.textContent=e.displayName;let a=document.createElement("button");a.type="button",a.className="xt-detail-btn",a.textContent="\xD7",a.title=this.messages.closeDetail,a.addEventListener("click",()=>{this.detailEl.hidden=!0}),n.append(o,a);let s=document.createElement("div");s.className="xt-detail-meta",s.textContent=this.messages.ahnenLabel(e.ahnen);let l=j(r,"BirthDate",{returnUnknown:""}),c=j(r,"DeathDate",{returnUnknown:""});if(this.detailEl.append(n,s),l||r.BirthLocation){let f=document.createElement("div");f.className="xt-detail-meta",f.textContent=`${this.messages.bornPrefix} ${[l,r.BirthLocation].filter(Boolean).join(" \xB7 ")}`,this.detailEl.append(f)}if(c||r.DeathLocation){let f=document.createElement("div");f.className="xt-detail-meta",f.textContent=`${this.messages.diedPrefix} ${[c,r.DeathLocation].filter(Boolean).join(" \xB7 ")}`,this.detailEl.append(f)}if(e.oaksId!==this.currentRootOaksId){let f=document.createElement("div");f.className="xt-detail-actions";let g=document.createElement("button");g.type="button",g.className="xt-detail-btn is-primary",g.textContent=this.messages.setAsRoot,g.addEventListener("click",()=>{e.oaksId&&(this.detailEl.hidden=!0,this.ctx.setRootPerson(e.oaksId))}),f.append(g),this.detailEl.append(f)}this.detailEl.hidden=!1}};function bt(){let t=null;return{onInit(e,r){return t=new ce(e,r),t.mount(),{settingsSchema:ie(e.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(e){t?.setRoot(e)},onSelectedPersonChange(e){t?.setSelected(e)},onSettingsChange(e){t?.updateSettings(e)},onThemeChange(e){t?.setTheme(e)},onLocaleChange(e){t?.setLocale(e)},async onExport(e,r){if(!t)throw new Error("Plugin not initialized");return t.handleExport(e,r)},onDestroy(){t?.destroy(),t=null}}}Ae(bt);})();
/*!
 * x-chromosome-tree-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/xTree/XTreeView.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc, Greg Clarke, and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
