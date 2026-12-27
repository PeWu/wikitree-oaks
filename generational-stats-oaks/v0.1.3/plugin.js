"use strict";(()=>{var K=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},ee=new Map;function Ae(t){return ee.get(t)}function Ne(t,e){let n=null,r=d=>{e?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=d)},s=!1,o=0,a=null,i=new Map,l=new Map,b=new Set,v=null,w=null,A=(d,u)=>{!n||s||(u&&u.length>0?n.postMessage(d,u):n.postMessage(d))},f=d=>A(d),p=(d,u,k)=>{if(s||!n)return Promise.reject(new K({code:"CANCELLED",message:"Plugin session is not active"}));if(k?.aborted)return Promise.reject(new K({code:"CANCELLED",message:"Request aborted"}));let M=`p_${++o}`;return new Promise((c,h)=>{let C;if(k){let E=()=>{i.get(M)&&(i.delete(M),f({kind:"notification",method:"cancelRequest",params:{requestId:M}}),h(new K({code:"CANCELLED",message:"Request cancelled"})))};k.addEventListener("abort",E,{once:!0}),C=()=>k.removeEventListener("abort",E)}i.set(M,{resolve:c,reject:h,cleanupAbort:C}),A({kind:"request",requestId:M,method:d,params:u})})},g=d=>({get init(){return a??d},getPeople:(u,k)=>p("getPeople",u,k?.signal),getAncestors:(u,k)=>p("getAncestors",u,k?.signal),getDescendants:(u,k)=>p("getDescendants",u,k?.signal),getAll:u=>p("getAll",{},u?.signal),getMedia:(u,k)=>p("getMedia",u,k?.signal),async getMediaObjectUrl(u,k){let M=await p("getMedia",{mediaId:u,maxWidth:k?.maxWidth,maxHeight:k?.maxHeight},k?.signal),c=new Blob([M.data],{type:M.mimeType||"application/octet-stream"}),h=URL.createObjectURL(c);return b.add(h),ee.set(h,c),h},revokeMediaObjectUrl(u){if(b.delete(u)){ee.delete(u);try{URL.revokeObjectURL(u)}catch{}}},openPersonLink:(u,k)=>p("openPersonLink",{personId:u,url:k}),selectPerson:u=>f({kind:"notification",method:"selectPerson",params:{personId:u}}),setRootPerson:u=>f({kind:"notification",method:"requestRootPerson",params:{personId:u}}),setPluginState:u=>f({kind:"notification",method:"updatePluginState",params:{pluginState:u}}),setSettingsSchema:u=>f({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:u}}),reportFatalError:(u,k)=>f({kind:"notification",method:"fatalError",params:{message:u,stack:k}})}),m=null,P=!1,y=[],x=Promise.resolve(),N=async d=>{if(!s)try{switch(d.method){case"setRootPerson":{a&&(a={...a,rootPersonId:d.params.personId}),m&&t.onRootPersonChange&&await t.onRootPersonChange(d.params.personId,m);break}case"setSelectedPerson":{a&&(a={...a,selectedPersonId:d.params.personId}),m&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(d.params.personId,m);break}case"setSettings":{a&&(a={...a,settings:d.params.settings}),m&&t.onSettingsChange&&await t.onSettingsChange(d.params.settings,m);break}case"setLocale":{r(d.params.locale),a&&(a={...a,locale:d.params.locale}),m&&t.onLocaleChange&&await t.onLocaleChange(d.params.locale,m);break}case"setTheme":{a&&(a={...a,theme:d.params.theme}),m&&t.onThemeChange&&await t.onThemeChange(d.params.theme,m);break}}}catch(u){let k=u instanceof Error?u.message:String(u),M=u instanceof Error?u.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:k,stack:M}})}},$=d=>{x=x.then(()=>N(d))},D=async d=>{if(s)return;let u=d.data;if(!(!u||typeof u!="object")){if(u.kind==="response"){let k=i.get(u.requestId);if(!k)return;i.delete(u.requestId),k.cleanupAbort?.();let M=u.payload;M.ok?k.resolve(M.result):k.reject(new K(M.error));return}if(u.kind==="request"&&u.method==="export"){if(!m||!t.onExport){A({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${u.params.format}" is not implemented`}}});return}let k=new AbortController;l.set(u.requestId,k);try{let M=k.signal;if(await new Promise(C=>{let E=()=>{M.removeEventListener("abort",E),C()};M.addEventListener("abort",E,{once:!0}),x.then(E)}),M.aborted)throw new DOMException("Export cancelled","AbortError");let c=await t.onExport(u.params.format,u.params.options,m,k.signal);if(k.signal.aborted){A({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let h=c.data instanceof ArrayBuffer?[c.data]:[];A({kind:"response",requestId:u.requestId,payload:{ok:!0,result:c}},h)}catch(M){if(k.signal.aborted||M instanceof DOMException&&M.name==="AbortError"){A({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let c=M instanceof Error?M.message:String(M),h=M instanceof K?{code:M.code,message:M.message,...M.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:c};A({kind:"response",requestId:u.requestId,payload:{ok:!1,error:h}})}finally{l.get(u.requestId)===k&&l.delete(u.requestId)}return}if(u.kind==="notification"){if(u.method==="cancelRequest"){let k=l.get(u.params.requestId);k&&(k.abort(),l.delete(u.params.requestId));return}if(u.method==="init"){try{r(u.params.locale),a=u.params,m=g(u.params);let k=await t.onInit(u.params,m);if(s)return;f({kind:"notification",method:"ready",params:k}),P=!0;let M=y.splice(0);for(let c of M)$(c)}catch(k){let M=k instanceof Error?k.message:String(k),c=k instanceof Error?k.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:M,stack:c}})}return}P?$(u):y.push(u)}}},O=d=>{n||s||(n=d,n.onmessage=u=>{D(u)},n.start(),f({kind:"notification",method:"booted"}))};if(e?.port)O(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)O(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(O),v=d=>{if(d.source!==window.parent)return;let u=d.data;!u||u.type!=="oaks:bootstrap"||u.protocolVersion!=="1"||!d.ports?.[0]||(v&&(window.removeEventListener("message",v),v=null),O(d.ports[0]))},window.addEventListener("message",v);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(w=d=>{if(s||!n||d.defaultPrevented)return;let u=d.target;if(u){let C=u.tagName?.toUpperCase();if(C==="INPUT"||C==="TEXTAREA"||C==="SELECT"||u.isContentEditable||u.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let k=d.key==="Escape"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,M=d.key==="/"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,c=(d.key==="k"||d.key==="K")&&(d.metaKey||d.ctrlKey)&&!d.altKey,h=d.altKey&&!d.ctrlKey&&!d.metaKey&&(d.key==="1"||d.key==="2"||d.key==="3"||d.code==="Digit1"||d.code==="Digit2"||d.code==="Digit3");!k&&!M&&!c&&!h||(d.preventDefault(),f({kind:"notification",method:"hostShortcut",params:{key:d.key,...d.code?{code:d.code}:{},...d.ctrlKey?{ctrlKey:!0}:{},...d.metaKey?{metaKey:!0}:{},...d.altKey?{altKey:!0}:{},...d.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",w)),{destroy(){if(!s){if(s=!0,y.length=0,typeof window<"u"&&(v&&(window.removeEventListener("message",v),v=null),w&&(window.removeEventListener("keydown",w),w=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let d=window.__OAKS_PORT_CALLBACKS__.indexOf(O);d!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(d,1)}for(let[,d]of l)d.abort();l.clear();for(let[,d]of i)d.cleanupAbort?.(),d.reject(new K({code:"CANCELLED",message:"Plugin destroyed"}));i.clear();for(let d of b){ee.delete(d);try{URL.revokeObjectURL(d)}catch{}}if(b.clear(),n){try{n.close()}catch{}n=null}t.onDestroy?.()}}}}var Ze={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Qe={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},et=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function Pe(t){return t.replace(/[&<>"']/g,e=>Ze[e]??e)}function Y(t){return t.replace(et,"").replace(/[&<>"']/g,e=>Qe[e]??e)}function he(t,e){if(e){let r=document.getElementById(e);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=t,r}let n=document.createElement("style");return e&&(n.id=e),n.textContent=t,(document.head??document.documentElement).appendChild(n),n}function pe(t){return!!(t instanceof K&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Le(){let t=0,e=null,n=()=>{t+=1,e?.abort(),e=null},r=()=>{e?.abort();let s=++t,o=new AbortController;return e=o,{seq:s,signal:o.signal,isCurrent:()=>s===t&&!o.signal.aborted}};return{begin:r,cancel:n,async run(s){let o=r();try{let a=await s(o);return o.isCurrent()?a:void 0}catch(a){if(!o.isCurrent()||pe(a))return;throw a}}}}function Ee(t){return new Promise((e,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?e(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(t)})}function tt(t){return new Promise((e,n)=>{let r=new Image;r.onload=()=>{let s=r.naturalWidth||r.width,o=r.naturalHeight||r.height;if(s<=0||o<=0){n(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=s,a.height=o;let i=a.getContext("2d");if(!i){n(new Error("Could not obtain 2D canvas context"));return}i.drawImage(r,0,0);try{e(a.toDataURL("image/png"))}catch(l){n(l instanceof Error?l:new Error(String(l)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=t})}async function nt(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=Ae(t);if(e)return Ee(e);if(typeof Image<"u"&&typeof document<"u")return tt(t);let n=await fetch(t);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Ee(await n.blob())}async function rt(t){let e=t.cloneNode(!0),n=new Map,r=a=>{let i=n.get(a);return i||(i=nt(a),n.set(a,i)),i},s=Array.from(e.querySelectorAll("image")),o=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...s.map(async a=>{let i=a.getAttribute("href")??a.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(i.startsWith("blob:"))try{let l=await r(i);a.setAttribute("href",l),a.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&a.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",l)}catch{}}),...o.map(async a=>{let i=a.getAttribute("src")??"";if(i.startsWith("blob:"))try{let l=await r(i);a.setAttribute("src",l)}catch{}})]),e}var st={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-selection":"#0f172a","--oaks-selection-soft":"rgba(15, 23, 42, 0.14)","--oaks-selection-shadow":"drop-shadow(0 0 4px rgba(15, 23, 42, 0.48))","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},at={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-selection":"#f8fafc","--oaks-selection-soft":"rgba(248, 250, 252, 0.22)","--oaks-selection-shadow":"drop-shadow(0 0 5px rgba(248, 250, 252, 0.55))","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function ot(t){let e=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",r=(t??e)==="dark"?at:st,s=!t&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,o=[];for(let[a,i]of Object.entries(r)){let l=s?.getPropertyValue(a).trim();o.push(`${a}: ${l||i};`)}return`:root, svg {
  ${o.join(`
  `)}
}`}async function it(t,e={}){let r=e.inlineBlobImages??!0?await rt(t):t.cloneNode(!0);for(let o of e.stripSelectors??[])r.querySelectorAll(o).forEach(a=>a.remove());let s=[];if(e.resolveCssVariables&&s.push(ot(e.theme)),e.css&&s.push(e.css),s.length>0){let o=document.createElementNS("http://www.w3.org/2000/svg","style");o.textContent=s.join(`
`),r.insertBefore(o,r.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&r.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&r.setAttribute("height",String(Math.round(e.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Me(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function lt(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let n=Me(t.getAttribute("width")),r=Me(t.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let s=t.getBoundingClientRect();return{width:Math.max(1,Math.round(s.width||800)),height:Math.max(1,Math.round(s.height||600))}}async function ct(t,e={}){let n=lt(t),r=e.width??n.width,s=e.height??n.height,o=e.scale??2;if(!Number.isFinite(r)||!Number.isFinite(s)||r<=0||s<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(o)||o<=0)throw new Error("SVG rasterization scale must be a positive finite number");let a=Math.max(1,Math.round(r)),i=Math.max(1,Math.round(s)),l=Math.max(.25,o),b=e.maxCanvasPixels??64e6;a*l*(i*l)>b&&(l=Math.sqrt(b/(a*i)));let w=await it(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,resolveCssVariables:e.resolveCssVariables??!0,theme:e.theme,stripSelectors:e.stripSelectors,width:a,height:i}),A=new Blob([w],{type:"image/svg+xml;charset=utf-8"}),f=URL.createObjectURL(A);try{let p=await new Promise((P,y)=>{let x=new Image;x.onload=()=>P(x),x.onerror=()=>y(new Error("Failed to load serialized SVG into Image")),x.src=f}),g=document.createElement("canvas");g.width=Math.max(1,Math.round(a*l)),g.height=Math.max(1,Math.round(i*l));let m=g.getContext("2d");if(!m)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(m.fillStyle=e.backgroundColor,m.fillRect(0,0,g.width,g.height)),m.scale(l,l),m.drawImage(p,0,0,a,i),g}finally{URL.revokeObjectURL(f)}}async function Ie(t,e={}){let n=await ct(t,e);return(await new Promise((s,o)=>{n.toBlob(a=>a?s(a):o(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var dt=`:root {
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
`;function be(t){let e=t==="dark"?"dark":"light";he(dt,"oaks-theme-tokens"),document.documentElement.dataset.theme=e,document.documentElement.style.colorScheme=e}function $e(t){let e=globalThis;return typeof window>"u"||e.__vitest_worker__||e.process?.env?.VITEST?null:Ne(t())}var te=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}};var ut={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function De(t){return t.replace(/[&<>"']/g,e=>ut[e]??e)}function Re(t,e={}){let n=new Map,r=new Map,s=0,o=(a,i)=>{let l=i?.maxWidth??e.maxWidth??"",b=i?.maxHeight??e.maxHeight??"";return`${a}@${l}x${b}`};return{peek(a,i){return n.get(o(a,i))},async get(a,i){let l=i?.signal;if(l?.aborted)return null;let b=o(a,i);if(n.has(b))return n.get(b)??null;let v=r.get(b),w=v??{controller:new AbortController,subscribers:new Set},{controller:A,subscribers:f}=w,p=new Promise(P=>{let y=N=>{l?.removeEventListener("abort",x),f.delete(y),P(N)},x=()=>{y(null),f.size||(r.delete(b),A.abort())};f.add(y),l?.addEventListener("abort",x,{once:!0})});if(v)return p;r.set(b,w);let g=s;return(async()=>{let P=null;try{let y=await t.getMediaObjectUrl(a,{maxWidth:i?.maxWidth??e.maxWidth,maxHeight:i?.maxHeight??e.maxHeight,signal:A.signal});g!==s||A.signal.aborted?t.revokeMediaObjectUrl(y):(n.set(b,y),P=y)}catch(y){g===s&&!A.signal.aborted&&!ft(y)&&n.set(b,null)}finally{r.get(b)===w&&r.delete(b);for(let y of f)y(P)}})(),p},clear(){s+=1;for(let a of n.values())a&&t.revokeMediaObjectUrl(a);n.clear();for(let{controller:a,subscribers:i}of r.values()){for(let l of i)l(null);a.abort()}r.clear()}}}function ft(t){return!!(t instanceof te&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Be(t,e){return t.scope?.truncated===!0?!0:t.scope?.truncated===!1?!1:!!(e&&e.isEager===!1&&t.complete===!1)}var Ge=["bg","cs","de","en","es","fi","fr","hu","it","nl","pl","pt","ru","sv","uk"],mt=new Set(Ge);function X(t){let e=t?.trim().split(/[-_.@]/)[0]?.toLowerCase();return e&&mt.has(e)?e:"en"}var Oe={bg:{sourcePartial:"\u0418\u0437\u0445\u043E\u0434\u043D\u0438\u0442\u0435 \u0434\u0430\u043D\u043D\u0438 \u043C\u043E\u0436\u0435 \u0434\u0430 \u0441\u0430 \u043D\u0435\u043F\u044A\u043B\u043D\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0430\u0442 \u0435 \u043B\u0438\u043C\u0438\u0442\u044A\u0442 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u0438. \u0420\u0435\u0437\u0443\u043B\u0442\u0430\u0442\u0438\u0442\u0435 \u0441\u0430 \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u0438.",missingRelatives:"\u041D\u044F\u043A\u043E\u0438 \u0440\u043E\u0434\u043D\u0438\u043D\u0438 \u043D\u0435 \u043C\u043E\u0436\u0430\u0445\u0430 \u0434\u0430 \u0431\u044A\u0434\u0430\u0442 \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438.",promote:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435"},cs:{sourcePartial:"Zdrojov\xE1 data mohou b\xFDt ne\xFApln\xE1.",clipped:"Byl dosa\u017Een limit profil\u016F. V\xFDsledky jsou \u010D\xE1ste\u010Dn\xE9.",missingRelatives:"N\u011Bkter\xE9 p\u0159\xEDbuzn\xE9 se nepoda\u0159ilo na\u010D\xEDst.",promote:"Zobrazit graf pro tuto osobu"},de:{sourcePartial:"Die Quelldaten sind m\xF6glicherweise unvollst\xE4ndig.",clipped:"Profillimit erreicht. Die Ergebnisse sind unvollst\xE4ndig.",missingRelatives:"Einige Verwandte konnten nicht geladen werden.",promote:"Diagramm f\xFCr diese Person anzeigen"},en:{sourcePartial:"Source data may be incomplete.",clipped:"Profile limit reached. Results are partial.",missingRelatives:"Some relatives could not be loaded.",promote:"Show chart for this person"},es:{sourcePartial:"Los datos de origen pueden estar incompletos.",clipped:"Se alcanz\xF3 el l\xEDmite de perfiles. Los resultados son parciales.",missingRelatives:"No se pudieron cargar algunos parientes.",promote:"Mostrar gr\xE1fico de esta persona"},fi:{sourcePartial:"L\xE4hdetiedot saattavat olla puutteellisia.",clipped:"Profiiliraja saavutettu. Tulokset ovat osittaisia.",missingRelatives:"Joitakin sukulaisia ei voitu ladata.",promote:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle"},fr:{sourcePartial:"Les donn\xE9es sources peuvent \xEAtre incompl\xE8tes.",clipped:"Limite de profils atteinte. Les r\xE9sultats sont partiels.",missingRelatives:"Certains proches n'ont pas pu \xEAtre charg\xE9s.",promote:"Afficher le graphique pour cette personne"},hu:{sourcePartial:"A forr\xE1sadatok hi\xE1nyosak lehetnek.",clipped:"A profillimit el\xE9rve. Az eredm\xE9nyek r\xE9szlegesek.",missingRelatives:"N\xE9h\xE1ny rokont nem siker\xFClt bet\xF6lteni.",promote:"Diagram megjelen\xEDt\xE9se ehhez a szem\xE9lyhez"},it:{sourcePartial:"I dati di origine potrebbero essere incompleti.",clipped:"Limite di profili raggiunto. I risultati sono parziali.",missingRelatives:"Alcuni parenti non sono stati caricati.",promote:"Mostra il grafico per questa persona"},nl:{sourcePartial:"De brongegevens zijn mogelijk onvolledig.",clipped:"Profiellimiet bereikt. De resultaten zijn onvolledig.",missingRelatives:"Sommige verwanten konden niet worden geladen.",promote:"Diagram voor deze persoon tonen"},pl:{sourcePartial:"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.",clipped:"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.",missingRelatives:"Brakuje danych o krewnych.",promote:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105"},pt:{sourcePartial:"Os dados de origem podem estar incompletos.",clipped:"Limite de perfis atingido. Os resultados s\xE3o parciais.",missingRelatives:"N\xE3o foi poss\xEDvel carregar alguns parentes.",promote:"Mostrar gr\xE1fico para esta pessoa"},ru:{sourcePartial:"\u0418\u0441\u0445\u043E\u0434\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u043C\u043E\u0433\u0443\u0442 \u0431\u044B\u0442\u044C \u043D\u0435\u043F\u043E\u043B\u043D\u044B\u043C\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0443\u0442 \u043B\u0438\u043C\u0438\u0442 \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u044B\u0435.",missingRelatives:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043D\u0435\u043A\u043E\u0442\u043E\u0440\u044B\u0445 \u0440\u043E\u0434\u0441\u0442\u0432\u0435\u043D\u043D\u0438\u043A\u043E\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430"},sv:{sourcePartial:"K\xE4lldata kan vara ofullst\xE4ndiga.",clipped:"Profilgr\xE4nsen har n\xE5tts. Resultaten \xE4r ofullst\xE4ndiga.",missingRelatives:"Vissa sl\xE4ktingar kunde inte laddas.",promote:"Visa diagram f\xF6r denna person"},uk:{sourcePartial:"\u0412\u0438\u0445\u0456\u0434\u043D\u0456 \u0434\u0430\u043D\u0456 \u043C\u043E\u0436\u0443\u0442\u044C \u0431\u0443\u0442\u0438 \u043D\u0435\u043F\u043E\u0432\u043D\u0438\u043C\u0438.",clipped:"\u0414\u043E\u0441\u044F\u0433\u043D\u0443\u0442\u043E \u043B\u0456\u043C\u0456\u0442 \u043F\u0440\u043E\u0444\u0456\u043B\u0456\u0432. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0438 \u0447\u0430\u0441\u0442\u043A\u043E\u0432\u0456.",missingRelatives:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0435\u044F\u043A\u0438\u0445 \u0440\u043E\u0434\u0438\u0447\u0456\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438"}},V=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(e,n){this.sourcePartial||=Be(e,n)}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(e){let n=Oe[X(e)];return[this.sourcePartial&&n.sourcePartial,this.clipped&&n.clipped,this.missingRelatives&&n.missingRelatives].filter(Boolean).join(" ")}};function Te(t,e){if(!e)return t;let n=t.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!n)throw new Error("Missing SVG dimensions");let r=Math.max(Number(n[1]),e.length*9+32),s=Number(n[2])+32;return t.replace(n[0],n[0].replace(/width="\d+" height="\d+"/,`width="${r}" height="${s}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${r} ${s}"`)).replace("</svg>",`<rect y="${s-32}" width="${r}" height="32" fill="#f1f5f9"/><text x="12" y="${s-11}" font-family="sans-serif" font-size="13" fill="#334155">${De(e)}</text></svg>`)}function ze(t,e){let n=Number(t.getAttribute("width"))*e,r=Number(t.getAttribute("height"))*e;if(!(n>0&&r>0&&n<=16384&&r<=16384&&n*r<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var ne=class{notice=document.createElement("div");promote;section;mount(e){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",e?(this.promote=document.createElement("button"),this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=e,this.section.prepend(this.notice,this.promote)):this.section.prepend(this.notice)}update(e,n,r,s){this.section.lang=e.lang,this.section.setAttribute("aria-label",e.title),this.notice.textContent=n,this.notice.hidden=!n,this.promote&&(this.promote.hidden=!r||r===s,this.promote.textContent=Oe[X(e.lang)].promote)}destroy(){this.section?.remove()}};var re=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],se=["January","February","March","April","May","June","July","August","September","October","November","December"];function I(t){return typeof t=="string"?t.trim():""}function ye(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function ke(t){let e=I(t);if(!e||e.startsWith("0000"))return"unknown";let n=/^(\d{3,4})/.exec(e);if(!n)return"unknown";let r=Number.parseInt(n[1],10);return!Number.isFinite(r)||r<=0?"unknown":`${Math.floor(r/10)*10}s`}function _e(t){let e=I(t);return e||"0000-00-00"}function ae(t){if(!t)return;let e=Array.isArray(t)?t.map(r=>[String(r.Id??r.Name??""),r]):Object.entries(t);if(e.length===0)return;let n={};for(let[r,s]of e){if(!s||typeof s!="object")continue;let o=oe(s,!1),a=o.Id>0?String(o.Id):r;a&&(n[a]=o)}return Object.keys(n).length>0?n:void 0}function oe(t,e=!0){let n=ye(t.Id),r=I(t.Name)||(n>0?String(n):""),s=I(t.FirstName),o=I(t.MiddleName),a=I(t.RealName)||s,i=I(t.LastNameAtBirth),l=I(t.LastNameCurrent)||i,b=I(t.LongName),v=I(t.LongNamePrivate),w=I(t.ShortName),A=I(t.BirthName),f=I(t.BirthNamePrivate),g=[a||s,l||i].filter(Boolean).join(" ").trim(),m=[I(t.Prefix),s||a,o,i&&l&&i!==l?`(${i}) ${l}`:l||i,I(t.Suffix)].filter(Boolean).join(" ").trim(),P=[s||a,o,i].filter(Boolean).join(" ").trim(),y=b||m||v||g||r||"Unknown",x=v||y,N=w||g||x||y||r||"Unknown",$=A||P||N,D=f||$,O=_e(t.BirthDate),d=_e(t.DeathDate),u=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},k={BirthDate:u.BirthDate??(O!=="0000-00-00"?"certain":""),DeathDate:u.DeathDate??(d!=="0000-00-00"?"certain":""),...u},M=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,c=typeof t.IsLiving=="number"?t.IsLiving:d!=="0000-00-00"?0:1,h=I(t.marriage_date)||void 0,C=I(t.marriage_location)||void 0,E=I(t.marriage_end_date)||void 0,{Parents:R,Spouses:S,Children:L,Siblings:B,...j}=t,z={...j,Id:n,Name:r,ShortName:N,BirthName:$,BirthNamePrivate:D,LongName:y,LongNamePrivate:x,RealName:a,FirstName:s,MiddleName:o,LastNameAtBirth:i,LastNameCurrent:l,Gender:I(t.Gender),BirthDate:O,DeathDate:d,BirthDateDecade:I(t.BirthDateDecade)||ke(O),DeathDateDecade:I(t.DeathDateDecade)||ke(d),BirthLocation:I(t.BirthLocation),DeathLocation:I(t.DeathLocation),Father:ye(t.Father),Mother:ye(t.Mother),IsLiving:c,Privacy:M,DataStatus:k,...h?{marriage_date:h}:{},...C?{marriage_location:C}:{},...E?{marriage_end_date:E}:{}};if(e){let U=ae(R),q=ae(S),F=ae(L),G=ae(B);U&&(z.Parents=U),q&&(z.Spouses=q),F&&(z.Children=F),G&&(z.Siblings=G)}return z}function ie(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,DataStatus:{...t.DataStatus,...e.DataStatus,BirthDate:e.BirthDate==="0000-00-00"?t.DataStatus.BirthDate:e.DataStatus.BirthDate,DeathDate:e.DeathDate==="0000-00-00"?t.DataStatus.DeathDate:e.DataStatus.DeathDate},BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function ve(t,e,n={}){if(!t)return n.returnUnknown??"[unknown]";let r=I(t[e]),s=`${e}Decade`,o=I(t[s]),a=n.returnUnknown??"[unknown]";if(!r||r==="0000-00-00")return o&&o!=="unknown"?o:a;let i=r.split("-"),l=Number.parseInt(i[0]??"0",10),b=Number.parseInt(i[1]??"0",10),v=Number.parseInt(i[2]??"0",10);if(!Number.isFinite(l)||l<=0)return o&&o!=="unknown"?o:a;let w=n.formatString??"D MMM YYYY",A=Number.isFinite(b)&&b>=1&&b<=12,f=A&&Number.isFinite(v)&&v>=1&&v<=31,p;if(w==="YYYY")p=String(l);else if(w==="YYYY-MM-DD"){let g=A?String(b).padStart(2,"0"):"00",m=f?String(v).padStart(2,"0"):"00";p=`${String(l).padStart(4,"0")}-${g}-${m}`}else w==="MMMM D, YYYY"?f?p=`${se[b-1]} ${v}, ${l}`:A?p=`${se[b-1]} ${l}`:p=String(l):w==="MMM D, YYYY"?f?p=`${re[b-1]} ${v}, ${l}`:A?p=`${re[b-1]} ${l}`:p=String(l):w==="D MMMM YYYY"?f?p=`${v} ${se[b-1]} ${l}`:A?p=`${se[b-1]} ${l}`:p=String(l):f?p=`${v} ${re[b-1]} ${l}`:A?p=`${re[b-1]} ${l}`:p=String(l);if(n.withCertainty!==!1){let g=t.DataStatus?.[e],m=gt(g,n.statusFormat??"abbreviations");if(m)return`${m} ${p}`}return p}function gt(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function we(t,e={}){if(!t)return"Unknown";let n=[],r=I(t.Prefix),s=I(t.FirstName)||I(t.RealName),o=I(t.MiddleName),a=e.noNicknames?"":I(t.Nicknames),i=I(t.LastNameAtBirth),l=I(t.LastNameCurrent),b=I(t.Suffix);return r&&n.push(r),s&&n.push(s),o&&n.push(o),a&&n.push(`"${a}"`),i&&l&&i!==l?n.push(`(${i}) ${l}`):(l||i)&&n.push(l||i),b&&n.push(b),n.join(" ").trim()||I(t.LongNamePrivate)||I(t.LongName)||I(t.ShortName)||I(t.Name)||"Unknown"}var J=class extends Error{constructor(e){super(e),this.name="ViewError"}},ce=class{close(){}},Z=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function le(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function T(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var de=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,n={}){this.ctx=e,this.callbacks=n,this.mediaCache=Re(e),this.WikiTreeAPI={Person:Z,getPerson:(r,s,o,a)=>this.getPerson(r,s,o,a),getPeople:(r,s,o,a)=>this.getPeople(r,s,o,a),getAncestors:(r,s,o,a)=>this.getAncestors(r,s,o,a),getRelatives:(r,s,o,a)=>this.getRelatives(r,s,o,a),postToAPI:(r,s)=>this.postToAPI(r,s),cookie:(r,s)=>this.cookie(r,s)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:r=>this.callbacks.onStatus?.("notice",r),showWarning:r=>this.callbacks.onStatus?.("warning",r),showError:r=>this.callbacks.onStatus?.("error",r),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:r=>{this.infoPanelHtml=r,this.callbacks.onInfoPanel?.(r,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:r=>{let s=this.resolveToOaksId(r);s&&(this.ctx.setRootPerson(s),this.callbacks.onNavigatePerson?.(s))},selectPerson:r=>{let s=this.resolveToOaksId(r);s&&(this.ctx.selectPerson(s),this.callbacks.onSelectPerson?.(s))}}}resolveToOaksId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;if(this.peopleByOaksId.has(n))return n;if(/^\d+$/.test(n)){let r=Number.parseInt(n,10),s=this.numericIdToOaksId.get(r);if(s)return s}return n}resolveToNumericId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;let r=this.oaksIdToNumericId.get(n);if(r!==void 0)return r;if(/^\d+$/.test(n)){let s=Number.parseInt(n,10);if(this.peopleByNumericId.has(s))return s}return null}getCachedPerson(e){let n=String(e).trim();if(n){if(this.peopleByOaksId.has(n))return this.peopleByOaksId.get(n);if(/^\d+$/.test(n))return this.peopleByNumericId.get(Number.parseInt(n,10))}}async getPhotoBlobUrl(e,n=128,r=128){let s=typeof e=="object"?e:this.getCachedPerson(e);if(!s)return null;let o=this.mediaIndex.get(s.Name)??(typeof s.Photo=="string"&&s.Photo?s.Photo:void 0);return o?this.mediaCache.get(o,{maxWidth:n,maxHeight:r}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let n={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:ce,ViewError:J,wtDate:ve,wtCompleteName:we},r={};for(let s of Object.keys(n))r[s]=e[s],e[s]=n[s];this.savedGlobals=r,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,n]of Object.entries(this.savedGlobals))n===void 0?delete this.installedTarget[e]:this.installedTarget[e]=n;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e,n,r){T(n);let s=this.oaksIdToNumericId.get(e);if(s!==void 0)return String(s);let o=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n});T(n),r?.observe(o,this.ctx.init?.sourceInfo),this.ingestData(o.data);let a=this.oaksIdToNumericId.get(e);return a!==void 0?String(a):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[r,s]of Object.entries(e.mediaIndex))r&&s&&this.mediaIndex.set(r,s);let n=[];for(let r of e.people??[]){let s=oe(r,!0),o=this.storePerson(s);n.push(o);for(let a of[s.Parents,s.Spouses,s.Children,s.Siblings])if(a)for(let i of Object.values(a))this.storePerson(i)}return n}storePerson(e){let n=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),r=ie(n,e);return r.Id>0&&(this.peopleByNumericId.set(r.Id,r),r.Name&&(this.numericIdToOaksId.set(r.Id,r.Name),this.oaksIdToNumericId.set(r.Name,r.Id))),r.Name&&this.peopleByOaksId.set(r.Name,r),r}async getPerson(e,n,r,s,o){T(o);let a=this.resolveToOaksId(n);if(!a)return null;let i=await this.ctx.getPeople({ids:[a],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:o});T(o),this.ingestData(i.data);let l=this.getCachedPerson(n)??this.getCachedPerson(a);return l?new Z(l):null}async getScopedPeople(e,n,r,s={}){let o=s.scope??new V,[,a,i]=await this.getPeople(e,n,r,{...s,scope:o});return{people:i,byKey:a,scope:o}}async getPeople(e,n,r,s={}){let{signal:o}=s;T(o);let a=le(n);if(a.length===0)return["",{},{}];let i=a.map(N=>({rawKey:N,oaksId:this.resolveToOaksId(N)??N})),l=typeof s.ancestors=="number"&&s.ancestors>0?Math.trunc(s.ancestors):0,b=typeof s.descendants=="number"&&s.descendants>0?Math.trunc(s.descendants):0,v=typeof s.nuclear=="number"&&s.nuclear>0?Math.trunc(s.nuclear):0,w=typeof s.limit=="number"&&s.limit>0?Math.trunc(s.limit):1e3,A=new Map,f=N=>{for(let $ of N){let D=$.Id>0?String($.Id):$.Name;if(!D)continue;let O=A.get(D);A.set(D,ie(O,$))}},p=[];if(l>0)for(let{oaksId:N}of i)p.push(this.ctx.getAncestors({personId:N,generations:l},{signal:o}).then($=>{T(o),s.scope?.observe($,this.ctx.init?.sourceInfo);let D=this.ingestData($.data);f(D)}));if(b>0)for(let{oaksId:N}of i)p.push(this.ctx.getDescendants({personId:N,generations:b},{signal:o}).then($=>{T(o),s.scope?.observe($,this.ctx.init?.sourceInfo);let D=this.ingestData($.data);f(D)}));if(v>0||l===0&&b===0){let N=[...new Set(i.map($=>$.oaksId))];p.push(this.ctx.getPeople({ids:N,depth:v,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:o}).then($=>{T(o),s.scope?.observe($,this.ctx.init?.sourceInfo);let D=this.ingestData($.data);f(D)}))}await Promise.all(p),T(o),s.scope&&A.size>w&&(s.scope.clipped=!0);let g=new Set(i.map(N=>N.oaksId)),m=[...A].sort(([,N],[,$])=>Number(g.has($.Name))-Number(g.has(N.Name))),P={},y=0;for(let[N,$]of m){if(y>=w)break;P[N]=$,y++}let x={};for(let{rawKey:N,oaksId:$}of i){let D=this.getCachedPerson(N)??this.getCachedPerson($);D&&A.has(D.Id?String(D.Id):D.Name)?x[N]={Id:D.Id,Name:D.Name,status:""}:x[N]={status:"Not found"}}return["",x,P]}async getAncestors(e,n,r=5,s,o){T(o);let a=this.resolveToOaksId(n);if(!a)return[];let i=await this.ctx.getAncestors({personId:a,generations:Math.max(0,Math.trunc(r))},{signal:o});return T(o),this.ingestData(i.data)}async getRelatives(e,n,r,s={}){let{signal:o}=s;T(o);let a=le(n);if(a.length===0)return[];let i=a.map(w=>this.resolveToOaksId(w)??w),l=s.getParents!==void 0||s.getChildren!==void 0||s.getSiblings!==void 0||s.getSpouses!==void 0,b=await this.ctx.getPeople({ids:i,depth:0,includeParents:l?!!s.getParents:!0,includeChildren:l?!!s.getChildren:!0,includeSiblings:l?!!s.getSiblings:!0,includeSpouses:l?!!s.getSpouses:!0},{signal:o});T(o),this.ingestData(b.data);let v=[];for(let w=0;w<a.length;w++){let A=this.getCachedPerson(a[w])??this.getCachedPerson(i[w]);A&&v.push({key:a[w],person:A})}return v}async postToAPI(e,n){T(n);let r=e.appId??"OAKS",s=e.action;switch(s){case"getPerson":case"getProfile":{let o=e.key??le(e.keys)[0];if(o==null)return[{status:"Missing key"}];let a=await this.getPerson(r,o,e.fields,void 0,n);return T(n),a?[{status:"",user_name:a.getName(),person:a._data,profile:a._data}]:[{status:"Not found",user_name:String(o)}]}case"getPeople":{let[o,a,i]=await this.getPeople(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return T(n),[{status:o,resultByKey:a,people:i}]}case"getAncestors":{let o=e.key??le(e.keys)[0];if(o==null)return[{status:"Missing key",ancestors:[]}];let a=await this.getAncestors(r,o,e.depth??5,e.fields,n);return T(n),[{status:"",ancestors:a}]}case"getRelatives":{let o=await this.getRelatives(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return T(n),[{status:"",items:o}]}default:throw new J(`WikiTree API action "${s}" is not available in offline OAKS mode.`)}}cookie(e,n){return e===void 0?Object.fromEntries(this.cookieJar.entries()):n===void 0?this.cookieJar.get(e)??null:n===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(n)),String(n))}};function xe(t,e){return new de(t,e)}function ht(t,e,n,r,s){let o=e==="dark",a=s??(o?"#0f172a":"#ffffff"),i=o?"#1e293b":"#f8fafc",l=o?"#1e293b":"#f1f5f9",b=o?"#334155":"#cbd5e1",v=o?"#f1f5f9":"#0f172a",w=o?"#94a3b8":"#475569",A=o?"#38bdf8":"#0369a1",f=20,p=[44,195,92,78,70,70,76,86,76,82,78,78],g=p.reduce((S,L)=>S+L,0),m=g+f*2,P=30,y=54,x=56,N=y+x+18,$=N+34+t.rows.length*P+f,D=t.mode==="ancestors"?n.ancestors:n.descendants,O=r||n.summaryTitle(t.rootName,D),d=[{label:n.avgGenLength,value:t.overallAvgGenLength!==null?`${t.overallAvgGenLength} ${n.yearsUnit}`:"\u2014"},{label:n.avgLifespan,value:t.overallAvgLifespan!==null?`${t.overallAvgLifespan} ${n.yearsUnit}`:"\u2014"},{label:n.oldestRelative,value:t.oldestOverall?`${t.oldestOverall.displayName} (${n.yearsOld(t.oldestOverall.age.annotatedAge)})`:"\u2014"}],u=12,k=(g-u*(d.length-1))/d.length,M=[];d.forEach((S,L)=>{let B=f+L*(k+u);M.push(`<clipPath id="st-card-${L}"><rect x="${B+6}" y="${y}" width="${Math.max(20,k-14)}" height="${x}"/></clipPath>`)});let c=f;p.forEach((S,L)=>{M.push(`<clipPath id="st-col-${L}"><rect x="${c+2}" y="${N}" width="${Math.max(10,S-6)}" height="${$-N}"/></clipPath>`),c+=S});let h=[`<svg xmlns="http://www.w3.org/2000/svg" width="${m}" height="${$}" viewBox="0 0 ${m} ${$}">`,`<defs>${M.join("")}</defs>`,`<rect width="100%" height="100%" fill="${a}"/>`,`<text x="${f}" y="${f+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" font-weight="700" fill="${v}">${Y(O)}</text>`];d.forEach((S,L)=>{let B=f+L*(k+u);h.push(`<rect x="${B}" y="${y}" width="${k}" height="${x}" rx="8" fill="${i}" stroke="${b}"/>`,`<g clip-path="url(#st-card-${L})"><text x="${B+12}" y="${y+20}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" fill="${w}">${Y(S.label)}</text><text x="${B+12}" y="${y+42}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="13.5" font-weight="700" fill="${A}">${Y(S.value)}</text></g>`)});let C=[n.colGen,n.colRelation,n.colProfiles,n.colWithBirth,n.colEarliest,n.colLatest,n.colAvgBirth,n.colAvgMarrAge,n.colGenLength,n.colAvgLifespan,n.colAvgChildren,n.colAvgSiblings],E=f;h.push(`<rect x="${f}" y="${N}" width="${g}" height="34" fill="${l}" stroke="${b}"/>`),C.forEach((S,L)=>{h.push(`<g clip-path="url(#st-col-${L})"><text x="${E+8}" y="${N+21}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="${w}">${Y(S)}</text></g>`),E+=p[L]});let R=S=>S===null?"\u2014":String(S);return t.rows.forEach((S,L)=>{let B=N+34+L*P,j=L%2===1?i:a;h.push(`<rect x="${f}" y="${B}" width="${g}" height="${P}" fill="${j}" stroke="${b}" stroke-width="0.75"/>`);let z=t.mode==="ancestors"&&!t.includeSiblings?`${S.profileCount} (${S.uniqueCount}) / ${S.expectedCount}`:String(S.uniqueCount),U=[String(S.generationNumber),S.relationLabel,z,`${S.withBirthYear}/${S.uniqueCount}`,R(S.earliestBirthYear),R(S.latestBirthYear),R(S.avgBirthYear),R(S.avgMarriageAge),R(S.genLength),R(S.avgLifespan),R(S.avgChildren),R(S.avgSiblings)],q=f;U.forEach((F,G)=>{h.push(`<g clip-path="url(#st-col-${G})"><text x="${q+8}" y="${B+19}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="${G===1?"600":"400"}" fill="${G===1?A:v}">${Y(F)}</text></g>`),q+=p[G]})}),h.push("</svg>"),h.join("")}async function Fe(t,e,n){let r=e==="print-html"?"light":t.theme,s=typeof n?.backgroundColor=="string"?n.backgroundColor:e==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#ffffff",o=ht(t.report,r,t.messages,typeof n?.title=="string"?n.title:void 0,s),a=Te(o,t.notice),i=(t.rootOaksId||"stats").replace(/[^a-zA-Z0-9_-]+/g,"_");if(e==="svg")return{mimeType:"image/svg+xml",data:a,filename:`${i}-stats.svg`};if(e==="png"){let l=new DOMParser().parseFromString(a,"image/svg+xml").documentElement,b=typeof n?.scale=="number"&&Number.isFinite(n.scale)&&n.scale>0?n.scale:2;return ze(l,b),{mimeType:"image/png",data:await Ie(l,{scale:b,backgroundColor:s,inlineBlobImages:!1}),filename:`${i}-stats.png`}}if(e==="print-html"){let l=Pe(`${t.messages.title} \u2014 ${t.report.rootName}`);return{mimeType:"text/html",data:`<!doctype html>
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
<body>${a}</body>
</html>`,filename:`${i}-stats.html`}}throw new Error(`Unsupported export format: ${e}`)}function _(t){return(e,n,r)=>{let s=n==="ancestors"&&r?t.sibSuffix:"";return e===0?n==="ancestors"&&r?t.selfSib:t.self:n==="ancestors"?e===1?`${t.parents}${s}`:e===2?`${t.grandparents}${s}`:e===3?`${t.greatGrandparents}${s}`:`${e-2}\xD7 ${t.greatGrandparents}${s}`:e===1?t.children:e===2?t.grandchildren:e===3?t.greatGrandchildren:`${e-2}\xD7 ${t.greatGrandchildren}`}}var pt={lang:"en",title:"Generational Statistics",ancestors:"Ancestors",descendants:"Descendants",loading:"Calculating generational statistics\u2026",emptyNoRoot:"Select a person to compute generational statistics.",emptyError:t=>`Unable to load profiles for ${t}.`,summaryTitle:(t,e)=>`Statistics for ${t} (${e})`,avgGenLength:"Avg. Generation Length",avgLifespan:"Avg. Lifespan",oldestRelative:"Oldest Relative",oldestMale:"Oldest Male",oldestFemale:"Oldest Female",yearsOld:t=>`${t} yrs`,yearsUnit:"yrs",colGen:"Gen",colRelation:"Relation",colProfiles:"Profiles",colWithBirth:"w/ Birth Yr",colEarliest:"Earliest",colLatest:"Latest",colAvgBirth:"Avg Birth",colAvgMarrAge:"Marr. Age",colGenLength:"Gen Len",colAvgLifespan:"Lifespan",colAvgChildren:"Children",colAvgSiblings:"Siblings",drilldownHint:"Click a relation to inspect people in that generation.",closeDrilldown:"Close",drillColName:"Name",drillColBirth:"Birth",drillColMarrAge:"Marr. Age",drillColMarriage:"Marriage",drillColDeathAge:"Lifespan",drillColDeath:"Death",drillColChildren:"Children",drillColSiblings:"Siblings",focusPerson:"Set as root",settingsMode:"Mode",settingsMaxGenerations:"Max generations",settingsGender:"Gender filter",settingsGenderAll:"All",settingsGenderMale:"Males only",settingsGenderFemale:"Females only",settingsIncludeSiblings:"Include siblings (ancestors)",relationName(t,e,n){let r=e==="ancestors"&&n?" & siblings":"";return t===0?e==="ancestors"&&n?"Self & siblings":"Self":e==="ancestors"?t===1?`Parents${r}`:t===2?`Grandparents${r}`:t===3?`Great-Grandparents${r}`:`${t-2}\xD7 Great-Grandparents${r}`:t===1?"Children":t===2?"Grandchildren":t===3?"Great-Grandchildren":`${t-2}\xD7 Great-Grandchildren`}},bt={lang:"pl",title:"Statystyki pokoleniowe",ancestors:"Przodkowie",descendants:"Potomkowie",loading:"Obliczanie statystyk pokoleniowych\u2026",emptyNoRoot:"Wybierz osob\u0119, aby obliczy\u0107 statystyki pokoleniowe.",emptyError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 profili dla ${t}.`,summaryTitle:(t,e)=>`Statystyki dla: ${t} (${e})`,avgGenLength:"\u015Ar. d\u0142ugo\u015B\u0107 pokolenia",avgLifespan:"\u015Ar. d\u0142ugo\u015B\u0107 \u017Cycia",oldestRelative:"Najstarsza osoba",oldestMale:"Najstarszy m\u0119\u017Cczyzna",oldestFemale:"Najstarsza kobieta",yearsOld:t=>`${t} lat`,yearsUnit:"lat",colGen:"Pok.",colRelation:"Relacja",colProfiles:"Profile",colWithBirth:"Z rokiem ur.",colEarliest:"Najwcz. ur.",colLatest:"Najp\xF3\u017An. ur.",colAvgBirth:"\u015Ar. rok ur.",colAvgMarrAge:"\u015Ar. wiek \u015Bl.",colGenLength:"D\u0142. pokol.",colAvgLifespan:"\u015Ar. \u017Cycie",colAvgChildren:"\u015Ar. dzieci",colAvgSiblings:"\u015Ar. rodz.",drilldownHint:"Kliknij relacj\u0119, aby zobaczy\u0107 osoby w danym pokoleniu.",closeDrilldown:"Zamknij",drillColName:"Osoba",drillColBirth:"Urodzenie",drillColMarrAge:"Wiek \u015Bl.",drillColMarriage:"\u015Alub",drillColDeathAge:"Wiek",drillColDeath:"\u015Amier\u0107",drillColChildren:"Dzieci",drillColSiblings:"Rodz.",focusPerson:"Ustaw jako korze\u0144",settingsMode:"Tryb",settingsMaxGenerations:"Maks. pokole\u0144",settingsGender:"P\u0142e\u0107",settingsGenderAll:"Wszystkie",settingsGenderMale:"Tylko m\u0119\u017Cczy\u017Ani",settingsGenderFemale:"Tylko kobiety",settingsIncludeSiblings:"Uwzgl\u0119dnij rodze\u0144stwo",relationName(t,e,n){let r=e==="ancestors"&&n?" i rodze\u0144stwo":"";return t===0?e==="ancestors"&&n?"Osoba g\u0142\xF3wna i rodze\u0144stwo":"Osoba g\u0142\xF3wna":e==="ancestors"?t===1?`Rodzice${r}`:t===2?`Dziadkowie${r}`:t===3?`Pradziadkowie${r}`:`${t-2}\xD7 Pradziadkowie${r}`:t===1?"Dzieci":t===2?"Wnuki":t===3?"Prawnuki":`${t-2}\xD7 Prawnuki`}},yt={bg:{lang:"bg",title:"\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430 \u043F\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",ancestors:"\u041F\u0440\u0435\u0434\u0446\u0438",descendants:"\u041F\u043E\u0442\u043E\u043C\u0446\u0438",loading:"\u0418\u0437\u0447\u0438\u0441\u043B\u044F\u0432\u0430\u043D\u0435 \u043D\u0430 \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430\u0442\u0430 \u043F\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F\u2026",emptyNoRoot:"\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u043B\u0438\u0446\u0435, \u0437\u0430 \u0434\u0430 \u0438\u0437\u0447\u0438\u0441\u043B\u0438\u0442\u0435 \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430 \u043F\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F.",emptyError:t=>`\u041D\u0435\u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u0438\u0442\u0435 \u0437\u0430 ${t}.`,summaryTitle:(t,e)=>`\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430 \u0437\u0430 ${t} (${e})`,avgGenLength:"\u0421\u0440. \u0434\u044A\u043B\u0436\u0438\u043D\u0430 \u043D\u0430 \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435",avgLifespan:"\u0421\u0440. \u043F\u0440\u043E\u0434\u044A\u043B\u0436\u0438\u0442\u0435\u043B\u043D\u043E\u0441\u0442 \u043D\u0430 \u0436\u0438\u0432\u043E\u0442\u0430",oldestRelative:"\u041D\u0430\u0439-\u0432\u044A\u0437\u0440\u0430\u0441\u0442\u0435\u043D \u0440\u043E\u0434\u043D\u0438\u043D\u0430",oldestMale:"\u041D\u0430\u0439-\u0432\u044A\u0437\u0440\u0430\u0441\u0442\u0435\u043D \u043C\u044A\u0436",oldestFemale:"\u041D\u0430\u0439-\u0432\u044A\u0437\u0440\u0430\u0441\u0442\u043D\u0430 \u0436\u0435\u043D\u0430",yearsOld:t=>`${t} \u0433.`,yearsUnit:"\u0433.",colGen:"\u041F\u043E\u043A.",colRelation:"\u0412\u0440\u044A\u0437\u043A\u0430",colProfiles:"\u041F\u0440\u043E\u0444\u0438\u043B\u0438",colWithBirth:"\u0421 \u0433\u043E\u0434. \u0440\u0430\u0436\u0434.",colEarliest:"\u041D\u0430\u0439-\u0440\u0430\u043D\u043D\u043E",colLatest:"\u041D\u0430\u0439-\u043A\u044A\u0441\u043D\u043E",colAvgBirth:"\u0421\u0440. \u0440\u0430\u0436\u0434.",colAvgMarrAge:"\u0412\u044A\u0437\u0440. \u0431\u0440\u0430\u043A",colGenLength:"\u0414\u044A\u043B\u0436. \u043F\u043E\u043A.",colAvgLifespan:"\u0416\u0438\u0432\u043E\u0442",colAvgChildren:"\u0414\u0435\u0446\u0430",colAvgSiblings:"\u0411\u0440\u0430\u0442\u044F/\u0441\u0435\u0441\u0442\u0440\u0438",drilldownHint:"\u0429\u0440\u0430\u043A\u043D\u0435\u0442\u0435 \u0432\u044A\u0440\u0445\u0443 \u0432\u0440\u044A\u0437\u043A\u0430, \u0437\u0430 \u0434\u0430 \u0440\u0430\u0437\u0433\u043B\u0435\u0434\u0430\u0442\u0435 \u0445\u043E\u0440\u0430\u0442\u0430 \u0432 \u0442\u043E\u0432\u0430 \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435.",closeDrilldown:"\u0417\u0430\u0442\u0432\u043E\u0440\u0438",drillColName:"\u0418\u043C\u0435",drillColBirth:"\u0420\u0430\u0436\u0434\u0430\u043D\u0435",drillColMarrAge:"\u0412\u044A\u0437\u0440. \u0431\u0440\u0430\u043A",drillColMarriage:"\u0411\u0440\u0430\u043A\u043E\u0441\u044A\u0447\u0435\u0442\u0430\u043D\u0438\u0435",drillColDeathAge:"\u0412\u044A\u0437\u0440\u0430\u0441\u0442",drillColDeath:"\u0421\u043C\u044A\u0440\u0442",drillColChildren:"\u0414\u0435\u0446\u0430",drillColSiblings:"\u0411\u0440\u0430\u0442\u044F/\u0441\u0435\u0441\u0442\u0440\u0438",focusPerson:"\u0417\u0430\u0434\u0430\u0439 \u043A\u0430\u0442\u043E \u043E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435",settingsMode:"\u0420\u0435\u0436\u0438\u043C",settingsMaxGenerations:"\u041C\u0430\u043A\u0441. \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",settingsGender:"\u0424\u0438\u043B\u0442\u044A\u0440 \u043F\u043E \u043F\u043E\u043B",settingsGenderAll:"\u0412\u0441\u0438\u0447\u043A\u0438",settingsGenderMale:"\u0421\u0430\u043C\u043E \u043C\u044A\u0436\u0435",settingsGenderFemale:"\u0421\u0430\u043C\u043E \u0436\u0435\u043D\u0438",settingsIncludeSiblings:"\u0412\u043A\u043B\u044E\u0447\u0438 \u0431\u0440\u0430\u0442\u044F \u0438 \u0441\u0435\u0441\u0442\u0440\u0438 (\u043F\u0440\u0435\u0434\u0446\u0438)",relationName:_({self:"\u041E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435",selfSib:"\u041E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435 \u0438 \u0431\u0440\u0430\u0442\u044F/\u0441\u0435\u0441\u0442\u0440\u0438",parents:"\u0420\u043E\u0434\u0438\u0442\u0435\u043B\u0438",grandparents:"\u0411\u0430\u0431\u0438 \u0438 \u0434\u044F\u0434\u043E\u0432\u0446\u0438",greatGrandparents:"\u041F\u0440\u0430\u0431\u0430\u0431\u0438 \u0438 \u043F\u0440\u0430\u0434\u044F\u0434\u043E\u0432\u0446\u0438",children:"\u0414\u0435\u0446\u0430",grandchildren:"\u0412\u043D\u0443\u0446\u0438",greatGrandchildren:"\u041F\u0440\u0430\u0432\u043D\u0443\u0446\u0438",sibSuffix:" \u0438 \u0431\u0440\u0430\u0442\u044F/\u0441\u0435\u0441\u0442\u0440\u0438"})},cs:{lang:"cs",title:"Genera\u010Dn\xED statistiky",ancestors:"P\u0159edci",descendants:"Potomci",loading:"V\xFDpo\u010Det genera\u010Dn\xEDch statistik\u2026",emptyNoRoot:"Vyberte osobu pro v\xFDpo\u010Det genera\u010Dn\xEDch statistik.",emptyError:t=>`Nepoda\u0159ilo se na\u010D\xEDst profily pro ${t}.`,summaryTitle:(t,e)=>`Statistiky pro ${t} (${e})`,avgGenLength:"Pr\u016Fm. d\xE9lka generace",avgLifespan:"Pr\u016Fm. d\xE9lka \u017Eivota",oldestRelative:"Nejstar\u0161\xED p\u0159\xEDbuzn\xFD",oldestMale:"Nejstar\u0161\xED mu\u017E",oldestFemale:"Nejstar\u0161\xED \u017Eena",yearsOld:t=>`${t} let`,yearsUnit:"let",colGen:"Gen.",colRelation:"Vztah",colProfiles:"Profily",colWithBirth:"S rokem nar.",colEarliest:"Nejd\u0159\xEDve",colLatest:"Nejpozd\u011Bji",colAvgBirth:"Pr\u016Fm. nar.",colAvgMarrAge:"V\u011Bk s\u0148atku",colGenLength:"D\xE9lka gen.",colAvgLifespan:"D\xE9lka \u017Eivota",colAvgChildren:"D\u011Bti",colAvgSiblings:"Sourozenci",drilldownHint:"Kliknut\xEDm na vztah zobraz\xEDte osoby v dan\xE9 generaci.",closeDrilldown:"Zav\u0159\xEDt",drillColName:"Jm\xE9no",drillColBirth:"Narozen\xED",drillColMarrAge:"V\u011Bk s\u0148atku",drillColMarriage:"Svatba",drillColDeathAge:"V\u011Bk",drillColDeath:"\xDAmrt\xED",drillColChildren:"D\u011Bti",drillColSiblings:"Sourozenci",focusPerson:"Nastavit jako v\xFDchoz\xED osobu",settingsMode:"Re\u017Eim",settingsMaxGenerations:"Max. generac\xED",settingsGender:"Filtr pohlav\xED",settingsGenderAll:"V\u0161ichni",settingsGenderMale:"Pouze mu\u017Ei",settingsGenderFemale:"Pouze \u017Eeny",settingsIncludeSiblings:"Zahrnout sourozence (p\u0159edci)",relationName:_({self:"V\xFDchoz\xED osoba",selfSib:"V\xFDchoz\xED osoba a sourozenci",parents:"Rodi\u010De",grandparents:"Prarodi\u010De",greatGrandparents:"Praprarodi\u010De",children:"D\u011Bti",grandchildren:"Vnou\u010Data",greatGrandchildren:"Pravnou\u010Data",sibSuffix:" a sourozenci"})},de:{lang:"de",title:"Generationsstatistik",ancestors:"Vorfahren",descendants:"Nachkommen",loading:"Generationsstatistik wird berechnet\u2026",emptyNoRoot:"W\xE4hlen Sie eine Person aus, um die Generationsstatistik zu berechnen.",emptyError:t=>`Profile f\xFCr ${t} konnten nicht geladen werden.`,summaryTitle:(t,e)=>`Statistik f\xFCr ${t} (${e})`,avgGenLength:"\xD8 Generationsl\xE4nge",avgLifespan:"\xD8 Lebensdauer",oldestRelative:"\xC4ltester Verwandter",oldestMale:"\xC4ltester Mann",oldestFemale:"\xC4lteste Frau",yearsOld:t=>`${t} J.`,yearsUnit:"J.",colGen:"Gen.",colRelation:"Beziehung",colProfiles:"Profile",colWithBirth:"Mit Geb.-Jahr",colEarliest:"Fr\xFChestes",colLatest:"Sp\xE4testes",colAvgBirth:"\xD8 Geburt",colAvgMarrAge:"Heiratsalter",colGenLength:"Gen.-L\xE4nge",colAvgLifespan:"Lebensdauer",colAvgChildren:"Kinder",colAvgSiblings:"Geschwister",drilldownHint:"Klicken Sie auf eine Beziehung, um die Personen dieser Generation anzuzeigen.",closeDrilldown:"Schlie\xDFen",drillColName:"Name",drillColBirth:"Geburt",drillColMarrAge:"Heiratsalter",drillColMarriage:"Heirat",drillColDeathAge:"Alter",drillColDeath:"Tod",drillColChildren:"Kinder",drillColSiblings:"Geschwister",focusPerson:"Als Ausgangsperson festlegen",settingsMode:"Modus",settingsMaxGenerations:"Max. Generationen",settingsGender:"Geschlechtsfilter",settingsGenderAll:"Alle",settingsGenderMale:"Nur M\xE4nner",settingsGenderFemale:"Nur Frauen",settingsIncludeSiblings:"Geschwister einbeziehen (Vorfahren)",relationName:_({self:"Ausgangsperson",selfSib:"Ausgangsperson & Geschwister",parents:"Eltern",grandparents:"Gro\xDFeltern",greatGrandparents:"Urgro\xDFeltern",children:"Kinder",grandchildren:"Enkel",greatGrandchildren:"Urenkel",sibSuffix:" & Geschwister"})},en:pt,es:{lang:"es",title:"Estad\xEDsticas generacionales",ancestors:"Antepasados",descendants:"Descendientes",loading:"Calculando estad\xEDsticas generacionales\u2026",emptyNoRoot:"Seleccione una persona para calcular las estad\xEDsticas generacionales.",emptyError:t=>`No se pudieron cargar los perfiles de ${t}.`,summaryTitle:(t,e)=>`Estad\xEDsticas de ${t} (${e})`,avgGenLength:"Duraci\xF3n media de generaci\xF3n",avgLifespan:"Esperanza media de vida",oldestRelative:"Pariente m\xE1s longevo",oldestMale:"Hombre m\xE1s longevo",oldestFemale:"Mujer m\xE1s longeva",yearsOld:t=>`${t} a\xF1os`,yearsUnit:"a\xF1os",colGen:"Gen.",colRelation:"Parentesco",colProfiles:"Perfiles",colWithBirth:"Con a\xF1o nac.",colEarliest:"M\xE1s antiguo",colLatest:"M\xE1s reciente",colAvgBirth:"Nac. medio",colAvgMarrAge:"Edad matr.",colGenLength:"Dur. gen.",colAvgLifespan:"Longevidad",colAvgChildren:"Hijos",colAvgSiblings:"Hermanos",drilldownHint:"Haga clic en un parentesco para ver las personas de esa generaci\xF3n.",closeDrilldown:"Cerrar",drillColName:"Nombre",drillColBirth:"Nacimiento",drillColMarrAge:"Edad matr.",drillColMarriage:"Matrimonio",drillColDeathAge:"Edad",drillColDeath:"Defunci\xF3n",drillColChildren:"Hijos",drillColSiblings:"Hermanos",focusPerson:"Establecer como persona ra\xEDz",settingsMode:"Modo",settingsMaxGenerations:"M\xE1x. generaciones",settingsGender:"Filtro de sexo",settingsGenderAll:"Todos",settingsGenderMale:"Solo hombres",settingsGenderFemale:"Solo mujeres",settingsIncludeSiblings:"Incluir hermanos (antepasados)",relationName:_({self:"Persona ra\xEDz",selfSib:"Persona ra\xEDz y hermanos",parents:"Padres",grandparents:"Abuelos",greatGrandparents:"Bisabuelos",children:"Hijos",grandchildren:"Nietos",greatGrandchildren:"Bisnietos",sibSuffix:" y hermanos"})},fi:{lang:"fi",title:"Sukupolvitilastot",ancestors:"Esivanhemmat",descendants:"J\xE4lkel\xE4iset",loading:"Lasketaan sukupolvitilastoja\u2026",emptyNoRoot:"Valitse henkil\xF6 laskeaksesi sukupolvitilastot.",emptyError:t=>`Profiilien lataaminen ep\xE4onnistui: ${t}.`,summaryTitle:(t,e)=>`Tilastot: ${t} (${e})`,avgGenLength:"Keskim. sukupolven pituus",avgLifespan:"Keskim. elinik\xE4",oldestRelative:"Vanhin sukulainen",oldestMale:"Vanhin mies",oldestFemale:"Vanhin nainen",yearsOld:t=>`${t} v`,yearsUnit:"v",colGen:"Sukup.",colRelation:"Sukulaisuus",colProfiles:"Profiilit",colWithBirth:"Syntym\xE4vuosi",colEarliest:"Varhaisin",colLatest:"Viimeisin",colAvgBirth:"Keskim. synt.",colAvgMarrAge:"Avioliittoik\xE4",colGenLength:"Sukup. pituus",colAvgLifespan:"Elinik\xE4",colAvgChildren:"Lapset",colAvgSiblings:"Sisarukset",drilldownHint:"Napsauta sukulaisuussuhdetta tarkastellaksesi sukupolven henkil\xF6it\xE4.",closeDrilldown:"Sulje",drillColName:"Nimi",drillColBirth:"Syntym\xE4",drillColMarrAge:"Avioliittoik\xE4",drillColMarriage:"Avioliitto",drillColDeathAge:"Elinik\xE4",drillColDeath:"Kuolema",drillColChildren:"Lapset",drillColSiblings:"Sisarukset",focusPerson:"Aseta p\xE4\xE4henkil\xF6ksi",settingsMode:"Tila",settingsMaxGenerations:"Enint. sukupolvia",settingsGender:"Sukupuolisuodatin",settingsGenderAll:"Kaikki",settingsGenderMale:"Vain miehet",settingsGenderFemale:"Vain naiset",settingsIncludeSiblings:"Sis\xE4llyt\xE4 sisarukset (esivanhemmat)",relationName:_({self:"P\xE4\xE4henkil\xF6",selfSib:"P\xE4\xE4henkil\xF6 ja sisarukset",parents:"Vanhemmat",grandparents:"Isovanhemmat",greatGrandparents:"Isoisovanhemmat",children:"Lapset",grandchildren:"Lapsenlapset",greatGrandchildren:"Lapsenlapsenlapset",sibSuffix:" ja sisarukset"})},fr:{lang:"fr",title:"Statistiques g\xE9n\xE9rationnelles",ancestors:"Anc\xEAtres",descendants:"Descendants",loading:"Calcul des statistiques g\xE9n\xE9rationnelles\u2026",emptyNoRoot:"S\xE9lectionnez une personne pour calculer ses statistiques g\xE9n\xE9rationnelles.",emptyError:t=>`Impossible de charger les profils pour ${t}.`,summaryTitle:(t,e)=>`Statistiques pour ${t} (${e})`,avgGenLength:"Dur\xE9e moy. de g\xE9n\xE9ration",avgLifespan:"Dur\xE9e de vie moy.",oldestRelative:"Parent le plus \xE2g\xE9",oldestMale:"Homme le plus \xE2g\xE9",oldestFemale:"Femme la plus \xE2g\xE9e",yearsOld:t=>`${t} ans`,yearsUnit:"ans",colGen:"G\xE9n.",colRelation:"Lien",colProfiles:"Profils",colWithBirth:"Avec ann\xE9e naiss.",colEarliest:"Plus t\xF4t",colLatest:"Plus tard",colAvgBirth:"Naiss. moy.",colAvgMarrAge:"\xC2ge mar.",colGenLength:"Dur\xE9e g\xE9n.",colAvgLifespan:"Dur\xE9e vie",colAvgChildren:"Enfants",colAvgSiblings:"Fratrie",drilldownHint:"Cliquez sur un lien pour voir les personnes de cette g\xE9n\xE9ration.",closeDrilldown:"Fermer",drillColName:"Nom",drillColBirth:"Naissance",drillColMarrAge:"\xC2ge mar.",drillColMarriage:"Mariage",drillColDeathAge:"\xC2ge",drillColDeath:"Mort",drillColChildren:"Enfants",drillColSiblings:"Fratrie",focusPerson:"D\xE9finir comme personne racine",settingsMode:"Mode",settingsMaxGenerations:"G\xE9n\xE9rations max.",settingsGender:"Filtre de sexe",settingsGenderAll:"Tous",settingsGenderMale:"Hommes uniquement",settingsGenderFemale:"Femmes uniquement",settingsIncludeSiblings:"Inclure la fratrie (anc\xEAtres)",relationName:_({self:"Personne racine",selfSib:"Personne racine et fratrie",parents:"Parents",grandparents:"Grands-parents",greatGrandparents:"Arri\xE8re-grands-parents",children:"Enfants",grandchildren:"Petits-enfants",greatGrandchildren:"Arri\xE8re-petits-enfants",sibSuffix:" et fratrie"})},hu:{lang:"hu",title:"Gener\xE1ci\xF3s statisztik\xE1k",ancestors:"\u0150s\xF6k",descendants:"Lesz\xE1rmazottak",loading:"Gener\xE1ci\xF3s statisztik\xE1k sz\xE1m\xEDt\xE1sa\u2026",emptyNoRoot:"V\xE1lasszon ki egy szem\xE9lyt a gener\xE1ci\xF3s statisztik\xE1k kisz\xE1m\xEDt\xE1s\xE1hoz.",emptyError:t=>`Nem siker\xFClt bet\xF6lteni a profilokat: ${t}.`,summaryTitle:(t,e)=>`Statisztik\xE1k: ${t} (${e})`,avgGenLength:"\xC1tl. gener\xE1ci\xF3hossz",avgLifespan:"\xC1tl. \xE9lettartam",oldestRelative:"Legid\u0151sebb rokon",oldestMale:"Legid\u0151sebb f\xE9rfi",oldestFemale:"Legid\u0151sebb n\u0151",yearsOld:t=>`${t} \xE9v`,yearsUnit:"\xE9v",colGen:"Gen.",colRelation:"Rokons\xE1g",colProfiles:"Profilok",colWithBirth:"Sz\xFCl. \xE9vvel",colEarliest:"Legkor\xE1bbi",colLatest:"Legk\xE9s\u0151bbi",colAvgBirth:"\xC1tl. sz\xFCl.",colAvgMarrAge:"H\xE1z. kor",colGenLength:"Gen. hossz",colAvgLifespan:"\xC9lettartam",colAvgChildren:"Gyermekek",colAvgSiblings:"Testv\xE9rek",drilldownHint:"Kattintson egy rokons\xE1gi sorra az adott gener\xE1ci\xF3 szem\xE9lyeinek megtekint\xE9s\xE9hez.",closeDrilldown:"Bez\xE1r\xE1s",drillColName:"N\xE9v",drillColBirth:"Sz\xFClet\xE9s",drillColMarrAge:"H\xE1z. kor",drillColMarriage:"H\xE1zass\xE1g",drillColDeathAge:"\xC9letkor",drillColDeath:"Hal\xE1loz\xE1s",drillColChildren:"Gyermekek",drillColSiblings:"Testv\xE9rek",focusPerson:"Be\xE1ll\xEDt\xE1s kiindul\xF3 szem\xE9lyk\xE9nt",settingsMode:"M\xF3d",settingsMaxGenerations:"Max. gener\xE1ci\xF3",settingsGender:"Nem szerinti sz\u0171r\xE9s",settingsGenderAll:"\xD6sszes",settingsGenderMale:"Csak f\xE9rfiak",settingsGenderFemale:"Csak n\u0151k",settingsIncludeSiblings:"Testv\xE9rek bevon\xE1sa (\u0151s\xF6k)",relationName:_({self:"Kiindul\xF3 szem\xE9ly",selfSib:"Kiindul\xF3 szem\xE9ly \xE9s testv\xE9rek",parents:"Sz\xFCl\u0151k",grandparents:"Nagysz\xFCl\u0151k",greatGrandparents:"D\xE9dsz\xFCl\u0151k",children:"Gyermekek",grandchildren:"Unok\xE1k",greatGrandchildren:"D\xE9dunok\xE1k",sibSuffix:" \xE9s testv\xE9rek"})},it:{lang:"it",title:"Statistiche generazionali",ancestors:"Antenati",descendants:"Discendenti",loading:"Calcolo delle statistiche generazionali\u2026",emptyNoRoot:"Seleziona una persona per calcolare le statistiche generazionali.",emptyError:t=>`Impossibile caricare i profili per ${t}.`,summaryTitle:(t,e)=>`Statistiche per ${t} (${e})`,avgGenLength:"Durata media generazione",avgLifespan:"Durata media della vita",oldestRelative:"Parente pi\xF9 longevo",oldestMale:"Uomo pi\xF9 longevo",oldestFemale:"Donna pi\xF9 longeva",yearsOld:t=>`${t} anni`,yearsUnit:"anni",colGen:"Gen.",colRelation:"Relazione",colProfiles:"Profili",colWithBirth:"Con anno nasc.",colEarliest:"Pi\xF9 antico",colLatest:"Pi\xF9 recente",colAvgBirth:"Nasc. media",colAvgMarrAge:"Et\xE0 matr.",colGenLength:"Dur. gen.",colAvgLifespan:"Durata vita",colAvgChildren:"Figli",colAvgSiblings:"Fratelli",drilldownHint:"Fai clic su una relazione per esaminare le persone di quella generazione.",closeDrilldown:"Chiudi",drillColName:"Nome",drillColBirth:"Nascita",drillColMarrAge:"Et\xE0 matr.",drillColMarriage:"Matrimonio",drillColDeathAge:"Et\xE0",drillColDeath:"Morte",drillColChildren:"Figli",drillColSiblings:"Fratelli",focusPerson:"Imposta come persona radice",settingsMode:"Modalit\xE0",settingsMaxGenerations:"Max. generazioni",settingsGender:"Filtro sesso",settingsGenderAll:"Tutti",settingsGenderMale:"Solo uomini",settingsGenderFemale:"Solo donne",settingsIncludeSiblings:"Includi fratelli e sorelle (antenati)",relationName:_({self:"Persona radice",selfSib:"Persona radice e fratelli",parents:"Genitori",grandparents:"Nonni",greatGrandparents:"Bisnonni",children:"Figli",grandchildren:"Nipoti",greatGrandchildren:"Pronipoti",sibSuffix:" e fratelli"})},nl:{lang:"nl",title:"Generatiestatistieken",ancestors:"Voorouders",descendants:"Nakomelingen",loading:"Generatiestatistieken berekenen\u2026",emptyNoRoot:"Selecteer een persoon om generatiestatistieken te berekenen.",emptyError:t=>`Kan profielen voor ${t} niet laden.`,summaryTitle:(t,e)=>`Statistieken voor ${t} (${e})`,avgGenLength:"Gem. generatieduur",avgLifespan:"Gem. levensduur",oldestRelative:"Oudste verwant",oldestMale:"Oudste man",oldestFemale:"Oudste vrouw",yearsOld:t=>`${t} jr`,yearsUnit:"jr",colGen:"Gen.",colRelation:"Relatie",colProfiles:"Profielen",colWithBirth:"Met geb.-jaar",colEarliest:"Vroegste",colLatest:"Laatste",colAvgBirth:"Gem. geb.",colAvgMarrAge:"Huw.-leeft.",colGenLength:"Gen.-duur",colAvgLifespan:"Levensduur",colAvgChildren:"Kinderen",colAvgSiblings:"Broers/zussen",drilldownHint:"Klik op een relatie om de personen in die generatie te bekijken.",closeDrilldown:"Sluiten",drillColName:"Naam",drillColBirth:"Geboorte",drillColMarrAge:"Huw.-leeft.",drillColMarriage:"Huwelijk",drillColDeathAge:"Leeftijd",drillColDeath:"Overlijden",drillColChildren:"Kinderen",drillColSiblings:"Broers/zussen",focusPerson:"Instellen als hoofdpersoon",settingsMode:"Modus",settingsMaxGenerations:"Max. generaties",settingsGender:"Geslachtsfilter",settingsGenderAll:"Alle",settingsGenderMale:"Alleen mannen",settingsGenderFemale:"Alleen vrouwen",settingsIncludeSiblings:"Broers en zussen opnemen (voorouders)",relationName:_({self:"Hoofdpersoon",selfSib:"Hoofdpersoon & broers/zussen",parents:"Ouders",grandparents:"Grootouders",greatGrandparents:"Overgrootouders",children:"Kinderen",grandchildren:"Kleinkinderen",greatGrandchildren:"Achterkleinkinderen",sibSuffix:" & broers/zussen"})},pl:bt,pt:{lang:"pt",title:"Estat\xEDsticas geracionais",ancestors:"Antepassados",descendants:"Descendentes",loading:"Calculando estat\xEDsticas geracionais\u2026",emptyNoRoot:"Selecione uma pessoa para calcular as estat\xEDsticas geracionais.",emptyError:t=>`N\xE3o foi poss\xEDvel carregar os perfis de ${t}.`,summaryTitle:(t,e)=>`Estat\xEDsticas de ${t} (${e})`,avgGenLength:"Dura\xE7\xE3o m\xE9dia da gera\xE7\xE3o",avgLifespan:"Expectativa m\xE9dia de vida",oldestRelative:"Parente mais longevo",oldestMale:"Homem mais longevo",oldestFemale:"Mulher mais longeva",yearsOld:t=>`${t} anos`,yearsUnit:"anos",colGen:"Ger.",colRelation:"Parentesco",colProfiles:"Perfis",colWithBirth:"Com ano nasc.",colEarliest:"Mais antigo",colLatest:"Mais recente",colAvgBirth:"Nasc. m\xE9dio",colAvgMarrAge:"Idade cas.",colGenLength:"Dur. ger.",colAvgLifespan:"Longevidade",colAvgChildren:"Filhos",colAvgSiblings:"Irm\xE3os",drilldownHint:"Clique em um parentesco para ver as pessoas dessa gera\xE7\xE3o.",closeDrilldown:"Fechar",drillColName:"Nome",drillColBirth:"Nascimento",drillColMarrAge:"Idade cas.",drillColMarriage:"Casamento",drillColDeathAge:"Idade",drillColDeath:"Falecimento",drillColChildren:"Filhos",drillColSiblings:"Irm\xE3os",focusPerson:"Definir como pessoa raiz",settingsMode:"Modo",settingsMaxGenerations:"M\xE1x. gera\xE7\xF5es",settingsGender:"Filtro de sexo",settingsGenderAll:"Todos",settingsGenderMale:"Apenas homens",settingsGenderFemale:"Apenas mulheres",settingsIncludeSiblings:"Incluir irm\xE3os (antepassados)",relationName:_({self:"Pessoa raiz",selfSib:"Pessoa raiz e irm\xE3os",parents:"Pais",grandparents:"Av\xF3s",greatGrandparents:"Bisav\xF3s",children:"Filhos",grandchildren:"Netos",greatGrandchildren:"Bisnetos",sibSuffix:" e irm\xE3os"})},ru:{lang:"ru",title:"\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430 \u043F\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F\u043C",ancestors:"\u041F\u0440\u0435\u0434\u043A\u0438",descendants:"\u041F\u043E\u0442\u043E\u043C\u043A\u0438",loading:"\u0420\u0430\u0441\u0447\u0451\u0442 \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0438 \u043F\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F\u043C\u2026",emptyNoRoot:"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430, \u0447\u0442\u043E\u0431\u044B \u0440\u0430\u0441\u0441\u0447\u0438\u0442\u0430\u0442\u044C \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0443 \u043F\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F\u043C.",emptyError:t=>`\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043F\u0440\u043E\u0444\u0438\u043B\u0438 \u0434\u043B\u044F ${t}.`,summaryTitle:(t,e)=>`\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430: ${t} (${e})`,avgGenLength:"\u0421\u0440. \u0434\u043B\u0438\u043D\u0430 \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",avgLifespan:"\u0421\u0440. \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C \u0436\u0438\u0437\u043D\u0438",oldestRelative:"\u0421\u0442\u0430\u0440\u0435\u0439\u0448\u0438\u0439 \u0440\u043E\u0434\u0441\u0442\u0432\u0435\u043D\u043D\u0438\u043A",oldestMale:"\u0421\u0442\u0430\u0440\u0435\u0439\u0448\u0438\u0439 \u043C\u0443\u0436\u0447\u0438\u043D\u0430",oldestFemale:"\u0421\u0442\u0430\u0440\u0435\u0439\u0448\u0430\u044F \u0436\u0435\u043D\u0449\u0438\u043D\u0430",yearsOld:t=>`${t} \u043B.`,yearsUnit:"\u043B.",colGen:"\u041F\u043E\u043A.",colRelation:"\u0420\u043E\u0434\u0441\u0442\u0432\u043E",colProfiles:"\u041F\u0440\u043E\u0444\u0438\u043B\u0438",colWithBirth:"\u0421 \u0433\u043E\u0434\u043E\u043C \u0440\u043E\u0436\u0434.",colEarliest:"\u0421\u0430\u043C\u043E\u0435 \u0440\u0430\u043D\u043D\u0435\u0435",colLatest:"\u0421\u0430\u043C\u043E\u0435 \u043F\u043E\u0437\u0434\u043D\u0435\u0435",colAvgBirth:"\u0421\u0440. \u0440\u043E\u0436\u0434.",colAvgMarrAge:"\u0412\u043E\u0437\u0440. \u0431\u0440\u0430\u043A\u0430",colGenLength:"\u0414\u043B\u0438\u043D\u0430 \u043F\u043E\u043A.",colAvgLifespan:"\u0416\u0438\u0437\u043D\u044C",colAvgChildren:"\u0414\u0435\u0442\u0438",colAvgSiblings:"\u0411\u0440\u0430\u0442\u044C\u044F/\u0441\u0451\u0441\u0442\u0440\u044B",drilldownHint:"\u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u043D\u0430 \u0441\u0442\u0435\u043F\u0435\u043D\u044C \u0440\u043E\u0434\u0441\u0442\u0432\u0430, \u0447\u0442\u043E\u0431\u044B \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u043B\u044E\u0434\u0435\u0439 \u044D\u0442\u043E\u0433\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F.",closeDrilldown:"\u0417\u0430\u043A\u0440\u044B\u0442\u044C",drillColName:"\u0418\u043C\u044F",drillColBirth:"\u0420\u043E\u0436\u0434\u0435\u043D\u0438\u0435",drillColMarrAge:"\u0412\u043E\u0437\u0440. \u0431\u0440\u0430\u043A\u0430",drillColMarriage:"\u0421\u0432\u0430\u0434\u044C\u0431\u0430",drillColDeathAge:"\u0412\u043E\u0437\u0440\u0430\u0441\u0442",drillColDeath:"\u0421\u043C\u0435\u0440\u0442\u044C",drillColChildren:"\u0414\u0435\u0442\u0438",drillColSiblings:"\u0411\u0440\u0430\u0442\u044C\u044F/\u0441\u0451\u0441\u0442\u0440\u044B",focusPerson:"\u0421\u0434\u0435\u043B\u0430\u0442\u044C \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u043C \u043B\u0438\u0446\u043E\u043C",settingsMode:"\u0420\u0435\u0436\u0438\u043C",settingsMaxGenerations:"\u041C\u0430\u043A\u0441. \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0439",settingsGender:"\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u043F\u043E\u043B\u0443",settingsGenderAll:"\u0412\u0441\u0435",settingsGenderMale:"\u0422\u043E\u043B\u044C\u043A\u043E \u043C\u0443\u0436\u0447\u0438\u043D\u044B",settingsGenderFemale:"\u0422\u043E\u043B\u044C\u043A\u043E \u0436\u0435\u043D\u0449\u0438\u043D\u044B",settingsIncludeSiblings:"\u0423\u0447\u0438\u0442\u044B\u0432\u0430\u0442\u044C \u0431\u0440\u0430\u0442\u044C\u0435\u0432 \u0438 \u0441\u0435\u0441\u0442\u0451\u0440 (\u043F\u0440\u0435\u0434\u043A\u0438)",relationName:_({self:"\u0418\u0441\u0445\u043E\u0434\u043D\u043E\u0435 \u043B\u0438\u0446\u043E",selfSib:"\u0418\u0441\u0445\u043E\u0434\u043D\u043E\u0435 \u043B\u0438\u0446\u043E \u0438 \u0431\u0440\u0430\u0442\u044C\u044F/\u0441\u0451\u0441\u0442\u0440\u044B",parents:"\u0420\u043E\u0434\u0438\u0442\u0435\u043B\u0438",grandparents:"\u0411\u0430\u0431\u0443\u0448\u043A\u0438 \u0438 \u0434\u0435\u0434\u0443\u0448\u043A\u0438",greatGrandparents:"\u041F\u0440\u0430\u0431\u0430\u0431\u0443\u0448\u043A\u0438 \u0438 \u043F\u0440\u0430\u0434\u0435\u0434\u0443\u0448\u043A\u0438",children:"\u0414\u0435\u0442\u0438",grandchildren:"\u0412\u043D\u0443\u043A\u0438",greatGrandchildren:"\u041F\u0440\u0430\u0432\u043D\u0443\u043A\u0438",sibSuffix:" \u0438 \u0431\u0440\u0430\u0442\u044C\u044F/\u0441\u0451\u0441\u0442\u0440\u044B"})},sv:{lang:"sv",title:"Generationsstatistik",ancestors:"Anor",descendants:"\xC4ttlingar",loading:"Ber\xE4knar generationsstatistik\u2026",emptyNoRoot:"V\xE4lj en person f\xF6r att ber\xE4kna generationsstatistik.",emptyError:t=>`Kunde inte l\xE4sa in profiler f\xF6r ${t}.`,summaryTitle:(t,e)=>`Statistik f\xF6r ${t} (${e})`,avgGenLength:"Genomsn. generationsl\xE4ngd",avgLifespan:"Genomsn. livsl\xE4ngd",oldestRelative:"\xC4ldsta sl\xE4kting",oldestMale:"\xC4ldsta man",oldestFemale:"\xC4ldsta kvinna",yearsOld:t=>`${t} \xE5r`,yearsUnit:"\xE5r",colGen:"Gen.",colRelation:"Relation",colProfiles:"Profiler",colWithBirth:"Med f\xF6delse\xE5r",colEarliest:"Tidigast",colLatest:"Senast",colAvgBirth:"Snitt f\xF6d.",colAvgMarrAge:"Vigsel\xE5lder",colGenLength:"Gen.-l\xE4ngd",colAvgLifespan:"Livsl\xE4ngd",colAvgChildren:"Barn",colAvgSiblings:"Syskon",drilldownHint:"Klicka p\xE5 en relation f\xF6r att visa personerna i den generationen.",closeDrilldown:"St\xE4ng",drillColName:"Namn",drillColBirth:"F\xF6dsla",drillColMarrAge:"Vigsel\xE5lder",drillColMarriage:"\xC4ktenskap",drillColDeathAge:"\xC5lder",drillColDeath:"D\xF6d",drillColChildren:"Barn",drillColSiblings:"Syskon",focusPerson:"Ange som huvudperson",settingsMode:"L\xE4ge",settingsMaxGenerations:"Max. generationer",settingsGender:"K\xF6nsfilter",settingsGenderAll:"Alla",settingsGenderMale:"Endast m\xE4n",settingsGenderFemale:"Endast kvinnor",settingsIncludeSiblings:"Inkludera syskon (anor)",relationName:_({self:"Huvudperson",selfSib:"Huvudperson & syskon",parents:"F\xF6r\xE4ldrar",grandparents:"Mor- och farf\xF6r\xE4ldrar",greatGrandparents:"Morfars/farmors m.fl. f\xF6r\xE4ldrar",children:"Barn",grandchildren:"Barnbarn",greatGrandchildren:"Barnbarnsbarn",sibSuffix:" & syskon"})},uk:{lang:"uk",title:"\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430 \u0437\u0430 \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F\u043C\u0438",ancestors:"\u041F\u0440\u0435\u0434\u043A\u0438",descendants:"\u041D\u0430\u0449\u0430\u0434\u043A\u0438",loading:"\u041E\u0431\u0447\u0438\u0441\u043B\u0435\u043D\u043D\u044F \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0438 \u0437\u0430 \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F\u043C\u0438\u2026",emptyNoRoot:"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043E\u0441\u043E\u0431\u0443, \u0449\u043E\u0431 \u043E\u0431\u0447\u0438\u0441\u043B\u0438\u0442\u0438 \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0443 \u0437\u0430 \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F\u043C\u0438.",emptyError:t=>`\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u043F\u0440\u043E\u0444\u0456\u043B\u0456 \u0434\u043B\u044F ${t}.`,summaryTitle:(t,e)=>`\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430: ${t} (${e})`,avgGenLength:"\u0421\u0435\u0440. \u0442\u0440\u0438\u0432\u0430\u043B\u0456\u0441\u0442\u044C \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F",avgLifespan:"\u0421\u0435\u0440. \u0442\u0440\u0438\u0432\u0430\u043B\u0456\u0441\u0442\u044C \u0436\u0438\u0442\u0442\u044F",oldestRelative:"\u041D\u0430\u0439\u0441\u0442\u0430\u0440\u0448\u0438\u0439 \u0440\u043E\u0434\u0438\u0447",oldestMale:"\u041D\u0430\u0439\u0441\u0442\u0430\u0440\u0448\u0438\u0439 \u0447\u043E\u043B\u043E\u0432\u0456\u043A",oldestFemale:"\u041D\u0430\u0439\u0441\u0442\u0430\u0440\u0448\u0430 \u0436\u0456\u043D\u043A\u0430",yearsOld:t=>`${t} \u0440.`,yearsUnit:"\u0440.",colGen:"\u041F\u043E\u043A.",colRelation:"\u0421\u043F\u043E\u0440\u0456\u0434\u043D\u0435\u043D\u0456\u0441\u0442\u044C",colProfiles:"\u041F\u0440\u043E\u0444\u0456\u043B\u0456",colWithBirth:"\u0417 \u0440\u043E\u043A\u043E\u043C \u043D\u0430\u0440.",colEarliest:"\u041D\u0430\u0439\u0440\u0430\u043D\u0456\u0448\u0435",colLatest:"\u041D\u0430\u0439\u043F\u0456\u0437\u043D\u0456\u0448\u0435",colAvgBirth:"\u0421\u0435\u0440. \u043D\u0430\u0440.",colAvgMarrAge:"\u0412\u0456\u043A \u0448\u043B\u044E\u0431\u0443",colGenLength:"\u0414\u043E\u0432\u0436. \u043F\u043E\u043A.",colAvgLifespan:"\u0416\u0438\u0442\u0442\u044F",colAvgChildren:"\u0414\u0456\u0442\u0438",colAvgSiblings:"\u0411\u0440\u0430\u0442\u0438/\u0441\u0435\u0441\u0442\u0440\u0438",drilldownHint:"\u041D\u0430\u0442\u0438\u0441\u043D\u0456\u0442\u044C \u043D\u0430 \u0440\u044F\u0434\u043E\u043A, \u0449\u043E\u0431 \u043F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u043E\u0441\u0456\u0431 \u0443 \u0446\u044C\u043E\u043C\u0443 \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u0456.",closeDrilldown:"\u0417\u0430\u043A\u0440\u0438\u0442\u0438",drillColName:"\u0406\u043C\u02BC\u044F",drillColBirth:"\u041D\u0430\u0440\u043E\u0434\u0436\u0435\u043D\u043D\u044F",drillColMarrAge:"\u0412\u0456\u043A \u0448\u043B\u044E\u0431\u0443",drillColMarriage:"\u0428\u043B\u044E\u0431",drillColDeathAge:"\u0412\u0456\u043A",drillColDeath:"\u0421\u043C\u0435\u0440\u0442\u044C",drillColChildren:"\u0414\u0456\u0442\u0438",drillColSiblings:"\u0411\u0440\u0430\u0442\u0438/\u0441\u0435\u0441\u0442\u0440\u0438",focusPerson:"\u0417\u0440\u043E\u0431\u0438\u0442\u0438 \u0433\u043E\u043B\u043E\u0432\u043D\u043E\u044E \u043E\u0441\u043E\u0431\u043E\u044E",settingsMode:"\u0420\u0435\u0436\u0438\u043C",settingsMaxGenerations:"\u041C\u0430\u043A\u0441. \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u044C",settingsGender:"\u0424\u0456\u043B\u044C\u0442\u0440 \u0437\u0430 \u0441\u0442\u0430\u0442\u0442\u044E",settingsGenderAll:"\u0423\u0441\u0456",settingsGenderMale:"\u041B\u0438\u0448\u0435 \u0447\u043E\u043B\u043E\u0432\u0456\u043A\u0438",settingsGenderFemale:"\u041B\u0438\u0448\u0435 \u0436\u0456\u043D\u043A\u0438",settingsIncludeSiblings:"\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u0438 \u0431\u0440\u0430\u0442\u0456\u0432 \u0456 \u0441\u0435\u0441\u0442\u0435\u0440 (\u043F\u0440\u0435\u0434\u043A\u0438)",relationName:_({self:"\u0413\u043E\u043B\u043E\u0432\u043D\u0430 \u043E\u0441\u043E\u0431\u0430",selfSib:"\u0413\u043E\u043B\u043E\u0432\u043D\u0430 \u043E\u0441\u043E\u0431\u0430 \u0442\u0430 \u0431\u0440\u0430\u0442\u0438/\u0441\u0435\u0441\u0442\u0440\u0438",parents:"\u0411\u0430\u0442\u044C\u043A\u0438",grandparents:"\u0414\u0456\u0434\u0443\u0441\u0456 \u0439 \u0431\u0430\u0431\u0443\u0441\u0456",greatGrandparents:"\u041F\u0440\u0430\u0434\u0456\u0434\u0443\u0441\u0456 \u0439 \u043F\u0440\u0430\u0431\u0430\u0431\u0443\u0441\u0456",children:"\u0414\u0456\u0442\u0438",grandchildren:"\u041E\u043D\u0443\u043A\u0438",greatGrandchildren:"\u041F\u0440\u0430\u0432\u043D\u0443\u043A\u0438",sibSuffix:" \u0442\u0430 \u0431\u0440\u0430\u0442\u0438/\u0441\u0435\u0441\u0442\u0440\u0438"})}};function Q(t){return yt[X(t)]}var je=2,Ue=10,Se=5;function ue(t){let e=Q(t);return{sections:[{id:"stats",title:e.title,fields:[{key:"mode",type:"select",label:e.settingsMode,default:"ancestors",options:[{value:"ancestors",label:e.ancestors},{value:"descendants",label:e.descendants}]},{key:"generations",type:"number",label:e.settingsMaxGenerations,default:Se,min:je,max:Ue,step:1},{key:"gender",type:"select",label:e.settingsGender,default:"",options:[{value:"",label:e.settingsGenderAll},{value:"Male",label:e.settingsGenderMale},{value:"Female",label:e.settingsGenderFemale}]},{key:"includeSiblings",type:"boolean",label:e.settingsIncludeSiblings,default:!1}]}]}}function Ce(t){let e=t?.mode==="descendants"?"descendants":"ancestors",n=Number(t?.generations??Se),r=Number.isInteger(n)&&n>=je&&n<=Ue?n:Se,s=t?.gender==="Male"||t?.gender==="Female"?t.gender:"";return{mode:e,generations:r,gender:s,includeSiblings:t?.includeSiblings===!0}}var Ke=["","<",">","~","<~",">~"],kt=[["","<",">","~","<~",">~"],[">","~",">",">~","~",">~"],["<","<","~","<~","<~","~"],["~","<~",">~","~","<~",">~"],[">~","~",">~",">~","~",">~"],["<~","<~","~","<~","<~","~"]];function fe(t,e="",n=""){let r=(t||"").trim()||"0000-00-00",s="",o=r;if(r==="0000-00-00"||!/^\d{4}-\d{2}-\d{2}$/.test(r)){let v=(e||"").trim();if(v&&v!=="unknown"&&/^\d{3,4}0s$/.test(v))r=v.replace(/0s$/,"5-01-01"),s="~",o=v;else return{date:"0000-00-00",annotation:"",display:""}}let a=r.split("-"),i=a[0]??"0000",l=a[1]??"00",b=a[2]??"00";return i==="0000"?{date:"0000-00-00",annotation:"",display:""}:(l==="00"?(r=`${i}-07-02`,s="~",o=i):b==="00"&&(r=`${i}-${l}-15`,s="~",o=`${i}-${l}`),n&&((n==="certain"||n==="")&&s!=="~"?s="":n==="guess"?s="~":n==="before"?s=`<${s}`:n==="after"?s=`>${s}`:s!=="~"&&(s="~")),{date:r,annotation:s,display:s+o})}function vt(t){if(!t.Spouses)return{date:"0000-00-00",annotation:"",display:""};let e="0000-00-00",n="",r=Number.POSITIVE_INFINITY;for(let s of Object.values(t.Spouses)){let o=typeof s.marriage_date=="string"&&s.marriage_date||typeof s.MarriageDate=="string"&&String(s.MarriageDate)||"0000-00-00",a=fe(o);if(a.date==="0000-00-00")continue;let i=Date.parse(`${a.date}T00:00:00Z`);Number.isFinite(i)&&i<r&&(r=i,e=o,n=s.DataStatus?.MarriageDate??s.DataStatus?.marriage_date??"")}return fe(e,"",n)}function wt(t,e){let n=Date.parse(`${t}T00:00:00Z`),r=Date.parse(`${e}T00:00:00Z`);if(!Number.isFinite(n)||!Number.isFinite(r))return null;let s=(r-n)/(365.2425*24*60*60*1e3);return s<0||s>130?null:s}function xt(t,e){let n=Ke.indexOf(t),r=Ke.indexOf(e);return n>=0&&r>=0?kt[n][r]:"~"}function qe(t,e){if(t.date==="0000-00-00"||e.date==="0000-00-00")return{age:null,annotation:"",annotatedAge:"",sortValue:-9999};let n=wt(t.date,e.date);if(n===null)return{age:null,annotation:"",annotatedAge:"",sortValue:-9999};let r=Number(e.date.slice(0,4))-Number(t.date.slice(0,4))-+(e.date.slice(5)<t.date.slice(5)),s=xt(t.annotation,e.annotation);return{age:n,annotation:s,annotatedAge:`${s}${r}`,sortValue:n}}function H(t){if(t.length===0)return null;let e=t.reduce((n,r)=>n+r,0);return Math.round(e/t.length)}function Ve(t){return t.BirthName||t.BirthNamePrivate||t.ShortName||t.LongNamePrivate||t.Name||`Profile ${t.Id}`}function He(t){let{people:e,rootNumericId:n,maxGenerations:r,mode:s,gender:o,includeSiblings:a,messages:i}=t,l=e.get(n),b=Math.max(0,r-1);if(!l)return{rootName:String(n),rootOaksId:String(n),mode:s,gender:o,includeSiblings:a,rows:[],overallAvgGenLength:null,overallAvgLifespan:null,oldestOverall:null,oldestMale:null,oldestFemale:null};let v=new Map,w=new Map,A=new Map,f=(c,h)=>{if(!c||!h||c===h)return;let C=w.get(c);C||(C=new Set,w.set(c,C)),C.add(h);let E=v.get(h)??new Set;E.add(c),v.set(h,E)},p=(c,h)=>{if(!c||!h||c===h)return;let C=A.get(c);C||(C=new Set,A.set(c,C)),C.add(h)};for(let c of e.values()){if(c.Father&&f(c.Father,c.Id),c.Mother&&f(c.Mother,c.Id),c.Children)for(let h of Object.values(c.Children))h.Id&&f(c.Id,h.Id);if(c.Parents)for(let h of Object.values(c.Parents))h.Id&&f(h.Id,c.Id);if(c.Siblings)for(let h of Object.values(c.Siblings))h.Id&&(p(c.Id,h.Id),p(h.Id,c.Id))}function g(c){let h=new Set(A.get(c));for(let C of v.get(c)??[])for(let E of w.get(C)??[])E!==c&&h.add(E);return h}let m=new Map,P=new Set,y=(c,h)=>{let C=m.get(c);C||(C=new Map,m.set(c,C)),C.set(h,(C.get(h)??0)+1)},x=0;if(s==="ancestors"){P.add(l.Id),y(l.Id,0);let c=[{id:l.Id,degree:0,path:new Set([l.Id])}];for(;c.length>0;){let{id:h,degree:C,path:E}=c.shift();if(C>=b)continue;let R=e.get(h);if(!R)continue;let S=[R.Father,R.Mother].filter(L=>L>0&&e.has(L));for(let L of S){if(E.has(L))continue;let B=C+1;x=Math.max(x,B),P.add(L),y(L,B);let j=new Set(E);j.add(L),c.push({id:L,degree:B,path:j})}}if(a){let h=[...P];for(let C of h){let E=m.get(C);if(!E)continue;let R=g(C);if(R){for(let S of R)if(!(P.has(S)||!e.has(S)))for(let L of E.keys()){let B=m.get(S);B||(B=new Map,m.set(S,B)),B.has(L)||B.set(L,1)}}}}}else{let c=new Set([l.Id]);y(l.Id,0);let h=[{id:l.Id,degree:0}];for(;h.length>0;){let{id:C,degree:E}=h.shift();if(E>=b)continue;let R=w.get(C);if(R)for(let S of R){if(c.has(S)||!e.has(S))continue;c.add(S);let L=E+1;x=Math.max(x,L),y(S,L),h.push({id:S,degree:L})}}}let N=new Map,$=c=>{let h=N.get(c.Id);if(h)return h;let C=fe(c.BirthDate,c.BirthDateDecade,c.DataStatus?.BirthDate),E=fe(c.DeathDate,c.DeathDateDecade,c.DataStatus?.DeathDate),R=vt(c),S=m.get(c.Id),L=S?[...S.values()].reduce((j,z)=>j+z,0):1,B={person:c,displayName:Ve(c),oaksId:c.Name||String(c.Id),isDirectAncestor:P.has(c.Id),isDuplicate:L>1,birth:C,marriage:R,death:E,ageAtMarriage:qe(C,R),ageAtDeath:qe(C,E),childrenCount:w.get(c.Id)?.size??0,siblingsCount:g(c.Id).size};return N.set(c.Id,B),B},D=null,O=null,d=null,u=new Map,k=[];for(let c=0;c<=x;c++){let h=[],C=0,E=[],R=[],S=[],L=[],B=[];for(let[z,U]of m){let q=U.get(c);if(!q)continue;let F=e.get(z);if(!F||o&&F.Gender!==o&&F.Id!==l.Id)continue;let G=$(F);h.push(G),C+=q;let ge=G.birth.date!=="0000-00-00"?Number.parseInt(G.birth.date.slice(0,4),10):NaN;if(Number.isFinite(ge)&&ge>0&&E.push(ge),G.ageAtMarriage.age!==null&&G.ageAtMarriage.age>=10&&R.push(G.ageAtMarriage.age),G.ageAtDeath.age!==null&&G.ageAtDeath.age>=0){S.push(G.ageAtDeath.age),u.set(F.Id,G.ageAtDeath.age);let W={displayName:G.displayName,oaksId:G.oaksId,age:G.ageAtDeath};(!D||W.age.sortValue>D.age.sortValue)&&(D=W),F.Gender==="Male"&&(!O||W.age.sortValue>O.age.sortValue)&&(O=W),F.Gender==="Female"&&(!d||W.age.sortValue>d.age.sortValue)&&(d=W)}(s==="descendants"||G.isDirectAncestor)&&L.push(G.childrenCount),B.push(G.siblingsCount)}E.sort((z,U)=>z-U),h.sort((z,U)=>z.birth.date.localeCompare(U.birth.date));let j=H(E);k.push({degree:c,generationNumber:c+1,relationLabel:i.relationName(c,s,a),profileCount:C,uniqueCount:h.length,expectedCount:Math.pow(2,c),withBirthYear:E.length,earliestBirthYear:E.length>0?E[0]:null,latestBirthYear:E.length>0?E[E.length-1]:null,avgBirthYear:j,avgMarriageAge:H(R),genLength:null,avgLifespan:H(S),avgChildren:t.incompleteRelatives||c===0&&s==="ancestors"?null:H(L),avgSiblings:t.incompleteRelatives||c===0&&s==="descendants"?null:H(B),people:h})}let M=[];for(let c=0;c<k.length;c++){let h=k[c];if(c>0){let C=k[c-1];if(C.avgBirthYear!==null&&h.avgBirthYear!==null){let E=s==="ancestors"?C.avgBirthYear-h.avgBirthYear:h.avgBirthYear-C.avgBirthYear;E>0&&(h.genLength=E,M.push(E))}}}return{rootName:Ve(l),rootOaksId:l.Name||String(l.Id),mode:s,gender:o,includeSiblings:a,rows:k,overallAvgGenLength:H(M),overallAvgLifespan:H([...u.values()]),oldestOverall:D,oldestMale:O,oldestFemale:d}}var We=`/* Generational Statistics \u2014 OAKS v1 Plugin Styles */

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
`;var Ye="Stats",Xe=["Id","Name","BirthDate","BirthDateDecade","DeathDate","DeathDateDecade","Father","Mother","Derived.BirthName","Derived.BirthNamePrivate","Gender","Spouses","Parents","Children","Siblings"],me=class{ctx;bridge;scope=new V;chrome=new ne;style;get notice(){return this.scope.notice(this.messages.lang)}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=Le();bodyEl;emptyEl;settings;theme;messages;currentRootOaksId;currentRootNumericId=null;selectedOaksId;people=new Map;report=null;openDrillDegree=null;drillSortKey="birth";drillSortAsc=!0;destroyed=!1;constructor(e,n){this.ctx=n,this.settings=Ce(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=Q(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=xe(n)}mount(){this.style=he(We,"generational-stats-oaks-styles"),be(this.theme),this.buildShell(),this.chrome.mount(()=>{this.selectedOaksId&&this.ctx.setRootPerson(this.selectedOaksId)}),this.refreshChrome(),this.loadData()}async setRoot(e){this.currentRootOaksId=e,this.openDrillDegree=null,await this.loadData()}setSelected(e){this.selectedOaksId=e,this.refreshChrome(),this.syncSelectedRows()}async updateSettings(e){let n=this.settings;this.settings=Ce(e),n.mode!==this.settings.mode||n.generations!==this.settings.generations||n.includeSiblings!==this.settings.includeSiblings?(this.openDrillDegree=null,await this.loadData()):this.recomputeAndRender()}setTheme(e){this.theme=e==="dark"?"dark":"light",be(this.theme)}setLocale(e){this.messages=Q(e),this.refreshChrome(),this.ctx.setSettingsSchema(ue(e)),this.currentRootNumericId&&this.people.size>0?this.recomputeAndRender():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,n){if(!this.report||this.report.rows.length===0)throw new Error("No statistics available to export.");return Fe({report:this.report,rootOaksId:this.currentRootOaksId,notice:this.notice,theme:this.theme,messages:this.messages},e,n)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.style?.remove(),this.chrome.destroy()}buildShell(){let e=document.getElementById("app"),n=document.createElement("section");n.className="st-root",n.setAttribute("aria-label",this.messages.title),this.bodyEl=document.createElement("div"),this.bodyEl.className="st-body",this.emptyEl=document.createElement("div"),this.emptyEl.className="st-empty",this.emptyEl.hidden=!0,n.append(this.bodyEl,this.emptyEl),e.replaceChildren(n)}showEmpty(e){this.bodyEl.replaceChildren(),this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:e,signal:n}=this.renderCtrl.begin(),r=new V;if(this.scope=r,this.bridge.clearCache(),this.people.clear(),this.report=null,this.currentRootNumericId=null,this.refreshChrome(),!this.currentRootOaksId){this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let s=await this.bridge.resolveNumericRootId(this.currentRootOaksId,n,r);if(!e()||this.destroyed)return;let o=this.settings.mode==="ancestors"?this.settings.generations-1:this.settings.generations,{people:a}=await this.bridge.getScopedPeople(Ye,[s],Xe,this.settings.mode==="ancestors"?{signal:n,scope:r,ancestors:o,limit:2e3}:{signal:n,scope:r,descendants:o,limit:2e3});if(!e()||this.destroyed)return;let i=new Map;if((v=>{for(let w of Object.values(v))w.Id>0&&i.set(w.Id,w)})(a),this.settings.mode==="ancestors"){let v=[...new Set([...i.values()].map(w=>w.Name))];v.length>500&&(r.clipped=!0);for(let w=0;w<Math.min(v.length,500);w+=50)try{let{people:A,byKey:f}=await this.bridge.getScopedPeople(Ye,v.slice(w,w+50),Xe,{signal:n,scope:r,nuclear:1,limit:2e3});if(!e()||this.destroyed)return;Object.values(f).some(p=>p.status)&&(r.missingRelatives=!0);for(let p of Object.values(A))for(let g of[p,...Object.values(p.Children??{}),...Object.values(p.Siblings??{})])if(g.Id){if(!i.has(g.Id)&&i.size>=2e3){r.clipped=!0;continue}(g===p||!i.has(g.Id))&&i.set(g.Id,g)}}catch{if(n.aborted||!e())return;r.missingRelatives=!0;break}}if(i.size===0)throw new Error("No profiles returned");let b=Number(s);if(!i.has(b))throw new Error("Missing requested root");this.people=i,this.currentRootNumericId=b,this.refreshChrome(),this.hideEmpty(),this.recomputeAndRender()}catch(s){if(pe(s)||!e()||this.destroyed)return;this.people.clear(),this.report=null,this.bodyEl.replaceChildren(),this.refreshChrome(),this.hideEmpty();let o=document.createElement("div");o.className="st-error",o.textContent=this.messages.emptyError(this.currentRootOaksId),this.bodyEl.append(o)}}recomputeAndRender(){this.currentRootNumericId===null||this.people.size===0||(this.report=He({incompleteRelatives:this.scope.incomplete,people:this.people,rootNumericId:this.currentRootNumericId,maxGenerations:this.settings.generations,mode:this.settings.mode,gender:this.settings.gender,includeSiblings:this.settings.includeSiblings,messages:this.messages}),this.renderReport())}renderReport(){if(!this.report)return;let e=this.report;this.bodyEl.replaceChildren();let n=e.mode==="ancestors"?this.messages.ancestors:this.messages.descendants,r=document.createElement("h2");r.className="st-heading",r.textContent=this.messages.summaryTitle(e.rootName,n),this.bodyEl.append(r);let s=document.createElement("div");s.className="st-cards";let o=(g,m)=>{let P=document.createElement("div");P.className="st-card";let y=document.createElement("span");y.className="st-card-label",y.textContent=g;let x=document.createElement("span");return x.className="st-card-value",x.textContent=m,P.append(y,x),P},a=(g,m)=>{let P=document.createElement("div");P.className="st-card";let y=document.createElement("span");if(y.className="st-card-label",y.textContent=g,P.append(y),m){let x=document.createElement("button");x.type="button",x.className="st-card-link",x.textContent=`${m.displayName} (${this.messages.yearsOld(m.age.annotatedAge)})`,x.addEventListener("click",()=>this.selectOaksPerson(m.oaksId)),x.addEventListener("keydown",N=>{N.key==="Enter"&&(N.preventDefault(),!N.repeat&&m.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(m.oaksId))}),x.addEventListener("dblclick",()=>{m.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(m.oaksId)}),P.append(x)}else{let x=document.createElement("span");x.className="st-card-value",x.textContent="\u2014",P.append(x)}return P};s.append(o(this.messages.avgGenLength,e.overallAvgGenLength!==null?`${e.overallAvgGenLength} ${this.messages.yearsUnit}`:"\u2014"),o(this.messages.avgLifespan,e.overallAvgLifespan!==null?`${e.overallAvgLifespan} ${this.messages.yearsUnit}`:"\u2014"),a(this.messages.oldestRelative,e.oldestOverall)),e.gender||s.append(a(this.messages.oldestMale,e.oldestMale),a(this.messages.oldestFemale,e.oldestFemale)),this.bodyEl.append(s);let i=document.createElement("div");i.className="st-table-wrap";let l=document.createElement("table");l.className="st-table";let b=document.createElement("thead"),v=document.createElement("tr"),w=[this.messages.colGen,this.messages.colRelation,this.messages.colProfiles,this.messages.colWithBirth,this.messages.colEarliest,this.messages.colLatest,this.messages.colAvgBirth,this.messages.colAvgMarrAge,this.messages.colGenLength,this.messages.colAvgLifespan,this.messages.colAvgChildren,this.messages.colAvgSiblings];for(let g of w){let m=document.createElement("th");m.textContent=g,v.append(m)}b.append(v);let A=document.createElement("tbody"),f=g=>g===null?"\u2014":String(g);for(let g of e.rows){let m=document.createElement("tr");this.openDrillDegree===g.degree&&m.classList.add("is-active-gen");let P=document.createElement("td");P.textContent=String(g.generationNumber);let y=document.createElement("td"),x=document.createElement("button");x.type="button",x.className="st-relation-btn",x.dataset.degree=String(g.degree),x.textContent=g.relationLabel,x.addEventListener("click",()=>{this.openDrillDegree=this.openDrillDegree===g.degree?null:g.degree,this.renderReport()}),y.append(x);let N=document.createElement("td");N.textContent=e.mode==="ancestors"&&!e.includeSiblings?`${g.profileCount} (${g.uniqueCount}) / ${g.expectedCount}`:String(g.uniqueCount);let $=[`${g.withBirthYear}/${g.uniqueCount}`,f(g.earliestBirthYear),f(g.latestBirthYear),f(g.avgBirthYear),f(g.avgMarriageAge),f(g.genLength),f(g.avgLifespan),f(g.avgChildren),f(g.avgSiblings)];m.append(P,y,N);for(let D of $){let O=document.createElement("td");O.textContent=D,m.append(O)}A.append(m)}l.append(b,A),i.append(l),this.bodyEl.append(i);let p=document.createElement("p");if(p.className="st-hint",p.textContent=this.messages.drilldownHint,this.bodyEl.append(p),this.openDrillDegree!==null){let g=e.rows.find(m=>m.degree===this.openDrillDegree);g&&this.bodyEl.append(this.buildDrilldownPanel(g))}}buildDrilldownPanel(e){let n=document.createElement("div");n.className="st-drilldown";let r=document.createElement("div");r.className="st-drilldown-header";let s=document.createElement("h3");s.className="st-drilldown-title",s.textContent=`${this.report?.rootName??""} \u2014 ${e.relationLabel} (${e.people.length})`;let o=document.createElement("button");o.type="button",o.className="st-close-btn",o.textContent=this.messages.closeDrilldown,o.addEventListener("click",()=>{this.openDrillDegree=null,this.renderReport()}),r.append(s,o);let a=document.createElement("div");a.className="st-table-wrap",a.style.border="none",a.style.borderRadius="0";let i=document.createElement("table");i.className="st-table";let l=[{key:"name",label:this.messages.drillColName},{key:"birth",label:this.messages.drillColBirth},{key:"marrAge",label:this.messages.drillColMarrAge},{key:"marriage",label:this.messages.drillColMarriage},{key:"deathAge",label:this.messages.drillColDeathAge},{key:"death",label:this.messages.drillColDeath},{key:"children",label:this.messages.drillColChildren},{key:"siblings",label:this.messages.drillColSiblings}],b=document.createElement("thead"),v=document.createElement("tr");for(let f of l){let p=document.createElement("th");p.className="st-sort-th";let g=this.drillSortKey===f.key?this.drillSortAsc?" \u25B2":" \u25BC":"",m=document.createElement("button");m.type="button",m.dataset.sort=f.key,m.textContent=`${f.label}${g}`,p.append(m),p.setAttribute("aria-sort",this.drillSortKey===f.key?this.drillSortAsc?"ascending":"descending":"none"),m.addEventListener("click",()=>{this.drillSortKey===f.key?this.drillSortAsc=!this.drillSortAsc:(this.drillSortKey=f.key,this.drillSortAsc=!0),this.renderReport(),this.bodyEl.querySelector(`[data-sort="${f.key}"]`)?.focus()}),v.append(p)}b.append(v);let w=[...e.people].sort((f,p)=>this.compareDrillEntries(f,p)),A=document.createElement("tbody");for(let f of w){let p=document.createElement("tr");p.dataset.oaksId=f.oaksId,this.selectedOaksId&&this.selectedOaksId===f.oaksId&&p.classList.add("is-selected-person");let g=document.createElement("td"),m=document.createElement("button");if(m.type="button",m.className="st-person-btn",m.textContent=`${f.isDuplicate?"* ":""}${f.displayName}`,m.addEventListener("click",()=>this.selectOaksPerson(f.oaksId)),m.addEventListener("keydown",y=>{y.key==="Enter"&&(y.preventDefault(),!y.repeat&&f.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(f.oaksId))}),m.addEventListener("dblclick",()=>{f.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(f.oaksId)}),g.append(m),f.oaksId!==this.currentRootOaksId){let y=document.createElement("button");y.type="button",y.className="st-focus-mini",y.title=this.messages.focusPerson,y.setAttribute("aria-label",y.title),y.textContent="\u25CE",y.addEventListener("click",()=>{this.ctx.setRootPerson(f.oaksId)}),g.append(y)}let P=[f.birth.display||"\u2014",f.ageAtMarriage.annotatedAge||"\u2014",f.marriage.display||"\u2014",f.ageAtDeath.annotatedAge||"\u2014",f.death.display||"\u2014",this.scope.incomplete?"\u2014":String(f.childrenCount),this.scope.incomplete?"\u2014":String(f.siblingsCount)];p.append(g);for(let y of P){let x=document.createElement("td");x.textContent=y,p.append(x)}A.append(p)}return i.append(b,A),a.append(i),n.append(r,a),n}compareDrillEntries(e,n){let r=this.drillSortAsc?1:-1;switch(this.drillSortKey){case"name":return r*e.displayName.localeCompare(n.displayName);case"birth":return r*e.birth.date.localeCompare(n.birth.date);case"marrAge":return r*(e.ageAtMarriage.sortValue-n.ageAtMarriage.sortValue);case"marriage":return r*e.marriage.date.localeCompare(n.marriage.date);case"deathAge":return r*(e.ageAtDeath.sortValue-n.ageAtDeath.sortValue);case"death":return r*e.death.date.localeCompare(n.death.date);case"children":return r*(e.childrenCount-n.childrenCount);case"siblings":return r*(e.siblingsCount-n.siblingsCount)}}selectOaksPerson(e){this.selectedOaksId=e,this.refreshChrome(),this.syncSelectedRows(),this.ctx.selectPerson(e)}syncSelectedRows(){for(let e of this.bodyEl.querySelectorAll("tr[data-oaks-id]"))e.classList.toggle("is-selected-person",!!(this.selectedOaksId&&e.dataset.oaksId===this.selectedOaksId))}};function Ct(){let t=null;return{onInit(e,n){return t=new me(e,n),t.mount(),{settingsSchema:ue(e.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(e){t?.setRoot(e)},onSelectedPersonChange(e){t?.setSelected(e)},onSettingsChange(e){t?.updateSettings(e)},onThemeChange(e){t?.setTheme(e)},onLocaleChange(e){t?.setLocale(e)},async onExport(e,n){if(!t)throw new Error("Plugin not initialized");return t.handleExport(e,n)},onDestroy(){t?.destroy(),t=null}}}$e(Ct);})();
/*!
 * generational-stats-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/stats/stats.js & views/shared/Utils.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
