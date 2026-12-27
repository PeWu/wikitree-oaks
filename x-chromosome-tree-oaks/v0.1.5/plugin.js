"use strict";(()=>{var B=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},Y=new Map;function Pe(e){return Y.get(e)}function Ne(e,t){let n=null,o=d=>{t?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=d)},r=!1,i=0,a=null,s=new Map,l=new Map,f=new Set,p=null,h=null,y=(d,c)=>{!n||r||(c&&c.length>0?n.postMessage(d,c):n.postMessage(d))},b=d=>y(d),k=(d,c,u)=>{if(r||!n)return Promise.reject(new B({code:"CANCELLED",message:"Plugin session is not active"}));if(u?.aborted)return Promise.reject(new B({code:"CANCELLED",message:"Request aborted"}));let m=`p_${++i}`;return new Promise((S,v)=>{let P;if(u){let C=()=>{s.get(m)&&(s.delete(m),b({kind:"notification",method:"cancelRequest",params:{requestId:m}}),v(new B({code:"CANCELLED",message:"Request cancelled"})))};u.addEventListener("abort",C,{once:!0}),P=()=>u.removeEventListener("abort",C)}s.set(m,{resolve:S,reject:v,cleanupAbort:P}),y({kind:"request",requestId:m,method:d,params:c})})},A=d=>({get init(){return a??d},getPeople:(c,u)=>k("getPeople",c,u?.signal),getAncestors:(c,u)=>k("getAncestors",c,u?.signal),getDescendants:(c,u)=>k("getDescendants",c,u?.signal),getAll:c=>k("getAll",{},c?.signal),getMedia:(c,u)=>k("getMedia",c,u?.signal),async getMediaObjectUrl(c,u){let m=await k("getMedia",{mediaId:c,maxWidth:u?.maxWidth,maxHeight:u?.maxHeight},u?.signal),S=new Blob([m.data],{type:m.mimeType||"application/octet-stream"}),v=URL.createObjectURL(S);return f.add(v),Y.set(v,S),v},revokeMediaObjectUrl(c){if(f.delete(c)){Y.delete(c);try{URL.revokeObjectURL(c)}catch{}}},openPersonLink:(c,u)=>k("openPersonLink",{personId:c,url:u}),selectPerson:c=>b({kind:"notification",method:"selectPerson",params:{personId:c}}),setRootPerson:c=>b({kind:"notification",method:"requestRootPerson",params:{personId:c}}),setPluginState:c=>b({kind:"notification",method:"updatePluginState",params:{pluginState:c}}),setSettingsSchema:c=>b({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:c}}),reportFatalError:(c,u)=>b({kind:"notification",method:"fatalError",params:{message:c,stack:u}})}),x=null,I=!1,M=[],L=Promise.resolve(),w=async d=>{if(!r)try{switch(d.method){case"setRootPerson":{a&&(a={...a,rootPersonId:d.params.personId}),x&&e.onRootPersonChange&&await e.onRootPersonChange(d.params.personId,x);break}case"setSelectedPerson":{a&&(a={...a,selectedPersonId:d.params.personId}),x&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(d.params.personId,x);break}case"setSettings":{a&&(a={...a,settings:d.params.settings}),x&&e.onSettingsChange&&await e.onSettingsChange(d.params.settings,x);break}case"setLocale":{o(d.params.locale),a&&(a={...a,locale:d.params.locale}),x&&e.onLocaleChange&&await e.onLocaleChange(d.params.locale,x);break}case"setTheme":{a&&(a={...a,theme:d.params.theme}),x&&e.onThemeChange&&await e.onThemeChange(d.params.theme,x);break}}}catch(c){let u=c instanceof Error?c.message:String(c),m=c instanceof Error?c.stack:void 0;b({kind:"notification",method:"fatalError",params:{message:u,stack:m}})}},g=d=>{L=L.then(()=>w(d))},N=async d=>{if(r)return;let c=d.data;if(!(!c||typeof c!="object")){if(c.kind==="response"){let u=s.get(c.requestId);if(!u)return;s.delete(c.requestId),u.cleanupAbort?.();let m=c.payload;m.ok?u.resolve(m.result):u.reject(new B(m.error));return}if(c.kind==="request"&&c.method==="export"){if(!x||!e.onExport){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${c.params.format}" is not implemented`}}});return}let u=new AbortController;l.set(c.requestId,u);try{let m=u.signal;if(await new Promise(P=>{let C=()=>{m.removeEventListener("abort",C),P()};m.addEventListener("abort",C,{once:!0}),L.then(C)}),m.aborted)throw new DOMException("Export cancelled","AbortError");let S=await e.onExport(c.params.format,c.params.options,x,u.signal);if(u.signal.aborted){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let v=S.data instanceof ArrayBuffer?[S.data]:[];y({kind:"response",requestId:c.requestId,payload:{ok:!0,result:S}},v)}catch(m){if(u.signal.aborted||m instanceof DOMException&&m.name==="AbortError"){y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let S=m instanceof Error?m.message:String(m),v=m instanceof B?{code:m.code,message:m.message,...m.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:S};y({kind:"response",requestId:c.requestId,payload:{ok:!1,error:v}})}finally{l.get(c.requestId)===u&&l.delete(c.requestId)}return}if(c.kind==="notification"){if(c.method==="cancelRequest"){let u=l.get(c.params.requestId);u&&(u.abort(),l.delete(c.params.requestId));return}if(c.method==="init"){try{o(c.params.locale),a=c.params,x=A(c.params);let u=await e.onInit(c.params,x);if(r)return;b({kind:"notification",method:"ready",params:u}),I=!0;let m=M.splice(0);for(let S of m)g(S)}catch(u){let m=u instanceof Error?u.message:String(u),S=u instanceof Error?u.stack:void 0;b({kind:"notification",method:"fatalError",params:{message:m,stack:S}})}return}I?g(c):M.push(c)}}},z=d=>{n||r||(n=d,n.onmessage=c=>{N(c)},n.start(),b({kind:"notification",method:"booted"}))};if(t?.port)z(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)z(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(z),p=d=>{if(d.source!==window.parent)return;let c=d.data;!c||c.type!=="oaks:bootstrap"||c.protocolVersion!=="1"||!d.ports?.[0]||(p&&(window.removeEventListener("message",p),p=null),z(d.ports[0]))},window.addEventListener("message",p);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(h=d=>{if(r||!n||d.defaultPrevented)return;let c=d.target;if(c){let P=c.tagName?.toUpperCase();if(P==="INPUT"||P==="TEXTAREA"||P==="SELECT"||c.isContentEditable||c.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let u=d.key==="Escape"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,m=d.key==="/"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,S=(d.key==="k"||d.key==="K")&&(d.metaKey||d.ctrlKey)&&!d.altKey,v=d.altKey&&!d.ctrlKey&&!d.metaKey&&(d.key==="1"||d.key==="2"||d.key==="3"||d.code==="Digit1"||d.code==="Digit2"||d.code==="Digit3");!u&&!m&&!S&&!v||(d.preventDefault(),b({kind:"notification",method:"hostShortcut",params:{key:d.key,...d.code?{code:d.code}:{},...d.ctrlKey?{ctrlKey:!0}:{},...d.metaKey?{metaKey:!0}:{},...d.altKey?{altKey:!0}:{},...d.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",h)),{destroy(){if(!r){if(r=!0,M.length=0,typeof window<"u"&&(p&&(window.removeEventListener("message",p),p=null),h&&(window.removeEventListener("keydown",h),h=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let d=window.__OAKS_PORT_CALLBACKS__.indexOf(z);d!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(d,1)}for(let[,d]of l)d.abort();l.clear();for(let[,d]of s)d.cleanupAbort?.(),d.reject(new B({code:"CANCELLED",message:"Plugin destroyed"}));s.clear();for(let d of f){Y.delete(d);try{URL.revokeObjectURL(d)}catch{}}if(f.clear(),n){try{n.close()}catch{}n=null}e.onDestroy?.()}}}}var tt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},nt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},ot=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function Ce(e){return e.replace(/[&<>"']/g,t=>tt[t]??t)}function F(e){return e.replace(ot,"").replace(/[&<>"']/g,t=>nt[t]??t)}function ue(e,t){if(t){let o=document.getElementById(t);if(o&&o.tagName.toLowerCase()==="style")return o.textContent=e,o}let n=document.createElement("style");return t&&(n.id=t),n.textContent=e,(document.head??document.documentElement).appendChild(n),n}function me(e){return!!(e instanceof B&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function Le(){let e=0,t=null,n=()=>{e+=1,t?.abort(),t=null},o=()=>{t?.abort();let r=++e,i=new AbortController;return t=i,{seq:r,signal:i.signal,isCurrent:()=>r===e&&!i.signal.aborted}};return{begin:o,cancel:n,async run(r){let i=o();try{let a=await r(i);return i.isCurrent()?a:void 0}catch(a){if(!i.isCurrent()||me(a))return;throw a}}}}function Ae(e){return new Promise((t,n)=>{let o=new FileReader;o.onload=()=>{typeof o.result=="string"?t(o.result):n(new Error("Failed to encode blob as data URL"))},o.onerror=()=>n(o.error??new Error("FileReader error")),o.readAsDataURL(e)})}function rt(e){return new Promise((t,n)=>{let o=new Image;o.onload=()=>{let r=o.naturalWidth||o.width,i=o.naturalHeight||o.height;if(r<=0||i<=0){n(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=r,a.height=i;let s=a.getContext("2d");if(!s){n(new Error("Could not obtain 2D canvas context"));return}s.drawImage(o,0,0);try{t(a.toDataURL("image/png"))}catch(l){n(l instanceof Error?l:new Error(String(l)))}},o.onerror=()=>n(new Error("Failed to load blob image")),o.src=e})}async function at(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let t=Pe(e);if(t)return Ae(t);if(typeof Image<"u"&&typeof document<"u")return rt(e);let n=await fetch(e);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Ae(await n.blob())}async function it(e){let t=e.cloneNode(!0),n=new Map,o=a=>{let s=n.get(a);return s||(s=at(a),n.set(a,s)),s},r=Array.from(t.querySelectorAll("image")),i=Array.from(t.querySelectorAll("foreignObject img, img"));return await Promise.all([...r.map(async a=>{let s=a.getAttribute("href")??a.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(s.startsWith("blob:"))try{let l=await o(s);a.setAttribute("href",l),a.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&a.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",l)}catch{}}),...i.map(async a=>{let s=a.getAttribute("src")??"";if(s.startsWith("blob:"))try{let l=await o(s);a.setAttribute("src",l)}catch{}})]),t}var st={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-selection":"#0f172a","--oaks-selection-soft":"rgba(15, 23, 42, 0.14)","--oaks-selection-shadow":"drop-shadow(0 0 4px rgba(15, 23, 42, 0.48))","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},lt={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-selection":"#f8fafc","--oaks-selection-soft":"rgba(248, 250, 252, 0.22)","--oaks-selection-shadow":"drop-shadow(0 0 5px rgba(248, 250, 252, 0.55))","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function ct(e){let t=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",o=(e??t)==="dark"?lt:st,r=!e&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,i=[];for(let[a,s]of Object.entries(o)){let l=r?.getPropertyValue(a).trim();i.push(`${a}: ${l||s};`)}return`:root, svg {
  ${i.join(`
  `)}
}`}async function dt(e,t={}){let o=t.inlineBlobImages??!0?await it(e):e.cloneNode(!0);for(let i of t.stripSelectors??[])o.querySelectorAll(i).forEach(a=>a.remove());let r=[];if(t.resolveCssVariables&&r.push(ct(t.theme)),t.css&&r.push(t.css),r.length>0){let i=document.createElementNS("http://www.w3.org/2000/svg","style");i.textContent=r.join(`
`),o.insertBefore(i,o.firstChild)}return t.width!==void 0&&Number.isFinite(t.width)&&t.width>0&&o.setAttribute("width",String(Math.round(t.width))),t.height!==void 0&&Number.isFinite(t.height)&&t.height>0&&o.setAttribute("height",String(Math.round(t.height))),o.getAttribute("xmlns")||o.setAttribute("xmlns","http://www.w3.org/2000/svg"),o.getAttribute("xmlns:xlink")||o.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(o)}function Me(e){if(!e)return;let t=e.trim();if(!t||t.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(t);if(!n)return;let o=Number(n[1]);return Number.isFinite(o)&&o>0?o:void 0}function ut(e){let t=e.viewBox?.baseVal;if(t&&t.width>0&&t.height>0)return{width:t.width,height:t.height};let n=Me(e.getAttribute("width")),o=Me(e.getAttribute("height"));if(n!==void 0&&o!==void 0)return{width:n,height:o};let r=e.getBoundingClientRect();return{width:Math.max(1,Math.round(r.width||800)),height:Math.max(1,Math.round(r.height||600))}}async function mt(e,t={}){let n=ut(e),o=t.width??n.width,r=t.height??n.height,i=t.scale??2;if(!Number.isFinite(o)||!Number.isFinite(r)||o<=0||r<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(i)||i<=0)throw new Error("SVG rasterization scale must be a positive finite number");let a=Math.max(1,Math.round(o)),s=Math.max(1,Math.round(r)),l=Math.max(.25,i),f=t.maxCanvasPixels??64e6;a*l*(s*l)>f&&(l=Math.sqrt(f/(a*s)));let h=await dt(e,{inlineBlobImages:t.inlineBlobImages??!0,css:t.css,resolveCssVariables:t.resolveCssVariables??!0,theme:t.theme,stripSelectors:t.stripSelectors,width:a,height:s}),y=new Blob([h],{type:"image/svg+xml;charset=utf-8"}),b=URL.createObjectURL(y);try{let k=await new Promise((I,M)=>{let L=new Image;L.onload=()=>I(L),L.onerror=()=>M(new Error("Failed to load serialized SVG into Image")),L.src=b}),A=document.createElement("canvas");A.width=Math.max(1,Math.round(a*l)),A.height=Math.max(1,Math.round(s*l));let x=A.getContext("2d");if(!x)throw new Error("Could not obtain 2D canvas context");return t.backgroundColor&&(x.fillStyle=t.backgroundColor,x.fillRect(0,0,A.width,A.height)),x.scale(l,l),x.drawImage(k,0,0,a,s),A}finally{URL.revokeObjectURL(b)}}async function Ie(e,t={}){let n=await mt(e,t);return(await new Promise((r,i)=>{n.toBlob(a=>a?r(a):i(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var ft=`:root {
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
`;function fe(e){let t=e==="dark"?"dark":"light";ue(ft,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function ze(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:Ne(e())}var H=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}};var ht={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function $e(e){return e.replace(/[&<>"']/g,t=>ht[t]??t)}function Re(e,t={}){let n=new Map,o=new Map,r=0,i=(a,s)=>{let l=s?.maxWidth??t.maxWidth??"",f=s?.maxHeight??t.maxHeight??"";return`${a}@${l}x${f}`};return{peek(a,s){return n.get(i(a,s))},async get(a,s){let l=s?.signal;if(l?.aborted)return null;let f=i(a,s);if(n.has(f))return n.get(f)??null;let p=o.get(f),h=p??{controller:new AbortController,subscribers:new Set},{controller:y,subscribers:b}=h,k=new Promise(I=>{let M=w=>{l?.removeEventListener("abort",L),b.delete(M),I(w)},L=()=>{M(null),b.size||(o.delete(f),y.abort())};b.add(M),l?.addEventListener("abort",L,{once:!0})});if(p)return k;o.set(f,h);let A=r;return(async()=>{let I=null;try{let M=await e.getMediaObjectUrl(a,{maxWidth:s?.maxWidth??t.maxWidth,maxHeight:s?.maxHeight??t.maxHeight,signal:y.signal});A!==r||y.signal.aborted?e.revokeMediaObjectUrl(M):(n.set(f,M),I=M)}catch(M){A===r&&!y.signal.aborted&&!pt(M)&&n.set(f,null)}finally{o.get(f)===h&&o.delete(f);for(let M of b)M(I)}})(),k},clear(){r+=1;for(let a of n.values())a&&e.revokeMediaObjectUrl(a);n.clear();for(let{controller:a,subscribers:s}of o.values()){for(let l of s)l(null);a.abort()}o.clear()}}}function pt(e){return!!(e instanceof H&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function De(e,t){return e.scope?.truncated===!0?!0:e.scope?.truncated===!1?!1:!!(t&&t.isEager===!1&&e.complete===!1)}var Te=["bg","cs","de","en","es","fi","fr","hu","it","nl","pl","pt","ru","sv","uk"],gt=new Set(Te);function K(e){let t=e?.trim().split(/[-_.@]/)[0]?.toLowerCase();return t&&gt.has(t)?t:"en"}var Be={bg:{sourcePartial:"\u0418\u0437\u0445\u043E\u0434\u043D\u0438\u0442\u0435 \u0434\u0430\u043D\u043D\u0438 \u043C\u043E\u0436\u0435 \u0434\u0430 \u0441\u0430 \u043D\u0435\u043F\u044A\u043B\u043D\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0430\u0442 \u0435 \u043B\u0438\u043C\u0438\u0442\u044A\u0442 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u0438. \u0420\u0435\u0437\u0443\u043B\u0442\u0430\u0442\u0438\u0442\u0435 \u0441\u0430 \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u0438.",missingRelatives:"\u041D\u044F\u043A\u043E\u0438 \u0440\u043E\u0434\u043D\u0438\u043D\u0438 \u043D\u0435 \u043C\u043E\u0436\u0430\u0445\u0430 \u0434\u0430 \u0431\u044A\u0434\u0430\u0442 \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438.",promote:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435"},cs:{sourcePartial:"Zdrojov\xE1 data mohou b\xFDt ne\xFApln\xE1.",clipped:"Byl dosa\u017Een limit profil\u016F. V\xFDsledky jsou \u010D\xE1ste\u010Dn\xE9.",missingRelatives:"N\u011Bkter\xE9 p\u0159\xEDbuzn\xE9 se nepoda\u0159ilo na\u010D\xEDst.",promote:"Zobrazit graf pro tuto osobu"},de:{sourcePartial:"Die Quelldaten sind m\xF6glicherweise unvollst\xE4ndig.",clipped:"Profillimit erreicht. Die Ergebnisse sind unvollst\xE4ndig.",missingRelatives:"Einige Verwandte konnten nicht geladen werden.",promote:"Diagramm f\xFCr diese Person anzeigen"},en:{sourcePartial:"Source data may be incomplete.",clipped:"Profile limit reached. Results are partial.",missingRelatives:"Some relatives could not be loaded.",promote:"Show chart for this person"},es:{sourcePartial:"Los datos de origen pueden estar incompletos.",clipped:"Se alcanz\xF3 el l\xEDmite de perfiles. Los resultados son parciales.",missingRelatives:"No se pudieron cargar algunos parientes.",promote:"Mostrar gr\xE1fico de esta persona"},fi:{sourcePartial:"L\xE4hdetiedot saattavat olla puutteellisia.",clipped:"Profiiliraja saavutettu. Tulokset ovat osittaisia.",missingRelatives:"Joitakin sukulaisia ei voitu ladata.",promote:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle"},fr:{sourcePartial:"Les donn\xE9es sources peuvent \xEAtre incompl\xE8tes.",clipped:"Limite de profils atteinte. Les r\xE9sultats sont partiels.",missingRelatives:"Certains proches n'ont pas pu \xEAtre charg\xE9s.",promote:"Afficher le graphique pour cette personne"},hu:{sourcePartial:"A forr\xE1sadatok hi\xE1nyosak lehetnek.",clipped:"A profillimit el\xE9rve. Az eredm\xE9nyek r\xE9szlegesek.",missingRelatives:"N\xE9h\xE1ny rokont nem siker\xFClt bet\xF6lteni.",promote:"Diagram megjelen\xEDt\xE9se ehhez a szem\xE9lyhez"},it:{sourcePartial:"I dati di origine potrebbero essere incompleti.",clipped:"Limite di profili raggiunto. I risultati sono parziali.",missingRelatives:"Alcuni parenti non sono stati caricati.",promote:"Mostra il grafico per questa persona"},nl:{sourcePartial:"De brongegevens zijn mogelijk onvolledig.",clipped:"Profiellimiet bereikt. De resultaten zijn onvolledig.",missingRelatives:"Sommige verwanten konden niet worden geladen.",promote:"Diagram voor deze persoon tonen"},pl:{sourcePartial:"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.",clipped:"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.",missingRelatives:"Brakuje danych o krewnych.",promote:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105"},pt:{sourcePartial:"Os dados de origem podem estar incompletos.",clipped:"Limite de perfis atingido. Os resultados s\xE3o parciais.",missingRelatives:"N\xE3o foi poss\xEDvel carregar alguns parentes.",promote:"Mostrar gr\xE1fico para esta pessoa"},ru:{sourcePartial:"\u0418\u0441\u0445\u043E\u0434\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u043C\u043E\u0433\u0443\u0442 \u0431\u044B\u0442\u044C \u043D\u0435\u043F\u043E\u043B\u043D\u044B\u043C\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0443\u0442 \u043B\u0438\u043C\u0438\u0442 \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u044B\u0435.",missingRelatives:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043D\u0435\u043A\u043E\u0442\u043E\u0440\u044B\u0445 \u0440\u043E\u0434\u0441\u0442\u0432\u0435\u043D\u043D\u0438\u043A\u043E\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430"},sv:{sourcePartial:"K\xE4lldata kan vara ofullst\xE4ndiga.",clipped:"Profilgr\xE4nsen har n\xE5tts. Resultaten \xE4r ofullst\xE4ndiga.",missingRelatives:"Vissa sl\xE4ktingar kunde inte laddas.",promote:"Visa diagram f\xF6r denna person"},uk:{sourcePartial:"\u0412\u0438\u0445\u0456\u0434\u043D\u0456 \u0434\u0430\u043D\u0456 \u043C\u043E\u0436\u0443\u0442\u044C \u0431\u0443\u0442\u0438 \u043D\u0435\u043F\u043E\u0432\u043D\u0438\u043C\u0438.",clipped:"\u0414\u043E\u0441\u044F\u0433\u043D\u0443\u0442\u043E \u043B\u0456\u043C\u0456\u0442 \u043F\u0440\u043E\u0444\u0456\u043B\u0456\u0432. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0438 \u0447\u0430\u0441\u0442\u043A\u043E\u0432\u0456.",missingRelatives:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0435\u044F\u043A\u0438\u0445 \u0440\u043E\u0434\u0438\u0447\u0456\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438"}},_=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(t,n){this.sourcePartial||=De(t,n)}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(t){let n=Be[K(t)];return[this.sourcePartial&&n.sourcePartial,this.clipped&&n.clipped,this.missingRelatives&&n.missingRelatives].filter(Boolean).join(" ")}};function Xe(e,t){if(!t)return e;let n=e.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!n)throw new Error("Missing SVG dimensions");let o=Math.max(Number(n[1]),t.length*9+32),r=Number(n[2])+32;return e.replace(n[0],n[0].replace(/width="\d+" height="\d+"/,`width="${o}" height="${r}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${o} ${r}"`)).replace("</svg>",`<rect y="${r-32}" width="${o}" height="32" fill="#f1f5f9"/><text x="12" y="${r-11}" font-family="sans-serif" font-size="13" fill="#334155">${$e(t)}</text></svg>`)}function Oe(e,t){let n=Number(e.getAttribute("width"))*t,o=Number(e.getAttribute("height"))*t;if(!(n>0&&o>0&&n<=16384&&o<=16384&&n*o<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var Z=class{notice=document.createElement("div");promote;section;mount(t){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",t?(this.promote=document.createElement("button"),this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=t,this.section.prepend(this.notice,this.promote)):this.section.prepend(this.notice)}update(t,n,o,r){this.section.lang=t.lang,this.section.setAttribute("aria-label",t.title),this.notice.textContent=n,this.notice.hidden=!n,this.promote&&(this.promote.hidden=!o||o===r,this.promote.textContent=Be[K(t.lang)].promote)}destroy(){this.section?.remove()}};var J=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],Q=["January","February","March","April","May","June","July","August","September","October","November","December"];function E(e){return typeof e=="string"?e.trim():""}function he(e){if(typeof e=="number"&&Number.isFinite(e)&&e>0)return Math.trunc(e);if(typeof e=="string"&&/^\d+$/.test(e.trim())){let t=Number.parseInt(e.trim(),10);return Number.isFinite(t)&&t>0?t:0}return 0}function pe(e){let t=E(e);if(!t||t.startsWith("0000"))return"unknown";let n=/^(\d{3,4})/.exec(t);if(!n)return"unknown";let o=Number.parseInt(n[1],10);return!Number.isFinite(o)||o<=0?"unknown":`${Math.floor(o/10)*10}s`}function _e(e){let t=E(e);return t||"0000-00-00"}function ee(e){if(!e)return;let t=Array.isArray(e)?e.map(o=>[String(o.Id??o.Name??""),o]):Object.entries(e);if(t.length===0)return;let n={};for(let[o,r]of t){if(!r||typeof r!="object")continue;let i=te(r,!1),a=i.Id>0?String(i.Id):o;a&&(n[a]=i)}return Object.keys(n).length>0?n:void 0}function te(e,t=!0){let n=he(e.Id),o=E(e.Name)||(n>0?String(n):""),r=E(e.FirstName),i=E(e.MiddleName),a=E(e.RealName)||r,s=E(e.LastNameAtBirth),l=E(e.LastNameCurrent)||s,f=E(e.LongName),p=E(e.LongNamePrivate),h=E(e.ShortName),y=E(e.BirthName),b=E(e.BirthNamePrivate),A=[a||r,l||s].filter(Boolean).join(" ").trim(),x=[E(e.Prefix),r||a,i,s&&l&&s!==l?`(${s}) ${l}`:l||s,E(e.Suffix)].filter(Boolean).join(" ").trim(),I=[r||a,i,s].filter(Boolean).join(" ").trim(),M=f||x||p||A||o||"Unknown",L=p||M,w=h||A||L||M||o||"Unknown",g=y||I||w,N=b||g,z=_e(e.BirthDate),d=_e(e.DeathDate),c=e.DataStatus&&typeof e.DataStatus=="object"?e.DataStatus:{},u={BirthDate:c.BirthDate??(z!=="0000-00-00"?"certain":""),DeathDate:c.DeathDate??(d!=="0000-00-00"?"certain":""),...c},m=typeof e.Privacy=="number"&&Number.isFinite(e.Privacy)?e.Privacy:60,S=typeof e.IsLiving=="number"?e.IsLiving:d!=="0000-00-00"?0:1,v=E(e.marriage_date)||void 0,P=E(e.marriage_location)||void 0,C=E(e.marriage_end_date)||void 0,{Parents:D,Spouses:$,Children:T,Siblings:X,...Qe}=e,j={...Qe,Id:n,Name:o,ShortName:w,BirthName:g,BirthNamePrivate:N,LongName:M,LongNamePrivate:L,RealName:a,FirstName:r,MiddleName:i,LastNameAtBirth:s,LastNameCurrent:l,Gender:E(e.Gender),BirthDate:z,DeathDate:d,BirthDateDecade:E(e.BirthDateDecade)||pe(z),DeathDateDecade:E(e.DeathDateDecade)||pe(d),BirthLocation:E(e.BirthLocation),DeathLocation:E(e.DeathLocation),Father:he(e.Father),Mother:he(e.Mother),IsLiving:S,Privacy:m,DataStatus:u,...v?{marriage_date:v}:{},...P?{marriage_location:P}:{},...C?{marriage_end_date:C}:{}};if(t){let we=ee(D),ve=ee($),Se=ee(T),Ee=ee(X);we&&(j.Parents=we),ve&&(j.Spouses=ve),Se&&(j.Children=Se),Ee&&(j.Siblings=Ee)}return j}function ne(e,t){return e?{...e,...t,Id:t.Id||e.Id,Name:t.Name||e.Name,ShortName:t.ShortName||e.ShortName,BirthName:t.BirthName||e.BirthName,BirthNamePrivate:t.BirthNamePrivate||e.BirthNamePrivate,LongName:t.LongName||e.LongName,LongNamePrivate:t.LongNamePrivate||e.LongNamePrivate,FirstName:t.FirstName||e.FirstName,MiddleName:t.MiddleName||e.MiddleName,RealName:t.RealName||e.RealName,LastNameAtBirth:t.LastNameAtBirth||e.LastNameAtBirth,LastNameCurrent:t.LastNameCurrent||e.LastNameCurrent,Gender:t.Gender||e.Gender,DataStatus:{...e.DataStatus,...t.DataStatus,BirthDate:t.BirthDate==="0000-00-00"?e.DataStatus.BirthDate:t.DataStatus.BirthDate,DeathDate:t.DeathDate==="0000-00-00"?e.DataStatus.DeathDate:t.DataStatus.DeathDate},BirthDate:t.BirthDate&&t.BirthDate!=="0000-00-00"?t.BirthDate:e.BirthDate,DeathDate:t.DeathDate&&t.DeathDate!=="0000-00-00"?t.DeathDate:e.DeathDate,BirthDateDecade:t.BirthDateDecade!=="unknown"?t.BirthDateDecade:e.BirthDateDecade,DeathDateDecade:t.DeathDateDecade!=="unknown"?t.DeathDateDecade:e.DeathDateDecade,BirthLocation:t.BirthLocation||e.BirthLocation,DeathLocation:t.DeathLocation||e.DeathLocation,Father:t.Father||e.Father,Mother:t.Mother||e.Mother,Photo:t.Photo??e.Photo,PhotoData:t.PhotoData??e.PhotoData,Parents:t.Parents?{...e.Parents,...t.Parents}:e.Parents,Spouses:t.Spouses?{...e.Spouses,...t.Spouses}:e.Spouses,Children:t.Children?{...e.Children,...t.Children}:e.Children,Siblings:t.Siblings?{...e.Siblings,...t.Siblings}:e.Siblings}:t}function U(e,t,n={}){if(!e)return n.returnUnknown??"[unknown]";let o=E(e[t]),r=`${t}Decade`,i=E(e[r]),a=n.returnUnknown??"[unknown]";if(!o||o==="0000-00-00")return i&&i!=="unknown"?i:a;let s=o.split("-"),l=Number.parseInt(s[0]??"0",10),f=Number.parseInt(s[1]??"0",10),p=Number.parseInt(s[2]??"0",10);if(!Number.isFinite(l)||l<=0)return i&&i!=="unknown"?i:a;let h=n.formatString??"D MMM YYYY",y=Number.isFinite(f)&&f>=1&&f<=12,b=y&&Number.isFinite(p)&&p>=1&&p<=31,k;if(h==="YYYY")k=String(l);else if(h==="YYYY-MM-DD"){let A=y?String(f).padStart(2,"0"):"00",x=b?String(p).padStart(2,"0"):"00";k=`${String(l).padStart(4,"0")}-${A}-${x}`}else h==="MMMM D, YYYY"?b?k=`${Q[f-1]} ${p}, ${l}`:y?k=`${Q[f-1]} ${l}`:k=String(l):h==="MMM D, YYYY"?b?k=`${J[f-1]} ${p}, ${l}`:y?k=`${J[f-1]} ${l}`:k=String(l):h==="D MMMM YYYY"?b?k=`${p} ${Q[f-1]} ${l}`:y?k=`${Q[f-1]} ${l}`:k=String(l):b?k=`${p} ${J[f-1]} ${l}`:y?k=`${J[f-1]} ${l}`:k=String(l);if(n.withCertainty!==!1){let A=e.DataStatus?.[t],x=bt(A,n.statusFormat??"abbreviations");if(x)return`${x} ${k}`}return k}function bt(e,t){switch(e){case"before":return t==="symbols"?"<":t==="words"?"before":"bef.";case"after":return t==="symbols"?">":t==="words"?"after":"aft.";case"guess":return t==="symbols"?"~":t==="words"?"about":"abt.";default:return""}}function ge(e,t={}){if(!e)return"Unknown";let n=[],o=E(e.Prefix),r=E(e.FirstName)||E(e.RealName),i=E(e.MiddleName),a=t.noNicknames?"":E(e.Nicknames),s=E(e.LastNameAtBirth),l=E(e.LastNameCurrent),f=E(e.Suffix);return o&&n.push(o),r&&n.push(r),i&&n.push(i),a&&n.push(`"${a}"`),s&&l&&s!==l?n.push(`(${s}) ${l}`):(l||s)&&n.push(l||s),f&&n.push(f),n.join(" ").trim()||E(e.LongNamePrivate)||E(e.LongName)||E(e.ShortName)||E(e.Name)||"Unknown"}var G=class extends Error{constructor(t){super(t),this.name="ViewError"}},re=class{close(){}},q=class{_data;constructor(t){this._data=t}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function oe(e){return e==null?[]:Array.isArray(e)?e.flatMap(t=>String(t).split(",")).map(t=>t.trim()).filter(Boolean):String(e).split(",").map(t=>t.trim()).filter(Boolean)}function R(e){if(e?.aborted)throw new DOMException("Aborted","AbortError")}var ae=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(t,n={}){this.ctx=t,this.callbacks=n,this.mediaCache=Re(t),this.WikiTreeAPI={Person:q,getPerson:(o,r,i,a)=>this.getPerson(o,r,i,a),getPeople:(o,r,i,a)=>this.getPeople(o,r,i,a),getAncestors:(o,r,i,a)=>this.getAncestors(o,r,i,a),getRelatives:(o,r,i,a)=>this.getRelatives(o,r,i,a),postToAPI:(o,r)=>this.postToAPI(o,r),cookie:(o,r)=>this.cookie(o,r)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:o=>this.callbacks.onStatus?.("notice",o),showWarning:o=>this.callbacks.onStatus?.("warning",o),showError:o=>this.callbacks.onStatus?.("error",o),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:o=>{this.infoPanelHtml=o,this.callbacks.onInfoPanel?.(o,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:o=>{let r=this.resolveToOaksId(o);r&&(this.ctx.setRootPerson(r),this.callbacks.onNavigatePerson?.(r))},selectPerson:o=>{let r=this.resolveToOaksId(o);r&&(this.ctx.selectPerson(r),this.callbacks.onSelectPerson?.(r))}}}resolveToOaksId(t){if(t==null)return null;let n=String(t).trim();if(!n)return null;if(this.peopleByOaksId.has(n))return n;if(/^\d+$/.test(n)){let o=Number.parseInt(n,10),r=this.numericIdToOaksId.get(o);if(r)return r}return n}resolveToNumericId(t){if(t==null)return null;let n=String(t).trim();if(!n)return null;let o=this.oaksIdToNumericId.get(n);if(o!==void 0)return o;if(/^\d+$/.test(n)){let r=Number.parseInt(n,10);if(this.peopleByNumericId.has(r))return r}return null}getCachedPerson(t){let n=String(t).trim();if(n){if(this.peopleByOaksId.has(n))return this.peopleByOaksId.get(n);if(/^\d+$/.test(n))return this.peopleByNumericId.get(Number.parseInt(n,10))}}async getPhotoBlobUrl(t,n=128,o=128){let r=typeof t=="object"?t:this.getCachedPerson(t);if(!r)return null;let i=this.mediaIndex.get(r.Name)??(typeof r.Photo=="string"&&r.Photo?r.Photo:void 0);return i?this.mediaCache.get(i,{maxWidth:n,maxHeight:o}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(t=globalThis){this.installedTarget&&this.uninstallGlobals();let n={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:re,ViewError:G,wtDate:U,wtCompleteName:ge},o={};for(let r of Object.keys(n))o[r]=t[r],t[r]=n[r];this.savedGlobals=o,this.installedTarget=t}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[t,n]of Object.entries(this.savedGlobals))n===void 0?delete this.installedTarget[t]:this.installedTarget[t]=n;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(t,n,o){R(n);let r=this.oaksIdToNumericId.get(t);if(r!==void 0)return String(r);let i=await this.ctx.getPeople({ids:[t],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n});R(n),o?.observe(i,this.ctx.init?.sourceInfo),this.ingestData(i.data);let a=this.oaksIdToNumericId.get(t);return a!==void 0?String(a):t}ingestData(t){if(!t)return[];if(t.mediaIndex)for(let[o,r]of Object.entries(t.mediaIndex))o&&r&&this.mediaIndex.set(o,r);let n=[];for(let o of t.people??[]){let r=te(o,!0),i=this.storePerson(r);n.push(i);for(let a of[r.Parents,r.Spouses,r.Children,r.Siblings])if(a)for(let s of Object.values(a))this.storePerson(s)}return n}storePerson(t){let n=(t.Id>0?this.peopleByNumericId.get(t.Id):void 0)??(t.Name?this.peopleByOaksId.get(t.Name):void 0),o=ne(n,t);return o.Id>0&&(this.peopleByNumericId.set(o.Id,o),o.Name&&(this.numericIdToOaksId.set(o.Id,o.Name),this.oaksIdToNumericId.set(o.Name,o.Id))),o.Name&&this.peopleByOaksId.set(o.Name,o),o}async getPerson(t,n,o,r,i){R(i);let a=this.resolveToOaksId(n);if(!a)return null;let s=await this.ctx.getPeople({ids:[a],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:i});R(i),this.ingestData(s.data);let l=this.getCachedPerson(n)??this.getCachedPerson(a);return l?new q(l):null}async getScopedPeople(t,n,o,r={}){let i=r.scope??new _,[,a,s]=await this.getPeople(t,n,o,{...r,scope:i});return{people:s,byKey:a,scope:i}}async getPeople(t,n,o,r={}){let{signal:i}=r;R(i);let a=oe(n);if(a.length===0)return["",{},{}];let s=a.map(w=>({rawKey:w,oaksId:this.resolveToOaksId(w)??w})),l=typeof r.ancestors=="number"&&r.ancestors>0?Math.trunc(r.ancestors):0,f=typeof r.descendants=="number"&&r.descendants>0?Math.trunc(r.descendants):0,p=typeof r.nuclear=="number"&&r.nuclear>0?Math.trunc(r.nuclear):0,h=typeof r.limit=="number"&&r.limit>0?Math.trunc(r.limit):1e3,y=new Map,b=w=>{for(let g of w){let N=g.Id>0?String(g.Id):g.Name;if(!N)continue;let z=y.get(N);y.set(N,ne(z,g))}},k=[];if(l>0)for(let{oaksId:w}of s)k.push(this.ctx.getAncestors({personId:w,generations:l},{signal:i}).then(g=>{R(i),r.scope?.observe(g,this.ctx.init?.sourceInfo);let N=this.ingestData(g.data);b(N)}));if(f>0)for(let{oaksId:w}of s)k.push(this.ctx.getDescendants({personId:w,generations:f},{signal:i}).then(g=>{R(i),r.scope?.observe(g,this.ctx.init?.sourceInfo);let N=this.ingestData(g.data);b(N)}));if(p>0||l===0&&f===0){let w=[...new Set(s.map(g=>g.oaksId))];k.push(this.ctx.getPeople({ids:w,depth:p,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:i}).then(g=>{R(i),r.scope?.observe(g,this.ctx.init?.sourceInfo);let N=this.ingestData(g.data);b(N)}))}await Promise.all(k),R(i),r.scope&&y.size>h&&(r.scope.clipped=!0);let A=new Set(s.map(w=>w.oaksId)),x=[...y].sort(([,w],[,g])=>Number(A.has(g.Name))-Number(A.has(w.Name))),I={},M=0;for(let[w,g]of x){if(M>=h)break;I[w]=g,M++}let L={};for(let{rawKey:w,oaksId:g}of s){let N=this.getCachedPerson(w)??this.getCachedPerson(g);N&&y.has(N.Id?String(N.Id):N.Name)?L[w]={Id:N.Id,Name:N.Name,status:""}:L[w]={status:"Not found"}}return["",L,I]}async getAncestors(t,n,o=5,r,i){R(i);let a=this.resolveToOaksId(n);if(!a)return[];let s=await this.ctx.getAncestors({personId:a,generations:Math.max(0,Math.trunc(o))},{signal:i});return R(i),this.ingestData(s.data)}async getRelatives(t,n,o,r={}){let{signal:i}=r;R(i);let a=oe(n);if(a.length===0)return[];let s=a.map(h=>this.resolveToOaksId(h)??h),l=r.getParents!==void 0||r.getChildren!==void 0||r.getSiblings!==void 0||r.getSpouses!==void 0,f=await this.ctx.getPeople({ids:s,depth:0,includeParents:l?!!r.getParents:!0,includeChildren:l?!!r.getChildren:!0,includeSiblings:l?!!r.getSiblings:!0,includeSpouses:l?!!r.getSpouses:!0},{signal:i});R(i),this.ingestData(f.data);let p=[];for(let h=0;h<a.length;h++){let y=this.getCachedPerson(a[h])??this.getCachedPerson(s[h]);y&&p.push({key:a[h],person:y})}return p}async postToAPI(t,n){R(n);let o=t.appId??"OAKS",r=t.action;switch(r){case"getPerson":case"getProfile":{let i=t.key??oe(t.keys)[0];if(i==null)return[{status:"Missing key"}];let a=await this.getPerson(o,i,t.fields,void 0,n);return R(n),a?[{status:"",user_name:a.getName(),person:a._data,profile:a._data}]:[{status:"Not found",user_name:String(i)}]}case"getPeople":{let[i,a,s]=await this.getPeople(o,t.keys??(t.key!=null?[t.key]:[]),t.fields,{signal:n,ancestors:t.ancestors,descendants:t.descendants,nuclear:t.nuclear,limit:t.limit,start:t.start});return R(n),[{status:i,resultByKey:a,people:s}]}case"getAncestors":{let i=t.key??oe(t.keys)[0];if(i==null)return[{status:"Missing key",ancestors:[]}];let a=await this.getAncestors(o,i,t.depth??5,t.fields,n);return R(n),[{status:"",ancestors:a}]}case"getRelatives":{let i=await this.getRelatives(o,t.keys??(t.key!=null?[t.key]:[]),t.fields,{signal:n,getParents:!!t.getParents,getChildren:!!t.getChildren,getSiblings:!!t.getSiblings,getSpouses:!!t.getSpouses});return R(n),[{status:"",items:i}]}default:throw new G(`WikiTree API action "${r}" is not available in offline OAKS mode.`)}}cookie(t,n){return t===void 0?Object.fromEntries(this.cookieJar.entries()):n===void 0?this.cookieJar.get(t)??null:n===null?(this.cookieJar.delete(t),null):(this.cookieJar.set(t,String(n)),String(n))}};function be(e,t){return new ae(e,t)}var Fe=["#3b82f6","#ec4899","#10b981","#f59e0b","#8b5cf6","#06b6d4","#ef4444","#84cc16","#f97316","#6366f1","#14b8a6","#d946ef","#eab308","#0ea5e9","#22c55e","#e11d48","#a855f7","#2dd4bf","#fb923c","#60a5fa","#f472b6","#34d399","#facc15","#a78bfa"],Ue=["#93c5fd","#f9a8d4","#6ee7b7","#fcd34d","#c4b5fd","#67e8f9","#fca5a5","#bef264","#fdba74","#a5b4fc","#5eead4","#f0abfc","#fef08a","#7dd3fc","#86efac","#fda4af","#d8b4fe","#99f6e4","#fed7aa","#bfdbfe","#fbcfe8","#a7f3d0","#fef9c3","#ddd6fe"];function kt(e,t){let n=2**Math.max(1,t),o=new Set([1]),r=i=>{if(i>=n)return;o.add(i);let a=i===1?e:i%2===1,s=2*i+1,l=2*i;a&&l<n&&r(l),s<n&&r(s)};return r(1),[...o].sort((i,a)=>i-a)}function yt(e,t,n){let o=[];for(let r of e){let i=Math.max(r.start,t),a=Math.min(r.end,n);a-i>1e-6&&o.push({start:i,end:a,color:r.color,sourceAhnen:r.sourceAhnen})}return o}function je(e){let t=[];for(let n of e){let o=t[t.length-1];o&&o.color===n.color&&o.sourceAhnen===n.sourceAhnen&&Math.abs(o.end-n.start)<1e-6?o.end=n.end:t.push({...n})}return t}function xt(e){let t=e>>>0||1;return()=>(t=t*1664525+1013904223>>>0,t/4294967296)}function wt(e,t,n,o){if(n==="probability"){let h=e.map(b=>({...b,start:b.start/2,end:b.end/2})),y=t.map(b=>({...b,start:.5+b.start/2,end:.5+b.end/2}));return{segments:je([...h,...y]),breakpoints:[]}}let r=o()*100;if(r>93)return{segments:e.map(h=>({...h})),breakpoints:[]};if(r>86)return{segments:t.map(h=>({...h})),breakpoints:[]};let i=o()<.5,a=[],s=0,l=4+Math.floor(r/12);for(;s<14;){let h=s+Math.round(2+l*o());if(h>=15)break;a.push(h/16),s=h}a.length===0&&a.push(.5);let f=[0,...a,1],p=[];for(let h=0;h<f.length-1;h++){let y=f[h],b=f[h+1],k=i?e:t;p.push(...yt(k,y,b)),i=!i}return{segments:je(p),breakpoints:a}}var O=136,ie=16,Ke=96,V=120,ke=10;function Ve(e){let{people:t,rootNumericId:n,maxGenerations:o,mode:r,showUnknowns:i,seed:a,unknownLabel:s}=e,l=t.get(n)??null;if(l?.Gender!=="Female"&&l?.Gender!=="Male")throw new Error("Unsupported X inheritance scenario");let f=l.Gender==="Female",p=xt(a),h=new Map;if(l){h.set(1,l);let c=2**o;for(let u=1;u<c/2;u++){let m=h.get(u);m&&((!m.FatherPedigree||m.FatherPedigree==="birth")&&m.Father>0&&t.has(m.Father)&&h.set(2*u,t.get(m.Father)),(!m.MotherPedigree||m.MotherPedigree==="birth")&&m.Mother>0&&t.has(m.Mother)&&h.set(2*u+1,t.get(m.Mother)))}}let y=kt(f,o),b=0;for(let c of y)h.has(c)&&(b=Math.max(b,Math.floor(Math.log2(c))));let k=i?Math.min(o,Math.max(1,b+1)):Math.max(1,b+1),A=Array.from({length:k},()=>[]);for(let c of y){let u=Math.floor(Math.log2(c));u>=k||!i&&c>1&&!h.has(c)||A[u].push(c)}let x=new Map,I=0;for(let c=0;c<k;c++)for(let u of A[c]){let m=h.get(u)??null,S=u===1?f:u%2===1,v=m!==null,P=v?Fe[I%Fe.length]:"#94a3b8",C=v?Ue[I%Ue.length]:"#cbd5e1";v&&I++;let D=m?m.FirstName||m.RealName||m.ShortName||m.Name:s,$=m&&(m.LastNameAtBirth||m.LastNameCurrent)||"",T=m?m.ShortName||m.LongNamePrivate||m.Name:s;x.set(u,{ahnen:u,generation:c,isFemale:S,person:m,oaksId:m?m.Name||String(m.Id):null,firstName:D,lastName:$,displayName:T,x:0,y:0,chr1:[{start:0,end:1,color:P,sourceAhnen:u}],chr2:S?[{start:0,end:1,color:C,sourceAhnen:u}]:[],recombinationPoints:[],fatherAhnen:null,motherAhnen:null})}let M=[];for(let c=k-1;c>=0;c--)for(let u of A[c]){let m=x.get(u),S=x.get(2*u+1),v=m.isFemale?x.get(2*u):void 0;if(S){m.motherAhnen=S.ahnen,M.push({fromAhnen:S.ahnen,toAhnen:m.ahnen,kind:"maternal"});let P=wt(S.chr1,S.chr2,r,p);m.chr1=P.segments,S.recombinationPoints=P.breakpoints}v&&m.isFemale&&(m.fatherAhnen=v.ahnen,M.push({fromAhnen:v.ahnen,toAhnen:m.ahnen,kind:"paternal"}),m.chr2=v.chr1.map(P=>({...P})))}let L=28,w=30,g=Math.max(1,...A.map(c=>c.length)),N=g*O+Math.max(0,g-1)*ie,z=Math.max(460,N+L*2),d=w+k*Ke+24;for(let c=k-1;c>=0;c--){let u=A[c],m=w+(k-1-c)*Ke,S=u.length*O+Math.max(0,u.length-1)*ie,v=(z-S)/2;u.forEach((C,D)=>{let $=x.get(C);$.y=m;let T=$.fatherAhnen?x.get($.fatherAhnen):void 0,X=$.motherAhnen?x.get($.motherAhnen):void 0;T&&X?$.x=(T.x+X.x)/2:X?$.x=X.x:T?$.x=T.x:$.x=v+D*(O+ie)});let P=O+ie;for(let C=1;C<u.length;C++){let D=x.get(u[C-1]),$=x.get(u[C]);$.x<D.x+P&&($.x=D.x+P)}if(u.length>0){let C=x.get(u[0]).x,D=x.get(u[u.length-1]).x+O;if(D>z-L||C<L){let $=D-C,T=(z-$)/2-C;for(let X of u)x.get(X).x+=T}}}return{rootName:l?.ShortName||l?.LongNamePrivate||l?.Name||String(n),rootIsFemale:f,mode:r,generationsRendered:k,nodes:[...x.values()],nodesByAhnen:x,edges:M,width:z,height:d}}function Ge(e,t){let n=[];for(;e>=t&&t>0;){if(n.push(e),e===t)return n;e=Math.floor(e/2)}return[]}function se(e,t,n,o={}){let r=t==="dark",i=r?"#0f172a":"#ffffff",a=r?"#1e293b":"#f8fafc",s=r?"#475569":"#cbd5e1",l=r?"#60a5fa":"#2563eb",f=r?"#f1f5f9":"#0f172a",p=r?"#94a3b8":"#64748b",h=r?"#f472b6":"#db2777",y=r?"#60a5fa":"#2563eb",b=r?"#0f172a":"#1e293b",k=o.standalone?42:0,A=o.standalone?o.title||(e.mode==="probability"?n.headingProbability(e.rootName):n.headingRandom(e.rootName)):"",x=o.standalone?Math.ceil(A.length*8.8+48):0,I=Math.max(e.width,x),M=Math.round((I-e.width)/2),L=e.height+k,w=[`<svg xmlns="http://www.w3.org/2000/svg" class="xt-svg" width="${I}" height="${L}" viewBox="0 0 ${I} ${L}">`];o.standalone&&w.push(`<rect width="100%" height="100%" fill="${i}"/>`,`<text x="${(I/2).toFixed(1)}" y="28" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="15" font-weight="700" fill="${f}">${F(A)}</text>`),w.push(`<g transform="translate(${M}, ${k})">`);for(let g of e.edges){let N=e.nodesByAhnen.get(g.fromAhnen),z=e.nodesByAhnen.get(g.toAhnen);if(!N||!z)continue;let d=N.x+O/2,c=N.y+(N.isFemale?64:50),u=z.x+O/2,m=z.y,S=(c+m)/2,v=g.kind==="maternal"?h:y;w.push(`<path d="M ${d} ${c} C ${d} ${S}, ${u} ${S}, ${u} ${m}" fill="none" stroke="${v}" stroke-width="2" stroke-opacity="0.75"/>`)}for(let g of e.nodes){let N=!!(o.selectedOaksId&&g.oaksId===o.selectedOaksId),z=g.isFemale?64:50,d=g.person!==null,c=N?l:s,u=N?2.2:1;w.push(`<g ${!o.standalone&&d?`role="button" tabindex="${g.ahnen===1?0:-1}" aria-label="${F(g.displayName)}"`:""} class="xt-node${d?" is-known":" is-unknown"}${N?" is-selected":""}" data-ahnen="${g.ahnen}"${g.oaksId?` data-oaks-id="${F(g.oaksId)}"`:""} transform="translate(${g.x}, ${g.y})">`,`<rect x="0" y="0" width="${O}" height="${z}" rx="7" fill="${a}" stroke="${c}" stroke-width="${u}"/>`,`<text x="8" y="16" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="700" fill="${d?f:p}">${F(qe(g.firstName,17))}</text>`,`<text x="8" y="29" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="10.5" fill="${p}">${F(qe(g.lastName,19))}</text>`);let m=8,S=35;for(let v of g.chr1){let P=m+v.start*V,C=Math.max(1,(v.end-v.start)*V);w.push(`<rect class="xt-seg" data-source-ahnen="${v.sourceAhnen}" data-path="${Ge(v.sourceAhnen,g.ahnen).join(" ")}" x="${P.toFixed(1)}" y="${S}" width="${C.toFixed(1)}" height="${ke}" fill="${v.color}" stroke="${b}" stroke-width="0.6"/>`)}if(g.isFemale&&g.chr2.length>0)for(let P of g.chr2){let C=m+P.start*V,D=Math.max(1,(P.end-P.start)*V);w.push(`<rect class="xt-seg" data-source-ahnen="${P.sourceAhnen}" data-path="${Ge(P.sourceAhnen,g.ahnen).join(" ")}" x="${C.toFixed(1)}" y="49" width="${D.toFixed(1)}" height="${ke}" fill="${P.color}" stroke="${b}" stroke-width="0.6"/>`)}if(e.mode==="random"&&g.recombinationPoints.length>0)for(let v of g.recombinationPoints){let P=m+v*V;w.push(`<line x1="${P.toFixed(1)}" y1="${S-2}" x2="${P.toFixed(1)}" y2="${S+ke+16}" stroke="#ef4444" stroke-width="1.6"/>`)}w.push("</g>")}return w.push("</g></svg>"),w.join("")}function We(e,t,n){let o=e.filter(a=>a.person!==null),r=o.find(a=>a.ahnen===t);if(!r)return null;if(n==="ArrowLeft"||n==="ArrowRight"){let a=o.filter(s=>s.y===r.y&&(n==="ArrowLeft"?s.x<r.x:s.x>r.x));return a.length===0?null:(a.sort((s,l)=>n==="ArrowLeft"?l.x-s.x:s.x-l.x),a[0])}let i=o.filter(a=>n==="ArrowUp"?a.y<r.y:a.y>r.y);return i.length===0?null:(i.sort((a,s)=>{let l=n==="ArrowUp"?s.y-a.y:a.y-s.y;if(l!==0)return l;let f=Math.abs(a.x-r.x)-Math.abs(s.x-r.x);return f!==0?f:a.x-s.x}),i[0])}function qe(e,t){return e.length>t?`${e.slice(0,t-1)}\u2026`:e}async function Ye(e){let{layout:t,rootOaksId:n,theme:o,messages:r,format:i,options:a}=e;if(!t)throw new Error("No X-Chromosome Tree available to export.");let s=i==="print-html"?"light":o,l=se(t,s,r,{standalone:!0,title:typeof a?.title=="string"?a.title:void 0}),f=Xe(l,e.notice),p=(n||"xtree").replace(/[^a-zA-Z0-9_-]+/g,"_");if(i==="svg")return{mimeType:"image/svg+xml",data:f,filename:`${p}-xtree.svg`};if(i==="png"){let h=new DOMParser().parseFromString(f,"image/svg+xml").documentElement,y=typeof a?.scale=="number"&&a.scale>0?a.scale:2,b=typeof a?.backgroundColor=="string"?a.backgroundColor:s==="dark"?"#0f172a":"#ffffff";return Oe(h,y),{mimeType:"image/png",data:await Ie(h,{scale:y,backgroundColor:b,inlineBlobImages:!1}),filename:`${p}-xtree.png`}}if(i==="print-html"){let h=t.mode==="probability"?r.headingProbability(t.rootName):r.headingRandom(t.rootName);return{mimeType:"text/html",data:`<!doctype html>
<html lang="${e.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${Ce(h)}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  </style>
</head>
<body>${f}</body>
</html>`,filename:`${p}-xtree.html`}}throw new Error(`Unsupported export format: ${i}`)}var vt={lang:"en",title:"X-Chromosome Tree",randomizeBtn:"Randomize",loading:"Building X-chromosome inheritance tree\u2026",emptyNoRoot:"Select a person to display their X-Chromosome Tree.",emptyError:e=>`Unable to load ancestor data for profile ${e}.`,emptyUnsupportedScenario:"No supported X inheritance scenario for this profile.",modelNotice:e=>`${e} model. Unspecified links assumed biological. Not a DNA result.`,headingProbability:e=>`X-Chromosome Probability Tree for ${e}`,headingRandom:e=>`X-Chromosome Random Simulation for ${e}`,subtitleProbability:"Theoretical X-chromosome shares (50/50 maternal recombination per generation; fathers pass their X intact to daughters only).",subtitleRandom:"Simulated random X-chromosome inheritance path. Red ticks mark simulated maternal recombination crossovers.",unknownAncestor:"Unknown",bornPrefix:"b.",diedPrefix:"d.",setAsRoot:"Show chart for this person",closeDetail:"Close",ahnenLabel:e=>`Ahnentafel #${e}`,zoomIn:"Zoom in",zoomOut:"Zoom out",zoomReset:"Reset zoom (100%)",zoomFit:"Fit to view",legendMaternal:"Maternal X (recombines)",legendPaternal:"Paternal X (intact)",legendRecombination:"Crossover point",settingsMode:"Mode",settingsModeProbability:"Probability tree",settingsModeRandom:"Random simulation",settingsGenerations:"Generations",settingsShowUnknowns:"Show unknown ancestor slots"},St={lang:"pl",title:"Drzewo chromosomu X",randomizeBtn:"Losuj ponownie",loading:"Budowanie drzewa dziedziczenia chromosomu X\u2026",emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 drzewo chromosomu X.",emptyError:e=>`Nie uda\u0142o si\u0119 wczyta\u0107 przodk\xF3w dla profilu ${e}.`,emptyUnsupportedScenario:"Brak danych do wyboru modelu dziedziczenia chromosomu X.",modelNotice:e=>`Model ${e}. Nieopisane wi\u0119zi uznano za biologiczne. To nie jest wynik badania DNA.`,headingProbability:e=>`Drzewo prawdopodobie\u0144stwa chromosomu X: ${e}`,headingRandom:e=>`Symulacja dziedziczenia chromosomu X: ${e}`,subtitleProbability:"Teoretyczny udzia\u0142 chromosomu X (rekombinacja 50/50 u matki w ka\u017Cdym pokoleniu; ojciec przekazuje sw\xF3j X bez zmian wy\u0142\u0105cznie c\xF3rkom).",subtitleRandom:"Losowa symulacja dziedziczenia chromosomu X. Czerwone kreski oznaczaj\u0105 punkty rekombinacji.",unknownAncestor:"Nieznany",bornPrefix:"ur.",diedPrefix:"zm.",setAsRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",closeDetail:"Zamknij",ahnenLabel:e=>`Ahnentafel #${e}`,zoomIn:"Powi\u0119ksz",zoomOut:"Pomniejsz",zoomReset:"Przywr\xF3\u0107 100%",zoomFit:"Dopasuj widok",legendMaternal:"Chromosom X matki (rekombinacja)",legendPaternal:"Chromosom X ojca (w ca\u0142o\u015Bci)",legendRecombination:"Punkt rekombinacji",settingsMode:"Tryb",settingsModeProbability:"Drzewo prawdopodobie\u0144stwa",settingsModeRandom:"Symulacja losowa",settingsGenerations:"Pokolenia",settingsShowUnknowns:"Poka\u017C nieznane miejsca"},Et={bg:{lang:"bg",title:"\u0414\u044A\u0440\u0432\u043E \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430",randomizeBtn:"\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u0430 \u0433\u0435\u043D\u0435\u0440\u0430\u0446\u0438\u044F",loading:"\u0418\u0437\u0433\u0440\u0430\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u0434\u044A\u0440\u0432\u043E\u0442\u043E \u043D\u0430 \u0443\u043D\u0430\u0441\u043B\u0435\u0434\u044F\u0432\u0430\u043D\u0435 \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430\u2026",emptyNoRoot:"\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u043B\u0438\u0446\u0435, \u0437\u0430 \u0434\u0430 \u0432\u0438\u0434\u0438\u0442\u0435 \u0434\u044A\u0440\u0432\u043E\u0442\u043E \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430.",emptyError:e=>`\u041D\u0435\u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u0434\u0430\u043D\u043D\u0438 \u0437\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B ${e}.`,emptyUnsupportedScenario:"\u041D\u044F\u043C\u0430 \u043F\u043E\u0434\u0434\u044A\u0440\u0436\u0430\u043D \u0441\u0446\u0435\u043D\u0430\u0440\u0438\u0439 \u0437\u0430 \u0443\u043D\u0430\u0441\u043B\u0435\u0434\u044F\u0432\u0430\u043D\u0435 \u043D\u0430 X \u0437\u0430 \u0442\u043E\u0437\u0438 \u043F\u0440\u043E\u0444\u0438\u043B.",modelNotice:e=>`\u041C\u043E\u0434\u0435\u043B ${e}. \u041D\u0435\u043F\u043E\u0441\u043E\u0447\u0435\u043D\u0438\u0442\u0435 \u0432\u0440\u044A\u0437\u043A\u0438 \u0441\u0435 \u043F\u0440\u0438\u0435\u043C\u0430\u0442 \u0437\u0430 \u0431\u0438\u043E\u043B\u043E\u0433\u0438\u0447\u043D\u0438. \u0422\u043E\u0432\u0430 \u043D\u0435 \u0435 \u0414\u041D\u041A \u0440\u0435\u0437\u0443\u043B\u0442\u0430\u0442.`,headingProbability:e=>`\u0412\u0435\u0440\u043E\u044F\u0442\u043D\u043E\u0441\u0442\u043D\u043E \u0434\u044A\u0440\u0432\u043E \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430 \u0437\u0430 ${e}`,headingRandom:e=>`\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u0430 \u0441\u0438\u043C\u0443\u043B\u0430\u0446\u0438\u044F \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430 \u0437\u0430 ${e}`,subtitleProbability:"\u0422\u0435\u043E\u0440\u0435\u0442\u0438\u0447\u043D\u0438 \u0434\u044F\u043B\u043E\u0432\u0435 \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430 (50/50 \u043C\u0430\u0439\u0447\u0438\u043D\u0430 \u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u044F \u043D\u0430 \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435; \u0431\u0430\u0449\u0438\u0442\u0435 \u043F\u0440\u0435\u0434\u0430\u0432\u0430\u0442 \u0441\u0432\u043E\u044F X \u043D\u0435\u043F\u0440\u043E\u043C\u0435\u043D\u0435\u043D \u0441\u0430\u043C\u043E \u043D\u0430 \u0434\u044A\u0449\u0435\u0440\u0438).",subtitleRandom:"\u0421\u0438\u043C\u0443\u043B\u0438\u0440\u0430\u043D \u0441\u043B\u0443\u0447\u0430\u0435\u043D \u043F\u044A\u0442 \u043D\u0430 \u0443\u043D\u0430\u0441\u043B\u0435\u0434\u044F\u0432\u0430\u043D\u0435 \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430. \u0427\u0435\u0440\u0432\u0435\u043D\u0438\u0442\u0435 \u043E\u0442\u043C\u0435\u0442\u043A\u0438 \u043F\u043E\u043A\u0430\u0437\u0432\u0430\u0442 \u0441\u0438\u043C\u0443\u043B\u0438\u0440\u0430\u043D\u0438 \u0442\u043E\u0447\u043A\u0438 \u043D\u0430 \u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u044F.",unknownAncestor:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u0435\u043D",bornPrefix:"\u0440.",diedPrefix:"\u043F.",setAsRoot:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435",closeDetail:"\u0417\u0430\u0442\u0432\u043E\u0440\u0438",ahnenLabel:e=>`\u0410\u043D\u0435\u043D\u0442\u0430\u0444\u0435\u043B \u2116${e}`,zoomIn:"\u0423\u0432\u0435\u043B\u0438\u0447\u0438",zoomOut:"\u041D\u0430\u043C\u0430\u043B\u0438",zoomReset:"\u041D\u0443\u043B\u0438\u0440\u0430\u0439 \u043C\u0430\u0449\u0430\u0431\u0430 (100%)",zoomFit:"\u041F\u043E\u043C\u0435\u0441\u0442\u0438 \u0432 \u0438\u0437\u0433\u043B\u0435\u0434\u0430",legendMaternal:"\u041C\u0430\u0439\u0447\u0438\u043D\u0430 X (\u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0438\u0440\u0430)",legendPaternal:"\u0411\u0430\u0449\u0438\u043D\u0430 X (\u0446\u044F\u043B\u0430)",legendRecombination:"\u0422\u043E\u0447\u043A\u0430 \u043D\u0430 \u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u044F",settingsMode:"\u0420\u0435\u0436\u0438\u043C",settingsModeProbability:"\u0412\u0435\u0440\u043E\u044F\u0442\u043D\u043E\u0441\u0442\u043D\u043E \u0434\u044A\u0440\u0432\u043E",settingsModeRandom:"\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u0430 \u0441\u0438\u043C\u0443\u043B\u0430\u0446\u0438\u044F",settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",settingsShowUnknowns:"\u041F\u043E\u043A\u0430\u0436\u0438 \u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0438 \u043C\u0435\u0441\u0442\u0430 \u0437\u0430 \u043F\u0440\u0435\u0434\u0446\u0438"},cs:{lang:"cs",title:"Strom chromozomu X",randomizeBtn:"N\xE1hodn\u011B znovu",loading:"Sestavov\xE1n\xED stromu d\u011Bdi\u010Dnosti chromozomu X\u2026",emptyNoRoot:"Vyberte osobu pro zobrazen\xED stromu chromozomu X.",emptyError:e=>`Nepoda\u0159ilo se na\u010D\xEDst data p\u0159edk\u016F pro profil ${e}.`,emptyUnsupportedScenario:"Pro tento profil nen\xED podporovan\xFD sc\xE9n\xE1\u0159 d\u011Bdi\u010Dnosti X.",modelNotice:e=>`Model ${e}. Neuveden\xE9 vazby jsou pova\u017Eov\xE1ny za biologick\xE9. Nejedn\xE1 se o v\xFDsledek DNA.`,headingProbability:e=>`Pravd\u011Bpodobnostn\xED strom chromozomu X: ${e}`,headingRandom:e=>`N\xE1hodn\xE1 simulace chromozomu X: ${e}`,subtitleProbability:"Teoretick\xE9 pod\xEDly chromozomu X (mate\u0159sk\xE1 rekombinace 50/50 v ka\u017Ed\xE9 generaci; otcov\xE9 p\u0159ed\xE1vaj\xED sv\u016Fj X beze zm\u011Bny pouze dcer\xE1m).",subtitleRandom:"Simulovan\xE1 n\xE1hodn\xE1 cesta d\u011Bdi\u010Dnosti chromozomu X. \u010Cerven\xE9 zna\u010Dky ozna\u010Duj\xED simulovan\xE9 body rekombinace.",unknownAncestor:"Nezn\xE1m\xFD",bornPrefix:"nar.",diedPrefix:"zem\u0159.",setAsRoot:"Zobrazit graf pro tuto osobu",closeDetail:"Zav\u0159\xEDt",ahnenLabel:e=>`Ahnentafel #${e}`,zoomIn:"P\u0159ibl\xED\u017Eit",zoomOut:"Odd\xE1lit",zoomReset:"Obnovit p\u0159ibl\xED\u017Een\xED (100 %)",zoomFit:"P\u0159izp\u016Fsobit zobrazen\xED",legendMaternal:"Mate\u0159sk\xFD X (rekombinuje)",legendPaternal:"Otcovsk\xFD X (cel\xFD)",legendRecombination:"Bod rekombinace",settingsMode:"Re\u017Eim",settingsModeProbability:"Pravd\u011Bpodobnostn\xED strom",settingsModeRandom:"N\xE1hodn\xE1 simulace",settingsGenerations:"Generace",settingsShowUnknowns:"Zobrazit nezn\xE1m\xE1 m\xEDsta p\u0159edk\u016F"},de:{lang:"de",title:"X-Chromosom-Baum",randomizeBtn:"Neu auslosen",loading:"X-Chromosom-Vererbungsbaum wird erstellt\u2026",emptyNoRoot:"W\xE4hlen Sie eine Person aus, um ihren X-Chromosom-Baum anzuzeigen.",emptyError:e=>`Vorfahrendaten f\xFCr Profil ${e} konnten nicht geladen werden.`,emptyUnsupportedScenario:"Kein unterst\xFCtztes X-Vererbungsszenario f\xFCr dieses Profil.",modelNotice:e=>`${e}-Modell. Nicht angegebene Verbindungen gelten als biologisch. Kein DNA-Ergebnis.`,headingProbability:e=>`X-Chromosom-Wahrscheinlichkeitsbaum f\xFCr ${e}`,headingRandom:e=>`X-Chromosom-Zufallssimulation f\xFCr ${e}`,subtitleProbability:"Theoretische X-Chromosom-Anteile (50/50 m\xFCtterliche Rekombination pro Generation; V\xE4ter geben ihr X unver\xE4ndert nur an T\xF6chter weiter).",subtitleRandom:"Simulierter zuf\xE4lliger X-Chromosom-Vererbungspfad. Rote Markierungen zeigen simulierte Rekombinationspunkte.",unknownAncestor:"Unbekannt",bornPrefix:"geb.",diedPrefix:"gest.",setAsRoot:"Diagramm f\xFCr diese Person anzeigen",closeDetail:"Schlie\xDFen",ahnenLabel:e=>`Ahnentafel #${e}`,zoomIn:"Vergr\xF6\xDFern",zoomOut:"Verkleinern",zoomReset:"Zoom zur\xFCcksetzen (100 %)",zoomFit:"An Ansicht anpassen",legendMaternal:"M\xFCtterliches X (rekombiniert)",legendPaternal:"V\xE4terliches X (intakt)",legendRecombination:"Rekombinationspunkt",settingsMode:"Modus",settingsModeProbability:"Wahrscheinlichkeitsbaum",settingsModeRandom:"Zufallssimulation",settingsGenerations:"Generationen",settingsShowUnknowns:"Unbekannte Vorfahrenpl\xE4tze anzeigen"},en:vt,es:{lang:"es",title:"\xC1rbol del cromosoma X",randomizeBtn:"Aleatorizar",loading:"Construyendo el \xE1rbol de herencia del cromosoma X\u2026",emptyNoRoot:"Seleccione una persona para mostrar su \xE1rbol del cromosoma X.",emptyError:e=>`No se pudieron cargar los datos de antepasados del perfil ${e}.`,emptyUnsupportedScenario:"No hay un escenario de herencia X compatible para este perfil.",modelNotice:e=>`Modelo ${e}. Los v\xEDnculos no especificados se asumen biol\xF3gicos. No es un resultado de ADN.`,headingProbability:e=>`\xC1rbol de probabilidad del cromosoma X de ${e}`,headingRandom:e=>`Simulaci\xF3n aleatoria del cromosoma X de ${e}`,subtitleProbability:"Proporciones te\xF3ricas del cromosoma X (recombinaci\xF3n materna 50/50 por generaci\xF3n; los padres transmiten su X intacto solo a sus hijas).",subtitleRandom:"Ruta aleatoria simulada de herencia del cromosoma X. Las marcas rojas indican puntos de recombinaci\xF3n materna simulados.",unknownAncestor:"Desconocido",bornPrefix:"n.",diedPrefix:"f.",setAsRoot:"Mostrar gr\xE1fico de esta persona",closeDetail:"Cerrar",ahnenLabel:e=>`Ahnentafel n.\xBA ${e}`,zoomIn:"Acercar",zoomOut:"Alejar",zoomReset:"Restablecer zoom (100 %)",zoomFit:"Ajustar a la vista",legendMaternal:"X materno (recombina)",legendPaternal:"X paterno (intacto)",legendRecombination:"Punto de recombinaci\xF3n",settingsMode:"Modo",settingsModeProbability:"\xC1rbol de probabilidad",settingsModeRandom:"Simulaci\xF3n aleatoria",settingsGenerations:"Generaciones",settingsShowUnknowns:"Mostrar espacios de antepasados desconocidos"},fi:{lang:"fi",title:"X-kromosomipuu",randomizeBtn:"Arvo uudelleen",loading:"Rakennetaan X-kromosomin periytymispuuta\u2026",emptyNoRoot:"Valitse henkil\xF6 n\xE4hd\xE4ksesi h\xE4nen X-kromosomipuunsa.",emptyError:e=>`Esivanhempien tietojen lataaminen ep\xE4onnistui profiilille ${e}.`,emptyUnsupportedScenario:"T\xE4lle profiilille ei ole tuettua X-periytymismallia.",modelNotice:e=>`${e}-malli. M\xE4\xE4rittelem\xE4tt\xF6m\xE4t yhteydet oletetaan biologisiksi. T\xE4m\xE4 ei ole DNA-tulos.`,headingProbability:e=>`X-kromosomin todenn\xE4k\xF6isyyspuu: ${e}`,headingRandom:e=>`X-kromosomin satunnaissimulaatio: ${e}`,subtitleProbability:"Teoreettiset X-kromosomiosuudet (50/50 \xE4idin rekombinaatio sukupolvea kohden; is\xE4t periytt\xE4v\xE4t X-kromosominsa muuttumattomana vain tytt\xE4rille).",subtitleRandom:"Simuloitu satunnainen X-kromosomin periytymispolku. Punaiset viivat merkitsev\xE4t simuloituja rekombinaatiokohtia.",unknownAncestor:"Tuntematon",bornPrefix:"s.",diedPrefix:"k.",setAsRoot:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle",closeDetail:"Sulje",ahnenLabel:e=>`Ahnentafel #${e}`,zoomIn:"L\xE4henn\xE4",zoomOut:"Loitonna",zoomReset:"Palauta zoomaus (100 %)",zoomFit:"Sovita n\xE4kym\xE4\xE4n",legendMaternal:"\xC4idin X (rekombinoituu)",legendPaternal:"Is\xE4n X (ehj\xE4)",legendRecombination:"Rekombinaatiokohta",settingsMode:"Tila",settingsModeProbability:"Todenn\xE4k\xF6isyyspuu",settingsModeRandom:"Satunnaissimulaatio",settingsGenerations:"Sukupolvet",settingsShowUnknowns:"N\xE4yt\xE4 tuntemattomien esivanhempien paikat"},fr:{lang:"fr",title:"Arbre du chromosome X",randomizeBtn:"G\xE9n\xE9rer",loading:"Construction de l'arbre de transmission du chromosome X\u2026",emptyNoRoot:"S\xE9lectionnez une personne pour afficher son arbre du chromosome X.",emptyError:e=>`Impossible de charger les donn\xE9es des anc\xEAtres pour le profil ${e}.`,emptyUnsupportedScenario:"Aucun sc\xE9nario de transmission X pris en charge pour ce profil.",modelNotice:e=>`Mod\xE8le ${e}. Les liens non pr\xE9cis\xE9s sont suppos\xE9s biologiques. Ce n'est pas un r\xE9sultat ADN.`,headingProbability:e=>`Arbre de probabilit\xE9 du chromosome X de ${e}`,headingRandom:e=>`Simulation al\xE9atoire du chromosome X de ${e}`,subtitleProbability:"Parts th\xE9oriques du chromosome X (recombinaison maternelle 50/50 par g\xE9n\xE9ration ; les p\xE8res transmettent leur X intact uniquement \xE0 leurs filles).",subtitleRandom:"Parcours al\xE9atoire simul\xE9 de transmission du chromosome X. Les traits rouges marquent les points de recombinaison simul\xE9s.",unknownAncestor:"Inconnu",bornPrefix:"n.",diedPrefix:"d.",setAsRoot:"Afficher le graphique pour cette personne",closeDetail:"Fermer",ahnenLabel:e=>`Ahnentafel n\xB0 ${e}`,zoomIn:"Zoomer",zoomOut:"D\xE9zoomer",zoomReset:"R\xE9initialiser le zoom (100 %)",zoomFit:"Ajuster \xE0 la vue",legendMaternal:"X maternel (se recombine)",legendPaternal:"X paternel (intact)",legendRecombination:"Point de recombinaison",settingsMode:"Mode",settingsModeProbability:"Arbre de probabilit\xE9",settingsModeRandom:"Simulation al\xE9atoire",settingsGenerations:"G\xE9n\xE9rations",settingsShowUnknowns:"Afficher les emplacements d'anc\xEAtres inconnus"},hu:{lang:"hu",title:"X-kromosz\xF3ma fa",randomizeBtn:"\xDAjrasorsol\xE1s",loading:"Az X-kromosz\xF3ma \xF6r\xF6kl\u0151d\xE9si f\xE1j\xE1nak \xE9p\xEDt\xE9se\u2026",emptyNoRoot:"V\xE1lasszon ki egy szem\xE9lyt az X-kromosz\xF3ma fa megjelen\xEDt\xE9s\xE9hez.",emptyError:e=>`Nem siker\xFClt bet\xF6lteni az \u0151s\xF6k adatait a(z) ${e} profilhoz.`,emptyUnsupportedScenario:"Ehhez a profilhoz nincs t\xE1mogatott X-\xF6r\xF6kl\u0151d\xE9si modell.",modelNotice:e=>`${e} modell. A meg nem adott kapcsolatok biol\xF3giainak min\u0151s\xFClnek. Ez nem DNS-eredm\xE9ny.`,headingProbability:e=>`X-kromosz\xF3ma val\xF3sz\xEDn\u0171s\xE9gi fa: ${e}`,headingRandom:e=>`X-kromosz\xF3ma v\xE9letlenszer\u0171 szimul\xE1ci\xF3: ${e}`,subtitleProbability:"Elm\xE9leti X-kromosz\xF3ma ar\xE1nyok (50/50 anyai rekombin\xE1ci\xF3 gener\xE1ci\xF3nk\xE9nt; az ap\xE1k v\xE1ltozatlanul csak a l\xE1nyaiknak adj\xE1k tov\xE1bb az X-kromosz\xF3m\xE1jukat).",subtitleRandom:"Szimul\xE1lt v\xE9letlenszer\u0171 X-kromosz\xF3ma \xF6r\xF6kl\u0151d\xE9si \xFAtvonal. A piros jel\xF6l\xE9sek a szimul\xE1lt rekombin\xE1ci\xF3s pontokat mutatj\xE1k.",unknownAncestor:"Ismeretlen",bornPrefix:"sz\xFCl.",diedPrefix:"megh.",setAsRoot:"Diagram megjelen\xEDt\xE9se ehhez a szem\xE9lyhez",closeDetail:"Bez\xE1r\xE1s",ahnenLabel:e=>`Ahnentafel #${e}`,zoomIn:"Nagy\xEDt\xE1s",zoomOut:"Kicsiny\xEDt\xE9s",zoomReset:"Nagy\xEDt\xE1s vissza\xE1ll\xEDt\xE1sa (100%)",zoomFit:"N\xE9zetbe illeszt\xE9s",legendMaternal:"Anyai X (rekombin\xE1l\xF3dik)",legendPaternal:"Apai X (\xE9p)",legendRecombination:"Rekombin\xE1ci\xF3s pont",settingsMode:"M\xF3d",settingsModeProbability:"Val\xF3sz\xEDn\u0171s\xE9gi fa",settingsModeRandom:"V\xE9letlenszer\u0171 szimul\xE1ci\xF3",settingsGenerations:"Gener\xE1ci\xF3k",settingsShowUnknowns:"Ismeretlen \u0151s\xF6k helyeinek megjelen\xEDt\xE9se"},it:{lang:"it",title:"Albero del cromosoma X",randomizeBtn:"Casuale",loading:"Costruzione dell'albero di ereditariet\xE0 del cromosoma X\u2026",emptyNoRoot:"Seleziona una persona per visualizzare il suo albero del cromosoma X.",emptyError:e=>`Impossibile caricare i dati degli antenati per il profilo ${e}.`,emptyUnsupportedScenario:"Nessuno scenario di ereditariet\xE0 X supportato per questo profilo.",modelNotice:e=>`Modello ${e}. I legami non specificati sono considerati biologici. Non \xE8 un risultato del DNA.`,headingProbability:e=>`Albero di probabilit\xE0 del cromosoma X per ${e}`,headingRandom:e=>`Simulazione casuale del cromosoma X per ${e}`,subtitleProbability:"Quote teoriche del cromosoma X (ricombinazione materna 50/50 per generazione; i padri trasmettono il proprio X intatto solo alle figlie).",subtitleRandom:"Percorso casuale simulato di ereditariet\xE0 del cromosoma X. I segni rossi indicano i punti di ricombinazione simulati.",unknownAncestor:"Sconosciuto",bornPrefix:"n.",diedPrefix:"m.",setAsRoot:"Mostra il grafico per questa persona",closeDetail:"Chiudi",ahnenLabel:e=>`Ahnentafel n. ${e}`,zoomIn:"Ingrandisci",zoomOut:"Riduci",zoomReset:"Ripristina zoom (100%)",zoomFit:"Adatta alla vista",legendMaternal:"X materno (ricombina)",legendPaternal:"X paterno (intatto)",legendRecombination:"Punto di ricombinazione",settingsMode:"Modalit\xE0",settingsModeProbability:"Albero di probabilit\xE0",settingsModeRandom:"Simulazione casuale",settingsGenerations:"Generazioni",settingsShowUnknowns:"Mostra spazi per antenati sconosciuti"},nl:{lang:"nl",title:"X-chromosoomboom",randomizeBtn:"Willekeurig",loading:"X-chromosoomoverervingsboom opbouwen\u2026",emptyNoRoot:"Selecteer een persoon om de X-chromosoomboom weer te geven.",emptyError:e=>`Kan vooroudergegevens voor profiel ${e} niet laden.`,emptyUnsupportedScenario:"Geen ondersteund X-overervingsscenario voor dit profiel.",modelNotice:e=>`${e}-model. Niet-gespecificeerde relaties worden als biologisch beschouwd. Geen DNA-resultaat.`,headingProbability:e=>`X-chromosoom-waarschijnlijkheidsboom voor ${e}`,headingRandom:e=>`X-chromosoom-willekeurige simulatie voor ${e}`,subtitleProbability:"Theoretische X-chromosoomaandelen (50/50 recombinatie via de moeder per generatie; vaders geven hun X intact alleen aan dochters door).",subtitleRandom:"Gesimuleerd willekeurig X-chromosoomoverervingspad. Rode streepjes markeren gesimuleerde recombinatiepunten.",unknownAncestor:"Onbekend",bornPrefix:"geb.",diedPrefix:"overl.",setAsRoot:"Diagram voor deze persoon tonen",closeDetail:"Sluiten",ahnenLabel:e=>`Ahnentafel #${e}`,zoomIn:"Inzoomen",zoomOut:"Uitzoomen",zoomReset:"Zoom resetten (100%)",zoomFit:"Aanpassen aan weergave",legendMaternal:"Moederlijk X (recombineert)",legendPaternal:"Vaderlijk X (intact)",legendRecombination:"Recombinatiepunt",settingsMode:"Modus",settingsModeProbability:"Waarschijnlijkheidsboom",settingsModeRandom:"Willekeurige simulatie",settingsGenerations:"Generaties",settingsShowUnknowns:"Onbekende voorouderplaatsen tonen"},pl:St,pt:{lang:"pt",title:"\xC1rvore do cromossomo X",randomizeBtn:"Aleatorizar",loading:"Construindo a \xE1rvore de heran\xE7a do cromossomo X\u2026",emptyNoRoot:"Selecione uma pessoa para exibir sua \xE1rvore do cromossomo X.",emptyError:e=>`N\xE3o foi poss\xEDvel carregar os dados de antepassados do perfil ${e}.`,emptyUnsupportedScenario:"Nenhum cen\xE1rio de heran\xE7a X compat\xEDvel para este perfil.",modelNotice:e=>`Modelo ${e}. V\xEDnculos n\xE3o especificados s\xE3o assumidos como biol\xF3gicos. N\xE3o \xE9 um resultado de DNA.`,headingProbability:e=>`\xC1rvore de probabilidade do cromossomo X de ${e}`,headingRandom:e=>`Simula\xE7\xE3o aleat\xF3ria do cromossomo X de ${e}`,subtitleProbability:"Parcelas te\xF3ricas do cromossomo X (recombina\xE7\xE3o materna 50/50 por gera\xE7\xE3o; pais transmitem seu X intacto apenas para as filhas).",subtitleRandom:"Caminho aleat\xF3rio simulado de heran\xE7a do cromossomo X. As marcas vermelhas indicam pontos simulados de recombina\xE7\xE3o materna.",unknownAncestor:"Desconhecido",bornPrefix:"n.",diedPrefix:"f.",setAsRoot:"Mostrar gr\xE1fico para esta pessoa",closeDetail:"Fechar",ahnenLabel:e=>`Ahnentafel n\xBA ${e}`,zoomIn:"Ampliar",zoomOut:"Reduzir",zoomReset:"Redefinir zoom (100%)",zoomFit:"Ajustar \xE0 visualiza\xE7\xE3o",legendMaternal:"X materno (recombina)",legendPaternal:"X paterno (intacto)",legendRecombination:"Ponto de recombina\xE7\xE3o",settingsMode:"Modo",settingsModeProbability:"\xC1rvore de probabilidade",settingsModeRandom:"Simula\xE7\xE3o aleat\xF3ria",settingsGenerations:"Gera\xE7\xF5es",settingsShowUnknowns:"Mostrar espa\xE7os de antepassados desconhecidos"},ru:{lang:"ru",title:"\u0414\u0435\u0440\u0435\u0432\u043E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B",randomizeBtn:"\u041F\u0435\u0440\u0435\u043C\u0435\u0448\u0430\u0442\u044C",loading:"\u041F\u043E\u0441\u0442\u0440\u043E\u0435\u043D\u0438\u0435 \u0434\u0435\u0440\u0435\u0432\u0430 \u043D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u044F X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B\u2026",emptyNoRoot:"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u044C \u0435\u0433\u043E \u0434\u0435\u0440\u0435\u0432\u043E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B.",emptyError:e=>`\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0434\u0430\u043D\u043D\u044B\u0435 \u043F\u0440\u0435\u0434\u043A\u043E\u0432 \u0434\u043B\u044F \u043F\u0440\u043E\u0444\u0438\u043B\u044F ${e}.`,emptyUnsupportedScenario:"\u041D\u0435\u0442 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043C\u043E\u0433\u043E \u0441\u0446\u0435\u043D\u0430\u0440\u0438\u044F \u043D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u044F X \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u043F\u0440\u043E\u0444\u0438\u043B\u044F.",modelNotice:e=>`\u041C\u043E\u0434\u0435\u043B\u044C ${e}. \u041D\u0435\u0443\u043A\u0430\u0437\u0430\u043D\u043D\u044B\u0435 \u0441\u0432\u044F\u0437\u0438 \u0441\u0447\u0438\u0442\u0430\u044E\u0442\u0441\u044F \u0431\u0438\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u043C\u0438. \u042D\u0442\u043E \u043D\u0435 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442 \u0414\u041D\u041A-\u0442\u0435\u0441\u0442\u0430.`,headingProbability:e=>`\u0412\u0435\u0440\u043E\u044F\u0442\u043D\u043E\u0441\u0442\u043D\u043E\u0435 \u0434\u0435\u0440\u0435\u0432\u043E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B: ${e}`,headingRandom:e=>`\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u0430\u044F \u0441\u0438\u043C\u0443\u043B\u044F\u0446\u0438\u044F X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B: ${e}`,subtitleProbability:"\u0422\u0435\u043E\u0440\u0435\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0434\u043E\u043B\u0438 X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B (\u043C\u0430\u0442\u0435\u0440\u0438\u043D\u0441\u043A\u0430\u044F \u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u044F 50/50 \u0432 \u043A\u0430\u0436\u0434\u043E\u043C \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0438; \u043E\u0442\u0446\u044B \u043F\u0435\u0440\u0435\u0434\u0430\u044E\u0442 \u0441\u0432\u043E\u044E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0443 \u0446\u0435\u043B\u0438\u043A\u043E\u043C \u0442\u043E\u043B\u044C\u043A\u043E \u0434\u043E\u0447\u0435\u0440\u044F\u043C).",subtitleRandom:"\u0421\u043C\u043E\u0434\u0435\u043B\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u0441\u043B\u0443\u0447\u0430\u0439\u043D\u044B\u0439 \u043F\u0443\u0442\u044C \u043D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u044F X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B. \u041A\u0440\u0430\u0441\u043D\u044B\u0435 \u043C\u0435\u0442\u043A\u0438 \u043E\u0431\u043E\u0437\u043D\u0430\u0447\u0430\u044E\u0442 \u0441\u043C\u043E\u0434\u0435\u043B\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0442\u043E\u0447\u043A\u0438 \u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u0438.",unknownAncestor:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u043E",bornPrefix:"\u0440\u043E\u0434.",diedPrefix:"\u0443\u043C.",setAsRoot:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430",closeDetail:"\u0417\u0430\u043A\u0440\u044B\u0442\u044C",ahnenLabel:e=>`\u0410\u043D\u0435\u043D\u0442\u0430\u0444\u0435\u043B\u044C \u2116${e}`,zoomIn:"\u0423\u0432\u0435\u043B\u0438\u0447\u0438\u0442\u044C",zoomOut:"\u0423\u043C\u0435\u043D\u044C\u0448\u0438\u0442\u044C",zoomReset:"\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043C\u0430\u0441\u0448\u0442\u0430\u0431 (100%)",zoomFit:"\u041F\u043E \u0440\u0430\u0437\u043C\u0435\u0440\u0443 \u043E\u043A\u043D\u0430",legendMaternal:"\u041C\u0430\u0442\u0435\u0440\u0438\u043D\u0441\u043A\u0430\u044F X (\u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0438\u0440\u0443\u0435\u0442)",legendPaternal:"\u041E\u0442\u0446\u043E\u0432\u0441\u043A\u0430\u044F X (\u0446\u0435\u043B\u0438\u043A\u043E\u043C)",legendRecombination:"\u0422\u043E\u0447\u043A\u0430 \u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u0438",settingsMode:"\u0420\u0435\u0436\u0438\u043C",settingsModeProbability:"\u0412\u0435\u0440\u043E\u044F\u0442\u043D\u043E\u0441\u0442\u043D\u043E\u0435 \u0434\u0435\u0440\u0435\u0432\u043E",settingsModeRandom:"\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u0430\u044F \u0441\u0438\u043C\u0443\u043B\u044F\u0446\u0438\u044F",settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",settingsShowUnknowns:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0445 \u043F\u0440\u0435\u0434\u043A\u043E\u0432"},sv:{lang:"sv",title:"X-kromosomtr\xE4d",randomizeBtn:"Slumpa",loading:"Bygger arvstr\xE4d f\xF6r X-kromosom\u2026",emptyNoRoot:"V\xE4lj en person f\xF6r att visa X-kromosomtr\xE4det.",emptyError:e=>`Kunde inte l\xE4sa in anors data f\xF6r profil ${e}.`,emptyUnsupportedScenario:"Inget X-arvsscenario st\xF6ds f\xF6r denna profil.",modelNotice:e=>`${e}-modell. Ospecificerade kopplingar antas vara biologiska. Detta \xE4r inte ett DNA-resultat.`,headingProbability:e=>`Sannolikhetstr\xE4d f\xF6r X-kromosom: ${e}`,headingRandom:e=>`Slumpm\xE4ssig simulering av X-kromosom: ${e}`,subtitleProbability:"Teoretiska X-kromosomandelar (50/50 rekombination fr\xE5n modern per generation; f\xE4der f\xF6r sin X vidare intakt endast till d\xF6ttrar).",subtitleRandom:"Simulerad slumpm\xE4ssig arvsv\xE4g f\xF6r X-kromosom. R\xF6da markeringar visar simulerade rekombinationspunkter.",unknownAncestor:"Ok\xE4nd",bornPrefix:"f.",diedPrefix:"d.",setAsRoot:"Visa diagram f\xF6r denna person",closeDetail:"St\xE4ng",ahnenLabel:e=>`Ahnentafel #${e}`,zoomIn:"Zooma in",zoomOut:"Zooma ut",zoomReset:"\xC5terst\xE4ll zoom (100 %)",zoomFit:"Anpassa till vy",legendMaternal:"Moderns X (rekombinerar)",legendPaternal:"Faderns X (intakt)",legendRecombination:"Rekombinationspunkt",settingsMode:"L\xE4ge",settingsModeProbability:"Sannolikhetstr\xE4d",settingsModeRandom:"Slumpm\xE4ssig simulering",settingsGenerations:"Generationer",settingsShowUnknowns:"Visa ok\xE4nda anplatser"},uk:{lang:"uk",title:"\u0414\u0435\u0440\u0435\u0432\u043E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438",randomizeBtn:"\u0417\u0433\u0435\u043D\u0435\u0440\u0443\u0432\u0430\u0442\u0438 \u0437\u043D\u043E\u0432\u0443",loading:"\u041F\u043E\u0431\u0443\u0434\u043E\u0432\u0430 \u0434\u0435\u0440\u0435\u0432\u0430 \u0443\u0441\u043F\u0430\u0434\u043A\u0443\u0432\u0430\u043D\u043D\u044F X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438\u2026",emptyNoRoot:"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043E\u0441\u043E\u0431\u0443, \u0449\u043E\u0431 \u0432\u0456\u0434\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u0438 \u0457\u0457 \u0434\u0435\u0440\u0435\u0432\u043E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438.",emptyError:e=>`\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0430\u043D\u0456 \u043F\u0440\u0435\u0434\u043A\u0456\u0432 \u0434\u043B\u044F \u043F\u0440\u043E\u0444\u0456\u043B\u044E ${e}.`,emptyUnsupportedScenario:"\u041D\u0435\u043C\u0430\u0454 \u043F\u0456\u0434\u0442\u0440\u0438\u043C\u0443\u0432\u0430\u043D\u043E\u0433\u043E \u0441\u0446\u0435\u043D\u0430\u0440\u0456\u044E \u0443\u0441\u043F\u0430\u0434\u043A\u0443\u0432\u0430\u043D\u043D\u044F X \u0434\u043B\u044F \u0446\u044C\u043E\u0433\u043E \u043F\u0440\u043E\u0444\u0456\u043B\u044E.",modelNotice:e=>`\u041C\u043E\u0434\u0435\u043B\u044C ${e}. \u041D\u0435\u0432\u043A\u0430\u0437\u0430\u043D\u0456 \u0437\u0432\u02BC\u044F\u0437\u043A\u0438 \u0432\u0432\u0430\u0436\u0430\u044E\u0442\u044C\u0441\u044F \u0431\u0456\u043E\u043B\u043E\u0433\u0456\u0447\u043D\u0438\u043C\u0438. \u0426\u0435 \u043D\u0435 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442 \u0414\u041D\u041A-\u0442\u0435\u0441\u0442\u0443.`,headingProbability:e=>`\u0419\u043C\u043E\u0432\u0456\u0440\u043D\u0456\u0441\u043D\u0435 \u0434\u0435\u0440\u0435\u0432\u043E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438: ${e}`,headingRandom:e=>`\u0412\u0438\u043F\u0430\u0434\u043A\u043E\u0432\u0430 \u0441\u0438\u043C\u0443\u043B\u044F\u0446\u0456\u044F X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438: ${e}`,subtitleProbability:"\u0422\u0435\u043E\u0440\u0435\u0442\u0438\u0447\u043D\u0456 \u0447\u0430\u0441\u0442\u043A\u0438 X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438 (\u043C\u0430\u0442\u0435\u0440\u0438\u043D\u0441\u044C\u043A\u0430 \u0440\u0435\u043A\u043E\u043C\u0431\u0456\u043D\u0430\u0446\u0456\u044F 50/50 \u0443 \u043A\u043E\u0436\u043D\u043E\u043C\u0443 \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u0456; \u0431\u0430\u0442\u044C\u043A\u0438 \u043F\u0435\u0440\u0435\u0434\u0430\u044E\u0442\u044C \u0441\u0432\u043E\u044E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0443 \u0446\u0456\u043B\u043A\u043E\u043C \u043B\u0438\u0448\u0435 \u0434\u043E\u0447\u043A\u0430\u043C).",subtitleRandom:"\u0417\u043C\u043E\u0434\u0435\u043B\u044C\u043E\u0432\u0430\u043D\u0438\u0439 \u0432\u0438\u043F\u0430\u0434\u043A\u043E\u0432\u0438\u0439 \u0448\u043B\u044F\u0445 \u0443\u0441\u043F\u0430\u0434\u043A\u0443\u0432\u0430\u043D\u043D\u044F X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438. \u0427\u0435\u0440\u0432\u043E\u043D\u0456 \u043F\u043E\u0437\u043D\u0430\u0447\u043A\u0438 \u0432\u043A\u0430\u0437\u0443\u044E\u0442\u044C \u043D\u0430 \u0437\u043C\u043E\u0434\u0435\u043B\u044C\u043E\u0432\u0430\u043D\u0456 \u0442\u043E\u0447\u043A\u0438 \u0440\u0435\u043A\u043E\u043C\u0431\u0456\u043D\u0430\u0446\u0456\u0457.",unknownAncestor:"\u041D\u0435\u0432\u0456\u0434\u043E\u043C\u043E",bornPrefix:"\u043D\u0430\u0440.",diedPrefix:"\u043F\u043E\u043C.",setAsRoot:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438",closeDetail:"\u0417\u0430\u043A\u0440\u0438\u0442\u0438",ahnenLabel:e=>`\u0410\u043D\u0435\u043D\u0442\u0430\u0444\u0435\u043B\u044C \u2116${e}`,zoomIn:"\u0417\u0431\u0456\u043B\u044C\u0448\u0438\u0442\u0438",zoomOut:"\u0417\u043C\u0435\u043D\u0448\u0438\u0442\u0438",zoomReset:"\u0421\u043A\u0438\u043D\u0443\u0442\u0438 \u043C\u0430\u0441\u0448\u0442\u0430\u0431 (100%)",zoomFit:"\u0423\u043C\u0456\u0441\u0442\u0438\u0442\u0438 \u0443 \u0432\u0456\u043A\u043D\u043E",legendMaternal:"\u041C\u0430\u0442\u0435\u0440\u0438\u043D\u0441\u044C\u043A\u0430 X (\u0440\u0435\u043A\u043E\u043C\u0431\u0456\u043D\u0443\u0454)",legendPaternal:"\u0411\u0430\u0442\u044C\u043A\u0456\u0432\u0441\u044C\u043A\u0430 X (\u0446\u0456\u043B\u043A\u043E\u043C)",legendRecombination:"\u0422\u043E\u0447\u043A\u0430 \u0440\u0435\u043A\u043E\u043C\u0431\u0456\u043D\u0430\u0446\u0456\u0457",settingsMode:"\u0420\u0435\u0436\u0438\u043C",settingsModeProbability:"\u0419\u043C\u043E\u0432\u0456\u0440\u043D\u0456\u0441\u043D\u0435 \u0434\u0435\u0440\u0435\u0432\u043E",settingsModeRandom:"\u0412\u0438\u043F\u0430\u0434\u043A\u043E\u0432\u0430 \u0441\u0438\u043C\u0443\u043B\u044F\u0446\u0456\u044F",settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F",settingsShowUnknowns:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u043D\u0435\u0432\u0456\u0434\u043E\u043C\u0438\u0445 \u043F\u0440\u0435\u0434\u043A\u0456\u0432"}};function W(e){return Et[K(e)]}var He=2,Ze=7,ye=5;function le(e){let t=W(e);return{sections:[{id:"xtree",title:t.title,fields:[{key:"mode",type:"select",label:t.settingsMode,default:"probability",options:[{value:"probability",label:t.settingsModeProbability},{value:"random",label:t.settingsModeRandom}]},{key:"generations",type:"number",label:t.settingsGenerations,default:ye,min:He,max:Ze,step:1},{key:"showUnknowns",type:"boolean",label:t.settingsShowUnknowns,default:!1}]}]}}function xe(e){let t=Number(e?.generations??ye);return{mode:e?.mode==="random"?"random":"probability",generations:Number.isInteger(t)&&t>=He&&t<=Ze?t:ye,showUnknowns:e?.showUnknowns===!0}}var Je=`/* X-Chromosome Tree \u2014 OAKS v1 Plugin Styles */

:root {
  --xt-bg: #ffffff;
  --xt-surface: #f8fafc;
  --xt-surface-alt: #f1f5f9;
  --xt-text: #0f172a;
  --xt-muted: #64748b;
  --xt-border: #cbd5e1;
  --xt-accent: #0369a1;
  --xt-sel-border: var(--oaks-selection, #0f172a);
  --xt-sel-shadow: var(--oaks-selection-shadow, drop-shadow(0 0 4px rgba(15, 23, 42, 0.48)));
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
  --xt-sel-border: var(--oaks-selection, #f8fafc);
  --xt-sel-shadow: var(--oaks-selection-shadow, drop-shadow(0 0 5px rgba(248, 250, 252, 0.55)));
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
  filter: var(--xt-sel-shadow);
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
#app :focus:not(:focus-visible) {
  outline: none;
}
#app :focus-visible {
  outline: 2px solid var(--oaks-accent);
  outline-offset: 1px;
}
`;var Nt="XTree",At=["Id","Name","FirstName","LastNameAtBirth","LastNameCurrent","RealName","Gender","BirthDate","DeathDate","BirthLocation","DeathLocation","Father","Mother"],Mt=.45,Ct=3,ce=.15,de=class{ctx;bridge;scope=new _;chrome=new Z;style;get notice(){let t=this.rootNumericId?this.people.get(this.rootNumericId)?.Gender:null,n=t==="Female"?"XX":t==="Male"?"XY":"",o=n?this.messages.modelNotice(n):"";return[this.scope.notice(this.messages.lang),o].filter(Boolean).join(" ")}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=Le();infobarLeftEl;legendEl;scrollerEl;stageEl;detailEl;emptyEl;zoomLabelEl;outBtnEl;inBtnEl;fitBtnEl;settings;theme;messages;currentRootOaksId;selectedOaksId;people=new Map;rootNumericId=null;layout=null;randomSeed=42;zoom=1;resizeObserver;userAdjustedZoom=!1;destroyed=!1;isDragging=!1;didDrag=!1;dragStartX=0;dragStartY=0;dragScrollLeft=0;dragScrollTop=0;constructor(t,n){this.ctx=n,this.settings=xe(t.settings),this.theme=t.theme==="dark"?"dark":"light",this.messages=W(t.locale),this.currentRootOaksId=t.rootPersonId??null,this.selectedOaksId=t.selectedPersonId??null,this.bridge=be(n)}mount(){this.style=ue(Je,"x-chromosome-tree-oaks-styles"),fe(this.theme),this.buildShell(),this.chrome.mount(),this.refreshChrome(),this.bindInteractions(),this.resizeObserver=new ResizeObserver(([t])=>{!this.destroyed&&!this.userAdjustedZoom&&t&&t.contentRect.width>0&&t.contentRect.height>0&&this.fitZoomToViewport()}),this.resizeObserver.observe(this.scrollerEl),this.renderInfoBar(),this.loadData()}async setRoot(t){this.currentRootOaksId=t,this.detailEl.hidden=!0,await this.loadData()}setSelected(t){this.selectedOaksId=t,this.refreshChrome(),this.syncSelectionInPlace()}async updateSettings(t){let n=this.settings.generations;this.settings=xe(t),this.renderInfoBar(),n!==this.settings.generations?await this.loadData():this.rootNumericId&&this.people.size>0&&this.rebuildAndRender()}setTheme(t){this.theme=t==="dark"?"dark":"light",fe(this.theme),this.layout&&this.renderSvg()}setLocale(t){this.messages=W(t),this.refreshChrome(),this.ctx.setSettingsSchema(le(t)),this.renderInfoBar(),this.updateToolbarTitles(),this.rootNumericId&&this.people.size>0?this.rebuildAndRender():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(t,n){return Ye({layout:this.layout,rootOaksId:this.currentRootOaksId,notice:this.notice,theme:this.theme,messages:this.messages,format:t,options:n})}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.resizeObserver?.disconnect(),this.style?.remove(),this.chrome.destroy(),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),window.removeEventListener("pointercancel",this.onPointerUp)}buildShell(){let t=document.createElement("section");t.className="xt-root",t.setAttribute("aria-label",this.messages.title);let n=document.createElement("header");n.className="xt-infobar",this.infobarLeftEl=document.createElement("div"),this.infobarLeftEl.className="xt-infobar-left",this.legendEl=document.createElement("div"),this.legendEl.className="xt-legend",n.append(this.infobarLeftEl,this.legendEl),this.scrollerEl=document.createElement("div"),this.scrollerEl.className="xt-scroller",this.stageEl=document.createElement("div"),this.stageEl.className="xt-stage",this.scrollerEl.append(this.stageEl),this.detailEl=document.createElement("div"),this.detailEl.className="xt-detail",this.detailEl.hidden=!0,this.emptyEl=document.createElement("div"),this.emptyEl.className="xt-empty",this.emptyEl.hidden=!0;let o=document.createElement("div");o.className="xt-toolbar",this.outBtnEl=document.createElement("button"),this.outBtnEl.type="button",this.outBtnEl.className="xt-toolbar-btn",this.outBtnEl.textContent="\u2212",this.outBtnEl.addEventListener("click",()=>this.setZoom(this.zoom-ce,!0)),this.zoomLabelEl=document.createElement("button"),this.zoomLabelEl.type="button",this.zoomLabelEl.className="xt-toolbar-btn xt-zoom-label",this.zoomLabelEl.textContent="100%",this.zoomLabelEl.addEventListener("click",()=>this.setZoom(1,!0)),this.inBtnEl=document.createElement("button"),this.inBtnEl.type="button",this.inBtnEl.className="xt-toolbar-btn",this.inBtnEl.textContent="+",this.inBtnEl.addEventListener("click",()=>this.setZoom(this.zoom+ce,!0)),this.fitBtnEl=document.createElement("button"),this.fitBtnEl.type="button",this.fitBtnEl.className="xt-toolbar-btn",this.fitBtnEl.textContent="\u2922",this.fitBtnEl.addEventListener("click",()=>{this.userAdjustedZoom=!1,this.fitZoomToViewport()}),this.updateToolbarTitles(),o.append(this.outBtnEl,this.zoomLabelEl,this.inBtnEl,this.fitBtnEl),t.append(n,this.scrollerEl,this.detailEl,this.emptyEl,o),document.getElementById("app").replaceChildren(t)}updateToolbarTitles(){this.outBtnEl.title=this.messages.zoomOut,this.zoomLabelEl.title=this.messages.zoomReset,this.inBtnEl.title=this.messages.zoomIn,this.fitBtnEl.title=this.messages.zoomFit;for(let t of[this.outBtnEl,this.zoomLabelEl,this.inBtnEl,this.fitBtnEl])t.setAttribute("aria-label",t.title)}renderInfoBar(){if(this.infobarLeftEl.replaceChildren(),this.settings.mode==="random"){let o=document.createElement("button");o.type="button",o.className="xt-rand-btn",o.textContent=`\u{1F3B2} ${this.messages.randomizeBtn}`,o.addEventListener("click",()=>{this.randomSeed=this.randomSeed*1103515245+12345>>>0,this.rootNumericId&&this.people.size>0&&this.rebuildAndRender()}),this.infobarLeftEl.append(o)}let t=document.createElement("span");t.className="xt-subtitle",t.textContent=this.settings.mode==="probability"?this.messages.subtitleProbability:this.messages.subtitleRandom,this.infobarLeftEl.append(t),this.legendEl.replaceChildren();let n=[["is-mat",this.messages.legendMaternal],["is-pat",this.messages.legendPaternal]];this.settings.mode==="random"&&n.push(["is-recomb",this.messages.legendRecombination]);for(let[o,r]of n){let i=document.createElement("span");i.className="xt-legend-item";let a=document.createElement("span");a.className=`xt-swatch ${o}`;let s=document.createElement("span");s.textContent=r,i.append(a,s),this.legendEl.append(i)}}bindInteractions(){this.scrollerEl.addEventListener("click",t=>{if(this.didDrag){this.didDrag=!1;return}let o=t.target?.closest(".xt-node.is-known");if(!o){this.detailEl.hidden=!0;return}let r=Number(o.dataset.ahnen),i=this.layout?.nodesByAhnen.get(r);i?.oaksId&&(this.selectedOaksId=i.oaksId,this.refreshChrome(),this.ctx.selectPerson(i.oaksId),this.syncSelectionInPlace(),this.showDetail(i))}),this.scrollerEl.addEventListener("dblclick",t=>{let r=t.target?.closest(".xt-node.is-known")?.dataset.oaksId;r&&r!==this.currentRootOaksId&&(this.detailEl.hidden=!0,this.ctx.setRootPerson(r))}),this.scrollerEl.addEventListener("wheel",t=>{if(!t.ctrlKey&&!t.metaKey)return;t.preventDefault();let n=t.deltaY<0?ce:-ce;this.setZoom(this.zoom+n,!0)},{passive:!1}),this.scrollerEl.addEventListener("pointerdown",t=>{t.button!==0||t.target?.closest("button, select, input")||(this.isDragging=!0,this.didDrag=!1,this.dragStartX=t.clientX,this.dragStartY=t.clientY,this.dragScrollLeft=this.scrollerEl.scrollLeft,this.dragScrollTop=this.scrollerEl.scrollTop)}),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),window.addEventListener("pointercancel",this.onPointerUp)}onPointerMove=t=>{if(!this.isDragging)return;let n=t.clientX-this.dragStartX,o=t.clientY-this.dragStartY;!this.didDrag&&Math.hypot(n,o)>4&&(this.userAdjustedZoom=!0,this.didDrag=!0,this.scrollerEl.classList.add("is-panning")),this.didDrag&&(this.scrollerEl.scrollLeft=this.dragScrollLeft-n,this.scrollerEl.scrollTop=this.dragScrollTop-o)};onPointerUp=()=>{this.isDragging&&(this.isDragging=!1,this.scrollerEl.classList.remove("is-panning"))};setZoom(t,n=!1){n&&(this.userAdjustedZoom=!0);let o=Math.round(Math.min(Ct,Math.max(Mt,t))*100)/100;this.zoom=o,this.zoomLabelEl.textContent=`${Math.round(o*100)}%`,this.applySvgZoom()}applySvgZoom(){let t=this.stageEl.querySelector("svg.xt-svg");!t||!this.layout||(t.setAttribute("width",String(Math.round(this.layout.width*this.zoom))),t.setAttribute("height",String(Math.round(this.layout.height*this.zoom))))}fitZoomToViewport(){if(!this.layout)return;let t=Math.max(240,this.scrollerEl.clientWidth-24),n=Math.max(180,this.scrollerEl.clientHeight-24),o=t/this.layout.width,r=n/this.layout.height,i=Math.max(.5,Math.min(1,o,r));this.setZoom(i,!1)}showEmpty(t){this.stageEl.replaceChildren(),this.detailEl.hidden=!0,this.emptyEl.textContent=t,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:t,signal:n}=this.renderCtrl.begin(),o=new _;if(this.scope=o,this.bridge.clearCache(),this.people.clear(),this.layout=null,this.rootNumericId=null,this.refreshChrome(),this.detailEl.hidden=!0,!this.currentRootOaksId){this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let r=await this.bridge.resolveNumericRootId(this.currentRootOaksId,n,o);if(!t()||this.destroyed)return;let{people:i}=await this.bridge.getScopedPeople(Nt,[r],At,{signal:n,scope:o,ancestors:this.settings.generations,limit:1e3});if(!t()||this.destroyed)return;let a=new Map;for(let l of Object.values(i))l.Id>0&&a.set(l.Id,l);if(a.size===0)throw new Error("No profiles returned");let s=Number(r);if(!a.has(s))throw new Error("Missing requested root");this.rootNumericId=s,this.people=a,this.refreshChrome(),this.hideEmpty(),this.rebuildAndRender()}catch(r){if(me(r)||!t()||this.destroyed)return;this.people.clear(),this.rootNumericId=null,this.layout=null,this.showEmpty(this.messages.emptyError(this.currentRootOaksId))}}rebuildAndRender(){if(this.rootNumericId===null||this.people.size===0)return;let t=this.people.get(this.rootNumericId)?.Gender;if(t!=="Male"&&t!=="Female"){this.layout=null,this.showEmpty(this.messages.emptyUnsupportedScenario);return}this.layout=Ve({people:this.people,rootNumericId:this.rootNumericId,maxGenerations:this.settings.generations,mode:this.settings.mode,showUnknowns:this.settings.showUnknowns,seed:this.randomSeed,unknownLabel:this.messages.unknownAncestor}),this.renderSvg(),this.userAdjustedZoom?this.applySvgZoom():this.fitZoomToViewport()}syncSelectionInPlace(){let t=this.stageEl.querySelector("svg.xt-svg");if(!t)return;let n=this.theme==="dark",o=n?"#475569":"#cbd5e1",r=n?"#38bdf8":"#2563eb";for(let i of t.querySelectorAll(".xt-node")){let a=!!(this.selectedOaksId&&i.dataset.oaksId===this.selectedOaksId);i.classList.toggle("is-selected",a);let s=i.querySelector("rect:first-child");s&&(s.setAttribute("stroke",a?r:o),s.setAttribute("stroke-width",a?"2.2":"1"))}}renderSvg(){if(!this.layout)return;let t=se(this.layout,this.theme,this.messages,{standalone:!1,selectedOaksId:this.selectedOaksId}),n=new DOMParser().parseFromString(t,"image/svg+xml"),o=document.importNode(n.documentElement,!0),r=this.layout.nodes,i=[...o.querySelectorAll(".xt-node.is-known")],a=new Map;for(let l of i){let f=Number(l.dataset.ahnen);Number.isFinite(f)&&a.set(f,l)}let s=()=>{o.classList.remove("is-tracing"),o.querySelectorAll(".xt-seg.is-traced").forEach(l=>l.classList.remove("is-traced"))};i.forEach(l=>{let f=()=>{s();let p=o.querySelectorAll(`.xt-seg[data-path~="${l.dataset.ahnen}"]`);p.length&&o.classList.add("is-tracing"),p.forEach(h=>h.classList.add("is-traced"))};l.addEventListener("mouseenter",f),l.addEventListener("mouseleave",s),l.addEventListener("focus",f),l.addEventListener("blur",s),l.addEventListener("keydown",p=>{let h=l.dataset.oaksId;if(!(!h||p.repeat)){if(p.key==="Enter")p.preventDefault(),h!==this.currentRootOaksId&&this.ctx.setRootPerson(h);else if(p.key===" ")p.preventDefault(),l.dispatchEvent(new MouseEvent("click",{bubbles:!0}));else if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(p.key)){p.preventDefault();let y=Number(l.dataset.ahnen),b=We(r,y,p.key),k=b?a.get(b.ahnen):void 0;k&&(l.tabIndex=-1,k.tabIndex=0,k.focus())}}})}),this.stageEl.replaceChildren(o),this.applySvgZoom()}showDetail(t){if(!t.person||!t.oaksId){this.detailEl.hidden=!0;return}let n=t.person;this.detailEl.replaceChildren();let o=document.createElement("div");o.className="xt-detail-top";let r=document.createElement("h3");r.className="xt-detail-name",r.textContent=t.displayName;let i=document.createElement("button");i.type="button",i.className="xt-detail-btn",i.textContent="\xD7",i.title=this.messages.closeDetail,i.addEventListener("click",()=>{this.detailEl.hidden=!0}),o.append(r,i);let a=document.createElement("div");a.className="xt-detail-meta",a.textContent=this.messages.ahnenLabel(t.ahnen);let s=U(n,"BirthDate",{returnUnknown:""}),l=U(n,"DeathDate",{returnUnknown:""});if(this.detailEl.append(o,a),s||n.BirthLocation){let f=document.createElement("div");f.className="xt-detail-meta",f.textContent=`${this.messages.bornPrefix} ${[s,n.BirthLocation].filter(Boolean).join(" \xB7 ")}`,this.detailEl.append(f)}if(l||n.DeathLocation){let f=document.createElement("div");f.className="xt-detail-meta",f.textContent=`${this.messages.diedPrefix} ${[l,n.DeathLocation].filter(Boolean).join(" \xB7 ")}`,this.detailEl.append(f)}if(t.oaksId!==this.currentRootOaksId){let f=document.createElement("div");f.className="xt-detail-actions";let p=document.createElement("button");p.type="button",p.className="xt-detail-btn is-primary",p.textContent=this.messages.setAsRoot,p.addEventListener("click",()=>{t.oaksId&&(this.detailEl.hidden=!0,this.ctx.setRootPerson(t.oaksId))}),f.append(p),this.detailEl.append(f)}this.detailEl.hidden=!1}};function Lt(){let e=null;return{onInit(t,n){return e=new de(t,n),e.mount(),{settingsSchema:le(t.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(t){e?.setRoot(t)},onSelectedPersonChange(t){e?.setSelected(t)},onSettingsChange(t){e?.updateSettings(t)},onThemeChange(t){e?.setTheme(t)},onLocaleChange(t){e?.setLocale(t)},async onExport(t,n){if(!e)throw new Error("Plugin not initialized");return e.handleExport(t,n)},onDestroy(){e?.destroy(),e=null}}}ze(Lt);})();
/*!
 * x-chromosome-tree-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/xTree/XTreeView.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc, Greg Clarke, and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
