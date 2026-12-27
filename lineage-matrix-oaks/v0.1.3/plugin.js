"use strict";(()=>{var U=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},te=new Map;function Ie(e){return te.get(e)}function ze(e,t){let n=null,r=d=>{t?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=d)},o=!1,a=0,s=null,i=new Map,l=new Map,c=new Set,p=null,g=null,w=(d,u)=>{!n||o||(u&&u.length>0?n.postMessage(d,u):n.postMessage(d))},k=d=>w(d),f=(d,u,h)=>{if(o||!n)return Promise.reject(new U({code:"CANCELLED",message:"Plugin session is not active"}));if(h?.aborted)return Promise.reject(new U({code:"CANCELLED",message:"Request aborted"}));let v=`p_${++a}`;return new Promise((D,R)=>{let z;if(h){let M=()=>{i.get(v)&&(i.delete(v),k({kind:"notification",method:"cancelRequest",params:{requestId:v}}),R(new U({code:"CANCELLED",message:"Request cancelled"})))};h.addEventListener("abort",M,{once:!0}),z=()=>h.removeEventListener("abort",M)}i.set(v,{resolve:D,reject:R,cleanupAbort:z}),w({kind:"request",requestId:v,method:d,params:u})})},$=d=>({get init(){return s??d},getPeople:(u,h)=>f("getPeople",u,h?.signal),getAncestors:(u,h)=>f("getAncestors",u,h?.signal),getDescendants:(u,h)=>f("getDescendants",u,h?.signal),getAll:u=>f("getAll",{},u?.signal),getMedia:(u,h)=>f("getMedia",u,h?.signal),async getMediaObjectUrl(u,h){let v=await f("getMedia",{mediaId:u,maxWidth:h?.maxWidth,maxHeight:h?.maxHeight},h?.signal),D=new Blob([v.data],{type:v.mimeType||"application/octet-stream"}),R=URL.createObjectURL(D);return c.add(R),te.set(R,D),R},revokeMediaObjectUrl(u){if(c.delete(u)){te.delete(u);try{URL.revokeObjectURL(u)}catch{}}},openPersonLink:(u,h)=>f("openPersonLink",{personId:u,url:h}),selectPerson:u=>k({kind:"notification",method:"selectPerson",params:{personId:u}}),setRootPerson:u=>k({kind:"notification",method:"requestRootPerson",params:{personId:u}}),setPluginState:u=>k({kind:"notification",method:"updatePluginState",params:{pluginState:u}}),setSettingsSchema:u=>k({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:u}}),reportFatalError:(u,h)=>k({kind:"notification",method:"fatalError",params:{message:u,stack:h}})}),y=null,L=!1,N=[],S=Promise.resolve(),m=async d=>{if(!o)try{switch(d.method){case"setRootPerson":{s&&(s={...s,rootPersonId:d.params.personId}),y&&e.onRootPersonChange&&await e.onRootPersonChange(d.params.personId,y);break}case"setSelectedPerson":{s&&(s={...s,selectedPersonId:d.params.personId}),y&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(d.params.personId,y);break}case"setSettings":{s&&(s={...s,settings:d.params.settings}),y&&e.onSettingsChange&&await e.onSettingsChange(d.params.settings,y);break}case"setLocale":{r(d.params.locale),s&&(s={...s,locale:d.params.locale}),y&&e.onLocaleChange&&await e.onLocaleChange(d.params.locale,y);break}case"setTheme":{s&&(s={...s,theme:d.params.theme}),y&&e.onThemeChange&&await e.onThemeChange(d.params.theme,y);break}}}catch(u){let h=u instanceof Error?u.message:String(u),v=u instanceof Error?u.stack:void 0;k({kind:"notification",method:"fatalError",params:{message:h,stack:v}})}},b=d=>{S=S.then(()=>m(d))},x=async d=>{if(o)return;let u=d.data;if(!(!u||typeof u!="object")){if(u.kind==="response"){let h=i.get(u.requestId);if(!h)return;i.delete(u.requestId),h.cleanupAbort?.();let v=u.payload;v.ok?h.resolve(v.result):h.reject(new U(v.error));return}if(u.kind==="request"&&u.method==="export"){if(!y||!e.onExport){w({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${u.params.format}" is not implemented`}}});return}let h=new AbortController;l.set(u.requestId,h);try{let v=h.signal;if(await new Promise(z=>{let M=()=>{v.removeEventListener("abort",M),z()};v.addEventListener("abort",M,{once:!0}),S.then(M)}),v.aborted)throw new DOMException("Export cancelled","AbortError");let D=await e.onExport(u.params.format,u.params.options,y,h.signal);if(h.signal.aborted){w({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let R=D.data instanceof ArrayBuffer?[D.data]:[];w({kind:"response",requestId:u.requestId,payload:{ok:!0,result:D}},R)}catch(v){if(h.signal.aborted||v instanceof DOMException&&v.name==="AbortError"){w({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let D=v instanceof Error?v.message:String(v),R=v instanceof U?{code:v.code,message:v.message,...v.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:D};w({kind:"response",requestId:u.requestId,payload:{ok:!1,error:R}})}finally{l.get(u.requestId)===h&&l.delete(u.requestId)}return}if(u.kind==="notification"){if(u.method==="cancelRequest"){let h=l.get(u.params.requestId);h&&(h.abort(),l.delete(u.params.requestId));return}if(u.method==="init"){try{r(u.params.locale),s=u.params,y=$(u.params);let h=await e.onInit(u.params,y);if(o)return;k({kind:"notification",method:"ready",params:h}),L=!0;let v=N.splice(0);for(let D of v)b(D)}catch(h){let v=h instanceof Error?h.message:String(h),D=h instanceof Error?h.stack:void 0;k({kind:"notification",method:"fatalError",params:{message:v,stack:D}})}return}L?b(u):N.push(u)}}},C=d=>{n||o||(n=d,n.onmessage=u=>{x(u)},n.start(),k({kind:"notification",method:"booted"}))};if(t?.port)C(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)C(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(C),p=d=>{if(d.source!==window.parent)return;let u=d.data;!u||u.type!=="oaks:bootstrap"||u.protocolVersion!=="1"||!d.ports?.[0]||(p&&(window.removeEventListener("message",p),p=null),C(d.ports[0]))},window.addEventListener("message",p);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(g=d=>{if(o||!n||d.defaultPrevented)return;let u=d.target;if(u){let z=u.tagName?.toUpperCase();if(z==="INPUT"||z==="TEXTAREA"||z==="SELECT"||u.isContentEditable||u.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let h=d.key==="Escape"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,v=d.key==="/"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,D=(d.key==="k"||d.key==="K")&&(d.metaKey||d.ctrlKey)&&!d.altKey,R=d.altKey&&!d.ctrlKey&&!d.metaKey&&(d.key==="1"||d.key==="2"||d.key==="3"||d.code==="Digit1"||d.code==="Digit2"||d.code==="Digit3");!h&&!v&&!D&&!R||(d.preventDefault(),k({kind:"notification",method:"hostShortcut",params:{key:d.key,...d.code?{code:d.code}:{},...d.ctrlKey?{ctrlKey:!0}:{},...d.metaKey?{metaKey:!0}:{},...d.altKey?{altKey:!0}:{},...d.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",g)),{destroy(){if(!o){if(o=!0,N.length=0,typeof window<"u"&&(p&&(window.removeEventListener("message",p),p=null),g&&(window.removeEventListener("keydown",g),g=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let d=window.__OAKS_PORT_CALLBACKS__.indexOf(C);d!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(d,1)}for(let[,d]of l)d.abort();l.clear();for(let[,d]of i)d.cleanupAbort?.(),d.reject(new U({code:"CANCELLED",message:"Plugin destroyed"}));i.clear();for(let d of c){te.delete(d);try{URL.revokeObjectURL(d)}catch{}}if(c.clear(),n){try{n.close()}catch{}n=null}e.onDestroy?.()}}}}var ot={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},st={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},at=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function De(e){return e.replace(/[&<>"']/g,t=>ot[t]??t)}function K(e){return e.replace(at,"").replace(/[&<>"']/g,t=>st[t]??t)}function be(e,t){if(t){let r=document.getElementById(t);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=e,r}let n=document.createElement("style");return t&&(n.id=t),n.textContent=e,(document.head??document.documentElement).appendChild(n),n}function ne(e){return!!(e instanceof U&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function Re(){let e=0,t=null,n=()=>{e+=1,t?.abort(),t=null},r=()=>{t?.abort();let o=++e,a=new AbortController;return t=a,{seq:o,signal:a.signal,isCurrent:()=>o===e&&!a.signal.aborted}};return{begin:r,cancel:n,async run(o){let a=r();try{let s=await o(a);return a.isCurrent()?s:void 0}catch(s){if(!a.isCurrent()||ne(s))return;throw s}}}}function Ae(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?t(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(e)})}function it(e){return new Promise((t,n)=>{let r=new Image;r.onload=()=>{let o=r.naturalWidth||r.width,a=r.naturalHeight||r.height;if(o<=0||a<=0){n(new Error("Image has zero dimensions"));return}let s=document.createElement("canvas");s.width=o,s.height=a;let i=s.getContext("2d");if(!i){n(new Error("Could not obtain 2D canvas context"));return}i.drawImage(r,0,0);try{t(s.toDataURL("image/png"))}catch(l){n(l instanceof Error?l:new Error(String(l)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=e})}async function lt(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let t=Ie(e);if(t)return Ae(t);if(typeof Image<"u"&&typeof document<"u")return it(e);let n=await fetch(e);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Ae(await n.blob())}async function ct(e){let t=e.cloneNode(!0),n=new Map,r=s=>{let i=n.get(s);return i||(i=lt(s),n.set(s,i)),i},o=Array.from(t.querySelectorAll("image")),a=Array.from(t.querySelectorAll("foreignObject img, img"));return await Promise.all([...o.map(async s=>{let i=s.getAttribute("href")??s.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(i.startsWith("blob:"))try{let l=await r(i);s.setAttribute("href",l),s.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&s.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",l)}catch{}}),...a.map(async s=>{let i=s.getAttribute("src")??"";if(i.startsWith("blob:"))try{let l=await r(i);s.setAttribute("src",l)}catch{}})]),t}var dt={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-selection":"#0f172a","--oaks-selection-soft":"rgba(15, 23, 42, 0.14)","--oaks-selection-shadow":"drop-shadow(0 0 4px rgba(15, 23, 42, 0.48))","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},ut={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-selection":"#f8fafc","--oaks-selection-soft":"rgba(248, 250, 252, 0.22)","--oaks-selection-shadow":"drop-shadow(0 0 5px rgba(248, 250, 252, 0.55))","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function mt(e){let t=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",r=(e??t)==="dark"?ut:dt,o=!e&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,a=[];for(let[s,i]of Object.entries(r)){let l=o?.getPropertyValue(s).trim();a.push(`${s}: ${l||i};`)}return`:root, svg {
  ${a.join(`
  `)}
}`}async function ft(e,t={}){let r=t.inlineBlobImages??!0?await ct(e):e.cloneNode(!0);for(let a of t.stripSelectors??[])r.querySelectorAll(a).forEach(s=>s.remove());let o=[];if(t.resolveCssVariables&&o.push(mt(t.theme)),t.css&&o.push(t.css),o.length>0){let a=document.createElementNS("http://www.w3.org/2000/svg","style");a.textContent=o.join(`
`),r.insertBefore(a,r.firstChild)}return t.width!==void 0&&Number.isFinite(t.width)&&t.width>0&&r.setAttribute("width",String(Math.round(t.width))),t.height!==void 0&&Number.isFinite(t.height)&&t.height>0&&r.setAttribute("height",String(Math.round(t.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Te(e){if(!e)return;let t=e.trim();if(!t||t.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(t);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function pt(e){let t=e.viewBox?.baseVal;if(t&&t.width>0&&t.height>0)return{width:t.width,height:t.height};let n=Te(e.getAttribute("width")),r=Te(e.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let o=e.getBoundingClientRect();return{width:Math.max(1,Math.round(o.width||800)),height:Math.max(1,Math.round(o.height||600))}}async function ht(e,t={}){let n=pt(e),r=t.width??n.width,o=t.height??n.height,a=t.scale??2;if(!Number.isFinite(r)||!Number.isFinite(o)||r<=0||o<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(a)||a<=0)throw new Error("SVG rasterization scale must be a positive finite number");let s=Math.max(1,Math.round(r)),i=Math.max(1,Math.round(o)),l=Math.max(.25,a),c=t.maxCanvasPixels??64e6;s*l*(i*l)>c&&(l=Math.sqrt(c/(s*i)));let g=await ft(e,{inlineBlobImages:t.inlineBlobImages??!0,css:t.css,resolveCssVariables:t.resolveCssVariables??!0,theme:t.theme,stripSelectors:t.stripSelectors,width:s,height:i}),w=new Blob([g],{type:"image/svg+xml;charset=utf-8"}),k=URL.createObjectURL(w);try{let f=await new Promise((L,N)=>{let S=new Image;S.onload=()=>L(S),S.onerror=()=>N(new Error("Failed to load serialized SVG into Image")),S.src=k}),$=document.createElement("canvas");$.width=Math.max(1,Math.round(s*l)),$.height=Math.max(1,Math.round(i*l));let y=$.getContext("2d");if(!y)throw new Error("Could not obtain 2D canvas context");return t.backgroundColor&&(y.fillStyle=t.backgroundColor,y.fillRect(0,0,$.width,$.height)),y.scale(l,l),y.drawImage(f,0,0,s,i),$}finally{URL.revokeObjectURL(k)}}async function Oe(e,t={}){let n=await ht(e,t);return(await new Promise((o,a)=>{n.toBlob(s=>s?o(s):a(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var gt=`:root {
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
`;function ke(e){let t=e==="dark"?"dark":"light";be(gt,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function _e(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:ze(e())}var re=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}};var bt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function Be(e){return e.replace(/[&<>"']/g,t=>bt[t]??t)}function Fe(e,t={}){let n=new Map,r=new Map,o=0,a=(s,i)=>{let l=i?.maxWidth??t.maxWidth??"",c=i?.maxHeight??t.maxHeight??"";return`${s}@${l}x${c}`};return{peek(s,i){return n.get(a(s,i))},async get(s,i){let l=i?.signal;if(l?.aborted)return null;let c=a(s,i);if(n.has(c))return n.get(c)??null;let p=r.get(c),g=p??{controller:new AbortController,subscribers:new Set},{controller:w,subscribers:k}=g,f=new Promise(L=>{let N=m=>{l?.removeEventListener("abort",S),k.delete(N),L(m)},S=()=>{N(null),k.size||(r.delete(c),w.abort())};k.add(N),l?.addEventListener("abort",S,{once:!0})});if(p)return f;r.set(c,g);let $=o;return(async()=>{let L=null;try{let N=await e.getMediaObjectUrl(s,{maxWidth:i?.maxWidth??t.maxWidth,maxHeight:i?.maxHeight??t.maxHeight,signal:w.signal});$!==o||w.signal.aborted?e.revokeMediaObjectUrl(N):(n.set(c,N),L=N)}catch(N){$===o&&!w.signal.aborted&&!kt(N)&&n.set(c,null)}finally{r.get(c)===g&&r.delete(c);for(let N of k)N(L)}})(),f},clear(){o+=1;for(let s of n.values())s&&e.revokeMediaObjectUrl(s);n.clear();for(let{controller:s,subscribers:i}of r.values()){for(let l of i)l(null);s.abort()}r.clear()}}}function kt(e){return!!(e instanceof re&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function je(e,t){return e.scope?.truncated===!0?!0:e.scope?.truncated===!1?!1:!!(t&&t.isEager===!1&&e.complete===!1)}var Ue=["bg","cs","de","en","es","fi","fr","hu","it","nl","pl","pt","ru","sv","uk"],wt=new Set(Ue);function Y(e){let t=e?.trim().split(/[-_.@]/)[0]?.toLowerCase();return t&&wt.has(t)?t:"en"}function we(e,t,n,r){if(e===1)return t;let o=e%10,a=e%100;return o>=2&&o<=4&&(a<12||a>14)?n:r}function ye(e,t,n,r){return e===1?t:e>=2&&e<=4?n:r}function q(e,t,n,r){let o=e%10,a=e%100;return o===1&&a!==11?t:o>=2&&o<=4&&(a<12||a>14)?n:r}var Ge={bg:{sourcePartial:"\u0418\u0437\u0445\u043E\u0434\u043D\u0438\u0442\u0435 \u0434\u0430\u043D\u043D\u0438 \u043C\u043E\u0436\u0435 \u0434\u0430 \u0441\u0430 \u043D\u0435\u043F\u044A\u043B\u043D\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0430\u0442 \u0435 \u043B\u0438\u043C\u0438\u0442\u044A\u0442 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u0438. \u0420\u0435\u0437\u0443\u043B\u0442\u0430\u0442\u0438\u0442\u0435 \u0441\u0430 \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u0438.",missingRelatives:"\u041D\u044F\u043A\u043E\u0438 \u0440\u043E\u0434\u043D\u0438\u043D\u0438 \u043D\u0435 \u043C\u043E\u0436\u0430\u0445\u0430 \u0434\u0430 \u0431\u044A\u0434\u0430\u0442 \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438.",promote:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435"},cs:{sourcePartial:"Zdrojov\xE1 data mohou b\xFDt ne\xFApln\xE1.",clipped:"Byl dosa\u017Een limit profil\u016F. V\xFDsledky jsou \u010D\xE1ste\u010Dn\xE9.",missingRelatives:"N\u011Bkter\xE9 p\u0159\xEDbuzn\xE9 se nepoda\u0159ilo na\u010D\xEDst.",promote:"Zobrazit graf pro tuto osobu"},de:{sourcePartial:"Die Quelldaten sind m\xF6glicherweise unvollst\xE4ndig.",clipped:"Profillimit erreicht. Die Ergebnisse sind unvollst\xE4ndig.",missingRelatives:"Einige Verwandte konnten nicht geladen werden.",promote:"Diagramm f\xFCr diese Person anzeigen"},en:{sourcePartial:"Source data may be incomplete.",clipped:"Profile limit reached. Results are partial.",missingRelatives:"Some relatives could not be loaded.",promote:"Show chart for this person"},es:{sourcePartial:"Los datos de origen pueden estar incompletos.",clipped:"Se alcanz\xF3 el l\xEDmite de perfiles. Los resultados son parciales.",missingRelatives:"No se pudieron cargar algunos parientes.",promote:"Mostrar gr\xE1fico de esta persona"},fi:{sourcePartial:"L\xE4hdetiedot saattavat olla puutteellisia.",clipped:"Profiiliraja saavutettu. Tulokset ovat osittaisia.",missingRelatives:"Joitakin sukulaisia ei voitu ladata.",promote:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle"},fr:{sourcePartial:"Les donn\xE9es sources peuvent \xEAtre incompl\xE8tes.",clipped:"Limite de profils atteinte. Les r\xE9sultats sont partiels.",missingRelatives:"Certains proches n'ont pas pu \xEAtre charg\xE9s.",promote:"Afficher le graphique pour cette personne"},hu:{sourcePartial:"A forr\xE1sadatok hi\xE1nyosak lehetnek.",clipped:"A profillimit el\xE9rve. Az eredm\xE9nyek r\xE9szlegesek.",missingRelatives:"N\xE9h\xE1ny rokont nem siker\xFClt bet\xF6lteni.",promote:"Diagram megjelen\xEDt\xE9se ehhez a szem\xE9lyhez"},it:{sourcePartial:"I dati di origine potrebbero essere incompleti.",clipped:"Limite di profili raggiunto. I risultati sono parziali.",missingRelatives:"Alcuni parenti non sono stati caricati.",promote:"Mostra il grafico per questa persona"},nl:{sourcePartial:"De brongegevens zijn mogelijk onvolledig.",clipped:"Profiellimiet bereikt. De resultaten zijn onvolledig.",missingRelatives:"Sommige verwanten konden niet worden geladen.",promote:"Diagram voor deze persoon tonen"},pl:{sourcePartial:"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.",clipped:"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.",missingRelatives:"Brakuje danych o krewnych.",promote:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105"},pt:{sourcePartial:"Os dados de origem podem estar incompletos.",clipped:"Limite de perfis atingido. Os resultados s\xE3o parciais.",missingRelatives:"N\xE3o foi poss\xEDvel carregar alguns parentes.",promote:"Mostrar gr\xE1fico para esta pessoa"},ru:{sourcePartial:"\u0418\u0441\u0445\u043E\u0434\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u043C\u043E\u0433\u0443\u0442 \u0431\u044B\u0442\u044C \u043D\u0435\u043F\u043E\u043B\u043D\u044B\u043C\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0443\u0442 \u043B\u0438\u043C\u0438\u0442 \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u044B\u0435.",missingRelatives:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043D\u0435\u043A\u043E\u0442\u043E\u0440\u044B\u0445 \u0440\u043E\u0434\u0441\u0442\u0432\u0435\u043D\u043D\u0438\u043A\u043E\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430"},sv:{sourcePartial:"K\xE4lldata kan vara ofullst\xE4ndiga.",clipped:"Profilgr\xE4nsen har n\xE5tts. Resultaten \xE4r ofullst\xE4ndiga.",missingRelatives:"Vissa sl\xE4ktingar kunde inte laddas.",promote:"Visa diagram f\xF6r denna person"},uk:{sourcePartial:"\u0412\u0438\u0445\u0456\u0434\u043D\u0456 \u0434\u0430\u043D\u0456 \u043C\u043E\u0436\u0443\u0442\u044C \u0431\u0443\u0442\u0438 \u043D\u0435\u043F\u043E\u0432\u043D\u0438\u043C\u0438.",clipped:"\u0414\u043E\u0441\u044F\u0433\u043D\u0443\u0442\u043E \u043B\u0456\u043C\u0456\u0442 \u043F\u0440\u043E\u0444\u0456\u043B\u0456\u0432. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0438 \u0447\u0430\u0441\u0442\u043A\u043E\u0432\u0456.",missingRelatives:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0435\u044F\u043A\u0438\u0445 \u0440\u043E\u0434\u0438\u0447\u0456\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438"}},H=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(t,n){this.sourcePartial||=je(t,n)}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(t){let n=Ge[Y(t)];return[this.sourcePartial&&n.sourcePartial,this.clipped&&n.clipped,this.missingRelatives&&n.missingRelatives].filter(Boolean).join(" ")}};function He(e,t){if(!t)return e;let n=e.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!n)throw new Error("Missing SVG dimensions");let r=Math.max(Number(n[1]),t.length*9+32),o=Number(n[2])+32;return e.replace(n[0],n[0].replace(/width="\d+" height="\d+"/,`width="${r}" height="${o}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${r} ${o}"`)).replace("</svg>",`<rect y="${o-32}" width="${r}" height="32" fill="#f1f5f9"/><text x="12" y="${o-11}" font-family="sans-serif" font-size="13" fill="#334155">${Be(t)}</text></svg>`)}function Ke(e,t){let n=Number(e.getAttribute("width"))*t,r=Number(e.getAttribute("height"))*t;if(!(n>0&&r>0&&n<=16384&&r<=16384&&n*r<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var oe=class{notice=document.createElement("div");promote;section;mount(t){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",t?(this.promote=document.createElement("button"),this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=t,this.section.prepend(this.notice,this.promote)):this.section.prepend(this.notice)}update(t,n,r,o){this.section.lang=t.lang,this.section.setAttribute("aria-label",t.title),this.notice.textContent=n,this.notice.hidden=!n,this.promote&&(this.promote.hidden=!r||r===o,this.promote.textContent=Ge[Y(t.lang)].promote)}destroy(){this.section?.remove()}};var se=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],ae=["January","February","March","April","May","June","July","August","September","October","November","December"];function P(e){return typeof e=="string"?e.trim():""}function xe(e){if(typeof e=="number"&&Number.isFinite(e)&&e>0)return Math.trunc(e);if(typeof e=="string"&&/^\d+$/.test(e.trim())){let t=Number.parseInt(e.trim(),10);return Number.isFinite(t)&&t>0?t:0}return 0}function ve(e){let t=P(e);if(!t||t.startsWith("0000"))return"unknown";let n=/^(\d{3,4})/.exec(t);if(!n)return"unknown";let r=Number.parseInt(n[1],10);return!Number.isFinite(r)||r<=0?"unknown":`${Math.floor(r/10)*10}s`}function We(e){let t=P(e);return t||"0000-00-00"}function ie(e){if(!e)return;let t=Array.isArray(e)?e.map(r=>[String(r.Id??r.Name??""),r]):Object.entries(e);if(t.length===0)return;let n={};for(let[r,o]of t){if(!o||typeof o!="object")continue;let a=le(o,!1),s=a.Id>0?String(a.Id):r;s&&(n[s]=a)}return Object.keys(n).length>0?n:void 0}function le(e,t=!0){let n=xe(e.Id),r=P(e.Name)||(n>0?String(n):""),o=P(e.FirstName),a=P(e.MiddleName),s=P(e.RealName)||o,i=P(e.LastNameAtBirth),l=P(e.LastNameCurrent)||i,c=P(e.LongName),p=P(e.LongNamePrivate),g=P(e.ShortName),w=P(e.BirthName),k=P(e.BirthNamePrivate),$=[s||o,l||i].filter(Boolean).join(" ").trim(),y=[P(e.Prefix),o||s,a,i&&l&&i!==l?`(${i}) ${l}`:l||i,P(e.Suffix)].filter(Boolean).join(" ").trim(),L=[o||s,a,i].filter(Boolean).join(" ").trim(),N=c||y||p||$||r||"Unknown",S=p||N,m=g||$||S||N||r||"Unknown",b=w||L||m,x=k||b,C=We(e.BirthDate),d=We(e.DeathDate),u=e.DataStatus&&typeof e.DataStatus=="object"?e.DataStatus:{},h={BirthDate:u.BirthDate??(C!=="0000-00-00"?"certain":""),DeathDate:u.DeathDate??(d!=="0000-00-00"?"certain":""),...u},v=typeof e.Privacy=="number"&&Number.isFinite(e.Privacy)?e.Privacy:60,D=typeof e.IsLiving=="number"?e.IsLiving:d!=="0000-00-00"?0:1,R=P(e.marriage_date)||void 0,z=P(e.marriage_location)||void 0,M=P(e.marriage_end_date)||void 0,{Parents:T,Spouses:I,Children:E,Siblings:F,...A}=e,_={...A,Id:n,Name:r,ShortName:m,BirthName:b,BirthNamePrivate:x,LongName:N,LongNamePrivate:S,RealName:s,FirstName:o,MiddleName:a,LastNameAtBirth:i,LastNameCurrent:l,Gender:P(e.Gender),BirthDate:C,DeathDate:d,BirthDateDecade:P(e.BirthDateDecade)||ve(C),DeathDateDecade:P(e.DeathDateDecade)||ve(d),BirthLocation:P(e.BirthLocation),DeathLocation:P(e.DeathLocation),Father:xe(e.Father),Mother:xe(e.Mother),IsLiving:D,Privacy:v,DataStatus:h,...R?{marriage_date:R}:{},...z?{marriage_location:z}:{},...M?{marriage_end_date:M}:{}};if(t){let O=ie(T),ee=ie(I),W=ie(E),G=ie(F);O&&(_.Parents=O),ee&&(_.Spouses=ee),W&&(_.Children=W),G&&(_.Siblings=G)}return _}function ce(e,t){return e?{...e,...t,Id:t.Id||e.Id,Name:t.Name||e.Name,ShortName:t.ShortName||e.ShortName,BirthName:t.BirthName||e.BirthName,BirthNamePrivate:t.BirthNamePrivate||e.BirthNamePrivate,LongName:t.LongName||e.LongName,LongNamePrivate:t.LongNamePrivate||e.LongNamePrivate,FirstName:t.FirstName||e.FirstName,MiddleName:t.MiddleName||e.MiddleName,RealName:t.RealName||e.RealName,LastNameAtBirth:t.LastNameAtBirth||e.LastNameAtBirth,LastNameCurrent:t.LastNameCurrent||e.LastNameCurrent,Gender:t.Gender||e.Gender,DataStatus:{...e.DataStatus,...t.DataStatus,BirthDate:t.BirthDate==="0000-00-00"?e.DataStatus.BirthDate:t.DataStatus.BirthDate,DeathDate:t.DeathDate==="0000-00-00"?e.DataStatus.DeathDate:t.DataStatus.DeathDate},BirthDate:t.BirthDate&&t.BirthDate!=="0000-00-00"?t.BirthDate:e.BirthDate,DeathDate:t.DeathDate&&t.DeathDate!=="0000-00-00"?t.DeathDate:e.DeathDate,BirthDateDecade:t.BirthDateDecade!=="unknown"?t.BirthDateDecade:e.BirthDateDecade,DeathDateDecade:t.DeathDateDecade!=="unknown"?t.DeathDateDecade:e.DeathDateDecade,BirthLocation:t.BirthLocation||e.BirthLocation,DeathLocation:t.DeathLocation||e.DeathLocation,Father:t.Father||e.Father,Mother:t.Mother||e.Mother,Photo:t.Photo??e.Photo,PhotoData:t.PhotoData??e.PhotoData,Parents:t.Parents?{...e.Parents,...t.Parents}:e.Parents,Spouses:t.Spouses?{...e.Spouses,...t.Spouses}:e.Spouses,Children:t.Children?{...e.Children,...t.Children}:e.Children,Siblings:t.Siblings?{...e.Siblings,...t.Siblings}:e.Siblings}:t}function Se(e,t,n={}){if(!e)return n.returnUnknown??"[unknown]";let r=P(e[t]),o=`${t}Decade`,a=P(e[o]),s=n.returnUnknown??"[unknown]";if(!r||r==="0000-00-00")return a&&a!=="unknown"?a:s;let i=r.split("-"),l=Number.parseInt(i[0]??"0",10),c=Number.parseInt(i[1]??"0",10),p=Number.parseInt(i[2]??"0",10);if(!Number.isFinite(l)||l<=0)return a&&a!=="unknown"?a:s;let g=n.formatString??"D MMM YYYY",w=Number.isFinite(c)&&c>=1&&c<=12,k=w&&Number.isFinite(p)&&p>=1&&p<=31,f;if(g==="YYYY")f=String(l);else if(g==="YYYY-MM-DD"){let $=w?String(c).padStart(2,"0"):"00",y=k?String(p).padStart(2,"0"):"00";f=`${String(l).padStart(4,"0")}-${$}-${y}`}else g==="MMMM D, YYYY"?k?f=`${ae[c-1]} ${p}, ${l}`:w?f=`${ae[c-1]} ${l}`:f=String(l):g==="MMM D, YYYY"?k?f=`${se[c-1]} ${p}, ${l}`:w?f=`${se[c-1]} ${l}`:f=String(l):g==="D MMMM YYYY"?k?f=`${p} ${ae[c-1]} ${l}`:w?f=`${ae[c-1]} ${l}`:f=String(l):k?f=`${p} ${se[c-1]} ${l}`:w?f=`${se[c-1]} ${l}`:f=String(l);if(n.withCertainty!==!1){let $=e.DataStatus?.[t],y=yt($,n.statusFormat??"abbreviations");if(y)return`${y} ${f}`}return f}function yt(e,t){switch(e){case"before":return t==="symbols"?"<":t==="words"?"before":"bef.";case"after":return t==="symbols"?">":t==="words"?"after":"aft.";case"guess":return t==="symbols"?"~":t==="words"?"about":"abt.";default:return""}}function Ee(e,t={}){if(!e)return"Unknown";let n=[],r=P(e.Prefix),o=P(e.FirstName)||P(e.RealName),a=P(e.MiddleName),s=t.noNicknames?"":P(e.Nicknames),i=P(e.LastNameAtBirth),l=P(e.LastNameCurrent),c=P(e.Suffix);return r&&n.push(r),o&&n.push(o),a&&n.push(a),s&&n.push(`"${s}"`),i&&l&&i!==l?n.push(`(${i}) ${l}`):(l||i)&&n.push(l||i),c&&n.push(c),n.join(" ").trim()||P(e.LongNamePrivate)||P(e.LongName)||P(e.ShortName)||P(e.Name)||"Unknown"}var V=class extends Error{constructor(t){super(t),this.name="ViewError"}},ue=class{close(){}},Z=class{_data;constructor(t){this._data=t}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function de(e){return e==null?[]:Array.isArray(e)?e.flatMap(t=>String(t).split(",")).map(t=>t.trim()).filter(Boolean):String(e).split(",").map(t=>t.trim()).filter(Boolean)}function B(e){if(e?.aborted)throw new DOMException("Aborted","AbortError")}var me=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(t,n={}){this.ctx=t,this.callbacks=n,this.mediaCache=Fe(t),this.WikiTreeAPI={Person:Z,getPerson:(r,o,a,s)=>this.getPerson(r,o,a,s),getPeople:(r,o,a,s)=>this.getPeople(r,o,a,s),getAncestors:(r,o,a,s)=>this.getAncestors(r,o,a,s),getRelatives:(r,o,a,s)=>this.getRelatives(r,o,a,s),postToAPI:(r,o)=>this.postToAPI(r,o),cookie:(r,o)=>this.cookie(r,o)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:r=>this.callbacks.onStatus?.("notice",r),showWarning:r=>this.callbacks.onStatus?.("warning",r),showError:r=>this.callbacks.onStatus?.("error",r),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:r=>{this.infoPanelHtml=r,this.callbacks.onInfoPanel?.(r,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:r=>{let o=this.resolveToOaksId(r);o&&(this.ctx.setRootPerson(o),this.callbacks.onNavigatePerson?.(o))},selectPerson:r=>{let o=this.resolveToOaksId(r);o&&(this.ctx.selectPerson(o),this.callbacks.onSelectPerson?.(o))}}}resolveToOaksId(t){if(t==null)return null;let n=String(t).trim();if(!n)return null;if(this.peopleByOaksId.has(n))return n;if(/^\d+$/.test(n)){let r=Number.parseInt(n,10),o=this.numericIdToOaksId.get(r);if(o)return o}return n}resolveToNumericId(t){if(t==null)return null;let n=String(t).trim();if(!n)return null;let r=this.oaksIdToNumericId.get(n);if(r!==void 0)return r;if(/^\d+$/.test(n)){let o=Number.parseInt(n,10);if(this.peopleByNumericId.has(o))return o}return null}getCachedPerson(t){let n=String(t).trim();if(n){if(this.peopleByOaksId.has(n))return this.peopleByOaksId.get(n);if(/^\d+$/.test(n))return this.peopleByNumericId.get(Number.parseInt(n,10))}}async getPhotoBlobUrl(t,n=128,r=128){let o=typeof t=="object"?t:this.getCachedPerson(t);if(!o)return null;let a=this.mediaIndex.get(o.Name)??(typeof o.Photo=="string"&&o.Photo?o.Photo:void 0);return a?this.mediaCache.get(a,{maxWidth:n,maxHeight:r}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(t=globalThis){this.installedTarget&&this.uninstallGlobals();let n={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:ue,ViewError:V,wtDate:Se,wtCompleteName:Ee},r={};for(let o of Object.keys(n))r[o]=t[o],t[o]=n[o];this.savedGlobals=r,this.installedTarget=t}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[t,n]of Object.entries(this.savedGlobals))n===void 0?delete this.installedTarget[t]:this.installedTarget[t]=n;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(t,n,r){B(n);let o=this.oaksIdToNumericId.get(t);if(o!==void 0)return String(o);let a=await this.ctx.getPeople({ids:[t],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n});B(n),r?.observe(a,this.ctx.init?.sourceInfo),this.ingestData(a.data);let s=this.oaksIdToNumericId.get(t);return s!==void 0?String(s):t}ingestData(t){if(!t)return[];if(t.mediaIndex)for(let[r,o]of Object.entries(t.mediaIndex))r&&o&&this.mediaIndex.set(r,o);let n=[];for(let r of t.people??[]){let o=le(r,!0),a=this.storePerson(o);n.push(a);for(let s of[o.Parents,o.Spouses,o.Children,o.Siblings])if(s)for(let i of Object.values(s))this.storePerson(i)}return n}storePerson(t){let n=(t.Id>0?this.peopleByNumericId.get(t.Id):void 0)??(t.Name?this.peopleByOaksId.get(t.Name):void 0),r=ce(n,t);return r.Id>0&&(this.peopleByNumericId.set(r.Id,r),r.Name&&(this.numericIdToOaksId.set(r.Id,r.Name),this.oaksIdToNumericId.set(r.Name,r.Id))),r.Name&&this.peopleByOaksId.set(r.Name,r),r}async getPerson(t,n,r,o,a){B(a);let s=this.resolveToOaksId(n);if(!s)return null;let i=await this.ctx.getPeople({ids:[s],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:a});B(a),this.ingestData(i.data);let l=this.getCachedPerson(n)??this.getCachedPerson(s);return l?new Z(l):null}async getScopedPeople(t,n,r,o={}){let a=o.scope??new H,[,s,i]=await this.getPeople(t,n,r,{...o,scope:a});return{people:i,byKey:s,scope:a}}async getPeople(t,n,r,o={}){let{signal:a}=o;B(a);let s=de(n);if(s.length===0)return["",{},{}];let i=s.map(m=>({rawKey:m,oaksId:this.resolveToOaksId(m)??m})),l=typeof o.ancestors=="number"&&o.ancestors>0?Math.trunc(o.ancestors):0,c=typeof o.descendants=="number"&&o.descendants>0?Math.trunc(o.descendants):0,p=typeof o.nuclear=="number"&&o.nuclear>0?Math.trunc(o.nuclear):0,g=typeof o.limit=="number"&&o.limit>0?Math.trunc(o.limit):1e3,w=new Map,k=m=>{for(let b of m){let x=b.Id>0?String(b.Id):b.Name;if(!x)continue;let C=w.get(x);w.set(x,ce(C,b))}},f=[];if(l>0)for(let{oaksId:m}of i)f.push(this.ctx.getAncestors({personId:m,generations:l},{signal:a}).then(b=>{B(a),o.scope?.observe(b,this.ctx.init?.sourceInfo);let x=this.ingestData(b.data);k(x)}));if(c>0)for(let{oaksId:m}of i)f.push(this.ctx.getDescendants({personId:m,generations:c},{signal:a}).then(b=>{B(a),o.scope?.observe(b,this.ctx.init?.sourceInfo);let x=this.ingestData(b.data);k(x)}));if(p>0||l===0&&c===0){let m=[...new Set(i.map(b=>b.oaksId))];f.push(this.ctx.getPeople({ids:m,depth:p,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:a}).then(b=>{B(a),o.scope?.observe(b,this.ctx.init?.sourceInfo);let x=this.ingestData(b.data);k(x)}))}await Promise.all(f),B(a),o.scope&&w.size>g&&(o.scope.clipped=!0);let $=new Set(i.map(m=>m.oaksId)),y=[...w].sort(([,m],[,b])=>Number($.has(b.Name))-Number($.has(m.Name))),L={},N=0;for(let[m,b]of y){if(N>=g)break;L[m]=b,N++}let S={};for(let{rawKey:m,oaksId:b}of i){let x=this.getCachedPerson(m)??this.getCachedPerson(b);x&&w.has(x.Id?String(x.Id):x.Name)?S[m]={Id:x.Id,Name:x.Name,status:""}:S[m]={status:"Not found"}}return["",S,L]}async getAncestors(t,n,r=5,o,a){B(a);let s=this.resolveToOaksId(n);if(!s)return[];let i=await this.ctx.getAncestors({personId:s,generations:Math.max(0,Math.trunc(r))},{signal:a});return B(a),this.ingestData(i.data)}async getRelatives(t,n,r,o={}){let{signal:a}=o;B(a);let s=de(n);if(s.length===0)return[];let i=s.map(g=>this.resolveToOaksId(g)??g),l=o.getParents!==void 0||o.getChildren!==void 0||o.getSiblings!==void 0||o.getSpouses!==void 0,c=await this.ctx.getPeople({ids:i,depth:0,includeParents:l?!!o.getParents:!0,includeChildren:l?!!o.getChildren:!0,includeSiblings:l?!!o.getSiblings:!0,includeSpouses:l?!!o.getSpouses:!0},{signal:a});B(a),this.ingestData(c.data);let p=[];for(let g=0;g<s.length;g++){let w=this.getCachedPerson(s[g])??this.getCachedPerson(i[g]);w&&p.push({key:s[g],person:w})}return p}async postToAPI(t,n){B(n);let r=t.appId??"OAKS",o=t.action;switch(o){case"getPerson":case"getProfile":{let a=t.key??de(t.keys)[0];if(a==null)return[{status:"Missing key"}];let s=await this.getPerson(r,a,t.fields,void 0,n);return B(n),s?[{status:"",user_name:s.getName(),person:s._data,profile:s._data}]:[{status:"Not found",user_name:String(a)}]}case"getPeople":{let[a,s,i]=await this.getPeople(r,t.keys??(t.key!=null?[t.key]:[]),t.fields,{signal:n,ancestors:t.ancestors,descendants:t.descendants,nuclear:t.nuclear,limit:t.limit,start:t.start});return B(n),[{status:a,resultByKey:s,people:i}]}case"getAncestors":{let a=t.key??de(t.keys)[0];if(a==null)return[{status:"Missing key",ancestors:[]}];let s=await this.getAncestors(r,a,t.depth??5,t.fields,n);return B(n),[{status:"",ancestors:s}]}case"getRelatives":{let a=await this.getRelatives(r,t.keys??(t.key!=null?[t.key]:[]),t.fields,{signal:n,getParents:!!t.getParents,getChildren:!!t.getChildren,getSiblings:!!t.getSiblings,getSpouses:!!t.getSpouses});return B(n),[{status:"",items:a}]}default:throw new V(`WikiTree API action "${o}" is not available in offline OAKS mode.`)}}cookie(t,n){return t===void 0?Object.fromEntries(this.cookieJar.entries()):n===void 0?this.cookieJar.get(t)??null:n===null?(this.cookieJar.delete(t),null):(this.cookieJar.set(t,String(n)),String(n))}};function Ce(e,t){return new me(e,t)}function X(e){let t=e?.BirthDate;if(!t||t.startsWith("0000"))return Number.MAX_SAFE_INTEGER;let n=Number.parseInt(t,10);return Number.isFinite(n)&&n>0?n:Number.MAX_SAFE_INTEGER}function J(e){let t=X(e),n=t!==Number.MAX_SAFE_INTEGER?String(t):"",r=e?.DeathDate,o=r&&!r.startsWith("0000")?Number.parseInt(r,10):NaN,a=Number.isFinite(o)&&o>0?String(o):"";return n&&a?`${n}\u2013${a}`:n?`${n}\u2013`:a?`\u2013${a}`:""}function j(e,t){let n=e.get(String(t));return n?.ShortName||n?.LongNamePrivate||n?.Name||`Profile ${t}`}function Ye(e){let t=e?.marriage_date;return t&&t!=="0000-00-00"?t:"9999"}function fe(e){if(!e?.Spouses)return[];let t=[];for(let[n,r]of Object.entries(e.Spouses)){let o=r?.Id!=null&&r.Id>0?r.Id:n;o==null||String(o)===String(e.Id)||t.push({id:String(o),person:typeof r=="object"?r:null})}return t.sort((n,r)=>Ye(n.person).localeCompare(Ye(r.person)))}function xt(e,t){return[...e.values()].filter(n=>String(n.Id)!==t&&(String(n.Father||"")===t||String(n.Mother||"")===t)).sort((n,r)=>X(n)-X(r)||j(e,String(n.Id)).localeCompare(j(e,String(r.Id)),void 0,{sensitivity:"base"}))}function vt(e,t,n){let r=new Map;for(let{id:a,person:s}of fe(t)){let i=e.get(a)??s;i&&r.set(a,i)}let o=String(t.Id);for(let a of n){if(String(a.Father||"")!==o&&String(a.Mother||"")!==o)continue;let s=String(a.Father||"")===o?String(a.Mother||""):String(a.Father||"");if(s&&s!=="0"&&s!==o&&!r.has(s)){let i=e.get(s);i&&r.set(s,i)}}return[...r.values()]}function St(e,t,n,r){let o=String(t.Id),a=new Map(fe(t).map(l=>[l.id,e.get(l.id)??l.person])),s=n.filter(l=>String(l.Father||"")===o||String(l.Mother||"")===o);for(let l of s){let c=String(l.Father||"")===o?String(l.Mother||""):String(l.Father||"");c&&c!=="0"&&!a.has(c)&&a.set(c,e.get(c)??null)}return s.some(l=>{let c=String(l.Father||"")===o?String(l.Mother||""):String(l.Father||"");return!c||c==="0"})&&a.set("",null),[...a].map(([l,c])=>({spouseId:l,spouse:c,children:s.filter(p=>{if(!r.has(String(p.Id)))return!1;let g=String(p.Father||"")===o?String(p.Mother||""):String(p.Father||"");return l===(g&&g!=="0"?g:"")})}))}function Ne(e,t,n,r){let o=[],a=new Set([t]),s=e.get(t),i=s?[s]:[];for(;i.length&&o.length<n&&(o.push(i),!(o.length>=n));){let m=[];for(let b of i)for(let x of xt(e,String(b.Id))){let C=String(x.Id);a.has(C)||(a.add(C),m.push(x))}m.sort((b,x)=>X(b)-X(x)||j(e,String(b.Id)).localeCompare(j(e,String(x.Id)),void 0,{sensitivity:"base"})),i=m}let l=o.map((m,b)=>[b+1,m]),c=[],p=new Map,g=new Map,w=new Map,k=1;for(let[m,b]of l){c.push({type:"generation",generationNumber:m,people:b});let x=[],C=l[m]?.[1]??[];for(let d of b){let u=String(d.Id);p.set(u,k),x.push({person:d,isSpouse:!1,row:k++});for(let h of vt(e,d,C))x.push({person:h,isSpouse:!0,row:k}),w.set(`${d.Id}|${h.Id}`,k),k++}if(g.set(m,x),m<l.length){let d=new Set(C.map(u=>String(u.Id)));for(let u of b)for(let h of St(e,u,C,d).filter(v=>v.children.length>0))c.push({type:"family",generationNumber:m,person:u,spouseId:h.spouseId,spouse:(h.spouseId?e.get(h.spouseId):null)??h.spouse,children:h.children})}}let f=new Map,$=new Map,y=new Map,L=new Map;c.forEach((m,b)=>{m.type==="generation"&&L.set(m.generationNumber,b)});let N=(m,b,...x)=>{let C=`${m},${b}`,d=f.get(C);d||(d={col:m,row:b,sides:new Set},f.set(C,d));for(let u of x)d.sides.add(u)},S=(m,b,x)=>{let C=`${m},${b}`,d=f.get(C);d||(d={col:m,row:b,sides:new Set},f.set(C,d)),d.kind=x.kind,d.personId=x.personId,d.label=x.label};return c.forEach((m,b)=>{if(m.type!=="family")return;let x=String(m.person.Id),C=p.get(x),d=L.get(m.generationNumber+1);if(C==null||d==null)return;let u=m.children.map(E=>p.get(String(E.Id))).filter(E=>E!=null);if(u.length===0)return;let h=Math.max(...u),v=L.get(m.generationNumber)??0;for(let E=v+1;E<b;E++)N(E,C,"bottom");let D=w.get(`${m.person.Id}|${m.spouseId}`),R=g.get(m.generationNumber+1)??[],z=Math.max(h,R.length?R[R.length-1].row:h);for(let E=C;E<=z;E++)N(b,E,"right");let M=j(e,x),T=m.spouse?.ShortName||r.unknownSpouse;S(b,C,{kind:"parent",personId:x,label:`${M} & ${T}`}),D!=null&&S(b,D,{kind:"spouse",label:`${m.spouse?.ShortName||r.spouseLabel}`});let I=$.get(x);I||(I={keys:new Set,personIds:new Set},$.set(x,I));for(let E=C;E<=h;E++)I.keys.add(`${b},${E}`);for(let E=v+1;E<b;E++)I.keys.add(`${E},${C}`);for(let E=0;E<m.children.length;E++){let F=m.children[E],A=p.get(String(F.Id));if(A==null)continue;let _=new Set;for(let O=v+1;O<b;O++)_.add(`${O},${C}`);for(let O=C;O<=A;O++)_.add(`${b},${O}`);for(let O=b;O<d;O++)I.keys.add(`${O},${A}`),_.add(`${O},${A}`),N(O,A,"bottom");I.personIds.add(String(F.Id)),y.set(String(F.Id),{parentId:x,keys:_}),S(b,A,{kind:"child",label:`${j(e,String(F.Id))}`})}}),{rootId:t,generations:l,columns:c,rowCount:Math.max(0,k-1),rowsByGeneration:g,connectors:f,highlights:$,parentLinks:y,generationColumnIndex:L}}function Et(e,t,n){let r=n.theme==="dark",o=n.backgroundColor??(r?"#0f172a":"#ffffff"),a=r?"#1e293b":"#f8fafc",s=r?"#1e293b":"#f1f5f9",i=r?"#475569":"#334155",l=r?"#334155":"#cbd5e1",c=r?"#e2e8f0":"#0f172a",p=r?"#f1f5f9":"#0f172a",g=r?"#94a3b8":"#475569",w=r?"#60a5fa":"#2563eb",k=r?"#f472b6":"#db2777",f=n.compact?22:26,$=28,y=36,L=16,N=24,S=e.columns.map(M=>{if(M.type==="family")return N;let T=e.rowsByGeneration.get(M.generationNumber)??[],I=12;for(let E of T){let F=j(t,String(E.person.Id)),A=n.showYears?J(E.person):"",_=F.length+(A?A.length+3:0)+(E.isSpouse?3:0);_>I&&(I=_)}return Math.min(380,Math.max(145,Math.round(I*7.2+36)))}),m=[],b=L;for(let M of S)m.push(b),b+=M;let x=Math.max(400,b+L),C=L+y,d=C+$,u=Math.max(160,d+e.rowCount*f+L),h=j(t,e.rootId),v=n.title||`${n.messages.title} \u2014 ${h}`,D=n.messages.statusSummary(e.generations.length,t.size),R=[];e.columns.forEach((M,T)=>{if(M.type!=="generation")return;let I=m[T],E=S[T];R.push(`<clipPath id="lm-col-${T}"><rect x="${I+2}" y="${C}" width="${Math.max(10,E-6)}" height="${u-C}"/></clipPath>`)});let z=[`<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="${u}" viewBox="0 0 ${x} ${u}">`,`<defs>${R.join("")}</defs>`,`<rect width="100%" height="100%" fill="${o}"/>`,`<text x="${L}" y="${L+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="14" font-weight="700" fill="${p}">${K(v)}</text>`,`<text x="${x-L}" y="${L+18}" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" fill="${g}">${K(D)}</text>`];e.columns.forEach((M,T)=>{let I=m[T],E=S[T];z.push(`<rect x="${I}" y="${C}" width="${E}" height="${$}" fill="${s}" stroke="${l}" stroke-width="1"/>`),M.type==="generation"&&z.push(`<text x="${I+8}" y="${C+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="600" fill="${g}">${K(n.messages.generationHeader(M.generationNumber))}</text>`)}),e.columns.forEach((M,T)=>{if(M.type!=="generation")return;let I=m[T],E=S[T],F=e.rowsByGeneration.get(M.generationNumber)??[];for(let A of F){let _=d+(A.row-1)*f,O=String(A.person.Id)===e.rootId&&!A.isSpouse,ee=O?r?"#1e3a5f":"#eff6ff":a;z.push(`<rect x="${I}" y="${_}" width="${E}" height="${f}" fill="${ee}" stroke="${i}" stroke-width="1"/>`);let W=A.isSpouse?16:6,G=A.person.Gender,et=G==="Male"?w:G==="Female"?k:g,tt=G==="Male"?"\u2642":G==="Female"?"\u2640":"?",$e=j(t,String(A.person.Id)),Le=n.showYears?J(A.person):"",nt=Le?`${$e} (${Le})`:$e;z.push(`<g clip-path="url(#lm-col-${T})"><text x="${I+W}" y="${_+f/2+4}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${et}">${tt}</text><text x="${I+W+15}" y="${_+f/2+4}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="${O?"700":"400"}" fill="${p}">${K(nt)}</text></g>`)}});for(let M of e.connectors.values()){let T=m[M.col],I=S[M.col];if(T==null||I==null)continue;let E=d+(M.row-1)*f;z.push(`<rect x="${T}" y="${E}" width="${I}" height="${f}" fill="none" stroke="${l}" stroke-width="0.75"/>`),M.sides.has("right")&&z.push(`<line x1="${T+I}" y1="${E}" x2="${T+I}" y2="${E+f}" stroke="${c}" stroke-width="1.5"/>`),M.sides.has("bottom")&&z.push(`<line x1="${T}" y1="${E+f}" x2="${T+I}" y2="${E+f}" stroke="${c}" stroke-width="1.5"/>`);let F=T+I/2,A=E+f/2;M.kind==="parent"?z.push(`<polygon aria-label="${K(M.label??"")}" points="${F},${A-4.5} ${F+4.5},${A} ${F},${A+4.5} ${F-4.5},${A}" fill="${c}"/>`):M.kind==="spouse"?z.push(`<circle cx="${F}" cy="${A}" r="4.2" fill="${c}"/>`):M.kind==="child"&&z.push(`<text x="${F}" y="${A+4}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="11" fill="${c}">\u2605</text>`)}return z.push("</svg>"),z.join("")}async function qe(e,t,n){let r=t==="print-html"?"light":e.theme,o=typeof n?.backgroundColor=="string"?n.backgroundColor:t==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#ffffff",a=Et(e.layout,e.people,{theme:r,showYears:e.showYears,compact:e.compact,messages:e.messages,title:typeof n?.title=="string"?n.title:void 0,backgroundColor:o}),s=He(a,e.notice),i=(e.rootOaksId||"lineage-matrix").replace(/[^a-zA-Z0-9_-]+/g,"_");if(t==="svg")return{mimeType:"image/svg+xml",data:s,filename:`${i}-lineage-matrix.svg`};if(t==="png"){let c=new DOMParser().parseFromString(s,"image/svg+xml").documentElement,p=typeof n?.scale=="number"&&Number.isFinite(n.scale)&&n.scale>0?n.scale:2;return Ke(c,p),{mimeType:"image/png",data:await Oe(c,{scale:p,backgroundColor:o,inlineBlobImages:!1}),filename:`${i}-lineage-matrix.png`}}if(t==="print-html"){let l=e.rootNumericId?j(e.people,e.rootNumericId):e.messages.title;return{mimeType:"text/html",data:`<!DOCTYPE html>
<html lang="${e.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${De(`${e.messages.title} \u2014 ${l}`)}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; }
  </style>
</head>
<body>
  ${s}
</body>
</html>`,filename:`${i}-lineage-matrix.html`}}throw new Error(`Unsupported export format: ${t}`)}var Ct={lang:"en",title:"Lineage Matrix",loading:"Loading family matrix\u2026",loadingGenerations:e=>`Loading ${e} generations\u2026`,statusSummary:(e,t)=>`${e} ${e===1?"generation":"generations"} \xB7 ${t} ${t===1?"person":"people"}`,emptyNoRoot:"Select a person to display their Lineage Matrix.",emptyLoadError:e=>`Unable to load family data for profile ${e}.`,warningSpouses:"Some spouse profiles could not be loaded.",noDescendantsHint:"No descendants recorded for this person.",jumpToFather:e=>`\u2191 Father: ${e}`,jumpToMother:e=>`\u2191 Mother: ${e}`,makeRootTitle:"Make this person the starting point",focusPersonTitle:"Set as root person",unknownSpouse:"an unknown co-parent",spouseLabel:"Spouse",genderMale:"Male",genderFemale:"Female",genderUnknown:"Gender not specified",legendParent:"Parent",legendSpouse:"Spouse",legendChild:"Child",zoomIn:"Zoom in",zoomOut:"Zoom out",zoomFit:"Fit to view",zoomReset:"Reset zoom",generationHeader:e=>`Gen ${e}`,settingsGenerations:"Generations",settingsGenerationsDesc:"Number of descendant generations to include in the matrix (2\u201310).",settingsShowYears:"Show life years",settingsShowYearsDesc:"Display compact birth\u2013death years next to each person.",settingsCompact:"Compact rows",settingsCompactDesc:"Use denser row height for large multi-generation trees."},Nt={lang:"pl",title:"Macierz potomk\xF3w",loading:"Wczytywanie macierzy rodziny\u2026",loadingGenerations:e=>`Wczytywanie ${e} pokole\u0144\u2026`,statusSummary:(e,t)=>`${e} ${we(e,"pokolenie","pokolenia","pokole\u0144")} \xB7 ${t} ${we(t,"osoba","osoby","os\xF3b")}`,emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 macierz potomk\xF3w.",emptyLoadError:e=>`Nie uda\u0142o si\u0119 wczyta\u0107 danych rodziny dla profilu ${e}.`,warningSpouses:"Nie uda\u0142o si\u0119 wczyta\u0107 cz\u0119\u015Bci profili ma\u0142\u017Conk\xF3w.",noDescendantsHint:"Brak zapisanych potomk\xF3w dla tej osoby.",jumpToFather:e=>`\u2191 Ojciec: ${e}`,jumpToMother:e=>`\u2191 Matka: ${e}`,makeRootTitle:"Ustaw t\u0119 osob\u0119 jako punkt pocz\u0105tkowy",focusPersonTitle:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",unknownSpouse:"nieznany drugi rodzic",spouseLabel:"Ma\u0142\u017Conek",genderMale:"M\u0119\u017Cczyzna",genderFemale:"Kobieta",genderUnknown:"Nieznana p\u0142e\u0107",legendParent:"Rodzic",legendSpouse:"Ma\u0142\u017Conek",legendChild:"Dziecko",zoomIn:"Powi\u0119ksz",zoomOut:"Pomniejsz",zoomFit:"Dopasuj widok",zoomReset:"Resetuj powi\u0119kszenie",generationHeader:e=>`Pok. ${e}`,settingsGenerations:"Liczba pokole\u0144",settingsGenerationsDesc:"Liczba pokole\u0144 potomk\xF3w w macierzy (2\u201310).",settingsShowYears:"Poka\u017C lata \u017Cycia",settingsShowYearsDesc:"Wy\u015Bwietla lata urodzenia i \u015Bmierci obok nazwiska.",settingsCompact:"Tryb kompaktowy",settingsCompactDesc:"Mniejsza wysoko\u015B\u0107 wierszy dla rozbudowanych drzew."},Pt={bg:{lang:"bg",title:"\u041C\u0430\u0442\u0440\u0438\u0446\u0430 \u043D\u0430 \u043F\u043E\u0442\u043E\u043C\u0446\u0438\u0442\u0435",loading:"\u0417\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u0441\u0435\u043C\u0435\u0439\u043D\u0430\u0442\u0430 \u043C\u0430\u0442\u0440\u0438\u0446\u0430\u2026",loadingGenerations:e=>`\u0417\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 ${e} \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F\u2026`,statusSummary:(e,t)=>`${e} ${e===1?"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435":"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F"} \xB7 ${t} ${t===1?"\u0447\u043E\u0432\u0435\u043A":"\u0434\u0443\u0448\u0438"}`,emptyNoRoot:"\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u043B\u0438\u0446\u0435, \u0437\u0430 \u0434\u0430 \u0432\u0438\u0434\u0438\u0442\u0435 \u043C\u0430\u0442\u0440\u0438\u0446\u0430\u0442\u0430 \u043D\u0430 \u043F\u043E\u0442\u043E\u043C\u0446\u0438\u0442\u0435.",emptyLoadError:e=>`\u041D\u0435\u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u0441\u0435\u043C\u0435\u0439\u043D\u0438\u0442\u0435 \u0434\u0430\u043D\u043D\u0438 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B ${e}.`,warningSpouses:"\u041D\u044F\u043A\u043E\u0438 \u043F\u0440\u043E\u0444\u0438\u043B\u0438 \u043D\u0430 \u0441\u044A\u043F\u0440\u0443\u0437\u0438 \u043D\u0435 \u043C\u043E\u0436\u0430\u0445\u0430 \u0434\u0430 \u0431\u044A\u0434\u0430\u0442 \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438.",noDescendantsHint:"\u041D\u044F\u043C\u0430 \u0437\u0430\u043F\u0438\u0441\u0430\u043D\u0438 \u043F\u043E\u0442\u043E\u043C\u0446\u0438 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435.",jumpToFather:e=>`\u2191 \u0411\u0430\u0449\u0430: ${e}`,jumpToMother:e=>`\u2191 \u041C\u0430\u0439\u043A\u0430: ${e}`,makeRootTitle:"\u0417\u0430\u0434\u0430\u0439 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435 \u043A\u0430\u0442\u043E \u043D\u0430\u0447\u0430\u043B\u043D\u0430 \u0442\u043E\u0447\u043A\u0430",focusPersonTitle:"\u0417\u0430\u0434\u0430\u0439 \u043A\u0430\u0442\u043E \u043E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435",unknownSpouse:"\u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u0435\u043D \u0432\u0442\u043E\u0440\u0438 \u0440\u043E\u0434\u0438\u0442\u0435\u043B",spouseLabel:"\u0421\u044A\u043F\u0440\u0443\u0433/\u0430",genderMale:"\u041C\u044A\u0436",genderFemale:"\u0416\u0435\u043D\u0430",genderUnknown:"\u041D\u0435\u043F\u043E\u0441\u043E\u0447\u0435\u043D \u043F\u043E\u043B",legendParent:"\u0420\u043E\u0434\u0438\u0442\u0435\u043B",legendSpouse:"\u0421\u044A\u043F\u0440\u0443\u0433/\u0430",legendChild:"\u0414\u0435\u0442\u0435",zoomIn:"\u0423\u0432\u0435\u043B\u0438\u0447\u0438",zoomOut:"\u041D\u0430\u043C\u0430\u043B\u0438",zoomFit:"\u041F\u043E\u043C\u0435\u0441\u0442\u0438 \u0432 \u0438\u0437\u0433\u043B\u0435\u0434\u0430",zoomReset:"\u041D\u0443\u043B\u0438\u0440\u0430\u0439 \u043C\u0430\u0449\u0430\u0431\u0430",generationHeader:e=>`\u041F\u043E\u043A. ${e}`,settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",settingsGenerationsDesc:"\u0411\u0440\u043E\u0439 \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F \u043F\u043E\u0442\u043E\u043C\u0446\u0438, \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0438 \u0432 \u043C\u0430\u0442\u0440\u0438\u0446\u0430\u0442\u0430 (2\u201310).",settingsShowYears:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0433\u043E\u0434\u0438\u043D\u0438\u0442\u0435 \u043D\u0430 \u0436\u0438\u0432\u043E\u0442",settingsShowYearsDesc:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430 \u043A\u043E\u043C\u043F\u0430\u043A\u0442\u043D\u043E \u0433\u043E\u0434\u0438\u043D\u0438\u0442\u0435 \u043D\u0430 \u0440\u0430\u0436\u0434\u0430\u043D\u0435 \u0438 \u0441\u043C\u044A\u0440\u0442 \u0434\u043E \u0432\u0441\u044F\u043A\u043E \u043B\u0438\u0446\u0435.",settingsCompact:"\u041A\u043E\u043C\u043F\u0430\u043A\u0442\u043D\u0438 \u0440\u0435\u0434\u043E\u0432\u0435",settingsCompactDesc:"\u0418\u0437\u043F\u043E\u043B\u0437\u0432\u0430 \u043F\u043E-\u043C\u0430\u043B\u043A\u0430 \u0432\u0438\u0441\u043E\u0447\u0438\u043D\u0430 \u043D\u0430 \u0440\u0435\u0434\u043E\u0432\u0435\u0442\u0435 \u0437\u0430 \u0433\u043E\u043B\u0435\u043C\u0438 \u0440\u043E\u0434\u043E\u0441\u043B\u043E\u0432\u0438\u044F."},cs:{lang:"cs",title:"Matice potomk\u016F",loading:"Na\u010D\xEDt\xE1n\xED rodinn\xE9 matice\u2026",loadingGenerations:e=>`Na\u010D\xEDt\xE1n\xED ${e} generac\xED\u2026`,statusSummary:(e,t)=>`${e} ${ye(e,"generace","generace","generac\xED")} \xB7 ${t} ${ye(t,"osoba","osoby","osob")}`,emptyNoRoot:"Vyberte osobu pro zobrazen\xED matice potomk\u016F.",emptyLoadError:e=>`Nepoda\u0159ilo se na\u010D\xEDst rodinn\xE1 data pro profil ${e}.`,warningSpouses:"N\u011Bkter\xE9 profily man\u017Eel\u016F se nepoda\u0159ilo na\u010D\xEDst.",noDescendantsHint:"Pro tuto osobu nejsou zaznamen\xE1ni \u017E\xE1dn\xED potomci.",jumpToFather:e=>`\u2191 Otec: ${e}`,jumpToMother:e=>`\u2191 Matka: ${e}`,makeRootTitle:"Nastavit tuto osobu jako v\xFDchoz\xED bod",focusPersonTitle:"Nastavit jako v\xFDchoz\xED osobu",unknownSpouse:"nezn\xE1m\xFD druh\xFD rodi\u010D",spouseLabel:"Man\u017Eel/ka",genderMale:"Mu\u017E",genderFemale:"\u017Dena",genderUnknown:"Pohlav\xED neuvedeno",legendParent:"Rodi\u010D",legendSpouse:"Man\u017Eel/ka",legendChild:"D\xEDt\u011B",zoomIn:"P\u0159ibl\xED\u017Eit",zoomOut:"Odd\xE1lit",zoomFit:"P\u0159izp\u016Fsobit zobrazen\xED",zoomReset:"Obnovit p\u0159ibl\xED\u017Een\xED",generationHeader:e=>`Gen. ${e}`,settingsGenerations:"Generace",settingsGenerationsDesc:"Po\u010Det generac\xED potomk\u016F zahrnut\xFDch v matici (2\u201310).",settingsShowYears:"Zobrazit roky \u017Eivota",settingsShowYearsDesc:"Zobraz\xED stru\u010Dn\xE9 roky narozen\xED a \xFAmrt\xED vedle ka\u017Ed\xE9 osoby.",settingsCompact:"Kompaktn\xED \u0159\xE1dky",settingsCompactDesc:"Men\u0161\xED v\xFD\u0161ka \u0159\xE1dk\u016F pro rozs\xE1hl\xE9 v\xEDcegenera\u010Dn\xED stromy."},de:{lang:"de",title:"Nachkommenmatrix",loading:"Familienmatrix wird geladen\u2026",loadingGenerations:e=>`${e} Generationen werden geladen\u2026`,statusSummary:(e,t)=>`${e} ${e===1?"Generation":"Generationen"} \xB7 ${t} ${t===1?"Person":"Personen"}`,emptyNoRoot:"W\xE4hlen Sie eine Person aus, um die Nachkommenmatrix anzuzeigen.",emptyLoadError:e=>`Familiendaten f\xFCr Profil ${e} konnten nicht geladen werden.`,warningSpouses:"Einige Ehepartnerprofile konnten nicht geladen werden.",noDescendantsHint:"F\xFCr diese Person sind keine Nachkommen erfasst.",jumpToFather:e=>`\u2191 Vater: ${e}`,jumpToMother:e=>`\u2191 Mutter: ${e}`,makeRootTitle:"Diese Person als Ausgangspunkt festlegen",focusPersonTitle:"Als Ausgangsperson festlegen",unknownSpouse:"unbekannter zweiter Elternteil",spouseLabel:"Ehepartner",genderMale:"M\xE4nnlich",genderFemale:"Weiblich",genderUnknown:"Geschlecht nicht angegeben",legendParent:"Elternteil",legendSpouse:"Ehepartner",legendChild:"Kind",zoomIn:"Vergr\xF6\xDFern",zoomOut:"Verkleinern",zoomFit:"An Ansicht anpassen",zoomReset:"Zoom zur\xFCcksetzen",generationHeader:e=>`Gen. ${e}`,settingsGenerations:"Generationen",settingsGenerationsDesc:"Anzahl der Nachkommengenerationen in der Matrix (2\u201310).",settingsShowYears:"Lebensjahre anzeigen",settingsShowYearsDesc:"Zeigt kompakte Geburts- und Sterbejahre neben jeder Person an.",settingsCompact:"Kompakte Zeilen",settingsCompactDesc:"Geringere Zeilenh\xF6he f\xFCr gro\xDFe mehrgenerationale Stammb\xE4ume."},en:Ct,es:{lang:"es",title:"Matriz de linaje",loading:"Cargando matriz familiar\u2026",loadingGenerations:e=>`Cargando ${e} generaciones\u2026`,statusSummary:(e,t)=>`${e} ${e===1?"generaci\xF3n":"generaciones"} \xB7 ${t} ${t===1?"persona":"personas"}`,emptyNoRoot:"Seleccione una persona para mostrar su matriz de linaje.",emptyLoadError:e=>`No se pudieron cargar los datos familiares del perfil ${e}.`,warningSpouses:"No se pudieron cargar algunos perfiles de c\xF3nyuges.",noDescendantsHint:"No hay descendientes registrados para esta persona.",jumpToFather:e=>`\u2191 Padre: ${e}`,jumpToMother:e=>`\u2191 Madre: ${e}`,makeRootTitle:"Convertir esta persona en punto de partida",focusPersonTitle:"Establecer como persona ra\xEDz",unknownSpouse:"otro progenitor desconocido",spouseLabel:"C\xF3nyuge",genderMale:"Hombre",genderFemale:"Mujer",genderUnknown:"Sexo no especificado",legendParent:"Progenitor",legendSpouse:"C\xF3nyuge",legendChild:"Hijo/a",zoomIn:"Acercar",zoomOut:"Alejar",zoomFit:"Ajustar a la vista",zoomReset:"Restablecer zoom",generationHeader:e=>`Gen. ${e}`,settingsGenerations:"Generaciones",settingsGenerationsDesc:"N\xFAmero de generaciones de descendientes en la matriz (2\u201310).",settingsShowYears:"Mostrar a\xF1os de vida",settingsShowYearsDesc:"Muestra los a\xF1os de nacimiento y defunci\xF3n junto a cada persona.",settingsCompact:"Filas compactas",settingsCompactDesc:"Usa filas m\xE1s compactas para \xE1rboles grandes de varias generaciones."},fi:{lang:"fi",title:"Sukulinjamatriisi",loading:"Ladataan perhematriisia\u2026",loadingGenerations:e=>`Ladataan ${e} sukupolvea\u2026`,statusSummary:(e,t)=>`${e} ${e===1?"sukupolvi":"sukupolvea"} \xB7 ${t} ${t===1?"henkil\xF6":"henkil\xF6\xE4"}`,emptyNoRoot:"Valitse henkil\xF6 n\xE4hd\xE4ksesi h\xE4nen sukulinjamatriisinsa.",emptyLoadError:e=>`Perhetietojen lataaminen ep\xE4onnistui profiilille ${e}.`,warningSpouses:"Joitakin puolisoprofiileja ei voitu ladata.",noDescendantsHint:"T\xE4lle henkil\xF6lle ei ole merkitty j\xE4lkel\xE4isi\xE4.",jumpToFather:e=>`\u2191 Is\xE4: ${e}`,jumpToMother:e=>`\u2191 \xC4iti: ${e}`,makeRootTitle:"Aseta t\xE4m\xE4 henkil\xF6 aloituspisteeksi",focusPersonTitle:"Aseta p\xE4\xE4henkil\xF6ksi",unknownSpouse:"tuntematon toinen vanhempi",spouseLabel:"Puoliso",genderMale:"Mies",genderFemale:"Nainen",genderUnknown:"Sukupuoli ei tiedossa",legendParent:"Vanhempi",legendSpouse:"Puoliso",legendChild:"Lapsi",zoomIn:"L\xE4henn\xE4",zoomOut:"Loitonna",zoomFit:"Sovita n\xE4kym\xE4\xE4n",zoomReset:"Palauta zoomaus",generationHeader:e=>`Sukup. ${e}`,settingsGenerations:"Sukupolvet",settingsGenerationsDesc:"Matriisiin sis\xE4llytett\xE4vien j\xE4lkel\xE4issukupolvien m\xE4\xE4r\xE4 (2\u201310).",settingsShowYears:"N\xE4yt\xE4 elinvuodet",settingsShowYearsDesc:"N\xE4ytt\xE4\xE4 tiiviit syntym\xE4- ja kuolinvuodet jokaisen henkil\xF6n vieress\xE4.",settingsCompact:"Tiiviit rivit",settingsCompactDesc:"K\xE4ytt\xE4\xE4 matalampia rivej\xE4 suurille monisukupolvisille puille."},fr:{lang:"fr",title:"Matrice de lign\xE9e",loading:"Chargement de la matrice familiale\u2026",loadingGenerations:e=>`Chargement de ${e} g\xE9n\xE9rations\u2026`,statusSummary:(e,t)=>`${e} ${e===1?"g\xE9n\xE9ration":"g\xE9n\xE9rations"} \xB7 ${t} ${t===1?"personne":"personnes"}`,emptyNoRoot:"S\xE9lectionnez une personne pour afficher sa matrice de lign\xE9e.",emptyLoadError:e=>`Impossible de charger les donn\xE9es familiales pour le profil ${e}.`,warningSpouses:"Certains profils de conjoints n'ont pas pu \xEAtre charg\xE9s.",noDescendantsHint:"Aucun descendant enregistr\xE9 pour cette personne.",jumpToFather:e=>`\u2191 P\xE8re : ${e}`,jumpToMother:e=>`\u2191 M\xE8re : ${e}`,makeRootTitle:"D\xE9finir cette personne comme point de d\xE9part",focusPersonTitle:"D\xE9finir comme personne racine",unknownSpouse:"un autre parent inconnu",spouseLabel:"Conjoint",genderMale:"Homme",genderFemale:"Femme",genderUnknown:"Sexe non pr\xE9cis\xE9",legendParent:"Parent",legendSpouse:"Conjoint",legendChild:"Enfant",zoomIn:"Zoomer",zoomOut:"D\xE9zoomer",zoomFit:"Ajuster \xE0 la vue",zoomReset:"R\xE9initialiser le zoom",generationHeader:e=>`G\xE9n. ${e}`,settingsGenerations:"G\xE9n\xE9rations",settingsGenerationsDesc:"Nombre de g\xE9n\xE9rations de descendants \xE0 inclure dans la matrice (2\u201310).",settingsShowYears:"Afficher les ann\xE9es de vie",settingsShowYearsDesc:"Affiche les ann\xE9es de naissance et de d\xE9c\xE8s \xE0 c\xF4t\xE9 de chaque personne.",settingsCompact:"Lignes compactes",settingsCompactDesc:"R\xE9duit la hauteur des lignes pour les grands arbres."},hu:{lang:"hu",title:"Lesz\xE1rmaz\xE1si m\xE1trix",loading:"Csal\xE1di m\xE1trix bet\xF6lt\xE9se\u2026",loadingGenerations:e=>`${e} gener\xE1ci\xF3 bet\xF6lt\xE9se\u2026`,statusSummary:(e,t)=>`${e} gener\xE1ci\xF3 \xB7 ${t} szem\xE9ly`,emptyNoRoot:"V\xE1lasszon ki egy szem\xE9lyt a lesz\xE1rmaz\xE1si m\xE1trix megjelen\xEDt\xE9s\xE9hez.",emptyLoadError:e=>`Nem siker\xFClt bet\xF6lteni a csal\xE1di adatokat a(z) ${e} profilhoz.`,warningSpouses:"N\xE9h\xE1ny h\xE1zast\xE1rsi profilt nem siker\xFClt bet\xF6lteni.",noDescendantsHint:"Ehhez a szem\xE9lyhez nincsenek r\xF6gz\xEDtett lesz\xE1rmazottak.",jumpToFather:e=>`\u2191 Apa: ${e}`,jumpToMother:e=>`\u2191 Anya: ${e}`,makeRootTitle:"Legyen ez a szem\xE9ly a kiindul\xF3pont",focusPersonTitle:"Be\xE1ll\xEDt\xE1s kiindul\xF3 szem\xE9lyk\xE9nt",unknownSpouse:"ismeretlen m\xE1sik sz\xFCl\u0151",spouseLabel:"H\xE1zast\xE1rs",genderMale:"F\xE9rfi",genderFemale:"N\u0151",genderUnknown:"Nem nincs megadva",legendParent:"Sz\xFCl\u0151",legendSpouse:"H\xE1zast\xE1rs",legendChild:"Gyermek",zoomIn:"Nagy\xEDt\xE1s",zoomOut:"Kicsiny\xEDt\xE9s",zoomFit:"N\xE9zetbe illeszt\xE9s",zoomReset:"Nagy\xEDt\xE1s vissza\xE1ll\xEDt\xE1sa",generationHeader:e=>`Gen. ${e}`,settingsGenerations:"Gener\xE1ci\xF3k",settingsGenerationsDesc:"A m\xE1trixban szerepl\u0151 lesz\xE1rmazotti gener\xE1ci\xF3k sz\xE1ma (2\u201310).",settingsShowYears:"\xC9let\xE9vek megjelen\xEDt\xE9se",settingsShowYearsDesc:"A sz\xFClet\xE9si \xE9s hal\xE1loz\xE1si \xE9vek megjelen\xEDt\xE9se minden szem\xE9ly mellett.",settingsCompact:"Kompakt sorok",settingsCompactDesc:"Kisebb sormagass\xE1g a nagy, t\xF6bbgener\xE1ci\xF3s f\xE1khoz."},it:{lang:"it",title:"Matrice di discendenza",loading:"Caricamento della matrice familiare\u2026",loadingGenerations:e=>`Caricamento di ${e} generazioni\u2026`,statusSummary:(e,t)=>`${e} ${e===1?"generazione":"generazioni"} \xB7 ${t} ${t===1?"persona":"persone"}`,emptyNoRoot:"Seleziona una persona per visualizzare la matrice di discendenza.",emptyLoadError:e=>`Impossibile caricare i dati familiari per il profilo ${e}.`,warningSpouses:"Alcuni profili dei coniugi non sono stati caricati.",noDescendantsHint:"Nessun discendente registrato per questa persona.",jumpToFather:e=>`\u2191 Padre: ${e}`,jumpToMother:e=>`\u2191 Madre: ${e}`,makeRootTitle:"Imposta questa persona come punto di partenza",focusPersonTitle:"Imposta come persona radice",unknownSpouse:"un altro genitore sconosciuto",spouseLabel:"Coniuge",genderMale:"Uomo",genderFemale:"Donna",genderUnknown:"Sesso non specificato",legendParent:"Genitore",legendSpouse:"Coniuge",legendChild:"Figlio/a",zoomIn:"Ingrandisci",zoomOut:"Riduci",zoomFit:"Adatta alla vista",zoomReset:"Ripristina zoom",generationHeader:e=>`Gen. ${e}`,settingsGenerations:"Generazioni",settingsGenerationsDesc:"Numero di generazioni di discendenti da includere nella matrice (2\u201310).",settingsShowYears:"Mostra anni di vita",settingsShowYearsDesc:"Mostra gli anni di nascita e morte accanto a ciascuna persona.",settingsCompact:"Righe compatte",settingsCompactDesc:"Usa righe pi\xF9 dense per alberi grandi su pi\xF9 generazioni."},nl:{lang:"nl",title:"Afstammingsmatrix",loading:"Familiematrix laden\u2026",loadingGenerations:e=>`${e} generaties laden\u2026`,statusSummary:(e,t)=>`${e} ${e===1?"generatie":"generaties"} \xB7 ${t} ${t===1?"persoon":"personen"}`,emptyNoRoot:"Selecteer een persoon om de afstammingsmatrix weer te geven.",emptyLoadError:e=>`Kan familiegegevens voor profiel ${e} niet laden.`,warningSpouses:"Sommige partnerprofielen konden niet worden geladen.",noDescendantsHint:"Geen nakomelingen vastgelegd voor deze persoon.",jumpToFather:e=>`\u2191 Vader: ${e}`,jumpToMother:e=>`\u2191 Moeder: ${e}`,makeRootTitle:"Maak deze persoon het startpunt",focusPersonTitle:"Instellen als hoofdpersoon",unknownSpouse:"een onbekende tweede ouder",spouseLabel:"Partner",genderMale:"Man",genderFemale:"Vrouw",genderUnknown:"Geslacht niet opgegeven",legendParent:"Ouder",legendSpouse:"Partner",legendChild:"Kind",zoomIn:"Inzoomen",zoomOut:"Uitzoomen",zoomFit:"Aanpassen aan weergave",zoomReset:"Zoom opnieuw instellen",generationHeader:e=>`Gen. ${e}`,settingsGenerations:"Generaties",settingsGenerationsDesc:"Aantal generaties nakomelingen in de matrix (2\u201310).",settingsShowYears:"Levensjaren tonen",settingsShowYearsDesc:"Toont compacte geboorte- en overlijdensjaren naast elke persoon.",settingsCompact:"Compacte rijen",settingsCompactDesc:"Lagere rijhoogte voor grote stambomen met veel generaties."},pl:Nt,pt:{lang:"pt",title:"Matriz de linhagem",loading:"Carregando matriz familiar\u2026",loadingGenerations:e=>`Carregando ${e} gera\xE7\xF5es\u2026`,statusSummary:(e,t)=>`${e} ${e===1?"gera\xE7\xE3o":"gera\xE7\xF5es"} \xB7 ${t} ${t===1?"pessoa":"pessoas"}`,emptyNoRoot:"Selecione uma pessoa para exibir sua matriz de linhagem.",emptyLoadError:e=>`N\xE3o foi poss\xEDvel carregar os dados familiares do perfil ${e}.`,warningSpouses:"N\xE3o foi poss\xEDvel carregar alguns perfis de c\xF4njuges.",noDescendantsHint:"Nenhum descendente registrado para esta pessoa.",jumpToFather:e=>`\u2191 Pai: ${e}`,jumpToMother:e=>`\u2191 M\xE3e: ${e}`,makeRootTitle:"Tornar esta pessoa o ponto de partida",focusPersonTitle:"Definir como pessoa raiz",unknownSpouse:"outro progenitor desconhecido",spouseLabel:"C\xF4njuge",genderMale:"Masculino",genderFemale:"Feminino",genderUnknown:"Sexo n\xE3o especificado",legendParent:"Progenitor",legendSpouse:"C\xF4njuge",legendChild:"Filho(a)",zoomIn:"Ampliar",zoomOut:"Reduzir",zoomFit:"Ajustar \xE0 visualiza\xE7\xE3o",zoomReset:"Redefinir zoom",generationHeader:e=>`Ger. ${e}`,settingsGenerations:"Gera\xE7\xF5es",settingsGenerationsDesc:"N\xFAmero de gera\xE7\xF5es de descendentes a incluir na matriz (2\u201310).",settingsShowYears:"Mostrar anos de vida",settingsShowYearsDesc:"Exibe anos compactos de nascimento e falecimento ao lado de cada pessoa.",settingsCompact:"Linhas compactas",settingsCompactDesc:"Usa menor altura de linha para \xE1rvores grandes de v\xE1rias gera\xE7\xF5es."},ru:{lang:"ru",title:"\u041C\u0430\u0442\u0440\u0438\u0446\u0430 \u043F\u043E\u0442\u043E\u043C\u043A\u043E\u0432",loading:"\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0441\u0435\u043C\u0435\u0439\u043D\u043E\u0439 \u043C\u0430\u0442\u0440\u0438\u0446\u044B\u2026",loadingGenerations:e=>`\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 ${e} \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0439\u2026`,statusSummary:(e,t)=>`${e} ${q(e,"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435","\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F","\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0439")} \xB7 ${t} ${q(t,"\u0447\u0435\u043B\u043E\u0432\u0435\u043A","\u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430","\u0447\u0435\u043B\u043E\u0432\u0435\u043A")}`,emptyNoRoot:"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u044C \u043C\u0430\u0442\u0440\u0438\u0446\u0443 \u043F\u043E\u0442\u043E\u043C\u043A\u043E\u0432.",emptyLoadError:e=>`\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0441\u0435\u043C\u0435\u0439\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u0434\u043B\u044F \u043F\u0440\u043E\u0444\u0438\u043B\u044F ${e}.`,warningSpouses:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043D\u0435\u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u043F\u0440\u043E\u0444\u0438\u043B\u0438 \u0441\u0443\u043F\u0440\u0443\u0433\u043E\u0432.",noDescendantsHint:"\u0414\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430 \u043F\u043E\u0442\u043E\u043C\u043A\u0438 \u043D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D\u044B.",jumpToFather:e=>`\u2191 \u041E\u0442\u0435\u0446: ${e}`,jumpToMother:e=>`\u2191 \u041C\u0430\u0442\u044C: ${e}`,makeRootTitle:"\u0421\u0434\u0435\u043B\u0430\u0442\u044C \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430 \u043E\u0442\u043F\u0440\u0430\u0432\u043D\u043E\u0439 \u0442\u043E\u0447\u043A\u043E\u0439",focusPersonTitle:"\u0421\u0434\u0435\u043B\u0430\u0442\u044C \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u043C \u043B\u0438\u0446\u043E\u043C",unknownSpouse:"\u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0439 \u0432\u0442\u043E\u0440\u043E\u0439 \u0440\u043E\u0434\u0438\u0442\u0435\u043B\u044C",spouseLabel:"\u0421\u0443\u043F\u0440\u0443\u0433(\u0430)",genderMale:"\u041C\u0443\u0436\u0447\u0438\u043D\u0430",genderFemale:"\u0416\u0435\u043D\u0449\u0438\u043D\u0430",genderUnknown:"\u041F\u043E\u043B \u043D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D",legendParent:"\u0420\u043E\u0434\u0438\u0442\u0435\u043B\u044C",legendSpouse:"\u0421\u0443\u043F\u0440\u0443\u0433(\u0430)",legendChild:"\u0420\u0435\u0431\u0451\u043D\u043E\u043A",zoomIn:"\u0423\u0432\u0435\u043B\u0438\u0447\u0438\u0442\u044C",zoomOut:"\u0423\u043C\u0435\u043D\u044C\u0448\u0438\u0442\u044C",zoomFit:"\u041F\u043E \u0440\u0430\u0437\u043C\u0435\u0440\u0443 \u043E\u043A\u043D\u0430",zoomReset:"\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043C\u0430\u0441\u0448\u0442\u0430\u0431",generationHeader:e=>`\u041F\u043E\u043A. ${e}`,settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",settingsGenerationsDesc:"\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0439 \u043F\u043E\u0442\u043E\u043C\u043A\u043E\u0432 \u0432 \u043C\u0430\u0442\u0440\u0438\u0446\u0435 (2\u201310).",settingsShowYears:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0433\u043E\u0434\u044B \u0436\u0438\u0437\u043D\u0438",settingsShowYearsDesc:"\u041E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u0435\u0442 \u0433\u043E\u0434\u044B \u0440\u043E\u0436\u0434\u0435\u043D\u0438\u044F \u0438 \u0441\u043C\u0435\u0440\u0442\u0438 \u0440\u044F\u0434\u043E\u043C \u0441 \u043A\u0430\u0436\u0434\u044B\u043C \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u043E\u043C.",settingsCompact:"\u041A\u043E\u043C\u043F\u0430\u043A\u0442\u043D\u044B\u0435 \u0441\u0442\u0440\u043E\u043A\u0438",settingsCompactDesc:"\u041C\u0435\u043D\u044C\u0448\u0430\u044F \u0432\u044B\u0441\u043E\u0442\u0430 \u0441\u0442\u0440\u043E\u043A \u0434\u043B\u044F \u0431\u043E\u043B\u044C\u0448\u0438\u0445 \u0434\u0435\u0440\u0435\u0432\u044C\u0435\u0432 \u0438\u0437 \u043C\u043D\u043E\u0433\u0438\u0445 \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0439."},sv:{lang:"sv",title:"Sl\xE4ktmatris",loading:"L\xE4ser in sl\xE4ktmatris\u2026",loadingGenerations:e=>`L\xE4ser in ${e} generationer\u2026`,statusSummary:(e,t)=>`${e} ${e===1?"generation":"generationer"} \xB7 ${t} ${t===1?"person":"personer"}`,emptyNoRoot:"V\xE4lj en person f\xF6r att visa sl\xE4ktmatrisen.",emptyLoadError:e=>`Kunde inte l\xE4sa in familjedata f\xF6r profil ${e}.`,warningSpouses:"Vissa make/maka-profiler kunde inte laddas.",noDescendantsHint:"Inga \xE4ttlingar registrerade f\xF6r denna person.",jumpToFather:e=>`\u2191 Far: ${e}`,jumpToMother:e=>`\u2191 Mor: ${e}`,makeRootTitle:"G\xF6r denna person till startpunkt",focusPersonTitle:"Ange som huvudperson",unknownSpouse:"ok\xE4nd andra f\xF6r\xE4lder",spouseLabel:"Make/maka",genderMale:"Man",genderFemale:"Kvinna",genderUnknown:"K\xF6n ej angivet",legendParent:"F\xF6r\xE4lder",legendSpouse:"Make/maka",legendChild:"Barn",zoomIn:"Zooma in",zoomOut:"Zooma ut",zoomFit:"Anpassa till vy",zoomReset:"\xC5terst\xE4ll zoom",generationHeader:e=>`Gen. ${e}`,settingsGenerations:"Generationer",settingsGenerationsDesc:"Antal generationer av \xE4ttlingar som inkluderas i matrisen (2\u201310).",settingsShowYears:"Visa levnads\xE5r",settingsShowYearsDesc:"Visar kompakta f\xF6delse- och d\xF6ds\xE5r bredvid varje person.",settingsCompact:"Kompakta rader",settingsCompactDesc:"Anv\xE4nd t\xE4tare radh\xF6jd f\xF6r stora tr\xE4d med m\xE5nga generationer."},uk:{lang:"uk",title:"\u041C\u0430\u0442\u0440\u0438\u0446\u044F \u043D\u0430\u0449\u0430\u0434\u043A\u0456\u0432",loading:"\u0417\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043D\u044F \u0441\u0456\u043C\u0435\u0439\u043D\u043E\u0457 \u043C\u0430\u0442\u0440\u0438\u0446\u0456\u2026",loadingGenerations:e=>`\u0417\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043D\u044F ${e} \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u044C\u2026`,statusSummary:(e,t)=>`${e} ${q(e,"\u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F","\u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F","\u043F\u043E\u043A\u043E\u043B\u0456\u043D\u044C")} \xB7 ${t} ${q(t,"\u043E\u0441\u043E\u0431\u0430","\u043E\u0441\u043E\u0431\u0438","\u043E\u0441\u0456\u0431")}`,emptyNoRoot:"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043E\u0441\u043E\u0431\u0443, \u0449\u043E\u0431 \u0432\u0456\u0434\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u0438 \u043C\u0430\u0442\u0440\u0438\u0446\u044E \u043D\u0430\u0449\u0430\u0434\u043A\u0456\u0432.",emptyLoadError:e=>`\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0441\u0456\u043C\u0435\u0439\u043D\u0456 \u0434\u0430\u043D\u0456 \u0434\u043B\u044F \u043F\u0440\u043E\u0444\u0456\u043B\u044E ${e}.`,warningSpouses:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0435\u044F\u043A\u0456 \u043F\u0440\u043E\u0444\u0456\u043B\u0456 \u043F\u043E\u0434\u0440\u0443\u0436\u0436\u044F.",noDescendantsHint:"\u0414\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438 \u043D\u0430\u0449\u0430\u0434\u043A\u0456\u0432 \u043D\u0435 \u0437\u0430\u043F\u0438\u0441\u0430\u043D\u043E.",jumpToFather:e=>`\u2191 \u0411\u0430\u0442\u044C\u043A\u043E: ${e}`,jumpToMother:e=>`\u2191 \u041C\u0430\u0442\u0438: ${e}`,makeRootTitle:"\u0417\u0440\u043E\u0431\u0438\u0442\u0438 \u0446\u044E \u043E\u0441\u043E\u0431\u0443 \u043F\u043E\u0447\u0430\u0442\u043A\u043E\u0432\u043E\u044E \u0442\u043E\u0447\u043A\u043E\u044E",focusPersonTitle:"\u0417\u0440\u043E\u0431\u0438\u0442\u0438 \u0433\u043E\u043B\u043E\u0432\u043D\u043E\u044E \u043E\u0441\u043E\u0431\u043E\u044E",unknownSpouse:"\u043D\u0435\u0432\u0456\u0434\u043E\u043C\u0438\u0439 \u0434\u0440\u0443\u0433\u0438\u0439 \u0437 \u0431\u0430\u0442\u044C\u043A\u0456\u0432",spouseLabel:"\u041F\u043E\u0434\u0440\u0443\u0436\u0436\u044F",genderMale:"\u0427\u043E\u043B\u043E\u0432\u0456\u043A",genderFemale:"\u0416\u0456\u043D\u043A\u0430",genderUnknown:"\u0421\u0442\u0430\u0442\u044C \u043D\u0435 \u0432\u043A\u0430\u0437\u0430\u043D\u043E",legendParent:"\u0411\u0430\u0442\u044C\u043A\u043E/\u043C\u0430\u0442\u0438",legendSpouse:"\u041F\u043E\u0434\u0440\u0443\u0436\u0436\u044F",legendChild:"\u0414\u0438\u0442\u0438\u043D\u0430",zoomIn:"\u0417\u0431\u0456\u043B\u044C\u0448\u0438\u0442\u0438",zoomOut:"\u0417\u043C\u0435\u043D\u0448\u0438\u0442\u0438",zoomFit:"\u0423\u043C\u0456\u0441\u0442\u0438\u0442\u0438 \u0443 \u0432\u0456\u043A\u043D\u043E",zoomReset:"\u0421\u043A\u0438\u043D\u0443\u0442\u0438 \u043C\u0430\u0441\u0448\u0442\u0430\u0431",generationHeader:e=>`\u041F\u043E\u043A. ${e}`,settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F",settingsGenerationsDesc:"\u041A\u0456\u043B\u044C\u043A\u0456\u0441\u0442\u044C \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u044C \u043D\u0430\u0449\u0430\u0434\u043A\u0456\u0432 \u0443 \u043C\u0430\u0442\u0440\u0438\u0446\u0456 (2\u201310).",settingsShowYears:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u0440\u043E\u043A\u0438 \u0436\u0438\u0442\u0442\u044F",settingsShowYearsDesc:"\u041F\u043E\u043A\u0430\u0437\u0443\u0454 \u0441\u0442\u0438\u0441\u043B\u0456 \u0440\u043E\u043A\u0438 \u043D\u0430\u0440\u043E\u0434\u0436\u0435\u043D\u043D\u044F \u0442\u0430 \u0441\u043C\u0435\u0440\u0442\u0456 \u043F\u043E\u0440\u0443\u0447 \u0456\u0437 \u043A\u043E\u0436\u043D\u043E\u044E \u043E\u0441\u043E\u0431\u043E\u044E.",settingsCompact:"\u041A\u043E\u043C\u043F\u0430\u043A\u0442\u043D\u0456 \u0440\u044F\u0434\u043A\u0438",settingsCompactDesc:"\u041C\u0435\u043D\u0448\u0430 \u0432\u0438\u0441\u043E\u0442\u0430 \u0440\u044F\u0434\u043A\u0456\u0432 \u0434\u043B\u044F \u0432\u0435\u043B\u0438\u043A\u0438\u0445 \u0434\u0435\u0440\u0435\u0432 \u0456\u0437 \u0431\u0430\u0433\u0430\u0442\u044C\u043C\u0430 \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F\u043C\u0438."}};function Q(e){return Pt[Y(e)]}var Ve=2,Ze=10,Pe=5;function pe(e){let t=Q(e);return{sections:[{id:"matrix",title:t.title,fields:[{key:"generations",type:"number",label:t.settingsGenerations,description:t.settingsGenerationsDesc,default:Pe,min:Ve,max:Ze,step:1},{key:"showYears",type:"boolean",label:t.settingsShowYears,description:t.settingsShowYearsDesc,default:!0},{key:"compact",type:"boolean",label:t.settingsCompact,description:t.settingsCompactDesc,default:!1}]}]}}function Me(e){let t=Number(e?.generations??Pe);return{generations:Number.isInteger(t)&&t>=Ve&&t<=Ze?t:Pe,showYears:e?.showYears!==!1,compact:e?.compact===!0}}var Xe=`/* WikiTree Lineage Matrix \u2014 OAKS v1 Plugin Styles */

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
  color: inherit;
  background: transparent;
  border: none;
  cursor: pointer;
}
`;var Je="LineageMatrix",Qe=["Id","Name","Derived.ShortName","FirstName","LastNameAtBirth","Gender","BirthDate","DeathDate","Father","Mother","Parents","Spouses"],$t=.5,Lt=2,he=.15;function It(e,t){let n=document.createElement("span");if(e==="Male"){n.className="lm-gender is-male",n.setAttribute("role","img"),n.setAttribute("aria-label",t.genderMale),n.title=t.genderMale;let r=document.createElementNS("http://www.w3.org/2000/svg","svg");r.setAttribute("width","13"),r.setAttribute("height","13"),r.setAttribute("viewBox","0 0 16 16"),r.setAttribute("fill","none"),r.setAttribute("stroke","currentColor"),r.setAttribute("stroke-width","1.8"),r.setAttribute("stroke-linecap","round"),r.setAttribute("stroke-linejoin","round");let o=document.createElementNS("http://www.w3.org/2000/svg","circle");o.setAttribute("cx","6.5"),o.setAttribute("cy","9.5"),o.setAttribute("r","4");let a=document.createElementNS("http://www.w3.org/2000/svg","path");return a.setAttribute("d","M9.5 6.5L14 2M10.5 2H14V5.5"),r.append(o,a),n.append(r),n}if(e==="Female"){n.className="lm-gender is-female",n.setAttribute("role","img"),n.setAttribute("aria-label",t.genderFemale),n.title=t.genderFemale;let r=document.createElementNS("http://www.w3.org/2000/svg","svg");r.setAttribute("width","13"),r.setAttribute("height","13"),r.setAttribute("viewBox","0 0 16 16"),r.setAttribute("fill","none"),r.setAttribute("stroke","currentColor"),r.setAttribute("stroke-width","1.8"),r.setAttribute("stroke-linecap","round"),r.setAttribute("stroke-linejoin","round");let o=document.createElementNS("http://www.w3.org/2000/svg","circle");o.setAttribute("cx","8"),o.setAttribute("cy","6"),o.setAttribute("r","4");let a=document.createElementNS("http://www.w3.org/2000/svg","path");return a.setAttribute("d","M8 10V15M5.5 12.5H10.5"),r.append(o,a),n.append(r),n}return n.className="lm-gender is-unknown",n.setAttribute("role","img"),n.setAttribute("aria-label",t.genderUnknown),n.title=t.genderUnknown,n.textContent="?",n}var ge=class{ctx;bridge;scope=new H;chrome=new oe;style;get notice(){return this.scope.notice(this.messages.lang)}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=Re();rootEl;statusEl;legendEl;bannerEl;parentBarEl;scrollerEl;zoomSizerEl;zoomStageEl;emptyEl;zoomLabelEl;resizeObserver;userAdjustedZoom=!1;settings;theme;messages;currentRootOaksId;currentRootNumericId=null;selectedOaksId;people=new Map;layout=null;zoom=1;destroyed=!1;isDragging=!1;didDrag=!1;dragStartX=0;dragStartY=0;dragScrollLeft=0;dragScrollTop=0;constructor(t,n){this.ctx=n,this.settings=Me(t.settings),this.theme=t.theme==="dark"?"dark":"light",this.messages=Q(t.locale),this.currentRootOaksId=t.rootPersonId??null,this.selectedOaksId=t.selectedPersonId??null,this.bridge=Ce(n,{onStatus:(r,o)=>this.showBanner(r,o),onClearStatus:()=>this.clearBanner()})}mount(){this.style=be(Xe,"lineage-matrix-oaks-styles"),ke(this.theme),this.buildShell(),this.chrome.mount(()=>{this.selectedOaksId&&this.ctx.setRootPerson(this.selectedOaksId)}),this.refreshChrome(),this.bindInteractions(),this.resizeObserver=new ResizeObserver(([t])=>{!this.destroyed&&!this.userAdjustedZoom&&t&&t.contentRect.width>0&&t.contentRect.height>0&&this.fitZoomToViewport()}),this.resizeObserver.observe(this.scrollerEl),this.applySettingsToDom(),this.loadRoot(this.currentRootOaksId)}async setRoot(t){this.currentRootOaksId=t,await this.loadRoot(t)}setSelected(t){this.selectedOaksId=t,this.refreshChrome(),this.syncSelectedClasses()}async updateSettings(t){let n=this.settings.generations;this.settings=Me(t),this.applySettingsToDom(),this.settings.generations!==n?await this.loadRoot(this.currentRootOaksId):this.layout&&this.renderMatrix()}setTheme(t){this.theme=t==="dark"?"dark":"light",ke(this.theme)}setLocale(t){this.messages=Q(t),this.refreshChrome(),this.ctx.setSettingsSchema(pe(t)),this.refreshLocalizedChrome(),this.layout&&this.currentRootNumericId?(this.layout=Ne(this.people,this.currentRootNumericId,this.settings.generations,this.messages),this.renderMatrix(),this.renderParentJumpBar(this.people.get(this.currentRootNumericId))):this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(t,n){if(!this.layout||this.people.size===0)throw new Error("No Lineage Matrix data available to export.");return qe({layout:this.layout,people:this.people,rootOaksId:this.currentRootOaksId,notice:this.notice,rootNumericId:this.currentRootNumericId,theme:this.theme,showYears:this.settings.showYears,compact:this.settings.compact,messages:this.messages},t,n)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.resizeObserver?.disconnect(),this.style?.remove(),this.chrome.destroy(),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),window.removeEventListener("pointercancel",this.onPointerUp)}buildShell(){let t=document.getElementById("app");this.rootEl=document.createElement("section"),this.rootEl.className="lm-root",this.rootEl.setAttribute("aria-label",this.messages.title);let n=document.createElement("header");n.className="lm-header",this.statusEl=document.createElement("p"),this.statusEl.className="lm-status",this.statusEl.setAttribute("role","status"),this.legendEl=document.createElement("div"),this.legendEl.className="lm-legend",this.renderLegend(),n.append(this.statusEl,this.legendEl),this.bannerEl=document.createElement("div"),this.bannerEl.className="lm-banner",this.bannerEl.hidden=!0,this.parentBarEl=document.createElement("div"),this.parentBarEl.className="lm-parent-bar",this.parentBarEl.hidden=!0,this.scrollerEl=document.createElement("div"),this.scrollerEl.className="lm-scroller",this.zoomSizerEl=document.createElement("div"),this.zoomSizerEl.className="lm-zoom-sizer",this.zoomStageEl=document.createElement("div"),this.zoomStageEl.className="lm-zoom-stage",this.zoomSizerEl.append(this.zoomStageEl),this.scrollerEl.append(this.zoomSizerEl),this.emptyEl=document.createElement("div"),this.emptyEl.className="lm-empty",this.emptyEl.hidden=!0;let r=document.createElement("div");r.className="lm-toolbar";let o=document.createElement("button");o.type="button",o.className="lm-toolbar-btn",o.textContent="\u2212",o.title=this.messages.zoomOut,o.setAttribute("aria-label",this.messages.zoomOut),o.addEventListener("click",()=>this.setZoom(this.zoom-he,!0)),this.zoomLabelEl=document.createElement("button"),this.zoomLabelEl.type="button",this.zoomLabelEl.className="lm-toolbar-btn lm-zoom-label",this.zoomLabelEl.textContent="100%",this.zoomLabelEl.title=this.messages.zoomReset,this.zoomLabelEl.setAttribute("aria-label",this.messages.zoomReset),this.zoomLabelEl.addEventListener("click",()=>this.setZoom(1,!0));let a=document.createElement("button");a.type="button",a.className="lm-toolbar-btn",a.textContent="+",a.title=this.messages.zoomIn,a.setAttribute("aria-label",this.messages.zoomIn),a.addEventListener("click",()=>this.setZoom(this.zoom+he,!0));let s=document.createElement("button");s.type="button",s.className="lm-toolbar-btn",s.textContent="\u2922",s.title=this.messages.zoomFit,s.setAttribute("aria-label",this.messages.zoomFit),s.addEventListener("click",()=>{this.userAdjustedZoom=!1,this.scrollerEl.scrollTop=this.scrollerEl.scrollLeft=0,this.fitZoomToViewport()}),r.append(o,this.zoomLabelEl,a,s),this.rootEl.append(n,this.bannerEl,this.parentBarEl,this.scrollerEl,this.emptyEl,r),t.replaceChildren(this.rootEl)}renderLegend(){this.legendEl.replaceChildren();let t=[{markerClass:"lm-marker-diamond",label:this.messages.legendParent},{markerClass:"lm-marker-circle",label:this.messages.legendSpouse},{markerClass:"lm-marker-star",text:"\u2605",label:this.messages.legendChild}];for(let n of t){let r=document.createElement("span");r.className="lm-legend-item";let o=document.createElement("span");o.className=n.markerClass,o.setAttribute("aria-hidden","true"),n.text&&(o.textContent=n.text);let a=document.createElement("span");a.textContent=n.label,r.append(o,a),this.legendEl.append(r)}}refreshLocalizedChrome(){this.rootEl.setAttribute("aria-label",this.messages.title),this.renderLegend();let t=[this.messages.zoomOut,this.messages.zoomReset,this.messages.zoomIn,this.messages.zoomFit];this.rootEl.querySelectorAll(".lm-toolbar-btn").forEach((n,r)=>{n.title=t[r],n.setAttribute("aria-label",n.title)})}applySettingsToDom(){this.rootEl.classList.toggle("is-compact",this.settings.compact)}setZoom(t,n=!1){n&&(this.userAdjustedZoom=!0);let r=Math.round(Math.min(Lt,Math.max($t,t))*100)/100;this.zoom=r,this.zoomStageEl.style.transform=r===1?"":`scale(${r})`,this.zoomLabelEl.textContent=`${Math.round(r*100)}%`,this.syncZoomSizer()}syncZoomSizer(){let t=this.zoomStageEl.firstElementChild;if(!t){this.zoomSizerEl.style.width="",this.zoomSizerEl.style.height="";return}let n=t.scrollWidth||t.offsetWidth,r=t.scrollHeight||t.offsetHeight;this.zoom===1?(this.zoomSizerEl.style.width="",this.zoomSizerEl.style.height=""):(this.zoomSizerEl.style.width=`${Math.ceil(n*this.zoom)}px`,this.zoomSizerEl.style.height=`${Math.ceil(r*this.zoom)}px`)}fitZoomToViewport(){let t=this.zoomStageEl.firstElementChild;if(!t||this.scrollerEl.clientWidth<=0)return;let n=Math.max(200,this.scrollerEl.clientWidth-28),r=t.scrollWidth||t.offsetWidth;if(r>n){let o=Math.max(.55,Math.min(1,n/r));this.setZoom(o,!1)}else this.setZoom(1,!1)}showEmpty(t){this.emptyEl.textContent=t,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}showBanner(t,n){if(t==="notice"){this.statusEl.textContent=n;return}this.bannerEl.className=`lm-banner ${t==="error"?"is-error":"is-warning"}`,this.bannerEl.textContent=n,this.bannerEl.hidden=!1}clearBanner(){this.bannerEl.hidden=!0,this.bannerEl.textContent=""}bindInteractions(){this.scrollerEl.addEventListener("click",t=>{if(this.didDrag){this.didDrag=!1;return}let n=t.target;if(!n)return;let r=n.closest(".lm-focus-btn[data-oaks-id]");if(r?.dataset.oaksId){t.stopPropagation(),this.navigateToRoot(r.dataset.oaksId);return}let o=n.closest(".lm-family-cell[data-person-id]");if(o?.dataset.personId){let s=o.dataset.personId;if(s!==this.currentRootNumericId){let i=this.bridge.resolveToOaksId(s);i&&this.navigateToRoot(i)}return}let a=n.closest(".lm-person-cell[data-oaks-id]");if(a?.dataset.oaksId){let s=a.dataset.oaksId;this.selectedOaksId=s,this.refreshChrome(),this.syncSelectedClasses(),this.ctx.selectPerson(s)}}),this.scrollerEl.addEventListener("dblclick",t=>{let r=t.target?.closest(".lm-person-cell[data-oaks-id]");r?.dataset.oaksId&&r.dataset.oaksId!==this.currentRootOaksId&&this.navigateToRoot(r.dataset.oaksId)}),this.scrollerEl.addEventListener("wheel",t=>{if(!t.ctrlKey&&!t.metaKey)return;t.preventDefault();let n=t.deltaY<0?he:-he;this.setZoom(this.zoom+n,!0)},{passive:!1}),this.scrollerEl.addEventListener("pointerdown",t=>{t.button!==0||t.target?.closest("button, select, input, a")||(this.isDragging=!0,this.didDrag=!1,this.dragStartX=t.clientX,this.dragStartY=t.clientY,this.dragScrollLeft=this.scrollerEl.scrollLeft,this.dragScrollTop=this.scrollerEl.scrollTop)}),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),window.addEventListener("pointercancel",this.onPointerUp)}onPointerMove=t=>{if(!this.isDragging)return;let n=t.clientX-this.dragStartX,r=t.clientY-this.dragStartY;!this.didDrag&&Math.hypot(n,r)>4&&(this.userAdjustedZoom=!0,this.didDrag=!0,this.scrollerEl.classList.add("is-panning")),this.didDrag&&(this.scrollerEl.scrollLeft=this.dragScrollLeft-n,this.scrollerEl.scrollTop=this.dragScrollTop-r)};onPointerUp=()=>{this.isDragging&&(this.isDragging=!1,this.scrollerEl.classList.remove("is-panning"))};navigateToRoot(t){t!==this.currentRootOaksId&&this.ctx.setRootPerson(t)}addPeople(t,n){for(let r of Object.values(n))if(r?.Id!=null&&r.Id>0){let o=String(r.Id),a=t.get(o);t.set(o,a?{...a,...r}:r)}}async loadSpouses(t,n,r,o,a){let s=o.flatMap(l=>fe(l).map(({id:c})=>c)),i=[...new Set(s.filter(l=>!t.has(l)))];if(i.length!==0)try{let{people:l}=await this.bridge.getScopedPeople(Je,i,Qe,{signal:n,scope:r,limit:1e3});if(!a()||this.destroyed)return;this.addPeople(t,l),i.some(c=>!t.has(c))&&(r.missingRelatives=!0)}catch(l){if(ne(l)||!a()||this.destroyed)return;r.missingRelatives=!0}}async loadRoot(t){let{isCurrent:n,signal:r}=this.renderCtrl.begin(),o=new H;if(this.scope=o,this.bridge.clearCache(),this.people.clear(),this.layout=null,this.currentRootNumericId=null,this.refreshChrome(),this.zoomStageEl.replaceChildren(),this.clearBanner(),this.parentBarEl.hidden=!0,!t){this.zoomStageEl.replaceChildren(),this.statusEl.textContent="",this.showEmpty(this.messages.emptyNoRoot);return}let a=this.settings.generations;this.statusEl.textContent=this.messages.loadingGenerations(a),this.showEmpty(this.messages.loading);try{let s=await this.bridge.resolveNumericRootId(t,r,o);if(!n()||this.destroyed)return;let{people:i}=await this.bridge.getScopedPeople(Je,[s],Qe,{signal:r,scope:o,descendants:a-1,limit:1e3});if(!n()||this.destroyed)return;let l=Object.values(i);if(l.length===0)throw new Error(`No family data returned for ${t}`);let c=new Map;if(this.addPeople(c,i),!c.has(s))throw new Error("Missing requested root");if(await this.loadSpouses(c,r,o,l,n),!n()||this.destroyed)return;this.people=c,this.currentRootNumericId=s,this.layout=Ne(this.people,s,a,this.messages),this.refreshChrome(),this.hideEmpty(),this.renderMatrix(),this.renderParentJumpBar(this.people.get(s))}catch(s){if(ne(s)||!n()||this.destroyed)return;this.people.clear(),this.layout=null,this.zoomStageEl.replaceChildren();let i=this.messages.emptyLoadError(t);this.statusEl.textContent=i,this.showBanner("error",i),this.showEmpty(i)}}renderParentJumpBar(t){if(this.parentBarEl.replaceChildren(),!this.layout||this.layout.generations.length>1||!t){this.parentBarEl.hidden=!0;return}let n=t.Parents??{},r=(t.Father?n[String(t.Father)]??this.bridge.getCachedPerson(t.Father):void 0)??Object.values(n).find(s=>s.Gender==="Male"),o=(t.Mother?n[String(t.Mother)]??this.bridge.getCachedPerson(t.Mother):void 0)??Object.values(n).find(s=>s.Gender==="Female"),a=document.createElement("span");if(a.textContent=this.messages.noDescendantsHint,this.parentBarEl.append(a),r?.Name){let s=document.createElement("button");s.type="button",s.className="lm-parent-btn",s.textContent=this.messages.jumpToFather(r.ShortName||r.Name),s.addEventListener("click",()=>this.navigateToRoot(r.Name)),this.parentBarEl.append(s)}if(o?.Name){let s=document.createElement("button");s.type="button",s.className="lm-parent-btn",s.textContent=this.messages.jumpToMother(o.ShortName||o.Name),s.addEventListener("click",()=>this.navigateToRoot(o.Name)),this.parentBarEl.append(s)}this.parentBarEl.hidden=!1}renderMatrix(){if(!this.layout||this.destroyed)return;let t=this.layout,n=document.createElement("div");n.className="lm-grid",n.setAttribute("role","table"),n.setAttribute("aria-label",this.messages.title),n.style.setProperty("--column-count",String(t.columns.length)),n.style.setProperty("--person-count",String(t.rowCount)),t.columns.forEach((i,l)=>{let c=document.createElement("div");c.className=`lm-col-header${i.type==="family"?" is-family":""}`,c.setAttribute("role","columnheader"),c.style.gridColumn=String(l+1),c.style.gridRow="1",i.type==="generation"&&(c.textContent=this.messages.generationHeader(i.generationNumber)),n.append(c)});let r=new Map,o=new Map;t.columns.forEach((i,l)=>{if(i.type!=="generation")return;let c=t.rowsByGeneration.get(i.generationNumber)??[];for(let p of c){let g=p.person,w=String(g.Id),k=g.Name||this.bridge.resolveToOaksId(w)||w,f=w===t.rootId&&!p.isSpouse,$=!!(this.selectedOaksId&&k===this.selectedOaksId),y=document.createElement("div");y.className=`lm-person-cell${p.isSpouse?" is-spouse":""}${f?" is-focus":""}${$?" is-selected":""}`,y.setAttribute("role","rowheader"),y.dataset.personId=w,y.dataset.oaksId=k,y.style.gridColumn=String(l+1),y.style.gridRow=String(p.row+1);let L=It(g.Gender,this.messages),N=document.createElement("button");if(N.type="button",N.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),!S.repeat&&!f&&this.navigateToRoot(k))}),N.className="lm-person-name",N.textContent=j(this.people,w),N.title=g.LongNamePrivate||N.textContent,y.append(L,N),this.settings.showYears){let S=J(g);if(S){let m=document.createElement("span");m.className="lm-person-years",m.textContent=`(${S})`,y.append(m)}}if(!f){let S=document.createElement("button");S.type="button",S.className="lm-focus-btn",S.dataset.oaksId=k,S.title=this.messages.focusPersonTitle,S.setAttribute("aria-label",this.messages.focusPersonTitle),S.textContent="\u25CE",y.append(S)}p.isSpouse||r.set(w,y),n.append(y)}});for(let i of t.connectors.values()){let l=[...i.sides].map(p=>` b-${p}`).join(""),c=document.createElement("div");if(c.className=`lm-family-cell${i.label?" has-marker":""}${l}`,c.setAttribute("role","cell"),c.style.gridColumn=String(i.col+1),c.style.gridRow=String(i.row+1),i.label){c.setAttribute("aria-label",i.label),i.kind==="parent"&&i.personId&&(c.dataset.personId=i.personId,c.title=this.messages.makeRootTitle,i.personId!==this.currentRootNumericId&&(c.tabIndex=0,c.setAttribute("role","button"),c.addEventListener("keydown",g=>{(g.key==="Enter"||g.key===" ")&&(g.preventDefault(),g.repeat||c.click())})));let p=document.createElement("span");p.className=i.kind==="child"?"lm-marker-star":i.kind==="spouse"?"lm-marker-circle":"lm-marker-diamond",p.setAttribute("aria-hidden","true"),i.kind==="child"&&(p.textContent="\u2605"),c.append(p)}o.set(`${i.col},${i.row}`,c),n.append(c)}for(let[i,l]of r){let c=new Set([l]),p=t.highlights.get(i);if(p){for(let k of p.keys){let f=o.get(k);f&&c.add(f)}for(let k of p.personIds){let f=r.get(k);f&&c.add(f)}}let g=new Set([i]);for(let k=t.parentLinks.get(i);k&&!g.has(k.parentId);k=t.parentLinks.get(k.parentId)){g.add(k.parentId);let f=r.get(k.parentId);f&&c.add(f);for(let $ of k.keys){let y=o.get($);y&&c.add(y)}}let w=k=>{for(let f of c)f.classList.toggle("is-highlighted",k)};l.addEventListener("focusin",()=>w(!0)),l.addEventListener("focusout",()=>w(!1)),l.addEventListener("mouseenter",()=>w(!0)),l.addEventListener("mouseleave",()=>w(!1))}let a=[...n.querySelectorAll('button,[role="button"]')];a.forEach((i,l)=>{i.tabIndex=l===0?0:-1,i.addEventListener("keydown",c=>{if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(c.key))return;c.preventDefault();let p=c.key==="ArrowUp"||c.key==="ArrowLeft"?-1:1,g=a[(l+p+a.length)%a.length];for(let w of a)w.tabIndex=w===g?0:-1;g.focus()})}),this.zoomStageEl.replaceChildren(n);let s=getComputedStyle(n).gridTemplateColumns.split(" ").map(i=>Number.parseFloat(i));s.length===t.columns.length&&s.every(Number.isFinite)&&(n.style.gridTemplateColumns=s.map(i=>`${Math.ceil(i)}px`).join(" ")),this.userAdjustedZoom?this.syncZoomSizer():this.fitZoomToViewport(),this.statusEl.textContent=this.messages.statusSummary(t.generations.length,this.people.size)}syncSelectedClasses(){let t=this.zoomStageEl.querySelectorAll(".lm-person-cell[data-oaks-id]");for(let n of t)n.classList.toggle("is-selected",!!(this.selectedOaksId&&n.dataset.oaksId===this.selectedOaksId))}};function zt(){let e=null;return{onInit(t,n){return e=new ge(t,n),e.mount(),{settingsSchema:pe(t.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(t){e?.setRoot(t)},onSelectedPersonChange(t){e?.setSelected(t)},onSettingsChange(t){e?.updateSettings(t)},onThemeChange(t){e?.setTheme(t)},onLocaleChange(t){e?.setLocale(t)},async onExport(t,n){if(!e)throw new Error("Plugin not initialized");return e.handleExport(t,n)},onDestroy(){e?.destroy(),e=null}}}_e(zt);})();
/*!
 * lineage-matrix-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/lineageMatrix/LineageMatrixView.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
