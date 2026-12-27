"use strict";(()=>{var O=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},Q=new Map;function Ce(e){return Q.get(e)}function $e(e,t){let n=null,r=d=>{t?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=d)},o=!1,s=0,a=null,l=new Map,i=new Map,u=new Set,g=null,h=null,y=(d,c)=>{!n||o||(c&&c.length>0?n.postMessage(d,c):n.postMessage(d))},f=d=>y(d),m=(d,c,p)=>{if(o||!n)return Promise.reject(new O({code:"CANCELLED",message:"Plugin session is not active"}));if(p?.aborted)return Promise.reject(new O({code:"CANCELLED",message:"Request aborted"}));let w=`p_${++s}`;return new Promise((P,L)=>{let z;if(p){let R=()=>{l.get(w)&&(l.delete(w),f({kind:"notification",method:"cancelRequest",params:{requestId:w}}),L(new O({code:"CANCELLED",message:"Request cancelled"})))};p.addEventListener("abort",R,{once:!0}),z=()=>p.removeEventListener("abort",R)}l.set(w,{resolve:P,reject:L,cleanupAbort:z}),y({kind:"request",requestId:w,method:d,params:c})})},b=d=>({get init(){return a??d},getPeople:(c,p)=>m("getPeople",c,p?.signal),getAncestors:(c,p)=>m("getAncestors",c,p?.signal),getDescendants:(c,p)=>m("getDescendants",c,p?.signal),getAll:c=>m("getAll",{},c?.signal),getMedia:(c,p)=>m("getMedia",c,p?.signal),async getMediaObjectUrl(c,p){let w=await m("getMedia",{mediaId:c,maxWidth:p?.maxWidth,maxHeight:p?.maxHeight},p?.signal),P=new Blob([w.data],{type:w.mimeType||"application/octet-stream"}),L=URL.createObjectURL(P);return u.add(L),Q.set(L,P),L},revokeMediaObjectUrl(c){if(u.delete(c)){Q.delete(c);try{URL.revokeObjectURL(c)}catch{}}},openPersonLink:(c,p)=>m("openPersonLink",{personId:c,url:p}),selectPerson:c=>f({kind:"notification",method:"selectPerson",params:{personId:c}}),setRootPerson:c=>f({kind:"notification",method:"requestRootPerson",params:{personId:c}}),setPluginState:c=>f({kind:"notification",method:"updatePluginState",params:{pluginState:c}}),setSettingsSchema:c=>f({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:c}}),reportFatalError:(c,p)=>f({kind:"notification",method:"fatalError",params:{message:c,stack:p}})}),k=null,E=!1,N=[],C=Promise.resolve(),v=async d=>{if(!o)try{switch(d.method){case"setRootPerson":{a&&(a={...a,rootPersonId:d.params.personId}),k&&e.onRootPersonChange&&await e.onRootPersonChange(d.params.personId,k);break}case"setSelectedPerson":{a&&(a={...a,selectedPersonId:d.params.personId}),k&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(d.params.personId,k);break}case"setSettings":{a&&(a={...a,settings:d.params.settings}),k&&e.onSettingsChange&&await e.onSettingsChange(d.params.settings,k);break}case"setLocale":{r(d.params.locale),a&&(a={...a,locale:d.params.locale}),k&&e.onLocaleChange&&await e.onLocaleChange(d.params.locale,k);break}case"setTheme":{a&&(a={...a,theme:d.params.theme}),k&&e.onThemeChange&&await e.onThemeChange(d.params.theme,k);break}}}catch(c){let p=c instanceof Error?c.message:String(c),w=c instanceof Error?c.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:p,stack:w}})}},S=d=>{C=C.then(()=>v(d))},$=async d=>{if(o)return;let c=d.data;if(!(!c||typeof c!="object")){if(c.kind==="response"){let p=l.get(c.requestId);if(!p)return;l.delete(c.requestId),p.cleanupAbort?.();let w=c.payload;w.ok?p.resolve(w.result):p.reject(new O(w.error));return}if(c.kind==="request"&&c.method==="export"){if(!k||!e.onExport){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${c.params.format}" is not implemented`}}});return}let p=new AbortController;i.set(c.requestId,p);try{let w=p.signal;if(await new Promise(z=>{let R=()=>{w.removeEventListener("abort",R),z()};w.addEventListener("abort",R,{once:!0}),C.then(R)}),w.aborted)throw new DOMException("Export cancelled","AbortError");let P=await e.onExport(c.params.format,c.params.options,k,p.signal);if(p.signal.aborted){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let L=P.data instanceof ArrayBuffer?[P.data]:[];y({kind:"response",requestId:c.requestId,payload:{ok:!0,result:P}},L)}catch(w){if(p.signal.aborted||w instanceof DOMException&&w.name==="AbortError"){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let P=w instanceof Error?w.message:String(w),L=w instanceof O?{code:w.code,message:w.message,...w.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:P};y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:L}})}finally{i.get(c.requestId)===p&&i.delete(c.requestId)}return}if(c.kind==="notification"){if(c.method==="cancelRequest"){let p=i.get(c.params.requestId);p&&(p.abort(),i.delete(c.params.requestId));return}if(c.method==="init"){try{r(c.params.locale),a=c.params,k=b(c.params);let p=await e.onInit(c.params,k);if(o)return;f({kind:"notification",method:"ready",params:p}),E=!0;let w=N.splice(0);for(let P of w)S(P)}catch(p){let w=p instanceof Error?p.message:String(p),P=p instanceof Error?p.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:w,stack:P}})}return}E?S(c):N.push(c)}}},M=d=>{n||o||(n=d,n.onmessage=c=>{$(c)},n.start(),f({kind:"notification",method:"booted"}))};if(t?.port)M(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)M(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(M),g=d=>{if(d.source!==window.parent)return;let c=d.data;!c||c.type!=="oaks:bootstrap"||c.protocolVersion!=="1"||!d.ports?.[0]||(g&&(window.removeEventListener("message",g),g=null),M(d.ports[0]))},window.addEventListener("message",g);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(h=d=>{if(o||!n||d.defaultPrevented)return;let c=d.target;if(c){let z=c.tagName?.toUpperCase();if(z==="INPUT"||z==="TEXTAREA"||z==="SELECT"||c.isContentEditable||c.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let p=d.key==="Escape"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,w=d.key==="/"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,P=(d.key==="k"||d.key==="K")&&(d.metaKey||d.ctrlKey)&&!d.altKey,L=d.altKey&&!d.ctrlKey&&!d.metaKey&&(d.key==="1"||d.key==="2"||d.key==="3"||d.code==="Digit1"||d.code==="Digit2"||d.code==="Digit3");!p&&!w&&!P&&!L||(d.preventDefault(),f({kind:"notification",method:"hostShortcut",params:{key:d.key,...d.code?{code:d.code}:{},...d.ctrlKey?{ctrlKey:!0}:{},...d.metaKey?{metaKey:!0}:{},...d.altKey?{altKey:!0}:{},...d.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",h)),{destroy(){if(!o){if(o=!0,N.length=0,typeof window<"u"&&(g&&(window.removeEventListener("message",g),g=null),h&&(window.removeEventListener("keydown",h),h=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let d=window.__OAKS_PORT_CALLBACKS__.indexOf(M);d!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(d,1)}for(let[,d]of i)d.abort();i.clear();for(let[,d]of l)d.cleanupAbort?.(),d.reject(new O({code:"CANCELLED",message:"Plugin destroyed"}));l.clear();for(let d of u){Q.delete(d);try{URL.revokeObjectURL(d)}catch{}}if(u.clear(),n){try{n.close()}catch{}n=null}e.onDestroy?.()}}}}var at={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},st={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},it=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function Ae(e){return e.replace(/[&<>"']/g,t=>at[t]??t)}function F(e){return e.replace(it,"").replace(/[&<>"']/g,t=>st[t]??t)}function fe(e,t){if(t){let r=document.getElementById(t);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=e,r}let n=document.createElement("style");return t&&(n.id=t),n.textContent=e,(document.head??document.documentElement).appendChild(n),n}function me(e){return!!(e instanceof O&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function Ie(){let e=0,t=null,n=()=>{e+=1,t?.abort(),t=null},r=()=>{t?.abort();let o=++e,s=new AbortController;return t=s,{seq:o,signal:s.signal,isCurrent:()=>o===e&&!s.signal.aborted}};return{begin:r,cancel:n,async run(o){let s=r();try{let a=await o(s);return s.isCurrent()?a:void 0}catch(a){if(!s.isCurrent()||me(a))return;throw a}}}}function Pe(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?t(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(e)})}function lt(e){return new Promise((t,n)=>{let r=new Image;r.onload=()=>{let o=r.naturalWidth||r.width,s=r.naturalHeight||r.height;if(o<=0||s<=0){n(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=o,a.height=s;let l=a.getContext("2d");if(!l){n(new Error("Could not obtain 2D canvas context"));return}l.drawImage(r,0,0);try{t(a.toDataURL("image/png"))}catch(i){n(i instanceof Error?i:new Error(String(i)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=e})}async function ct(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let t=Ce(e);if(t)return Pe(t);if(typeof Image<"u"&&typeof document<"u")return lt(e);let n=await fetch(e);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Pe(await n.blob())}async function dt(e){let t=e.cloneNode(!0),n=new Map,r=a=>{let l=n.get(a);return l||(l=ct(a),n.set(a,l)),l},o=Array.from(t.querySelectorAll("image")),s=Array.from(t.querySelectorAll("foreignObject img, img"));return await Promise.all([...o.map(async a=>{let l=a.getAttribute("href")??a.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(l.startsWith("blob:"))try{let i=await r(l);a.setAttribute("href",i),a.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&a.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",i)}catch{}}),...s.map(async a=>{let l=a.getAttribute("src")??"";if(l.startsWith("blob:"))try{let i=await r(l);a.setAttribute("src",i)}catch{}})]),t}var ut={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-selection":"#0f172a","--oaks-selection-soft":"rgba(15, 23, 42, 0.14)","--oaks-selection-shadow":"drop-shadow(0 0 4px rgba(15, 23, 42, 0.48))","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},ft={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-selection":"#f8fafc","--oaks-selection-soft":"rgba(248, 250, 252, 0.22)","--oaks-selection-shadow":"drop-shadow(0 0 5px rgba(248, 250, 252, 0.55))","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function mt(e){let t=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",r=(e??t)==="dark"?ft:ut,o=!e&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,s=[];for(let[a,l]of Object.entries(r)){let i=o?.getPropertyValue(a).trim();s.push(`${a}: ${i||l};`)}return`:root, svg {
  ${s.join(`
  `)}
}`}async function pt(e,t={}){let r=t.inlineBlobImages??!0?await dt(e):e.cloneNode(!0);for(let s of t.stripSelectors??[])r.querySelectorAll(s).forEach(a=>a.remove());let o=[];if(t.resolveCssVariables&&o.push(mt(t.theme)),t.css&&o.push(t.css),o.length>0){let s=document.createElementNS("http://www.w3.org/2000/svg","style");s.textContent=o.join(`
`),r.insertBefore(s,r.firstChild)}return t.width!==void 0&&Number.isFinite(t.width)&&t.width>0&&r.setAttribute("width",String(Math.round(t.width))),t.height!==void 0&&Number.isFinite(t.height)&&t.height>0&&r.setAttribute("height",String(Math.round(t.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Le(e){if(!e)return;let t=e.trim();if(!t||t.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(t);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function ht(e){let t=e.viewBox?.baseVal;if(t&&t.width>0&&t.height>0)return{width:t.width,height:t.height};let n=Le(e.getAttribute("width")),r=Le(e.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let o=e.getBoundingClientRect();return{width:Math.max(1,Math.round(o.width||800)),height:Math.max(1,Math.round(o.height||600))}}async function gt(e,t={}){let n=ht(e),r=t.width??n.width,o=t.height??n.height,s=t.scale??2;if(!Number.isFinite(r)||!Number.isFinite(o)||r<=0||o<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(s)||s<=0)throw new Error("SVG rasterization scale must be a positive finite number");let a=Math.max(1,Math.round(r)),l=Math.max(1,Math.round(o)),i=Math.max(.25,s),u=t.maxCanvasPixels??64e6;a*i*(l*i)>u&&(i=Math.sqrt(u/(a*l)));let h=await pt(e,{inlineBlobImages:t.inlineBlobImages??!0,css:t.css,resolveCssVariables:t.resolveCssVariables??!0,theme:t.theme,stripSelectors:t.stripSelectors,width:a,height:l}),y=new Blob([h],{type:"image/svg+xml;charset=utf-8"}),f=URL.createObjectURL(y);try{let m=await new Promise((E,N)=>{let C=new Image;C.onload=()=>E(C),C.onerror=()=>N(new Error("Failed to load serialized SVG into Image")),C.src=f}),b=document.createElement("canvas");b.width=Math.max(1,Math.round(a*i)),b.height=Math.max(1,Math.round(l*i));let k=b.getContext("2d");if(!k)throw new Error("Could not obtain 2D canvas context");return t.backgroundColor&&(k.fillStyle=t.backgroundColor,k.fillRect(0,0,b.width,b.height)),k.scale(i,i),k.drawImage(m,0,0,a,l),b}finally{URL.revokeObjectURL(f)}}async function Me(e,t={}){let n=await gt(e,t);return(await new Promise((o,s)=>{n.toBlob(a=>a?o(a):s(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var bt=`:root {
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
`;function pe(e){let t=e==="dark"?"dark":"light";fe(bt,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function De(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:$e(e())}var ee=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}};var kt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function ze(e){return e.replace(/[&<>"']/g,t=>kt[t]??t)}function Re(e,t={}){let n=new Map,r=new Map,o=0,s=(a,l)=>{let i=l?.maxWidth??t.maxWidth??"",u=l?.maxHeight??t.maxHeight??"";return`${a}@${i}x${u}`};return{peek(a,l){return n.get(s(a,l))},async get(a,l){let i=l?.signal;if(i?.aborted)return null;let u=s(a,l);if(n.has(u))return n.get(u)??null;let g=r.get(u),h=g??{controller:new AbortController,subscribers:new Set},{controller:y,subscribers:f}=h,m=new Promise(E=>{let N=v=>{i?.removeEventListener("abort",C),f.delete(N),E(v)},C=()=>{N(null),f.size||(r.delete(u),y.abort())};f.add(N),i?.addEventListener("abort",C,{once:!0})});if(g)return m;r.set(u,h);let b=o;return(async()=>{let E=null;try{let N=await e.getMediaObjectUrl(a,{maxWidth:l?.maxWidth??t.maxWidth,maxHeight:l?.maxHeight??t.maxHeight,signal:y.signal});b!==o||y.signal.aborted?e.revokeMediaObjectUrl(N):(n.set(u,N),E=N)}catch(N){b===o&&!y.signal.aborted&&!yt(N)&&n.set(u,null)}finally{r.get(u)===h&&r.delete(u);for(let N of f)N(E)}})(),m},clear(){o+=1;for(let a of n.values())a&&e.revokeMediaObjectUrl(a);n.clear();for(let{controller:a,subscribers:l}of r.values()){for(let i of l)i(null);a.abort()}r.clear()}}}function yt(e){return!!(e instanceof ee&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function _e(e,t){return e.scope?.truncated===!0?!0:e.scope?.truncated===!1?!1:!!(t&&t.isEager===!1&&e.complete===!1)}var Te=["bg","cs","de","en","es","fi","fr","hu","it","nl","pl","pt","ru","sv","uk"],wt=new Set(Te);function H(e){let t=e?.trim().split(/[-_.@]/)[0]?.toLowerCase();return t&&wt.has(t)?t:"en"}function he(e,t,n,r){if(e===1)return t;let o=e%10,s=e%100;return o>=2&&o<=4&&(s<12||s>14)?n:r}function ge(e,t,n,r){return e===1?t:e>=2&&e<=4?n:r}function W(e,t,n,r){let o=e%10,s=e%100;return o===1&&s!==11?t:o>=2&&o<=4&&(s<12||s>14)?n:r}var Oe={bg:{sourcePartial:"\u0418\u0437\u0445\u043E\u0434\u043D\u0438\u0442\u0435 \u0434\u0430\u043D\u043D\u0438 \u043C\u043E\u0436\u0435 \u0434\u0430 \u0441\u0430 \u043D\u0435\u043F\u044A\u043B\u043D\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0430\u0442 \u0435 \u043B\u0438\u043C\u0438\u0442\u044A\u0442 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u0438. \u0420\u0435\u0437\u0443\u043B\u0442\u0430\u0442\u0438\u0442\u0435 \u0441\u0430 \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u0438.",missingRelatives:"\u041D\u044F\u043A\u043E\u0438 \u0440\u043E\u0434\u043D\u0438\u043D\u0438 \u043D\u0435 \u043C\u043E\u0436\u0430\u0445\u0430 \u0434\u0430 \u0431\u044A\u0434\u0430\u0442 \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438.",promote:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435"},cs:{sourcePartial:"Zdrojov\xE1 data mohou b\xFDt ne\xFApln\xE1.",clipped:"Byl dosa\u017Een limit profil\u016F. V\xFDsledky jsou \u010D\xE1ste\u010Dn\xE9.",missingRelatives:"N\u011Bkter\xE9 p\u0159\xEDbuzn\xE9 se nepoda\u0159ilo na\u010D\xEDst.",promote:"Zobrazit graf pro tuto osobu"},de:{sourcePartial:"Die Quelldaten sind m\xF6glicherweise unvollst\xE4ndig.",clipped:"Profillimit erreicht. Die Ergebnisse sind unvollst\xE4ndig.",missingRelatives:"Einige Verwandte konnten nicht geladen werden.",promote:"Diagramm f\xFCr diese Person anzeigen"},en:{sourcePartial:"Source data may be incomplete.",clipped:"Profile limit reached. Results are partial.",missingRelatives:"Some relatives could not be loaded.",promote:"Show chart for this person"},es:{sourcePartial:"Los datos de origen pueden estar incompletos.",clipped:"Se alcanz\xF3 el l\xEDmite de perfiles. Los resultados son parciales.",missingRelatives:"No se pudieron cargar algunos parientes.",promote:"Mostrar gr\xE1fico de esta persona"},fi:{sourcePartial:"L\xE4hdetiedot saattavat olla puutteellisia.",clipped:"Profiiliraja saavutettu. Tulokset ovat osittaisia.",missingRelatives:"Joitakin sukulaisia ei voitu ladata.",promote:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle"},fr:{sourcePartial:"Les donn\xE9es sources peuvent \xEAtre incompl\xE8tes.",clipped:"Limite de profils atteinte. Les r\xE9sultats sont partiels.",missingRelatives:"Certains proches n'ont pas pu \xEAtre charg\xE9s.",promote:"Afficher le graphique pour cette personne"},hu:{sourcePartial:"A forr\xE1sadatok hi\xE1nyosak lehetnek.",clipped:"A profillimit el\xE9rve. Az eredm\xE9nyek r\xE9szlegesek.",missingRelatives:"N\xE9h\xE1ny rokont nem siker\xFClt bet\xF6lteni.",promote:"Diagram megjelen\xEDt\xE9se ehhez a szem\xE9lyhez"},it:{sourcePartial:"I dati di origine potrebbero essere incompleti.",clipped:"Limite di profili raggiunto. I risultati sono parziali.",missingRelatives:"Alcuni parenti non sono stati caricati.",promote:"Mostra il grafico per questa persona"},nl:{sourcePartial:"De brongegevens zijn mogelijk onvolledig.",clipped:"Profiellimiet bereikt. De resultaten zijn onvolledig.",missingRelatives:"Sommige verwanten konden niet worden geladen.",promote:"Diagram voor deze persoon tonen"},pl:{sourcePartial:"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.",clipped:"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.",missingRelatives:"Brakuje danych o krewnych.",promote:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105"},pt:{sourcePartial:"Os dados de origem podem estar incompletos.",clipped:"Limite de perfis atingido. Os resultados s\xE3o parciais.",missingRelatives:"N\xE3o foi poss\xEDvel carregar alguns parentes.",promote:"Mostrar gr\xE1fico para esta pessoa"},ru:{sourcePartial:"\u0418\u0441\u0445\u043E\u0434\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u043C\u043E\u0433\u0443\u0442 \u0431\u044B\u0442\u044C \u043D\u0435\u043F\u043E\u043B\u043D\u044B\u043C\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0443\u0442 \u043B\u0438\u043C\u0438\u0442 \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u044B\u0435.",missingRelatives:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043D\u0435\u043A\u043E\u0442\u043E\u0440\u044B\u0445 \u0440\u043E\u0434\u0441\u0442\u0432\u0435\u043D\u043D\u0438\u043A\u043E\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430"},sv:{sourcePartial:"K\xE4lldata kan vara ofullst\xE4ndiga.",clipped:"Profilgr\xE4nsen har n\xE5tts. Resultaten \xE4r ofullst\xE4ndiga.",missingRelatives:"Vissa sl\xE4ktingar kunde inte laddas.",promote:"Visa diagram f\xF6r denna person"},uk:{sourcePartial:"\u0412\u0438\u0445\u0456\u0434\u043D\u0456 \u0434\u0430\u043D\u0456 \u043C\u043E\u0436\u0443\u0442\u044C \u0431\u0443\u0442\u0438 \u043D\u0435\u043F\u043E\u0432\u043D\u0438\u043C\u0438.",clipped:"\u0414\u043E\u0441\u044F\u0433\u043D\u0443\u0442\u043E \u043B\u0456\u043C\u0456\u0442 \u043F\u0440\u043E\u0444\u0456\u043B\u0456\u0432. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0438 \u0447\u0430\u0441\u0442\u043A\u043E\u0432\u0456.",missingRelatives:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0435\u044F\u043A\u0438\u0445 \u0440\u043E\u0434\u0438\u0447\u0456\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438"}},G=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(t,n){this.sourcePartial||=_e(t,n)}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(t){let n=Oe[H(t)];return[this.sourcePartial&&n.sourcePartial,this.clipped&&n.clipped,this.missingRelatives&&n.missingRelatives].filter(Boolean).join(" ")}};function Be(e,t){if(!t)return e;let n=e.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!n)throw new Error("Missing SVG dimensions");let r=Math.max(Number(n[1]),t.length*9+32),o=Number(n[2])+32;return e.replace(n[0],n[0].replace(/width="\d+" height="\d+"/,`width="${r}" height="${o}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${r} ${o}"`)).replace("</svg>",`<rect y="${o-32}" width="${r}" height="32" fill="#f1f5f9"/><text x="12" y="${o-11}" font-family="sans-serif" font-size="13" fill="#334155">${ze(t)}</text></svg>`)}function Ue(e,t){let n=Number(e.getAttribute("width"))*t,r=Number(e.getAttribute("height"))*t;if(!(n>0&&r>0&&n<=16384&&r<=16384&&n*r<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var te=class{notice=document.createElement("div");promote;section;mount(t){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",t?(this.promote=document.createElement("button"),this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=t,this.section.prepend(this.notice,this.promote)):this.section.prepend(this.notice)}update(t,n,r,o){this.section.lang=t.lang,this.section.setAttribute("aria-label",t.title),this.notice.textContent=n,this.notice.hidden=!n,this.promote&&(this.promote.hidden=!r||r===o,this.promote.textContent=Oe[H(t.lang)].promote)}destroy(){this.section?.remove()}};var ne=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],re=["January","February","March","April","May","June","July","August","September","October","November","December"];function x(e){return typeof e=="string"?e.trim():""}function be(e){if(typeof e=="number"&&Number.isFinite(e)&&e>0)return Math.trunc(e);if(typeof e=="string"&&/^\d+$/.test(e.trim())){let t=Number.parseInt(e.trim(),10);return Number.isFinite(t)&&t>0?t:0}return 0}function ke(e){let t=x(e);if(!t||t.startsWith("0000"))return"unknown";let n=/^(\d{3,4})/.exec(t);if(!n)return"unknown";let r=Number.parseInt(n[1],10);return!Number.isFinite(r)||r<=0?"unknown":`${Math.floor(r/10)*10}s`}function Fe(e){let t=x(e);return t||"0000-00-00"}function oe(e){if(!e)return;let t=Array.isArray(e)?e.map(r=>[String(r.Id??r.Name??""),r]):Object.entries(e);if(t.length===0)return;let n={};for(let[r,o]of t){if(!o||typeof o!="object")continue;let s=ae(o,!1),a=s.Id>0?String(s.Id):r;a&&(n[a]=s)}return Object.keys(n).length>0?n:void 0}function ae(e,t=!0){let n=be(e.Id),r=x(e.Name)||(n>0?String(n):""),o=x(e.FirstName),s=x(e.MiddleName),a=x(e.RealName)||o,l=x(e.LastNameAtBirth),i=x(e.LastNameCurrent)||l,u=x(e.LongName),g=x(e.LongNamePrivate),h=x(e.ShortName),y=x(e.BirthName),f=x(e.BirthNamePrivate),b=[a||o,i||l].filter(Boolean).join(" ").trim(),k=[x(e.Prefix),o||a,s,l&&i&&l!==i?`(${l}) ${i}`:i||l,x(e.Suffix)].filter(Boolean).join(" ").trim(),E=[o||a,s,l].filter(Boolean).join(" ").trim(),N=u||k||g||b||r||"Unknown",C=g||N,v=h||b||C||N||r||"Unknown",S=y||E||v,$=f||S,M=Fe(e.BirthDate),d=Fe(e.DeathDate),c=e.DataStatus&&typeof e.DataStatus=="object"?e.DataStatus:{},p={BirthDate:c.BirthDate??(M!=="0000-00-00"?"certain":""),DeathDate:c.DeathDate??(d!=="0000-00-00"?"certain":""),...c},w=typeof e.Privacy=="number"&&Number.isFinite(e.Privacy)?e.Privacy:60,P=typeof e.IsLiving=="number"?e.IsLiving:d!=="0000-00-00"?0:1,L=x(e.marriage_date)||void 0,z=x(e.marriage_location)||void 0,R=x(e.marriage_end_date)||void 0,{Parents:B,Spouses:U,Children:I,Siblings:D,...K}=e,T={...K,Id:n,Name:r,ShortName:v,BirthName:S,BirthNamePrivate:$,LongName:N,LongNamePrivate:C,RealName:a,FirstName:o,MiddleName:s,LastNameAtBirth:l,LastNameCurrent:i,Gender:x(e.Gender),BirthDate:M,DeathDate:d,BirthDateDecade:x(e.BirthDateDecade)||ke(M),DeathDateDecade:x(e.DeathDateDecade)||ke(d),BirthLocation:x(e.BirthLocation),DeathLocation:x(e.DeathLocation),Father:be(e.Father),Mother:be(e.Mother),IsLiving:P,Privacy:w,DataStatus:p,...L?{marriage_date:L}:{},...z?{marriage_location:z}:{},...R?{marriage_end_date:R}:{}};if(t){let j=oe(B),_=oe(U),q=oe(I),V=oe(D);j&&(T.Parents=j),_&&(T.Spouses=_),q&&(T.Children=q),V&&(T.Siblings=V)}return T}function se(e,t){return e?{...e,...t,Id:t.Id||e.Id,Name:t.Name||e.Name,ShortName:t.ShortName||e.ShortName,BirthName:t.BirthName||e.BirthName,BirthNamePrivate:t.BirthNamePrivate||e.BirthNamePrivate,LongName:t.LongName||e.LongName,LongNamePrivate:t.LongNamePrivate||e.LongNamePrivate,FirstName:t.FirstName||e.FirstName,MiddleName:t.MiddleName||e.MiddleName,RealName:t.RealName||e.RealName,LastNameAtBirth:t.LastNameAtBirth||e.LastNameAtBirth,LastNameCurrent:t.LastNameCurrent||e.LastNameCurrent,Gender:t.Gender||e.Gender,DataStatus:{...e.DataStatus,...t.DataStatus,BirthDate:t.BirthDate==="0000-00-00"?e.DataStatus.BirthDate:t.DataStatus.BirthDate,DeathDate:t.DeathDate==="0000-00-00"?e.DataStatus.DeathDate:t.DataStatus.DeathDate},BirthDate:t.BirthDate&&t.BirthDate!=="0000-00-00"?t.BirthDate:e.BirthDate,DeathDate:t.DeathDate&&t.DeathDate!=="0000-00-00"?t.DeathDate:e.DeathDate,BirthDateDecade:t.BirthDateDecade!=="unknown"?t.BirthDateDecade:e.BirthDateDecade,DeathDateDecade:t.DeathDateDecade!=="unknown"?t.DeathDateDecade:e.DeathDateDecade,BirthLocation:t.BirthLocation||e.BirthLocation,DeathLocation:t.DeathLocation||e.DeathLocation,Father:t.Father||e.Father,Mother:t.Mother||e.Mother,Photo:t.Photo??e.Photo,PhotoData:t.PhotoData??e.PhotoData,Parents:t.Parents?{...e.Parents,...t.Parents}:e.Parents,Spouses:t.Spouses?{...e.Spouses,...t.Spouses}:e.Spouses,Children:t.Children?{...e.Children,...t.Children}:e.Children,Siblings:t.Siblings?{...e.Siblings,...t.Siblings}:e.Siblings}:t}function ye(e,t,n={}){if(!e)return n.returnUnknown??"[unknown]";let r=x(e[t]),o=`${t}Decade`,s=x(e[o]),a=n.returnUnknown??"[unknown]";if(!r||r==="0000-00-00")return s&&s!=="unknown"?s:a;let l=r.split("-"),i=Number.parseInt(l[0]??"0",10),u=Number.parseInt(l[1]??"0",10),g=Number.parseInt(l[2]??"0",10);if(!Number.isFinite(i)||i<=0)return s&&s!=="unknown"?s:a;let h=n.formatString??"D MMM YYYY",y=Number.isFinite(u)&&u>=1&&u<=12,f=y&&Number.isFinite(g)&&g>=1&&g<=31,m;if(h==="YYYY")m=String(i);else if(h==="YYYY-MM-DD"){let b=y?String(u).padStart(2,"0"):"00",k=f?String(g).padStart(2,"0"):"00";m=`${String(i).padStart(4,"0")}-${b}-${k}`}else h==="MMMM D, YYYY"?f?m=`${re[u-1]} ${g}, ${i}`:y?m=`${re[u-1]} ${i}`:m=String(i):h==="MMM D, YYYY"?f?m=`${ne[u-1]} ${g}, ${i}`:y?m=`${ne[u-1]} ${i}`:m=String(i):h==="D MMMM YYYY"?f?m=`${g} ${re[u-1]} ${i}`:y?m=`${re[u-1]} ${i}`:m=String(i):f?m=`${g} ${ne[u-1]} ${i}`:y?m=`${ne[u-1]} ${i}`:m=String(i);if(n.withCertainty!==!1){let b=e.DataStatus?.[t],k=xt(b,n.statusFormat??"abbreviations");if(k)return`${k} ${m}`}return m}function xt(e,t){switch(e){case"before":return t==="symbols"?"<":t==="words"?"before":"bef.";case"after":return t==="symbols"?">":t==="words"?"after":"aft.";case"guess":return t==="symbols"?"~":t==="words"?"about":"abt.";default:return""}}function we(e,t={}){if(!e)return"Unknown";let n=[],r=x(e.Prefix),o=x(e.FirstName)||x(e.RealName),s=x(e.MiddleName),a=t.noNicknames?"":x(e.Nicknames),l=x(e.LastNameAtBirth),i=x(e.LastNameCurrent),u=x(e.Suffix);return r&&n.push(r),o&&n.push(o),s&&n.push(s),a&&n.push(`"${a}"`),l&&i&&l!==i?n.push(`(${l}) ${i}`):(i||l)&&n.push(i||l),u&&n.push(u),n.join(" ").trim()||x(e.LongNamePrivate)||x(e.LongName)||x(e.ShortName)||x(e.Name)||"Unknown"}var Y=class extends Error{constructor(t){super(t),this.name="ViewError"}},le=class{close(){}},X=class{_data;constructor(t){this._data=t}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function ie(e){return e==null?[]:Array.isArray(e)?e.flatMap(t=>String(t).split(",")).map(t=>t.trim()).filter(Boolean):String(e).split(",").map(t=>t.trim()).filter(Boolean)}function A(e){if(e?.aborted)throw new DOMException("Aborted","AbortError")}var ce=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(t,n={}){this.ctx=t,this.callbacks=n,this.mediaCache=Re(t),this.WikiTreeAPI={Person:X,getPerson:(r,o,s,a)=>this.getPerson(r,o,s,a),getPeople:(r,o,s,a)=>this.getPeople(r,o,s,a),getAncestors:(r,o,s,a)=>this.getAncestors(r,o,s,a),getRelatives:(r,o,s,a)=>this.getRelatives(r,o,s,a),postToAPI:(r,o)=>this.postToAPI(r,o),cookie:(r,o)=>this.cookie(r,o)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:r=>this.callbacks.onStatus?.("notice",r),showWarning:r=>this.callbacks.onStatus?.("warning",r),showError:r=>this.callbacks.onStatus?.("error",r),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:r=>{this.infoPanelHtml=r,this.callbacks.onInfoPanel?.(r,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:r=>{let o=this.resolveToOaksId(r);o&&(this.ctx.setRootPerson(o),this.callbacks.onNavigatePerson?.(o))},selectPerson:r=>{let o=this.resolveToOaksId(r);o&&(this.ctx.selectPerson(o),this.callbacks.onSelectPerson?.(o))}}}resolveToOaksId(t){if(t==null)return null;let n=String(t).trim();if(!n)return null;if(this.peopleByOaksId.has(n))return n;if(/^\d+$/.test(n)){let r=Number.parseInt(n,10),o=this.numericIdToOaksId.get(r);if(o)return o}return n}resolveToNumericId(t){if(t==null)return null;let n=String(t).trim();if(!n)return null;let r=this.oaksIdToNumericId.get(n);if(r!==void 0)return r;if(/^\d+$/.test(n)){let o=Number.parseInt(n,10);if(this.peopleByNumericId.has(o))return o}return null}getCachedPerson(t){let n=String(t).trim();if(n){if(this.peopleByOaksId.has(n))return this.peopleByOaksId.get(n);if(/^\d+$/.test(n))return this.peopleByNumericId.get(Number.parseInt(n,10))}}async getPhotoBlobUrl(t,n=128,r=128){let o=typeof t=="object"?t:this.getCachedPerson(t);if(!o)return null;let s=this.mediaIndex.get(o.Name)??(typeof o.Photo=="string"&&o.Photo?o.Photo:void 0);return s?this.mediaCache.get(s,{maxWidth:n,maxHeight:r}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(t=globalThis){this.installedTarget&&this.uninstallGlobals();let n={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:le,ViewError:Y,wtDate:ye,wtCompleteName:we},r={};for(let o of Object.keys(n))r[o]=t[o],t[o]=n[o];this.savedGlobals=r,this.installedTarget=t}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[t,n]of Object.entries(this.savedGlobals))n===void 0?delete this.installedTarget[t]:this.installedTarget[t]=n;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(t,n,r){A(n);let o=this.oaksIdToNumericId.get(t);if(o!==void 0)return String(o);let s=await this.ctx.getPeople({ids:[t],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n});A(n),r?.observe(s,this.ctx.init?.sourceInfo),this.ingestData(s.data);let a=this.oaksIdToNumericId.get(t);return a!==void 0?String(a):t}ingestData(t){if(!t)return[];if(t.mediaIndex)for(let[r,o]of Object.entries(t.mediaIndex))r&&o&&this.mediaIndex.set(r,o);let n=[];for(let r of t.people??[]){let o=ae(r,!0),s=this.storePerson(o);n.push(s);for(let a of[o.Parents,o.Spouses,o.Children,o.Siblings])if(a)for(let l of Object.values(a))this.storePerson(l)}return n}storePerson(t){let n=(t.Id>0?this.peopleByNumericId.get(t.Id):void 0)??(t.Name?this.peopleByOaksId.get(t.Name):void 0),r=se(n,t);return r.Id>0&&(this.peopleByNumericId.set(r.Id,r),r.Name&&(this.numericIdToOaksId.set(r.Id,r.Name),this.oaksIdToNumericId.set(r.Name,r.Id))),r.Name&&this.peopleByOaksId.set(r.Name,r),r}async getPerson(t,n,r,o,s){A(s);let a=this.resolveToOaksId(n);if(!a)return null;let l=await this.ctx.getPeople({ids:[a],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:s});A(s),this.ingestData(l.data);let i=this.getCachedPerson(n)??this.getCachedPerson(a);return i?new X(i):null}async getScopedPeople(t,n,r,o={}){let s=o.scope??new G,[,a,l]=await this.getPeople(t,n,r,{...o,scope:s});return{people:l,byKey:a,scope:s}}async getPeople(t,n,r,o={}){let{signal:s}=o;A(s);let a=ie(n);if(a.length===0)return["",{},{}];let l=a.map(v=>({rawKey:v,oaksId:this.resolveToOaksId(v)??v})),i=typeof o.ancestors=="number"&&o.ancestors>0?Math.trunc(o.ancestors):0,u=typeof o.descendants=="number"&&o.descendants>0?Math.trunc(o.descendants):0,g=typeof o.nuclear=="number"&&o.nuclear>0?Math.trunc(o.nuclear):0,h=typeof o.limit=="number"&&o.limit>0?Math.trunc(o.limit):1e3,y=new Map,f=v=>{for(let S of v){let $=S.Id>0?String(S.Id):S.Name;if(!$)continue;let M=y.get($);y.set($,se(M,S))}},m=[];if(i>0)for(let{oaksId:v}of l)m.push(this.ctx.getAncestors({personId:v,generations:i},{signal:s}).then(S=>{A(s),o.scope?.observe(S,this.ctx.init?.sourceInfo);let $=this.ingestData(S.data);f($)}));if(u>0)for(let{oaksId:v}of l)m.push(this.ctx.getDescendants({personId:v,generations:u},{signal:s}).then(S=>{A(s),o.scope?.observe(S,this.ctx.init?.sourceInfo);let $=this.ingestData(S.data);f($)}));if(g>0||i===0&&u===0){let v=[...new Set(l.map(S=>S.oaksId))];m.push(this.ctx.getPeople({ids:v,depth:g,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:s}).then(S=>{A(s),o.scope?.observe(S,this.ctx.init?.sourceInfo);let $=this.ingestData(S.data);f($)}))}await Promise.all(m),A(s),o.scope&&y.size>h&&(o.scope.clipped=!0);let b=new Set(l.map(v=>v.oaksId)),k=[...y].sort(([,v],[,S])=>Number(b.has(S.Name))-Number(b.has(v.Name))),E={},N=0;for(let[v,S]of k){if(N>=h)break;E[v]=S,N++}let C={};for(let{rawKey:v,oaksId:S}of l){let $=this.getCachedPerson(v)??this.getCachedPerson(S);$&&y.has($.Id?String($.Id):$.Name)?C[v]={Id:$.Id,Name:$.Name,status:""}:C[v]={status:"Not found"}}return["",C,E]}async getAncestors(t,n,r=5,o,s){A(s);let a=this.resolveToOaksId(n);if(!a)return[];let l=await this.ctx.getAncestors({personId:a,generations:Math.max(0,Math.trunc(r))},{signal:s});return A(s),this.ingestData(l.data)}async getRelatives(t,n,r,o={}){let{signal:s}=o;A(s);let a=ie(n);if(a.length===0)return[];let l=a.map(h=>this.resolveToOaksId(h)??h),i=o.getParents!==void 0||o.getChildren!==void 0||o.getSiblings!==void 0||o.getSpouses!==void 0,u=await this.ctx.getPeople({ids:l,depth:0,includeParents:i?!!o.getParents:!0,includeChildren:i?!!o.getChildren:!0,includeSiblings:i?!!o.getSiblings:!0,includeSpouses:i?!!o.getSpouses:!0},{signal:s});A(s),this.ingestData(u.data);let g=[];for(let h=0;h<a.length;h++){let y=this.getCachedPerson(a[h])??this.getCachedPerson(l[h]);y&&g.push({key:a[h],person:y})}return g}async postToAPI(t,n){A(n);let r=t.appId??"OAKS",o=t.action;switch(o){case"getPerson":case"getProfile":{let s=t.key??ie(t.keys)[0];if(s==null)return[{status:"Missing key"}];let a=await this.getPerson(r,s,t.fields,void 0,n);return A(n),a?[{status:"",user_name:a.getName(),person:a._data,profile:a._data}]:[{status:"Not found",user_name:String(s)}]}case"getPeople":{let[s,a,l]=await this.getPeople(r,t.keys??(t.key!=null?[t.key]:[]),t.fields,{signal:n,ancestors:t.ancestors,descendants:t.descendants,nuclear:t.nuclear,limit:t.limit,start:t.start});return A(n),[{status:s,resultByKey:a,people:l}]}case"getAncestors":{let s=t.key??ie(t.keys)[0];if(s==null)return[{status:"Missing key",ancestors:[]}];let a=await this.getAncestors(r,s,t.depth??5,t.fields,n);return A(n),[{status:"",ancestors:a}]}case"getRelatives":{let s=await this.getRelatives(r,t.keys??(t.key!=null?[t.key]:[]),t.fields,{signal:n,getParents:!!t.getParents,getChildren:!!t.getChildren,getSiblings:!!t.getSiblings,getSpouses:!!t.getSpouses});return A(n),[{status:"",items:s}]}default:throw new Y(`WikiTree API action "${o}" is not available in offline OAKS mode.`)}}cookie(t,n){return t===void 0?Object.fromEntries(this.cookieJar.entries()):n===void 0?this.cookieJar.get(t)??null:n===null?(this.cookieJar.delete(t),null):(this.cookieJar.set(t,String(n)),String(n))}};function xe(e,t){return new ce(e,t)}function Ke(e,t,n){if(e.length===0)return[];let r=[],o=[],s=0,a=t*1.15;for(let l of e){let i=l.person?t*.62:Math.min(t,12)*.62,u=Math.max(24,l.surname.length*i+8);o.length>0&&s+a+u>n?(r.push(o),o=[l],s=u):(s+=(o.length>0?a:0)+u,o.push(l))}return o.length>0&&r.push(o),r}function vt(e,t,n,r,o,s){let a=n==="dark",l=s??(a?"#0f172a":"#ffffff"),i=a?"#1e2948":"#eef2ff",u=a?"#3b1d2e":"#fff1f2",g=a?"#334155":"#cbd5e1",h=a?"#f1f5f9":"#0f172a",y=a?"#94a3b8":"#475569",f=a?"#93c5fd":"#1d4ed8",m=a?"#f9a8d4":"#be185d",b=20,k=54,E=420,N=14,C=b+k+N,v=C+E+N,S=v+E+b,$=I=>Math.max(12,26-I*2.5),M=I=>t?I:I.filter(D=>D.person!==null),d=e.rows.map(I=>{let D=$(I.generation),K=Math.round(D*1.45),T=Ke(M(I.paternal),D,E-24),j=Ke(M(I.maternal),D,E-24),_=Math.max(T.length,j.length,1),q=Math.max(46,_*K+22);return{row:I,fs:D,lineH:K,patLines:T,matLines:j,height:q}}),c=56,p=54,w=c+p+14,P=w+26,L=P+d.reduce((I,D)=>I+D.height+10,0)+b,z=o||r.heading(e.rootName),R=r.summary(e.uniqueSurnames.length,e.knownCount),B=[`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${L}" viewBox="0 0 ${S} ${L}">`,`<rect width="100%" height="100%" fill="${l}"/>`,`<text x="${b}" y="${b+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" font-weight="700" fill="${h}">${F(z)}</text>`,`<text x="${S-b}" y="${b+18}" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" fill="${y}">${F(R)}</text>`,`<rect x="${b}" y="${c}" width="${S-b*2}" height="${p}" rx="8" fill="${a?"#1e293b":"#f8fafc"}" stroke="${g}"/>`,`<text x="${S/2}" y="${c+36}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="28" font-weight="800" fill="${h}">${F(e.rootSlot.surname)}</text>`,`<text x="${C+E/2}" y="${w+16}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${f}">${F(r.paternal.toUpperCase())}</text>`,`<text x="${v+E/2}" y="${w+16}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${m}">${F(r.maternal.toUpperCase())}</text>`],U=P;for(let{row:I,fs:D,lineH:K,patLines:T,matLines:j,height:_}of d){B.push(`<text x="${b+k/2}" y="${U+_/2+4}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="${y}">${F(r.genLabel(I.generation).toUpperCase())}</text>`,`<rect x="${C}" y="${U}" width="${E}" height="${_}" rx="6" fill="${i}" stroke="${g}" stroke-width="0.75"/>`,`<rect x="${v}" y="${U}" width="${E}" height="${_}" rx="6" fill="${u}" stroke="${g}" stroke-width="0.75"/>`);let q=(V,Ee,We)=>{if(V.length===0){B.push(`<text x="${Ee+E/2}" y="${U+_/2+4}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="13" fill="${y}">\u2014</text>`);return}let Ye=V.length*K,Xe=U+(_-Ye)/2+D*.88;V.forEach((Je,Ze)=>{let Qe=Xe+Ze*K,et=Je.map((Z,tt)=>{let Ne=tt>0?`<tspan font-size="${Math.max(11,D-2)}" font-weight="400" fill="${y}" fill-opacity="0.6">  \xB7  </tspan>`:"";if(!Z.person)return`${Ne}<tspan font-size="12" font-weight="400" fill="${y}" fill-opacity="0.6">[?]</tspan>`;let nt=Z.isNew?"800":"400",rt=Z.isNew?"1":"0.72";return`${Ne}<tspan font-size="${D}" font-weight="${nt}" fill="${We}" fill-opacity="${rt}">${F(Z.surname)}</tspan>`}).join("");B.push(`<text x="${Ee+E/2}" y="${Qe}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif">${et}</text>`)})};q(T,C,f),q(j,v,m),U+=_+10}return B.push("</svg>"),B.join("")}async function je(e,t,n){let r=t==="print-html"?"light":e.theme,o=typeof n?.backgroundColor=="string"?n.backgroundColor:t==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#ffffff",s=vt(e.model,e.showUnknowns,r,e.messages,typeof n?.title=="string"?n.title:void 0,o),a=Be(s,e.notice),l=(e.rootOaksId||"surnames").replace(/[^a-zA-Z0-9_-]+/g,"_");if(t==="svg")return{mimeType:"image/svg+xml",data:a,filename:`${l}-surnames.svg`};if(t==="png"){let i=new DOMParser().parseFromString(a,"image/svg+xml").documentElement,u=typeof n?.scale=="number"&&Number.isFinite(n.scale)&&n.scale>0?n.scale:2;return Ue(i,u),{mimeType:"image/png",data:await Me(i,{scale:u,backgroundColor:o,inlineBlobImages:!1}),filename:`${l}-surnames.png`}}if(t==="print-html"){let i=Ae(e.messages.heading(e.model.rootName));return{mimeType:"text/html",data:`<!doctype html>
<html lang="${e.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${i}</title>
  <style>
    @page { margin: 12mm; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  </style>
</head>
<body>${a}</body>
</html>`,filename:`${l}-surnames.html`}}throw new Error(`Unsupported export format: ${t}`)}var St={lang:"en",title:"Ancestor Surnames",paternal:"Paternal",maternal:"Maternal",loading:"Gathering ancestor surnames\u2026",emptyNoRoot:"Select a person to display their ancestor surnames.",emptyError:e=>`Unable to load ancestors for profile ${e}.`,summary:(e,t)=>`${e} unique ${e===1?"surname":"surnames"} \xB7 ${t} known ${t===1?"profile":"profiles"}`,genLabel:e=>e===0?"Root":`Gen ${e}`,uniqueSurnamesLabel:"Unique surnames:",heading:e=>`Ancestor Surnames for ${e}`,focusHint:"Click to select \xB7 double-click to set as root",unknownSurname:"Unknown surname",settingsGenerations:"Ancestor generations",settingsShowUnknowns:"Show unknown [?] placeholders"},Et={lang:"pl",title:"Nazwiska przodk\xF3w",paternal:"Ze strony ojca",maternal:"Ze strony matki",loading:"Zbieranie nazwisk przodk\xF3w\u2026",emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 nazwiska jej przodk\xF3w.",emptyError:e=>`Nie uda\u0142o si\u0119 wczyta\u0107 przodk\xF3w dla profilu ${e}.`,summary:(e,t)=>`${e} ${he(e,"unikalne nazwisko","unikalne nazwiska","unikalnych nazwisk")} \xB7 ${t} ${he(t,"znany profil","znane profile","znanych profili")}`,genLabel:e=>e===0?"Korze\u0144":`Pok. ${e}`,uniqueSurnamesLabel:"Unikalne nazwiska:",heading:e=>`Nazwiska przodk\xF3w: ${e}`,focusHint:"Kliknij, aby zaznaczy\u0107 \xB7 kliknij dwukrotnie, aby ustawi\u0107 jako korze\u0144",unknownSurname:"Nieznane nazwisko",settingsGenerations:"Pokolenia przodk\xF3w",settingsShowUnknowns:"Poka\u017C nieznane [?]"},Nt={bg:{lang:"bg",title:"\u0424\u0430\u043C\u0438\u043B\u0438\u0438 \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435",paternal:"\u041F\u043E \u0431\u0430\u0449\u0438\u043D\u0430 \u043B\u0438\u043D\u0438\u044F",maternal:"\u041F\u043E \u043C\u0430\u0439\u0447\u0438\u043D\u0430 \u043B\u0438\u043D\u0438\u044F",loading:"\u0421\u044A\u0431\u0438\u0440\u0430\u043D\u0435 \u043D\u0430 \u0444\u0430\u043C\u0438\u043B\u0438\u0438\u0442\u0435 \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435\u2026",emptyNoRoot:"\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u043B\u0438\u0446\u0435, \u0437\u0430 \u0434\u0430 \u0432\u0438\u0434\u0438\u0442\u0435 \u0444\u0430\u043C\u0438\u043B\u0438\u0438\u0442\u0435 \u043D\u0430 \u043D\u0435\u0433\u043E\u0432\u0438\u0442\u0435 \u043F\u0440\u0435\u0434\u0446\u0438.",emptyError:e=>`\u041D\u0435\u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B ${e}.`,summary:(e,t)=>`${e} ${e===1?"\u0443\u043D\u0438\u043A\u0430\u043B\u043D\u0430 \u0444\u0430\u043C\u0438\u043B\u0438\u044F":"\u0443\u043D\u0438\u043A\u0430\u043B\u043D\u0438 \u0444\u0430\u043C\u0438\u043B\u0438\u0438"} \xB7 ${t} ${t===1?"\u0438\u0437\u0432\u0435\u0441\u0442\u0435\u043D \u043F\u0440\u043E\u0444\u0438\u043B":"\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0438 \u043F\u0440\u043E\u0444\u0438\u043B\u0430"}`,genLabel:e=>e===0?"\u041E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435":`\u041F\u043E\u043A. ${e}`,uniqueSurnamesLabel:"\u0423\u043D\u0438\u043A\u0430\u043B\u043D\u0438 \u0444\u0430\u043C\u0438\u043B\u0438\u0438:",heading:e=>`\u0424\u0430\u043C\u0438\u043B\u0438\u0438 \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435 \u0437\u0430 ${e}`,focusHint:"\u0429\u0440\u0430\u043A\u043D\u0435\u0442\u0435 \u0437\u0430 \u0438\u0437\u0431\u043E\u0440 \xB7 \u0434\u0432\u043E\u0439\u043D\u043E \u0449\u0440\u0430\u043A\u0432\u0430\u043D\u0435 \u0437\u0430 \u043E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435",unknownSurname:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0430 \u0444\u0430\u043C\u0438\u043B\u0438\u044F",settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F \u043F\u0440\u0435\u0434\u0446\u0438",settingsShowUnknowns:"\u041F\u043E\u043A\u0430\u0436\u0438 \u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0438 [?]"},cs:{lang:"cs",title:"P\u0159\xEDjmen\xED p\u0159edk\u016F",paternal:"Z otcovy strany",maternal:"Z mat\u010Diny strany",loading:"Na\u010D\xEDt\xE1n\xED p\u0159\xEDjmen\xED p\u0159edk\u016F\u2026",emptyNoRoot:"Vyberte osobu pro zobrazen\xED p\u0159\xEDjmen\xED jej\xEDch p\u0159edk\u016F.",emptyError:e=>`Nepoda\u0159ilo se na\u010D\xEDst p\u0159edky pro profil ${e}.`,summary:(e,t)=>`${e} ${ge(e,"jedine\u010Dn\xE9 p\u0159\xEDjmen\xED","jedine\u010Dn\xE1 p\u0159\xEDjmen\xED","jedine\u010Dn\xFDch p\u0159\xEDjmen\xED")} \xB7 ${t} ${ge(t,"zn\xE1m\xFD profil","zn\xE1m\xE9 profily","zn\xE1m\xFDch profil\u016F")}`,genLabel:e=>e===0?"V\xFDchoz\xED":`Gen. ${e}`,uniqueSurnamesLabel:"Jedine\u010Dn\xE1 p\u0159\xEDjmen\xED:",heading:e=>`P\u0159\xEDjmen\xED p\u0159edk\u016F: ${e}`,focusHint:"Kliknut\xEDm vyberete \xB7 dvojklikem nastav\xEDte jako v\xFDchoz\xED osobu",unknownSurname:"Nezn\xE1m\xE9 p\u0159\xEDjmen\xED",settingsGenerations:"Generace p\u0159edk\u016F",settingsShowUnknowns:"Zobrazit nezn\xE1m\xE9 [?]"},de:{lang:"de",title:"Nachnamen der Vorfahren",paternal:"V\xE4terlicherseits",maternal:"M\xFCtterlicherseits",loading:"Nachnamen der Vorfahren werden gesammelt\u2026",emptyNoRoot:"W\xE4hlen Sie eine Person aus, um die Nachnamen ihrer Vorfahren anzuzeigen.",emptyError:e=>`Vorfahren f\xFCr Profil ${e} konnten nicht geladen werden.`,summary:(e,t)=>`${e} ${e===1?"eindeutiger Nachname":"eindeutige Nachnamen"} \xB7 ${t} ${t===1?"bekanntes Profil":"bekannte Profile"}`,genLabel:e=>e===0?"Ausgang":`Gen. ${e}`,uniqueSurnamesLabel:"Eindeutige Nachnamen:",heading:e=>`Nachnamen der Vorfahren von ${e}`,focusHint:"Klicken zum Ausw\xE4hlen \xB7 Doppelklick als Ausgangsperson",unknownSurname:"Unbekannter Nachname",settingsGenerations:"Vorfahrengenerationen",settingsShowUnknowns:"Unbekannte [?]-Platzhalter anzeigen"},en:St,es:{lang:"es",title:"Apellidos de antepasados",paternal:"Paterno",maternal:"Materno",loading:"Recopilando apellidos de antepasados\u2026",emptyNoRoot:"Seleccione una persona para mostrar los apellidos de sus antepasados.",emptyError:e=>`No se pudieron cargar los antepasados del perfil ${e}.`,summary:(e,t)=>`${e} ${e===1?"apellido \xFAnico":"apellidos \xFAnicos"} \xB7 ${t} ${t===1?"perfil conocido":"perfiles conocidos"}`,genLabel:e=>e===0?"Ra\xEDz":`Gen. ${e}`,uniqueSurnamesLabel:"Apellidos \xFAnicos:",heading:e=>`Apellidos de antepasados de ${e}`,focusHint:"Clic para seleccionar \xB7 doble clic para fijar como ra\xEDz",unknownSurname:"Apellido desconocido",settingsGenerations:"Generaciones de antepasados",settingsShowUnknowns:"Mostrar marcadores desconocidos [?]"},fi:{lang:"fi",title:"Esivanhempien sukunimet",paternal:"Is\xE4n puolelta",maternal:"\xC4idin puolelta",loading:"Ker\xE4t\xE4\xE4n esivanhempien sukunimi\xE4\u2026",emptyNoRoot:"Valitse henkil\xF6 n\xE4hd\xE4ksesi h\xE4nen esivanhempiensa sukunimet.",emptyError:e=>`Esivanhempien lataaminen ep\xE4onnistui profiilille ${e}.`,summary:(e,t)=>`${e} ${e===1?"eri sukunimi":"eri sukunime\xE4"} \xB7 ${t} ${t===1?"tunnettu profiili":"tunnettua profiilia"}`,genLabel:e=>e===0?"P\xE4\xE4henkil\xF6":`Sukup. ${e}`,uniqueSurnamesLabel:"Eri sukunimet:",heading:e=>`Esivanhempien sukunimet: ${e}`,focusHint:"Valitse napsauttamalla \xB7 aseta p\xE4\xE4henkil\xF6ksi kaksoisnapsauttamalla",unknownSurname:"Tuntematon sukunimi",settingsGenerations:"Esivanhempien sukupolvet",settingsShowUnknowns:"N\xE4yt\xE4 tuntemattomat [?]"},fr:{lang:"fr",title:"Patronymes des anc\xEAtres",paternal:"Paternel",maternal:"Maternel",loading:"Collecte des patronymes des anc\xEAtres\u2026",emptyNoRoot:"S\xE9lectionnez une personne pour afficher les patronymes de ses anc\xEAtres.",emptyError:e=>`Impossible de charger les anc\xEAtres pour le profil ${e}.`,summary:(e,t)=>`${e} ${e===1?"patronyme unique":"patronymes uniques"} \xB7 ${t} ${t===1?"profil connu":"profils connus"}`,genLabel:e=>e===0?"Racine":`G\xE9n. ${e}`,uniqueSurnamesLabel:"Patronymes uniques :",heading:e=>`Patronymes des anc\xEAtres de ${e}`,focusHint:"Cliquer pour s\xE9lectionner \xB7 double-cliquer pour d\xE9finir comme racine",unknownSurname:"Patronyme inconnu",settingsGenerations:"G\xE9n\xE9rations d'anc\xEAtres",settingsShowUnknowns:"Afficher les inconnus [?]"},hu:{lang:"hu",title:"\u0150s\xF6k vezet\xE9knevei",paternal:"Apai \xE1g",maternal:"Anyai \xE1g",loading:"\u0150s\xF6k vezet\xE9kneveinek gy\u0171jt\xE9se\u2026",emptyNoRoot:"V\xE1lasszon ki egy szem\xE9lyt az \u0151sei vezet\xE9kneveinek megjelen\xEDt\xE9s\xE9hez.",emptyError:e=>`Nem siker\xFClt bet\xF6lteni az \u0151s\xF6ket a(z) ${e} profilhoz.`,summary:(e,t)=>`${e} egyedi vezet\xE9kn\xE9v \xB7 ${t} ismert profil`,genLabel:e=>e===0?"Kiindul\xF3":`Gen. ${e}`,uniqueSurnamesLabel:"Egyedi vezet\xE9knevek:",heading:e=>`\u0150s\xF6k vezet\xE9knevei: ${e}`,focusHint:"Kattint\xE1s a kijel\xF6l\xE9shez \xB7 dupla kattint\xE1s a kiindul\xF3 szem\xE9lyhez",unknownSurname:"Ismeretlen vezet\xE9kn\xE9v",settingsGenerations:"\u0150s\xF6k gener\xE1ci\xF3i",settingsShowUnknowns:"Ismeretlen [?] hely\u0151rz\u0151k megjelen\xEDt\xE9se"},it:{lang:"it",title:"Cognomi degli antenati",paternal:"Paterno",maternal:"Materno",loading:"Raccolta dei cognomi degli antenati\u2026",emptyNoRoot:"Seleziona una persona per visualizzare i cognomi dei suoi antenati.",emptyError:e=>`Impossibile caricare gli antenati per il profilo ${e}.`,summary:(e,t)=>`${e} ${e===1?"cognome unico":"cognomi unici"} \xB7 ${t} ${t===1?"profilo noto":"profili noti"}`,genLabel:e=>e===0?"Radice":`Gen. ${e}`,uniqueSurnamesLabel:"Cognomi unici:",heading:e=>`Cognomi degli antenati di ${e}`,focusHint:"Fai clic per selezionare \xB7 doppio clic per impostare come radice",unknownSurname:"Cognome sconosciuto",settingsGenerations:"Generazioni di antenati",settingsShowUnknowns:"Mostra segnaposto sconosciuti [?]"},nl:{lang:"nl",title:"Achternamen van voorouders",paternal:"Vaderszijde",maternal:"Moederszijde",loading:"Achternamen van voorouders verzamelen\u2026",emptyNoRoot:"Selecteer een persoon om de achternamen van de voorouders te tonen.",emptyError:e=>`Kan voorouders voor profiel ${e} niet laden.`,summary:(e,t)=>`${e} unieke ${e===1?"achternaam":"achternamen"} \xB7 ${t} bekende ${t===1?"profiel":"profielen"}`,genLabel:e=>e===0?"Hoofdpersoon":`Gen. ${e}`,uniqueSurnamesLabel:"Unieke achternamen:",heading:e=>`Achternamen van voorouders van ${e}`,focusHint:"Klik om te selecteren \xB7 dubbelklik als hoofdpersoon",unknownSurname:"Onbekende achternaam",settingsGenerations:"Vooroudergeneraties",settingsShowUnknowns:"Onbekende [?]-aanduidingen tonen"},pl:Et,pt:{lang:"pt",title:"Sobrenomes dos antepassados",paternal:"Paterno",maternal:"Materno",loading:"Reunindo sobrenomes dos antepassados\u2026",emptyNoRoot:"Selecione uma pessoa para exibir os sobrenomes de seus antepassados.",emptyError:e=>`N\xE3o foi poss\xEDvel carregar os antepassados do perfil ${e}.`,summary:(e,t)=>`${e} ${e===1?"sobrenome \xFAnico":"sobrenomes \xFAnicos"} \xB7 ${t} ${t===1?"perfil conhecido":"perfis conhecidos"}`,genLabel:e=>e===0?"Raiz":`Ger. ${e}`,uniqueSurnamesLabel:"Sobrenomes \xFAnicos:",heading:e=>`Sobrenomes dos antepassados de ${e}`,focusHint:"Clique para selecionar \xB7 clique duplo para definir como raiz",unknownSurname:"Sobrenome desconhecido",settingsGenerations:"Gera\xE7\xF5es de antepassados",settingsShowUnknowns:"Mostrar marcadores desconhecidos [?]"},ru:{lang:"ru",title:"\u0424\u0430\u043C\u0438\u043B\u0438\u0438 \u043F\u0440\u0435\u0434\u043A\u043E\u0432",paternal:"\u041F\u043E \u043E\u0442\u0446\u043E\u0432\u0441\u043A\u043E\u0439 \u043B\u0438\u043D\u0438\u0438",maternal:"\u041F\u043E \u043C\u0430\u0442\u0435\u0440\u0438\u043D\u0441\u043A\u043E\u0439 \u043B\u0438\u043D\u0438\u0438",loading:"\u0421\u0431\u043E\u0440 \u0444\u0430\u043C\u0438\u043B\u0438\u0439 \u043F\u0440\u0435\u0434\u043A\u043E\u0432\u2026",emptyNoRoot:"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u044C \u0444\u0430\u043C\u0438\u043B\u0438\u0438 \u0435\u0433\u043E \u043F\u0440\u0435\u0434\u043A\u043E\u0432.",emptyError:e=>`\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043F\u0440\u0435\u0434\u043A\u043E\u0432 \u0434\u043B\u044F \u043F\u0440\u043E\u0444\u0438\u043B\u044F ${e}.`,summary:(e,t)=>`${e} ${W(e,"\u0443\u043D\u0438\u043A\u0430\u043B\u044C\u043D\u0430\u044F \u0444\u0430\u043C\u0438\u043B\u0438\u044F","\u0443\u043D\u0438\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0444\u0430\u043C\u0438\u043B\u0438\u0438","\u0443\u043D\u0438\u043A\u0430\u043B\u044C\u043D\u044B\u0445 \u0444\u0430\u043C\u0438\u043B\u0438\u0439")} \xB7 ${t} ${W(t,"\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0439 \u043F\u0440\u043E\u0444\u0438\u043B\u044C","\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0445 \u043F\u0440\u043E\u0444\u0438\u043B\u044F","\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0445 \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439")}`,genLabel:e=>e===0?"\u0418\u0441\u0445\u043E\u0434\u043D\u043E\u0435":`\u041F\u043E\u043A. ${e}`,uniqueSurnamesLabel:"\u0423\u043D\u0438\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0444\u0430\u043C\u0438\u043B\u0438\u0438:",heading:e=>`\u0424\u0430\u043C\u0438\u043B\u0438\u0438 \u043F\u0440\u0435\u0434\u043A\u043E\u0432: ${e}`,focusHint:"\u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u0434\u043B\u044F \u0432\u044B\u0431\u043E\u0440\u0430 \xB7 \u0434\u0432\u043E\u0439\u043D\u043E\u0439 \u0449\u0435\u043B\u0447\u043E\u043A \u2014 \u0441\u0434\u0435\u043B\u0430\u0442\u044C \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u043C \u043B\u0438\u0446\u043E\u043C",unknownSurname:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0430\u044F \u0444\u0430\u043C\u0438\u043B\u0438\u044F",settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F \u043F\u0440\u0435\u0434\u043A\u043E\u0432",settingsShowUnknowns:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0445 [?]"},sv:{lang:"sv",title:"Anors efternamn",paternal:"P\xE5 f\xE4dernet",maternal:"P\xE5 m\xF6dernet",loading:"Samlar in anors efternamn\u2026",emptyNoRoot:"V\xE4lj en person f\xF6r att visa anornas efternamn.",emptyError:e=>`Kunde inte l\xE4sa in anor f\xF6r profil ${e}.`,summary:(e,t)=>`${e} ${e===1?"unikt efternamn":"unika efternamn"} \xB7 ${t} ${t===1?"k\xE4nd profil":"k\xE4nda profiler"}`,genLabel:e=>e===0?"Huvudperson":`Gen. ${e}`,uniqueSurnamesLabel:"Unika efternamn:",heading:e=>`Anors efternamn f\xF6r ${e}`,focusHint:"Klicka f\xF6r att v\xE4lja \xB7 dubbelklicka f\xF6r att ange som huvudperson",unknownSurname:"Ok\xE4nt efternamn",settingsGenerations:"Anors generationer",settingsShowUnknowns:"Visa ok\xE4nda [?]-platsh\xE5llare"},uk:{lang:"uk",title:"\u041F\u0440\u0456\u0437\u0432\u0438\u0449\u0430 \u043F\u0440\u0435\u0434\u043A\u0456\u0432",paternal:"\u0417\u0430 \u0431\u0430\u0442\u044C\u043A\u0456\u0432\u0441\u044C\u043A\u043E\u044E \u043B\u0456\u043D\u0456\u0454\u044E",maternal:"\u0417\u0430 \u043C\u0430\u0442\u0435\u0440\u0438\u043D\u0441\u044C\u043A\u043E\u044E \u043B\u0456\u043D\u0456\u0454\u044E",loading:"\u0417\u0431\u0456\u0440 \u043F\u0440\u0456\u0437\u0432\u0438\u0449 \u043F\u0440\u0435\u0434\u043A\u0456\u0432\u2026",emptyNoRoot:"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043E\u0441\u043E\u0431\u0443, \u0449\u043E\u0431 \u0432\u0456\u0434\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u0438 \u043F\u0440\u0456\u0437\u0432\u0438\u0449\u0430 \u0457\u0457 \u043F\u0440\u0435\u0434\u043A\u0456\u0432.",emptyError:e=>`\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u043F\u0440\u0435\u0434\u043A\u0456\u0432 \u0434\u043B\u044F \u043F\u0440\u043E\u0444\u0456\u043B\u044E ${e}.`,summary:(e,t)=>`${e} ${W(e,"\u0443\u043D\u0456\u043A\u0430\u043B\u044C\u043D\u0435 \u043F\u0440\u0456\u0437\u0432\u0438\u0449\u0435","\u0443\u043D\u0456\u043A\u0430\u043B\u044C\u043D\u0456 \u043F\u0440\u0456\u0437\u0432\u0438\u0449\u0430","\u0443\u043D\u0456\u043A\u0430\u043B\u044C\u043D\u0438\u0445 \u043F\u0440\u0456\u0437\u0432\u0438\u0449")} \xB7 ${t} ${W(t,"\u0432\u0456\u0434\u043E\u043C\u0438\u0439 \u043F\u0440\u043E\u0444\u0456\u043B\u044C","\u0432\u0456\u0434\u043E\u043C\u0456 \u043F\u0440\u043E\u0444\u0456\u043B\u0456","\u0432\u0456\u0434\u043E\u043C\u0438\u0445 \u043F\u0440\u043E\u0444\u0456\u043B\u0456\u0432")}`,genLabel:e=>e===0?"\u0413\u043E\u043B\u043E\u0432\u043D\u0430":`\u041F\u043E\u043A. ${e}`,uniqueSurnamesLabel:"\u0423\u043D\u0456\u043A\u0430\u043B\u044C\u043D\u0456 \u043F\u0440\u0456\u0437\u0432\u0438\u0449\u0430:",heading:e=>`\u041F\u0440\u0456\u0437\u0432\u0438\u0449\u0430 \u043F\u0440\u0435\u0434\u043A\u0456\u0432: ${e}`,focusHint:"\u041D\u0430\u0442\u0438\u0441\u043D\u0456\u0442\u044C \u0434\u043B\u044F \u0432\u0438\u0431\u043E\u0440\u0443 \xB7 \u043F\u043E\u0434\u0432\u0456\u0439\u043D\u0435 \u043D\u0430\u0442\u0438\u0441\u043A\u0430\u043D\u043D\u044F \u2014 \u0437\u0440\u043E\u0431\u0438\u0442\u0438 \u0433\u043E\u043B\u043E\u0432\u043D\u043E\u044E \u043E\u0441\u043E\u0431\u043E\u044E",unknownSurname:"\u041D\u0435\u0432\u0456\u0434\u043E\u043C\u0435 \u043F\u0440\u0456\u0437\u0432\u0438\u0449\u0435",settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F \u043F\u0440\u0435\u0434\u043A\u0456\u0432",settingsShowUnknowns:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u043D\u0435\u0432\u0456\u0434\u043E\u043C\u0438\u0445 [?]"}};function J(e){return Nt[H(e)]}var qe=2,Ge=8,ve=6;function de(e){let t=J(e);return{sections:[{id:"surnames",title:t.title,fields:[{key:"generations",type:"number",label:t.settingsGenerations,default:ve,min:qe,max:Ge,step:1},{key:"showUnknowns",type:"boolean",label:t.settingsShowUnknowns,default:!0}]}]}}function Se(e){let t=Number(e?.generations??ve);return{generations:Number.isInteger(t)&&t>=qe&&t<=Ge?t:ve,showUnknowns:e?.showUnknowns!==!1}}var Ve=`/* WikiTree Surnames List \u2014 OAKS v1 Plugin Styles */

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
`;function $t(e){return e?e.LastNameAtBirth.trim()||e.LastNameCurrent.trim():""}function He(e,t,n){let r=e.get(t)??null,o=new Map,s=(f,m)=>{if(!f)return{person:null,surname:"[?]",normalizedKey:"",oaksId:null,displayName:"",isNew:!1,generation:m};a.add(f.Id);let b=$t(f),k=b.toLocaleLowerCase(),E=o.get(k),N=!E&&!!k;return k&&(E?E.count+=1:o.set(k,{surname:b,count:1,firstGen:m})),{person:f,surname:b||"[?]",normalizedKey:k,oaksId:f.Name||String(f.Id),displayName:f.ShortName||f.LongNamePrivate||f.Name,isNew:N,generation:m}},a=new Set,l=s(r,0),i=(f,m)=>{if(!f)return null;let b=f[m];return b>0?e.get(b)??null:null},u=[],g=[i(r,"Father")],h=[i(r,"Mother")];for(let f=1;f<=n;f++){let m=g.some(Boolean)||h.some(Boolean);if(!m)break;let b=[],k=[];for(let C of g)b.push(s(C,f)),k.push(i(C,"Father"),i(C,"Mother"));let E=[],N=[];for(let C of h)E.push(s(C,f)),N.push(i(C,"Father"),i(C,"Mother"));u.push({generation:f,paternal:b,maternal:E,hasAnyKnown:m}),g=k,h=N}let y=[...o.entries()].map(([f,m])=>({normalizedKey:f,...m})).sort((f,m)=>f.firstGen-m.firstGen||f.surname.localeCompare(m.surname));return{rootName:r?.ShortName||r?.LongNamePrivate||r?.Name||String(t),rootSlot:l,rows:u,uniqueSurnames:y,knownCount:a.size}}var Pt="SurnamesList",Lt=["Id","Name","FirstName","RealName","LastNameAtBirth","LastNameCurrent","Gender","Father","Mother"],ue=class{ctx;bridge;scope=new G;chrome=new te;style;get notice(){return this.scope.notice(this.messages.lang)}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=Ie();bodyEl;emptyEl;settings;theme;messages;currentRootOaksId;selectedOaksId;people=new Map;rootNumericId=null;model=null;destroyed=!1;constructor(t,n){this.ctx=n,this.settings=Se(t.settings),this.theme=t.theme==="dark"?"dark":"light",this.messages=J(t.locale),this.currentRootOaksId=t.rootPersonId??null,this.selectedOaksId=t.selectedPersonId??null,this.bridge=xe(n)}mount(){this.style=fe(Ve,"surnames-list-oaks-styles"),pe(this.theme),this.buildShell(),this.chrome.mount(()=>{this.selectedOaksId&&this.ctx.setRootPerson(this.selectedOaksId)}),this.refreshChrome(),this.loadData()}async setRoot(t){this.currentRootOaksId=t,await this.loadData()}setSelected(t){this.selectedOaksId=t,this.refreshChrome(),this.syncSelected()}async updateSettings(t){let n=this.settings.generations;this.settings=Se(t),n!==this.settings.generations?await this.loadData():this.model&&this.renderModel()}setTheme(t){this.theme=t==="dark"?"dark":"light",pe(this.theme)}setLocale(t){this.messages=J(t),this.refreshChrome(),this.ctx.setSettingsSchema(de(t)),this.model?this.renderModel():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(t,n){if(!this.model)throw new Error("No surname data available to export.");return je({model:this.model,rootOaksId:this.currentRootOaksId,notice:this.notice,showUnknowns:this.settings.showUnknowns,theme:this.theme,messages:this.messages},t,n)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.style?.remove(),this.chrome.destroy()}buildShell(){let t=document.getElementById("app"),n=document.createElement("section");n.className="sn-root",n.setAttribute("aria-label",this.messages.title),this.bodyEl=document.createElement("div"),this.bodyEl.className="sn-body",this.emptyEl=document.createElement("div"),this.emptyEl.className="sn-empty",this.emptyEl.hidden=!0,n.append(this.bodyEl,this.emptyEl),t.replaceChildren(n)}showEmpty(t){this.bodyEl.replaceChildren(),this.emptyEl.textContent=t,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:t,signal:n}=this.renderCtrl.begin(),r=new G;if(this.scope=r,this.bridge.clearCache(),this.people.clear(),this.model=null,this.rootNumericId=null,this.refreshChrome(),!this.currentRootOaksId){this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let o=await this.bridge.resolveNumericRootId(this.currentRootOaksId,n,r);if(!t()||this.destroyed)return;let{people:s}=await this.bridge.getScopedPeople(Pt,[o],Lt,{signal:n,scope:r,ancestors:this.settings.generations,limit:1e3});if(!t()||this.destroyed)return;let a=new Map;for(let i of Object.values(s))i.Id>0&&a.set(i.Id,i);if(a.size===0)throw new Error("No profiles returned");let l=Number(o);if(!a.has(l))throw new Error("Missing requested root");this.rootNumericId=l,this.people=a,this.model=He(this.people,this.rootNumericId,this.settings.generations),this.refreshChrome(),this.hideEmpty(),this.renderModel()}catch(o){if(me(o)||!t()||this.destroyed)return;this.people.clear(),this.rootNumericId=null,this.model=null,this.showEmpty(this.messages.emptyError(this.currentRootOaksId))}}highlightSurname(t){let n=this.bodyEl.querySelectorAll("[data-surname-key]");for(let r of n)r.classList.toggle("is-surname-match",!!(t&&r.dataset.surnameKey===t))}createSlotButton(t){if(!t.person){let s=document.createElement("span");return s.className="sn-item is-unknown",s.textContent="[?]",s}let n=document.createElement("button");n.type="button";let r=`gen-${Math.min(6,t.generation)}`,o=!!(this.selectedOaksId&&t.oaksId===this.selectedOaksId);return n.className=`sn-item ${r} ${t.isNew?"is-new":"is-repeat"}${o?" is-selected":""}`,n.textContent=t.surname,t.normalizedKey||n.setAttribute("aria-label",this.messages.unknownSurname),n.addEventListener("keydown",s=>{s.key==="Enter"&&(s.preventDefault(),!s.repeat&&t.oaksId&&t.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(t.oaksId))}),n.title=`${t.displayName} (${this.messages.genLabel(t.generation)})`,n.dataset.surnameKey=t.normalizedKey,t.oaksId&&(n.dataset.oaksId=t.oaksId),n.addEventListener("focus",()=>this.highlightSurname(t.normalizedKey)),n.addEventListener("blur",()=>this.highlightSurname(null)),n.addEventListener("mouseenter",()=>this.highlightSurname(t.normalizedKey)),n.addEventListener("mouseleave",()=>this.highlightSurname(null)),n.addEventListener("click",()=>{t.oaksId&&(this.selectedOaksId=t.oaksId,this.refreshChrome(),this.syncSelected(),this.ctx.selectPerson(t.oaksId))}),n.addEventListener("dblclick",()=>{t.oaksId&&t.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(t.oaksId)}),n}renderModel(){if(!this.model)return;let t=this.model;this.bodyEl.replaceChildren();let n=document.createElement("div");n.className="sn-root-banner";let r=document.createElement("span");r.className="sn-root-name",r.textContent=this.messages.heading(t.rootName);let o=document.createElement("p");if(o.className="sn-summary",o.setAttribute("role","status"),o.textContent=this.messages.summary(t.uniqueSurnames.length,t.knownCount),n.append(r,this.createSlotButton(t.rootSlot),o),this.bodyEl.append(n),t.rows.length>0){let a=document.createElement("div");a.className="sn-col-headers";let l=document.createElement("div"),i=document.createElement("div");i.className="sn-col-title is-pat",i.textContent=this.messages.paternal;let u=document.createElement("div");u.className="sn-col-title is-mat",u.textContent=this.messages.maternal,a.append(l,i,u),this.bodyEl.append(a)}for(let a of t.rows){let l=document.createElement("div");l.className="sn-gen-row";let i=document.createElement("div");i.className="sn-gen-badge",i.textContent=this.messages.genLabel(a.generation);let u=document.createElement("div");u.className="sn-col is-pat";for(let h of a.paternal)!this.settings.showUnknowns&&!h.person||u.append(this.createSlotButton(h));let g=document.createElement("div");g.className="sn-col is-mat";for(let h of a.maternal)!this.settings.showUnknowns&&!h.person||g.append(this.createSlotButton(h));l.append(i,u,g),this.bodyEl.append(l)}if(t.uniqueSurnames.length>0){let a=document.createElement("div");a.className="sn-ribbon";let l=document.createElement("span");l.className="sn-ribbon-label",l.textContent=this.messages.uniqueSurnamesLabel,a.append(l);for(let i of t.uniqueSurnames){let u=document.createElement("button");u.type="button",u.className="sn-chip",u.dataset.surnameKey=i.normalizedKey,u.textContent=i.count>1?`${i.surname} \xD7${i.count}`:i.surname,u.addEventListener("focus",()=>this.highlightSurname(i.normalizedKey)),u.addEventListener("blur",()=>this.highlightSurname(null)),u.addEventListener("mouseenter",()=>this.highlightSurname(i.normalizedKey)),u.addEventListener("mouseleave",()=>this.highlightSurname(null)),a.append(u)}this.bodyEl.append(a)}let s=document.createElement("p");s.className="sn-hint",s.textContent=this.messages.focusHint,this.bodyEl.append(s)}syncSelected(){for(let t of this.bodyEl.querySelectorAll(".sn-item[data-oaks-id]"))t.classList.toggle("is-selected",!!(this.selectedOaksId&&t.dataset.oaksId===this.selectedOaksId))}};function At(){let e=null;return{onInit(t,n){return e=new ue(t,n),e.mount(),{settingsSchema:de(t.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(t){e?.setRoot(t)},onSelectedPersonChange(t){e?.setSelected(t)},onSettingsChange(t){e?.updateSettings(t)},onThemeChange(t){e?.setTheme(t)},onLocaleChange(t){e?.setLocale(t)},async onExport(t,n){if(!e)throw new Error("Plugin not initialized");return e.handleExport(t,n)},onDestroy(){e?.destroy(),e=null}}}De(At);})();
/*!
 * surnames-list-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/surnames/surnames.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
