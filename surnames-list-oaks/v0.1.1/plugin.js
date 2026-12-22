"use strict";(()=>{var O=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},X=new Map;function xe(t){return X.get(t)}function ve(t,e){let n=null,r=d=>{e?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=d)},s=!1,a=0,o=null,l=new Map,i=new Map,u=new Set,g=null,p=null,k=(d,c)=>{!n||s||(c&&c.length>0?n.postMessage(d,c):n.postMessage(d))},f=d=>k(d),m=(d,c,h)=>{if(s||!n)return Promise.reject(new O({code:"CANCELLED",message:"Plugin session is not active"}));if(h?.aborted)return Promise.reject(new O({code:"CANCELLED",message:"Request aborted"}));let w=`p_${++a}`;return new Promise((C,$)=>{let B;if(h){let T=()=>{l.get(w)&&(l.delete(w),f({kind:"notification",method:"cancelRequest",params:{requestId:w}}),$(new O({code:"CANCELLED",message:"Request cancelled"})))};h.addEventListener("abort",T,{once:!0}),B=()=>h.removeEventListener("abort",T)}l.set(w,{resolve:C,reject:$,cleanupAbort:B}),k({kind:"request",requestId:w,method:d,params:c})})},b=d=>({get init(){return o??d},getPeople:(c,h)=>m("getPeople",c,h?.signal),getAncestors:(c,h)=>m("getAncestors",c,h?.signal),getDescendants:(c,h)=>m("getDescendants",c,h?.signal),getAll:c=>m("getAll",{},c?.signal),getMedia:(c,h)=>m("getMedia",c,h?.signal),async getMediaObjectUrl(c,h){let w=await m("getMedia",{mediaId:c,maxWidth:h?.maxWidth,maxHeight:h?.maxHeight},h?.signal),C=new Blob([w.data],{type:w.mimeType||"application/octet-stream"}),$=URL.createObjectURL(C);return u.add($),X.set($,C),$},revokeMediaObjectUrl(c){if(u.delete(c)){X.delete(c);try{URL.revokeObjectURL(c)}catch{}}},openPersonLink:(c,h)=>m("openPersonLink",{personId:c,url:h}),selectPerson:c=>f({kind:"notification",method:"selectPerson",params:{personId:c}}),setRootPerson:c=>f({kind:"notification",method:"requestRootPerson",params:{personId:c}}),setPluginState:c=>f({kind:"notification",method:"updatePluginState",params:{pluginState:c}}),setSettingsSchema:c=>f({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:c}}),reportFatalError:(c,h)=>f({kind:"notification",method:"fatalError",params:{message:c,stack:h}})}),y=null,N=!1,E=[],I=Promise.resolve(),v=async d=>{if(!s)try{switch(d.method){case"setRootPerson":{o&&(o={...o,rootPersonId:d.params.personId}),y&&t.onRootPersonChange&&await t.onRootPersonChange(d.params.personId,y);break}case"setSelectedPerson":{o&&(o={...o,selectedPersonId:d.params.personId}),y&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(d.params.personId,y);break}case"setSettings":{o&&(o={...o,settings:d.params.settings}),y&&t.onSettingsChange&&await t.onSettingsChange(d.params.settings,y);break}case"setLocale":{r(d.params.locale),o&&(o={...o,locale:d.params.locale}),y&&t.onLocaleChange&&await t.onLocaleChange(d.params.locale,y);break}case"setTheme":{o&&(o={...o,theme:d.params.theme}),y&&t.onThemeChange&&await t.onThemeChange(d.params.theme,y);break}}}catch(c){let h=c instanceof Error?c.message:String(c),w=c instanceof Error?c.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:h,stack:w}})}},S=d=>{I=I.then(()=>v(d))},P=async d=>{if(s)return;let c=d.data;if(!(!c||typeof c!="object")){if(c.kind==="response"){let h=l.get(c.requestId);if(!h)return;l.delete(c.requestId),h.cleanupAbort?.();let w=c.payload;w.ok?h.resolve(w.result):h.reject(new O(w.error));return}if(c.kind==="request"&&c.method==="export"){if(!y||!t.onExport){k({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${c.params.format}" is not implemented`}}});return}let h=new AbortController;i.set(c.requestId,h);try{let w=h.signal;if(await new Promise(B=>{let T=()=>{w.removeEventListener("abort",T),B()};w.addEventListener("abort",T,{once:!0}),I.then(T)}),w.aborted)throw new DOMException("Export cancelled","AbortError");let C=await t.onExport(c.params.format,c.params.options,y,h.signal);if(h.signal.aborted){k({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let $=C.data instanceof ArrayBuffer?[C.data]:[];k({kind:"response",requestId:c.requestId,payload:{ok:!0,result:C}},$)}catch(w){if(h.signal.aborted||w instanceof DOMException&&w.name==="AbortError"){k({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let C=w instanceof Error?w.message:String(w),$=w instanceof O?{code:w.code,message:w.message,...w.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:C};k({kind:"response",requestId:c.requestId,payload:{ok:!1,error:$}})}finally{i.get(c.requestId)===h&&i.delete(c.requestId)}return}if(c.kind==="notification"){if(c.method==="cancelRequest"){let h=i.get(c.params.requestId);h&&(h.abort(),i.delete(c.params.requestId));return}if(c.method==="init"){try{r(c.params.locale),o=c.params,y=b(c.params);let h=await t.onInit(c.params,y);if(s)return;f({kind:"notification",method:"ready",params:h}),N=!0;let w=E.splice(0);for(let C of w)S(C)}catch(h){let w=h instanceof Error?h.message:String(h),C=h instanceof Error?h.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:w,stack:C}})}return}N?S(c):E.push(c)}}},A=d=>{n||s||(n=d,n.onmessage=c=>{P(c)},n.start(),f({kind:"notification",method:"booted"}))};if(e?.port)A(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)A(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(A),g=d=>{if(d.source!==window.parent)return;let c=d.data;!c||c.type!=="oaks:bootstrap"||c.protocolVersion!=="1"||!d.ports?.[0]||(g&&(window.removeEventListener("message",g),g=null),A(d.ports[0]))},window.addEventListener("message",g);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(p=d=>{if(s||!n||d.defaultPrevented)return;let c=d.target;if(c){let B=c.tagName?.toUpperCase();if(B==="INPUT"||B==="TEXTAREA"||B==="SELECT"||c.isContentEditable||c.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let h=d.key==="Escape"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,w=d.key==="/"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,C=(d.key==="k"||d.key==="K")&&(d.metaKey||d.ctrlKey)&&!d.altKey,$=d.altKey&&!d.ctrlKey&&!d.metaKey&&(d.key==="1"||d.key==="2"||d.key==="3"||d.code==="Digit1"||d.code==="Digit2"||d.code==="Digit3");!h&&!w&&!C&&!$||(d.preventDefault(),f({kind:"notification",method:"hostShortcut",params:{key:d.key,...d.code?{code:d.code}:{},...d.ctrlKey?{ctrlKey:!0}:{},...d.metaKey?{metaKey:!0}:{},...d.altKey?{altKey:!0}:{},...d.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",p)),{destroy(){if(!s){if(s=!0,E.length=0,typeof window<"u"&&(g&&(window.removeEventListener("message",g),g=null),p&&(window.removeEventListener("keydown",p),p=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let d=window.__OAKS_PORT_CALLBACKS__.indexOf(A);d!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(d,1)}for(let[,d]of i)d.abort();i.clear();for(let[,d]of l)d.cleanupAbort?.(),d.reject(new O({code:"CANCELLED",message:"Plugin destroyed"}));l.clear();for(let d of u){X.delete(d);try{URL.revokeObjectURL(d)}catch{}}if(u.clear(),n){try{n.close()}catch{}n=null}t.onDestroy?.()}}}}var Ve={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Xe={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},Je=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function J(t){return t.replace(/[&<>"']/g,e=>Ve[e]??e)}function U(t){return t.replace(Je,"").replace(/[&<>"']/g,e=>Xe[e]??e)}function de(t,e){if(e){let r=document.getElementById(e);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=t,r}let n=document.createElement("style");return e&&(n.id=e),n.textContent=t,(document.head??document.documentElement).appendChild(n),n}function Ee(t,e={}){let n=new Map,r=new Map,s=0,a=(o,l)=>{let i=l?.maxWidth??e.maxWidth??"",u=l?.maxHeight??e.maxHeight??"";return`${o}@${i}x${u}`};return{peek(o,l){return n.get(a(o,l))},async get(o,l){let i=l?.signal;if(i?.aborted)return null;let u=a(o,l);if(n.has(u))return n.get(u)??null;let g=r.get(u),p=g??{controller:new AbortController,subscribers:new Set},{controller:k,subscribers:f}=p,m=new Promise(N=>{let E=v=>{i?.removeEventListener("abort",I),f.delete(E),N(v)},I=()=>{E(null),f.size||(r.delete(u),k.abort())};f.add(E),i?.addEventListener("abort",I,{once:!0})});if(g)return m;r.set(u,p);let b=s;return(async()=>{let N=null;try{let E=await t.getMediaObjectUrl(o,{maxWidth:l?.maxWidth??e.maxWidth,maxHeight:l?.maxHeight??e.maxHeight,signal:k.signal});b!==s||k.signal.aborted?t.revokeMediaObjectUrl(E):(n.set(u,E),N=E)}catch(E){b===s&&!k.signal.aborted&&!Z(E)&&n.set(u,null)}finally{r.get(u)===p&&r.delete(u);for(let E of f)E(N)}})(),m},clear(){s+=1;for(let o of n.values())o&&t.revokeMediaObjectUrl(o);n.clear();for(let{controller:o,subscribers:l}of r.values()){for(let i of l)i(null);o.abort()}r.clear()}}}function Z(t){return!!(t instanceof O&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Ie(){let t=0,e=null,n=()=>{t+=1,e?.abort(),e=null},r=()=>{e?.abort();let s=++t,a=new AbortController;return e=a,{seq:s,signal:a.signal,isCurrent:()=>s===t&&!a.signal.aborted}};return{begin:r,cancel:n,async run(s){let a=r();try{let o=await s(a);return a.isCurrent()?o:void 0}catch(o){if(!a.isCurrent()||Z(o))return;throw o}}}}function Se(t){return new Promise((e,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?e(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(t)})}function Ze(t){return new Promise((e,n)=>{let r=new Image;r.onload=()=>{let s=r.naturalWidth||r.width,a=r.naturalHeight||r.height;if(s<=0||a<=0){n(new Error("Image has zero dimensions"));return}let o=document.createElement("canvas");o.width=s,o.height=a;let l=o.getContext("2d");if(!l){n(new Error("Could not obtain 2D canvas context"));return}l.drawImage(r,0,0);try{e(o.toDataURL("image/png"))}catch(i){n(i instanceof Error?i:new Error(String(i)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=t})}async function Qe(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=xe(t);if(e)return Se(e);if(typeof Image<"u"&&typeof document<"u")return Ze(t);let n=await fetch(t);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Se(await n.blob())}async function et(t){let e=t.cloneNode(!0),n=new Map,r=o=>{let l=n.get(o);return l||(l=Qe(o),n.set(o,l)),l},s=Array.from(e.querySelectorAll("image")),a=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...s.map(async o=>{let l=o.getAttribute("href")??o.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(l.startsWith("blob:"))try{let i=await r(l);o.setAttribute("href",i),o.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&o.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",i)}catch{}}),...a.map(async o=>{let l=o.getAttribute("src")??"";if(l.startsWith("blob:"))try{let i=await r(l);o.setAttribute("src",i)}catch{}})]),e}var tt={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},nt={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function rt(t){let e=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",r=(t??e)==="dark"?nt:tt,s=!t&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,a=[];for(let[o,l]of Object.entries(r)){let i=s?.getPropertyValue(o).trim();a.push(`${o}: ${i||l};`)}return`:root, svg {
  ${a.join(`
  `)}
}`}async function st(t,e={}){let r=e.inlineBlobImages??!0?await et(t):t.cloneNode(!0);for(let a of e.stripSelectors??[])r.querySelectorAll(a).forEach(o=>o.remove());let s=[];if(e.resolveCssVariables&&s.push(rt(e.theme)),e.css&&s.push(e.css),s.length>0){let a=document.createElementNS("http://www.w3.org/2000/svg","style");a.textContent=s.join(`
`),r.insertBefore(a,r.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&r.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&r.setAttribute("height",String(Math.round(e.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Ne(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function ot(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let n=Ne(t.getAttribute("width")),r=Ne(t.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let s=t.getBoundingClientRect();return{width:Math.max(1,Math.round(s.width||800)),height:Math.max(1,Math.round(s.height||600))}}async function at(t,e={}){let n=ot(t),r=e.width??n.width,s=e.height??n.height,a=e.scale??2;if(!Number.isFinite(r)||!Number.isFinite(s)||r<=0||s<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(a)||a<=0)throw new Error("SVG rasterization scale must be a positive finite number");let o=Math.max(1,Math.round(r)),l=Math.max(1,Math.round(s)),i=Math.max(.25,a),u=e.maxCanvasPixels??64e6;o*i*(l*i)>u&&(i=Math.sqrt(u/(o*l)));let p=await st(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,resolveCssVariables:e.resolveCssVariables??!0,theme:e.theme,stripSelectors:e.stripSelectors,width:o,height:l}),k=new Blob([p],{type:"image/svg+xml;charset=utf-8"}),f=URL.createObjectURL(k);try{let m=await new Promise((N,E)=>{let I=new Image;I.onload=()=>N(I),I.onerror=()=>E(new Error("Failed to load serialized SVG into Image")),I.src=f}),b=document.createElement("canvas");b.width=Math.max(1,Math.round(o*i)),b.height=Math.max(1,Math.round(l*i));let y=b.getContext("2d");if(!y)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(y.fillStyle=e.backgroundColor,y.fillRect(0,0,b.width,b.height)),y.scale(i,i),y.drawImage(m,0,0,o,l),b}finally{URL.revokeObjectURL(f)}}async function Pe(t,e={}){let n=await at(t,e);return(await new Promise((s,a)=>{n.toBlob(o=>o?s(o):a(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var it=`:root {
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
`;function ue(t){let e=t==="dark"?"dark":"light";de(it,"oaks-theme-tokens"),document.documentElement.dataset.theme=e,document.documentElement.style.colorScheme=e}function Ce(t,e){return t.scope?.truncated===!0?!0:t.scope?.truncated===!1?!1:!!(e&&e.isEager===!1&&t.complete===!1)}function $e(t){let e=globalThis;return typeof window>"u"||e.__vitest_worker__||e.process?.env?.VITEST?null:ve(t())}var q=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(e,n){this.sourcePartial||=Ce(e,n)}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(e){let n=e==="pl";return[this.sourcePartial&&(n?"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.":"Source data may be incomplete."),this.clipped&&(n?"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.":"Profile limit reached. Results are partial."),this.missingRelatives&&(n?"Brakuje danych o krewnych.":"Some relatives could not be loaded.")].filter(Boolean).join(" ")}};function Le(t,e){if(!e)return t;let n=t.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!n)throw new Error("Missing SVG dimensions");let r=Math.max(Number(n[1]),e.length*9+32),s=Number(n[2])+32;return t.replace(n[0],n[0].replace(/width="\d+" height="\d+"/,`width="${r}" height="${s}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${r} ${s}"`)).replace("</svg>",`<rect y="${s-32}" width="${r}" height="32" fill="#f1f5f9"/><text x="12" y="${s-11}" font-family="sans-serif" font-size="13" fill="#334155">${J(e)}</text></svg>`)}function Me(t,e){let n=Number(t.getAttribute("width"))*e,r=Number(t.getAttribute("height"))*e;if(!(n>0&&r>0&&n<=16384&&r<=16384&&n*r<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var Q=class{notice=document.createElement("div");promote=document.createElement("button");section;mount(e){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=e,this.section.prepend(this.notice,this.promote)}update(e,n,r,s){this.section.lang=e.lang,this.section.setAttribute("aria-label",e.title),this.notice.textContent=n,this.notice.hidden=!n,this.promote.hidden=!r||r===s,this.promote.textContent=e.lang==="pl"?"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105":"Show chart for this person"}destroy(){this.section?.remove()}};var ee=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],te=["January","February","March","April","May","June","July","August","September","October","November","December"];function x(t){return typeof t=="string"?t.trim():""}function fe(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function me(t){let e=x(t);if(!e||e.startsWith("0000"))return"unknown";let n=/^(\d{3,4})/.exec(e);if(!n)return"unknown";let r=Number.parseInt(n[1],10);return!Number.isFinite(r)||r<=0?"unknown":`${Math.floor(r/10)*10}s`}function Ae(t){let e=x(t);return e||"0000-00-00"}function ne(t){if(!t)return;let e=Array.isArray(t)?t.map(r=>[String(r.Id??r.Name??""),r]):Object.entries(t);if(e.length===0)return;let n={};for(let[r,s]of e){if(!s||typeof s!="object")continue;let a=re(s,!1),o=a.Id>0?String(a.Id):r;o&&(n[o]=a)}return Object.keys(n).length>0?n:void 0}function re(t,e=!0){let n=fe(t.Id),r=x(t.Name)||(n>0?String(n):""),s=x(t.FirstName),a=x(t.MiddleName),o=x(t.RealName)||s,l=x(t.LastNameAtBirth),i=x(t.LastNameCurrent)||l,u=x(t.LongName),g=x(t.LongNamePrivate),p=x(t.ShortName),k=x(t.BirthName),f=x(t.BirthNamePrivate),b=[o||s,i||l].filter(Boolean).join(" ").trim(),y=[x(t.Prefix),s||o,a,l&&i&&l!==i?`(${l}) ${i}`:i||l,x(t.Suffix)].filter(Boolean).join(" ").trim(),N=[s||o,a,l].filter(Boolean).join(" ").trim(),E=u||y||g||b||r||"Unknown",I=g||E,v=p||b||I||E||r||"Unknown",S=k||N||v,P=f||S,A=Ae(t.BirthDate),d=Ae(t.DeathDate),c=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},h={BirthDate:c.BirthDate??(A!=="0000-00-00"?"certain":""),DeathDate:c.DeathDate??(d!=="0000-00-00"?"certain":""),...c},w=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,C=typeof t.IsLiving=="number"?t.IsLiving:d!=="0000-00-00"?0:1,$=x(t.marriage_date)||void 0,B=x(t.marriage_location)||void 0,T=x(t.marriage_end_date)||void 0,{Parents:R,Spouses:F,Children:M,Siblings:D,...K}=t,z={...K,Id:n,Name:r,ShortName:v,BirthName:S,BirthNamePrivate:P,LongName:E,LongNamePrivate:I,RealName:o,FirstName:s,MiddleName:a,LastNameAtBirth:l,LastNameCurrent:i,Gender:x(t.Gender),BirthDate:A,DeathDate:d,BirthDateDecade:x(t.BirthDateDecade)||me(A),DeathDateDecade:x(t.DeathDateDecade)||me(d),BirthLocation:x(t.BirthLocation),DeathLocation:x(t.DeathLocation),Father:fe(t.Father),Mother:fe(t.Mother),IsLiving:C,Privacy:w,DataStatus:h,...$?{marriage_date:$}:{},...B?{marriage_location:B}:{},...T?{marriage_end_date:T}:{}};if(e){let j=ne(R),_=ne(F),W=ne(M),G=ne(D);j&&(z.Parents=j),_&&(z.Spouses=_),W&&(z.Children=W),G&&(z.Siblings=G)}return z}function se(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,DataStatus:{...t.DataStatus,...e.DataStatus,BirthDate:e.BirthDate==="0000-00-00"?t.DataStatus.BirthDate:e.DataStatus.BirthDate,DeathDate:e.DeathDate==="0000-00-00"?t.DataStatus.DeathDate:e.DataStatus.DeathDate},BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function he(t,e,n={}){if(!t)return n.returnUnknown??"[unknown]";let r=x(t[e]),s=`${e}Decade`,a=x(t[s]),o=n.returnUnknown??"[unknown]";if(!r||r==="0000-00-00")return a&&a!=="unknown"?a:o;let l=r.split("-"),i=Number.parseInt(l[0]??"0",10),u=Number.parseInt(l[1]??"0",10),g=Number.parseInt(l[2]??"0",10);if(!Number.isFinite(i)||i<=0)return a&&a!=="unknown"?a:o;let p=n.formatString??"D MMM YYYY",k=Number.isFinite(u)&&u>=1&&u<=12,f=k&&Number.isFinite(g)&&g>=1&&g<=31,m;if(p==="YYYY")m=String(i);else if(p==="YYYY-MM-DD"){let b=k?String(u).padStart(2,"0"):"00",y=f?String(g).padStart(2,"0"):"00";m=`${String(i).padStart(4,"0")}-${b}-${y}`}else p==="MMMM D, YYYY"?f?m=`${te[u-1]} ${g}, ${i}`:k?m=`${te[u-1]} ${i}`:m=String(i):p==="MMM D, YYYY"?f?m=`${ee[u-1]} ${g}, ${i}`:k?m=`${ee[u-1]} ${i}`:m=String(i):p==="D MMMM YYYY"?f?m=`${g} ${te[u-1]} ${i}`:k?m=`${te[u-1]} ${i}`:m=String(i):f?m=`${g} ${ee[u-1]} ${i}`:k?m=`${ee[u-1]} ${i}`:m=String(i);if(n.withCertainty!==!1){let b=t.DataStatus?.[e],y=lt(b,n.statusFormat??"abbreviations");if(y)return`${y} ${m}`}return m}function lt(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function pe(t,e={}){if(!t)return"Unknown";let n=[],r=x(t.Prefix),s=x(t.FirstName)||x(t.RealName),a=x(t.MiddleName),o=e.noNicknames?"":x(t.Nicknames),l=x(t.LastNameAtBirth),i=x(t.LastNameCurrent),u=x(t.Suffix);return r&&n.push(r),s&&n.push(s),a&&n.push(a),o&&n.push(`"${o}"`),l&&i&&l!==i?n.push(`(${l}) ${i}`):(i||l)&&n.push(i||l),u&&n.push(u),n.join(" ").trim()||x(t.LongNamePrivate)||x(t.LongName)||x(t.ShortName)||x(t.Name)||"Unknown"}var H=class extends Error{constructor(e){super(e),this.name="ViewError"}},ae=class{close(){}},Y=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function oe(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function L(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var ie=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,n={}){this.ctx=e,this.callbacks=n,this.mediaCache=Ee(e),this.WikiTreeAPI={Person:Y,getPerson:(r,s,a,o)=>this.getPerson(r,s,a,o),getPeople:(r,s,a,o)=>this.getPeople(r,s,a,o),getAncestors:(r,s,a,o)=>this.getAncestors(r,s,a,o),getRelatives:(r,s,a,o)=>this.getRelatives(r,s,a,o),postToAPI:(r,s)=>this.postToAPI(r,s),cookie:(r,s)=>this.cookie(r,s)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:r=>this.callbacks.onStatus?.("notice",r),showWarning:r=>this.callbacks.onStatus?.("warning",r),showError:r=>this.callbacks.onStatus?.("error",r),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:r=>{this.infoPanelHtml=r,this.callbacks.onInfoPanel?.(r,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:r=>{let s=this.resolveToOaksId(r);s&&(this.ctx.setRootPerson(s),this.callbacks.onNavigatePerson?.(s))},selectPerson:r=>{let s=this.resolveToOaksId(r);s&&(this.ctx.selectPerson(s),this.callbacks.onSelectPerson?.(s))}}}resolveToOaksId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;if(this.peopleByOaksId.has(n))return n;if(/^\d+$/.test(n)){let r=Number.parseInt(n,10),s=this.numericIdToOaksId.get(r);if(s)return s}return n}resolveToNumericId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;let r=this.oaksIdToNumericId.get(n);if(r!==void 0)return r;if(/^\d+$/.test(n)){let s=Number.parseInt(n,10);if(this.peopleByNumericId.has(s))return s}return null}getCachedPerson(e){let n=String(e).trim();if(n){if(this.peopleByOaksId.has(n))return this.peopleByOaksId.get(n);if(/^\d+$/.test(n))return this.peopleByNumericId.get(Number.parseInt(n,10))}}async getPhotoBlobUrl(e,n=128,r=128){let s=typeof e=="object"?e:this.getCachedPerson(e);if(!s)return null;let a=this.mediaIndex.get(s.Name)??(typeof s.Photo=="string"&&s.Photo?s.Photo:void 0);return a?this.mediaCache.get(a,{maxWidth:n,maxHeight:r}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let n={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:ae,ViewError:H,wtDate:he,wtCompleteName:pe},r={};for(let s of Object.keys(n))r[s]=e[s],e[s]=n[s];this.savedGlobals=r,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,n]of Object.entries(this.savedGlobals))n===void 0?delete this.installedTarget[e]:this.installedTarget[e]=n;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e,n,r){L(n);let s=this.oaksIdToNumericId.get(e);if(s!==void 0)return String(s);let a=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n});L(n),r?.observe(a,this.ctx.init?.sourceInfo),this.ingestData(a.data);let o=this.oaksIdToNumericId.get(e);return o!==void 0?String(o):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[r,s]of Object.entries(e.mediaIndex))r&&s&&this.mediaIndex.set(r,s);let n=[];for(let r of e.people??[]){let s=re(r,!0),a=this.storePerson(s);n.push(a);for(let o of[s.Parents,s.Spouses,s.Children,s.Siblings])if(o)for(let l of Object.values(o))this.storePerson(l)}return n}storePerson(e){let n=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),r=se(n,e);return r.Id>0&&(this.peopleByNumericId.set(r.Id,r),r.Name&&(this.numericIdToOaksId.set(r.Id,r.Name),this.oaksIdToNumericId.set(r.Name,r.Id))),r.Name&&this.peopleByOaksId.set(r.Name,r),r}async getPerson(e,n,r,s,a){L(a);let o=this.resolveToOaksId(n);if(!o)return null;let l=await this.ctx.getPeople({ids:[o],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:a});L(a),this.ingestData(l.data);let i=this.getCachedPerson(n)??this.getCachedPerson(o);return i?new Y(i):null}async getScopedPeople(e,n,r,s={}){let a=s.scope??new q,[,o,l]=await this.getPeople(e,n,r,{...s,scope:a});return{people:l,byKey:o,scope:a}}async getPeople(e,n,r,s={}){let{signal:a}=s;L(a);let o=oe(n);if(o.length===0)return["",{},{}];let l=o.map(v=>({rawKey:v,oaksId:this.resolveToOaksId(v)??v})),i=typeof s.ancestors=="number"&&s.ancestors>0?Math.trunc(s.ancestors):0,u=typeof s.descendants=="number"&&s.descendants>0?Math.trunc(s.descendants):0,g=typeof s.nuclear=="number"&&s.nuclear>0?Math.trunc(s.nuclear):0,p=typeof s.limit=="number"&&s.limit>0?Math.trunc(s.limit):1e3,k=new Map,f=v=>{for(let S of v){let P=S.Id>0?String(S.Id):S.Name;if(!P)continue;let A=k.get(P);k.set(P,se(A,S))}},m=[];if(i>0)for(let{oaksId:v}of l)m.push(this.ctx.getAncestors({personId:v,generations:i},{signal:a}).then(S=>{L(a),s.scope?.observe(S,this.ctx.init?.sourceInfo);let P=this.ingestData(S.data);f(P)}));if(u>0)for(let{oaksId:v}of l)m.push(this.ctx.getDescendants({personId:v,generations:u},{signal:a}).then(S=>{L(a),s.scope?.observe(S,this.ctx.init?.sourceInfo);let P=this.ingestData(S.data);f(P)}));if(g>0||i===0&&u===0){let v=[...new Set(l.map(S=>S.oaksId))];m.push(this.ctx.getPeople({ids:v,depth:g,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:a}).then(S=>{L(a),s.scope?.observe(S,this.ctx.init?.sourceInfo);let P=this.ingestData(S.data);f(P)}))}await Promise.all(m),L(a),s.scope&&k.size>p&&(s.scope.clipped=!0);let b=new Set(l.map(v=>v.oaksId)),y=[...k].sort(([,v],[,S])=>Number(b.has(S.Name))-Number(b.has(v.Name))),N={},E=0;for(let[v,S]of y){if(E>=p)break;N[v]=S,E++}let I={};for(let{rawKey:v,oaksId:S}of l){let P=this.getCachedPerson(v)??this.getCachedPerson(S);P&&k.has(P.Id?String(P.Id):P.Name)?I[v]={Id:P.Id,Name:P.Name,status:""}:I[v]={status:"Not found"}}return["",I,N]}async getAncestors(e,n,r=5,s,a){L(a);let o=this.resolveToOaksId(n);if(!o)return[];let l=await this.ctx.getAncestors({personId:o,generations:Math.max(0,Math.trunc(r))},{signal:a});return L(a),this.ingestData(l.data)}async getRelatives(e,n,r,s={}){let{signal:a}=s;L(a);let o=oe(n);if(o.length===0)return[];let l=o.map(p=>this.resolveToOaksId(p)??p),i=s.getParents!==void 0||s.getChildren!==void 0||s.getSiblings!==void 0||s.getSpouses!==void 0,u=await this.ctx.getPeople({ids:l,depth:0,includeParents:i?!!s.getParents:!0,includeChildren:i?!!s.getChildren:!0,includeSiblings:i?!!s.getSiblings:!0,includeSpouses:i?!!s.getSpouses:!0},{signal:a});L(a),this.ingestData(u.data);let g=[];for(let p=0;p<o.length;p++){let k=this.getCachedPerson(o[p])??this.getCachedPerson(l[p]);k&&g.push({key:o[p],person:k})}return g}async postToAPI(e,n){L(n);let r=e.appId??"OAKS",s=e.action;switch(s){case"getPerson":case"getProfile":{let a=e.key??oe(e.keys)[0];if(a==null)return[{status:"Missing key"}];let o=await this.getPerson(r,a,e.fields,void 0,n);return L(n),o?[{status:"",user_name:o.getName(),person:o._data,profile:o._data}]:[{status:"Not found",user_name:String(a)}]}case"getPeople":{let[a,o,l]=await this.getPeople(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return L(n),[{status:a,resultByKey:o,people:l}]}case"getAncestors":{let a=e.key??oe(e.keys)[0];if(a==null)return[{status:"Missing key",ancestors:[]}];let o=await this.getAncestors(r,a,e.depth??5,e.fields,n);return L(n),[{status:"",ancestors:o}]}case"getRelatives":{let a=await this.getRelatives(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return L(n),[{status:"",items:a}]}default:throw new H(`WikiTree API action "${s}" is not available in offline OAKS mode.`)}}cookie(e,n){return e===void 0?Object.fromEntries(this.cookieJar.entries()):n===void 0?this.cookieJar.get(e)??null:n===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(n)),String(n))}};function ge(t,e){return new ie(t,e)}function De(t,e,n){if(t.length===0)return[];let r=[],s=[],a=0,o=e*1.15;for(let l of t){let i=l.person?e*.62:Math.min(e,12)*.62,u=Math.max(24,l.surname.length*i+8);s.length>0&&a+o+u>n?(r.push(s),s=[l],a=u):(a+=(s.length>0?o:0)+u,s.push(l))}return s.length>0&&r.push(s),r}function ct(t,e,n,r,s,a){let o=n==="dark",l=a??(o?"#0f172a":"#ffffff"),i=o?"#1e2948":"#eef2ff",u=o?"#3b1d2e":"#fff1f2",g=o?"#334155":"#cbd5e1",p=o?"#f1f5f9":"#0f172a",k=o?"#94a3b8":"#475569",f=o?"#93c5fd":"#1d4ed8",m=o?"#f9a8d4":"#be185d",b=20,y=54,N=420,E=14,I=b+y+E,v=I+N+E,S=v+N+b,P=M=>Math.max(12,26-M*2.5),A=M=>e?M:M.filter(D=>D.person!==null),d=t.rows.map(M=>{let D=P(M.generation),K=Math.round(D*1.45),z=De(A(M.paternal),D,N-24),j=De(A(M.maternal),D,N-24),_=Math.max(z.length,j.length,1),W=Math.max(46,_*K+22);return{row:M,fs:D,lineH:K,patLines:z,matLines:j,height:W}}),c=56,h=54,w=c+h+14,C=w+26,$=C+d.reduce((M,D)=>M+D.height+10,0)+b,B=s||r.heading(t.rootName),T=r.summary(t.uniqueSurnames.length,t.knownCount),R=[`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${$}" viewBox="0 0 ${S} ${$}">`,`<rect width="100%" height="100%" fill="${l}"/>`,`<text x="${b}" y="${b+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" font-weight="700" fill="${p}">${U(B)}</text>`,`<text x="${S-b}" y="${b+18}" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" fill="${k}">${U(T)}</text>`,`<rect x="${b}" y="${c}" width="${S-b*2}" height="${h}" rx="8" fill="${o?"#1e293b":"#f8fafc"}" stroke="${g}"/>`,`<text x="${S/2}" y="${c+36}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="28" font-weight="800" fill="${p}">${U(t.rootSlot.surname)}</text>`,`<text x="${I+N/2}" y="${w+16}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${f}">${U(r.paternal.toUpperCase())}</text>`,`<text x="${v+N/2}" y="${w+16}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${m}">${U(r.maternal.toUpperCase())}</text>`],F=C;for(let{row:M,fs:D,lineH:K,patLines:z,matLines:j,height:_}of d){R.push(`<text x="${b+y/2}" y="${F+_/2+4}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="${k}">${U(r.genLabel(M.generation).toUpperCase())}</text>`,`<rect x="${I}" y="${F}" width="${N}" height="${_}" rx="6" fill="${i}" stroke="${g}" stroke-width="0.75"/>`,`<rect x="${v}" y="${F}" width="${N}" height="${_}" rx="6" fill="${u}" stroke="${g}" stroke-width="0.75"/>`);let W=(G,ke,Oe)=>{if(G.length===0){R.push(`<text x="${ke+N/2}" y="${F+_/2+4}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="13" fill="${k}">\u2014</text>`);return}let Re=G.length*K,Fe=F+(_-Re)/2+D*.88;G.forEach((Ue,Ke)=>{let je=Fe+Ke*K,We=Ue.map((V,qe)=>{let we=qe>0?`<tspan font-size="${Math.max(11,D-2)}" font-weight="400" fill="${k}" fill-opacity="0.6">  \xB7  </tspan>`:"";if(!V.person)return`${we}<tspan font-size="12" font-weight="400" fill="${k}" fill-opacity="0.6">[?]</tspan>`;let Ge=V.isNew?"800":"400",He=V.isNew?"1":"0.72";return`${we}<tspan font-size="${D}" font-weight="${Ge}" fill="${Oe}" fill-opacity="${He}">${U(V.surname)}</tspan>`}).join("");R.push(`<text x="${ke+N/2}" y="${je}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif">${We}</text>`)})};W(z,I,f),W(j,v,m),F+=_+10}return R.push("</svg>"),R.join("")}async function Be(t,e,n){let r=e==="print-html"?"light":t.theme,s=typeof n?.backgroundColor=="string"?n.backgroundColor:e==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#ffffff",a=ct(t.model,t.showUnknowns,r,t.messages,typeof n?.title=="string"?n.title:void 0,s),o=Le(a,t.notice),l=(t.rootOaksId||"surnames").replace(/[^a-zA-Z0-9_-]+/g,"_");if(e==="svg")return{mimeType:"image/svg+xml",data:o,filename:`${l}-surnames.svg`};if(e==="png"){let i=new DOMParser().parseFromString(o,"image/svg+xml").documentElement,u=typeof n?.scale=="number"&&Number.isFinite(n.scale)&&n.scale>0?n.scale:2;return Me(i,u),{mimeType:"image/png",data:await Pe(i,{scale:u,backgroundColor:s,inlineBlobImages:!1}),filename:`${l}-surnames.png`}}if(e==="print-html"){let i=J(t.messages.heading(t.model.rootName));return{mimeType:"text/html",data:`<!doctype html>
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
<body>${o}</body>
</html>`,filename:`${l}-surnames.html`}}throw new Error(`Unsupported export format: ${e}`)}function Te(t,e,n,r){if(t===1)return e;let s=t%10,a=t%100;return s>=2&&s<=4&&(a<12||a>14)?n:r}var dt={lang:"en",title:"Ancestor Surnames",paternal:"Paternal",maternal:"Maternal",loading:"Gathering ancestor surnames\u2026",emptyNoRoot:"Select a person to display their ancestor surnames.",emptyError:t=>`Unable to load ancestors for profile ${t}.`,summary:(t,e)=>`${t} unique ${t===1?"surname":"surnames"} \xB7 ${e} known ${e===1?"profile":"profiles"}`,genLabel:t=>t===0?"Root":`Gen ${t}`,uniqueSurnamesLabel:"Unique surnames:",heading:t=>`Ancestor Surnames for ${t}`,focusHint:"Click to select \xB7 double-click to set as root"},ut={lang:"pl",title:"Nazwiska przodk\xF3w",paternal:"Ze strony ojca",maternal:"Ze strony matki",loading:"Zbieranie nazwisk przodk\xF3w\u2026",emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 nazwiska jej przodk\xF3w.",emptyError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 przodk\xF3w dla profilu ${t}.`,summary:(t,e)=>`${t} ${Te(t,"unikalne nazwisko","unikalne nazwiska","unikalnych nazwisk")} \xB7 ${e} ${Te(e,"znany profil","znane profile","znanych profili")}`,genLabel:t=>t===0?"Korze\u0144":`Pok. ${t}`,uniqueSurnamesLabel:"Unikalne nazwiska:",heading:t=>`Nazwiska przodk\xF3w: ${t}`,focusHint:"Kliknij, aby zaznaczy\u0107 \xB7 kliknij dwukrotnie, aby ustawi\u0107 jako korze\u0144"};function be(t){return(t??"en").toLowerCase().startsWith("pl")?ut:dt}function le(t){let e=t.toLowerCase().startsWith("pl");return{sections:[{id:"surnames",title:e?"Nazwiska przodk\xF3w":"Ancestor Surnames",fields:[{key:"generations",type:"number",label:e?"Pokolenia przodk\xF3w":"Ancestor generations",default:6,min:2,max:8,step:1},{key:"showUnknowns",type:"boolean",label:e?"Poka\u017C nieznane [?]":"Show unknown [?] placeholders",default:!0}]}]}}function ye(t){let e=Number(t?.generations??6);return{generations:Number.isInteger(e)&&e>=2&&e<=8?e:6,showUnknowns:t?.showUnknowns!==!1}}var _e=`/* WikiTree Surnames List \u2014 OAKS v1 Plugin Styles */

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
  --sn-selected-bg: #dbeafe;
  --sn-selected-ring: var(--oaks-accent);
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
  --sn-selected-bg: rgba(37, 99, 235, 0.32);
  --sn-selected-ring: var(--oaks-accent);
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
`;function mt(t){return t?t.LastNameAtBirth.trim()||t.LastNameCurrent.trim():""}function ze(t,e,n){let r=t.get(e)??null,s=new Map,a=(f,m)=>{if(!f)return{person:null,surname:"[?]",normalizedKey:"",oaksId:null,displayName:"",isNew:!1,generation:m};o.add(f.Id);let b=mt(f),y=b.toLocaleLowerCase(),N=s.get(y),E=!N&&!!y;return y&&(N?N.count+=1:s.set(y,{surname:b,count:1,firstGen:m})),{person:f,surname:b||"[?]",normalizedKey:y,oaksId:f.Name||String(f.Id),displayName:f.ShortName||f.LongNamePrivate||f.Name,isNew:E,generation:m}},o=new Set,l=a(r,0),i=(f,m)=>{if(!f)return null;let b=f[m];return b>0?t.get(b)??null:null},u=[],g=[i(r,"Father")],p=[i(r,"Mother")];for(let f=1;f<=n;f++){let m=g.some(Boolean)||p.some(Boolean);if(!m)break;let b=[],y=[];for(let I of g)b.push(a(I,f)),y.push(i(I,"Father"),i(I,"Mother"));let N=[],E=[];for(let I of p)N.push(a(I,f)),E.push(i(I,"Father"),i(I,"Mother"));u.push({generation:f,paternal:b,maternal:N,hasAnyKnown:m}),g=y,p=E}let k=[...s.entries()].map(([f,m])=>({normalizedKey:f,...m})).sort((f,m)=>f.firstGen-m.firstGen||f.surname.localeCompare(m.surname));return{rootName:r?.ShortName||r?.LongNamePrivate||r?.Name||String(e),rootSlot:l,rows:u,uniqueSurnames:k,knownCount:o.size}}var ht="SurnamesList",pt=["Id","Name","FirstName","RealName","LastNameAtBirth","LastNameCurrent","Gender","Father","Mother"],ce=class{ctx;bridge;scope=new q;chrome=new Q;style;get notice(){return this.scope.notice(this.messages.lang)}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=Ie();bodyEl;emptyEl;settings;theme;messages;currentRootOaksId;selectedOaksId;people=new Map;rootNumericId=null;model=null;destroyed=!1;constructor(e,n){this.ctx=n,this.settings=ye(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=be(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=ge(n)}mount(){this.style=de(_e,"surnames-list-oaks-styles"),ue(this.theme),this.buildShell(),this.chrome.mount(()=>{this.selectedOaksId&&this.ctx.setRootPerson(this.selectedOaksId)}),this.refreshChrome(),this.loadData()}async setRoot(e){this.currentRootOaksId=e,await this.loadData()}setSelected(e){this.selectedOaksId=e,this.refreshChrome(),this.syncSelected()}async updateSettings(e){let n=this.settings.generations;this.settings=ye(e),n!==this.settings.generations?await this.loadData():this.model&&this.renderModel()}setTheme(e){this.theme=e==="dark"?"dark":"light",ue(this.theme)}setLocale(e){this.messages=be(e),this.refreshChrome(),this.ctx.setSettingsSchema(le(e)),this.model?this.renderModel():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,n){if(!this.model)throw new Error("No surname data available to export.");return Be({model:this.model,rootOaksId:this.currentRootOaksId,notice:this.notice,showUnknowns:this.settings.showUnknowns,theme:this.theme,messages:this.messages},e,n)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.style?.remove(),this.chrome.destroy()}buildShell(){let e=document.getElementById("app"),n=document.createElement("section");n.className="sn-root",n.setAttribute("aria-label",this.messages.title),this.bodyEl=document.createElement("div"),this.bodyEl.className="sn-body",this.emptyEl=document.createElement("div"),this.emptyEl.className="sn-empty",this.emptyEl.hidden=!0,n.append(this.bodyEl,this.emptyEl),e.replaceChildren(n)}showEmpty(e){this.bodyEl.replaceChildren(),this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:e,signal:n}=this.renderCtrl.begin(),r=new q;if(this.scope=r,this.bridge.clearCache(),this.people.clear(),this.model=null,this.rootNumericId=null,this.refreshChrome(),!this.currentRootOaksId){this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let s=await this.bridge.resolveNumericRootId(this.currentRootOaksId,n,r);if(!e()||this.destroyed)return;let{people:a}=await this.bridge.getScopedPeople(ht,[s],pt,{signal:n,scope:r,ancestors:this.settings.generations,limit:1e3});if(!e()||this.destroyed)return;let o=new Map;for(let i of Object.values(a))i.Id>0&&o.set(i.Id,i);if(o.size===0)throw new Error("No profiles returned");let l=Number(s);if(!o.has(l))throw new Error("Missing requested root");this.rootNumericId=l,this.people=o,this.model=ze(this.people,this.rootNumericId,this.settings.generations),this.refreshChrome(),this.hideEmpty(),this.renderModel()}catch(s){if(Z(s)||!e()||this.destroyed)return;this.people.clear(),this.rootNumericId=null,this.model=null,this.showEmpty(this.messages.emptyError(this.currentRootOaksId))}}highlightSurname(e){let n=this.bodyEl.querySelectorAll("[data-surname-key]");for(let r of n)r.classList.toggle("is-surname-match",!!(e&&r.dataset.surnameKey===e))}createSlotButton(e){if(!e.person){let a=document.createElement("span");return a.className="sn-item is-unknown",a.textContent="[?]",a}let n=document.createElement("button");n.type="button";let r=`gen-${Math.min(6,e.generation)}`,s=!!(this.selectedOaksId&&e.oaksId===this.selectedOaksId);return n.className=`sn-item ${r} ${e.isNew?"is-new":"is-repeat"}${s?" is-selected":""}`,n.textContent=e.surname,e.normalizedKey||n.setAttribute("aria-label",this.messages.lang==="pl"?"Nieznane nazwisko":"Unknown surname"),n.addEventListener("keydown",a=>{a.key==="Enter"&&(a.preventDefault(),!a.repeat&&e.oaksId&&e.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(e.oaksId))}),n.title=`${e.displayName} (${this.messages.genLabel(e.generation)})`,n.dataset.surnameKey=e.normalizedKey,e.oaksId&&(n.dataset.oaksId=e.oaksId),n.addEventListener("focus",()=>this.highlightSurname(e.normalizedKey)),n.addEventListener("blur",()=>this.highlightSurname(null)),n.addEventListener("mouseenter",()=>this.highlightSurname(e.normalizedKey)),n.addEventListener("mouseleave",()=>this.highlightSurname(null)),n.addEventListener("click",()=>{e.oaksId&&(this.selectedOaksId=e.oaksId,this.refreshChrome(),this.syncSelected(),this.ctx.selectPerson(e.oaksId))}),n.addEventListener("dblclick",()=>{e.oaksId&&e.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(e.oaksId)}),n}renderModel(){if(!this.model)return;let e=this.model;this.bodyEl.replaceChildren();let n=document.createElement("div");n.className="sn-root-banner";let r=document.createElement("span");r.className="sn-root-name",r.textContent=this.messages.heading(e.rootName);let s=document.createElement("p");if(s.className="sn-summary",s.setAttribute("role","status"),s.textContent=this.messages.summary(e.uniqueSurnames.length,e.knownCount),n.append(r,this.createSlotButton(e.rootSlot),s),this.bodyEl.append(n),e.rows.length>0){let o=document.createElement("div");o.className="sn-col-headers";let l=document.createElement("div"),i=document.createElement("div");i.className="sn-col-title is-pat",i.textContent=this.messages.paternal;let u=document.createElement("div");u.className="sn-col-title is-mat",u.textContent=this.messages.maternal,o.append(l,i,u),this.bodyEl.append(o)}for(let o of e.rows){let l=document.createElement("div");l.className="sn-gen-row";let i=document.createElement("div");i.className="sn-gen-badge",i.textContent=this.messages.genLabel(o.generation);let u=document.createElement("div");u.className="sn-col is-pat";for(let p of o.paternal)!this.settings.showUnknowns&&!p.person||u.append(this.createSlotButton(p));let g=document.createElement("div");g.className="sn-col is-mat";for(let p of o.maternal)!this.settings.showUnknowns&&!p.person||g.append(this.createSlotButton(p));l.append(i,u,g),this.bodyEl.append(l)}if(e.uniqueSurnames.length>0){let o=document.createElement("div");o.className="sn-ribbon";let l=document.createElement("span");l.className="sn-ribbon-label",l.textContent=this.messages.uniqueSurnamesLabel,o.append(l);for(let i of e.uniqueSurnames){let u=document.createElement("button");u.type="button",u.className="sn-chip",u.dataset.surnameKey=i.normalizedKey,u.textContent=i.count>1?`${i.surname} \xD7${i.count}`:i.surname,u.addEventListener("focus",()=>this.highlightSurname(i.normalizedKey)),u.addEventListener("blur",()=>this.highlightSurname(null)),u.addEventListener("mouseenter",()=>this.highlightSurname(i.normalizedKey)),u.addEventListener("mouseleave",()=>this.highlightSurname(null)),o.append(u)}this.bodyEl.append(o)}let a=document.createElement("p");a.className="sn-hint",a.textContent=this.messages.focusHint,this.bodyEl.append(a)}syncSelected(){for(let e of this.bodyEl.querySelectorAll(".sn-item[data-oaks-id]"))e.classList.toggle("is-selected",!!(this.selectedOaksId&&e.dataset.oaksId===this.selectedOaksId))}};function gt(){let t=null;return{onInit(e,n){return t=new ce(e,n),t.mount(),{settingsSchema:le(e.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(e){t?.setRoot(e)},onSelectedPersonChange(e){t?.setSelected(e)},onSettingsChange(e){t?.updateSettings(e)},onThemeChange(e){t?.setTheme(e)},onLocaleChange(e){t?.setLocale(e)},async onExport(e,n){if(!t)throw new Error("Plugin not initialized");return t.handleExport(e,n)},onDestroy(){t?.destroy(),t=null}}}$e(gt);})();
/*!
 * surnames-list-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/surnames/surnames.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
