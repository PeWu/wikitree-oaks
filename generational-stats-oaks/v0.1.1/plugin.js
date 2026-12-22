"use strict";(()=>{var U=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},J=new Map;function xe(t){return J.get(t)}function Se(t,e){let n=null,r=d=>{e?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=d)},s=!1,o=0,a=null,i=new Map,l=new Map,b=new Set,v=null,w=null,C=(d,u)=>{!n||s||(u&&u.length>0?n.postMessage(d,u):n.postMessage(d))},f=d=>C(d),p=(d,u,k)=>{if(s||!n)return Promise.reject(new U({code:"CANCELLED",message:"Plugin session is not active"}));if(k?.aborted)return Promise.reject(new U({code:"CANCELLED",message:"Request aborted"}));let I=`p_${++o}`;return new Promise((c,g)=>{let N;if(k){let E=()=>{i.get(I)&&(i.delete(I),f({kind:"notification",method:"cancelRequest",params:{requestId:I}}),g(new U({code:"CANCELLED",message:"Request cancelled"})))};k.addEventListener("abort",E,{once:!0}),N=()=>k.removeEventListener("abort",E)}i.set(I,{resolve:c,reject:g,cleanupAbort:N}),C({kind:"request",requestId:I,method:d,params:u})})},m=d=>({get init(){return a??d},getPeople:(u,k)=>p("getPeople",u,k?.signal),getAncestors:(u,k)=>p("getAncestors",u,k?.signal),getDescendants:(u,k)=>p("getDescendants",u,k?.signal),getAll:u=>p("getAll",{},u?.signal),getMedia:(u,k)=>p("getMedia",u,k?.signal),async getMediaObjectUrl(u,k){let I=await p("getMedia",{mediaId:u,maxWidth:k?.maxWidth,maxHeight:k?.maxHeight},k?.signal),c=new Blob([I.data],{type:I.mimeType||"application/octet-stream"}),g=URL.createObjectURL(c);return b.add(g),J.set(g,c),g},revokeMediaObjectUrl(u){if(b.delete(u)){J.delete(u);try{URL.revokeObjectURL(u)}catch{}}},openPersonLink:(u,k)=>p("openPersonLink",{personId:u,url:k}),selectPerson:u=>f({kind:"notification",method:"selectPerson",params:{personId:u}}),setRootPerson:u=>f({kind:"notification",method:"requestRootPerson",params:{personId:u}}),setPluginState:u=>f({kind:"notification",method:"updatePluginState",params:{pluginState:u}}),setSettingsSchema:u=>f({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:u}}),reportFatalError:(u,k)=>f({kind:"notification",method:"fatalError",params:{message:u,stack:k}})}),h=null,P=!1,y=[],x=Promise.resolve(),A=async d=>{if(!s)try{switch(d.method){case"setRootPerson":{a&&(a={...a,rootPersonId:d.params.personId}),h&&t.onRootPersonChange&&await t.onRootPersonChange(d.params.personId,h);break}case"setSelectedPerson":{a&&(a={...a,selectedPersonId:d.params.personId}),h&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(d.params.personId,h);break}case"setSettings":{a&&(a={...a,settings:d.params.settings}),h&&t.onSettingsChange&&await t.onSettingsChange(d.params.settings,h);break}case"setLocale":{r(d.params.locale),a&&(a={...a,locale:d.params.locale}),h&&t.onLocaleChange&&await t.onLocaleChange(d.params.locale,h);break}case"setTheme":{a&&(a={...a,theme:d.params.theme}),h&&t.onThemeChange&&await t.onThemeChange(d.params.theme,h);break}}}catch(u){let k=u instanceof Error?u.message:String(u),I=u instanceof Error?u.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:k,stack:I}})}},$=d=>{x=x.then(()=>A(d))},L=async d=>{if(s)return;let u=d.data;if(!(!u||typeof u!="object")){if(u.kind==="response"){let k=i.get(u.requestId);if(!k)return;i.delete(u.requestId),k.cleanupAbort?.();let I=u.payload;I.ok?k.resolve(I.result):k.reject(new U(I.error));return}if(u.kind==="request"&&u.method==="export"){if(!h||!t.onExport){C({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${u.params.format}" is not implemented`}}});return}let k=new AbortController;l.set(u.requestId,k);try{let I=k.signal;if(await new Promise(N=>{let E=()=>{I.removeEventListener("abort",E),N()};I.addEventListener("abort",E,{once:!0}),x.then(E)}),I.aborted)throw new DOMException("Export cancelled","AbortError");let c=await t.onExport(u.params.format,u.params.options,h,k.signal);if(k.signal.aborted){C({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let g=c.data instanceof ArrayBuffer?[c.data]:[];C({kind:"response",requestId:u.requestId,payload:{ok:!0,result:c}},g)}catch(I){if(k.signal.aborted||I instanceof DOMException&&I.name==="AbortError"){C({kind:"response",requestId:u.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let c=I instanceof Error?I.message:String(I),g=I instanceof U?{code:I.code,message:I.message,...I.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:c};C({kind:"response",requestId:u.requestId,payload:{ok:!1,error:g}})}finally{l.get(u.requestId)===k&&l.delete(u.requestId)}return}if(u.kind==="notification"){if(u.method==="cancelRequest"){let k=l.get(u.params.requestId);k&&(k.abort(),l.delete(u.params.requestId));return}if(u.method==="init"){try{r(u.params.locale),a=u.params,h=m(u.params);let k=await t.onInit(u.params,h);if(s)return;f({kind:"notification",method:"ready",params:k}),P=!0;let I=y.splice(0);for(let c of I)$(c)}catch(k){let I=k instanceof Error?k.message:String(k),c=k instanceof Error?k.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:I,stack:c}})}return}P?$(u):y.push(u)}}},T=d=>{n||s||(n=d,n.onmessage=u=>{L(u)},n.start(),f({kind:"notification",method:"booted"}))};if(e?.port)T(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)T(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(T),v=d=>{if(d.source!==window.parent)return;let u=d.data;!u||u.type!=="oaks:bootstrap"||u.protocolVersion!=="1"||!d.ports?.[0]||(v&&(window.removeEventListener("message",v),v=null),T(d.ports[0]))},window.addEventListener("message",v);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(w=d=>{if(s||!n||d.defaultPrevented)return;let u=d.target;if(u){let N=u.tagName?.toUpperCase();if(N==="INPUT"||N==="TEXTAREA"||N==="SELECT"||u.isContentEditable||u.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let k=d.key==="Escape"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,I=d.key==="/"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,c=(d.key==="k"||d.key==="K")&&(d.metaKey||d.ctrlKey)&&!d.altKey,g=d.altKey&&!d.ctrlKey&&!d.metaKey&&(d.key==="1"||d.key==="2"||d.key==="3"||d.code==="Digit1"||d.code==="Digit2"||d.code==="Digit3");!k&&!I&&!c&&!g||(d.preventDefault(),f({kind:"notification",method:"hostShortcut",params:{key:d.key,...d.code?{code:d.code}:{},...d.ctrlKey?{ctrlKey:!0}:{},...d.metaKey?{metaKey:!0}:{},...d.altKey?{altKey:!0}:{},...d.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",w)),{destroy(){if(!s){if(s=!0,y.length=0,typeof window<"u"&&(v&&(window.removeEventListener("message",v),v=null),w&&(window.removeEventListener("keydown",w),w=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let d=window.__OAKS_PORT_CALLBACKS__.indexOf(T);d!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(d,1)}for(let[,d]of l)d.abort();l.clear();for(let[,d]of i)d.cleanupAbort?.(),d.reject(new U({code:"CANCELLED",message:"Plugin destroyed"}));i.clear();for(let d of b){J.delete(d);try{URL.revokeObjectURL(d)}catch{}}if(b.clear(),n){try{n.close()}catch{}n=null}t.onDestroy?.()}}}}var Ue={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Ke={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},Ye=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function Z(t){return t.replace(/[&<>"']/g,e=>Ue[e]??e)}function V(t){return t.replace(Ye,"").replace(/[&<>"']/g,e=>Ke[e]??e)}function he(t,e){if(e){let r=document.getElementById(e);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=t,r}let n=document.createElement("style");return e&&(n.id=e),n.textContent=t,(document.head??document.documentElement).appendChild(n),n}function Ae(t,e={}){let n=new Map,r=new Map,s=0,o=(a,i)=>{let l=i?.maxWidth??e.maxWidth??"",b=i?.maxHeight??e.maxHeight??"";return`${a}@${l}x${b}`};return{peek(a,i){return n.get(o(a,i))},async get(a,i){let l=i?.signal;if(l?.aborted)return null;let b=o(a,i);if(n.has(b))return n.get(b)??null;let v=r.get(b),w=v??{controller:new AbortController,subscribers:new Set},{controller:C,subscribers:f}=w,p=new Promise(P=>{let y=A=>{l?.removeEventListener("abort",x),f.delete(y),P(A)},x=()=>{y(null),f.size||(r.delete(b),C.abort())};f.add(y),l?.addEventListener("abort",x,{once:!0})});if(v)return p;r.set(b,w);let m=s;return(async()=>{let P=null;try{let y=await t.getMediaObjectUrl(a,{maxWidth:i?.maxWidth??e.maxWidth,maxHeight:i?.maxHeight??e.maxHeight,signal:C.signal});m!==s||C.signal.aborted?t.revokeMediaObjectUrl(y):(n.set(b,y),P=y)}catch(y){m===s&&!C.signal.aborted&&!Q(y)&&n.set(b,null)}finally{r.get(b)===w&&r.delete(b);for(let y of f)y(P)}})(),p},clear(){s+=1;for(let a of n.values())a&&t.revokeMediaObjectUrl(a);n.clear();for(let{controller:a,subscribers:i}of r.values()){for(let l of i)l(null);a.abort()}r.clear()}}}function Q(t){return!!(t instanceof U&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Ee(){let t=0,e=null,n=()=>{t+=1,e?.abort(),e=null},r=()=>{e?.abort();let s=++t,o=new AbortController;return e=o,{seq:s,signal:o.signal,isCurrent:()=>s===t&&!o.signal.aborted}};return{begin:r,cancel:n,async run(s){let o=r();try{let a=await s(o);return o.isCurrent()?a:void 0}catch(a){if(!o.isCurrent()||Q(a))return;throw a}}}}function Ne(t){return new Promise((e,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?e(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(t)})}function We(t){return new Promise((e,n)=>{let r=new Image;r.onload=()=>{let s=r.naturalWidth||r.width,o=r.naturalHeight||r.height;if(s<=0||o<=0){n(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=s,a.height=o;let i=a.getContext("2d");if(!i){n(new Error("Could not obtain 2D canvas context"));return}i.drawImage(r,0,0);try{e(a.toDataURL("image/png"))}catch(l){n(l instanceof Error?l:new Error(String(l)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=t})}async function qe(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=xe(t);if(e)return Ne(e);if(typeof Image<"u"&&typeof document<"u")return We(t);let n=await fetch(t);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Ne(await n.blob())}async function Ve(t){let e=t.cloneNode(!0),n=new Map,r=a=>{let i=n.get(a);return i||(i=qe(a),n.set(a,i)),i},s=Array.from(e.querySelectorAll("image")),o=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...s.map(async a=>{let i=a.getAttribute("href")??a.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(i.startsWith("blob:"))try{let l=await r(i);a.setAttribute("href",l),a.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&a.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",l)}catch{}}),...o.map(async a=>{let i=a.getAttribute("src")??"";if(i.startsWith("blob:"))try{let l=await r(i);a.setAttribute("src",l)}catch{}})]),e}var He={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},Xe={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function Je(t){let e=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",r=(t??e)==="dark"?Xe:He,s=!t&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,o=[];for(let[a,i]of Object.entries(r)){let l=s?.getPropertyValue(a).trim();o.push(`${a}: ${l||i};`)}return`:root, svg {
  ${o.join(`
  `)}
}`}async function Ze(t,e={}){let r=e.inlineBlobImages??!0?await Ve(t):t.cloneNode(!0);for(let o of e.stripSelectors??[])r.querySelectorAll(o).forEach(a=>a.remove());let s=[];if(e.resolveCssVariables&&s.push(Je(e.theme)),e.css&&s.push(e.css),s.length>0){let o=document.createElementNS("http://www.w3.org/2000/svg","style");o.textContent=s.join(`
`),r.insertBefore(o,r.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&r.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&r.setAttribute("height",String(Math.round(e.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Ce(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function Qe(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let n=Ce(t.getAttribute("width")),r=Ce(t.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let s=t.getBoundingClientRect();return{width:Math.max(1,Math.round(s.width||800)),height:Math.max(1,Math.round(s.height||600))}}async function et(t,e={}){let n=Qe(t),r=e.width??n.width,s=e.height??n.height,o=e.scale??2;if(!Number.isFinite(r)||!Number.isFinite(s)||r<=0||s<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(o)||o<=0)throw new Error("SVG rasterization scale must be a positive finite number");let a=Math.max(1,Math.round(r)),i=Math.max(1,Math.round(s)),l=Math.max(.25,o),b=e.maxCanvasPixels??64e6;a*l*(i*l)>b&&(l=Math.sqrt(b/(a*i)));let w=await Ze(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,resolveCssVariables:e.resolveCssVariables??!0,theme:e.theme,stripSelectors:e.stripSelectors,width:a,height:i}),C=new Blob([w],{type:"image/svg+xml;charset=utf-8"}),f=URL.createObjectURL(C);try{let p=await new Promise((P,y)=>{let x=new Image;x.onload=()=>P(x),x.onerror=()=>y(new Error("Failed to load serialized SVG into Image")),x.src=f}),m=document.createElement("canvas");m.width=Math.max(1,Math.round(a*l)),m.height=Math.max(1,Math.round(i*l));let h=m.getContext("2d");if(!h)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(h.fillStyle=e.backgroundColor,h.fillRect(0,0,m.width,m.height)),h.scale(l,l),h.drawImage(p,0,0,a,i),m}finally{URL.revokeObjectURL(f)}}async function Ie(t,e={}){let n=await et(t,e);return(await new Promise((s,o)=>{n.toBlob(a=>a?s(a):o(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var tt=`:root {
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
`;function me(t){let e=t==="dark"?"dark":"light";he(tt,"oaks-theme-tokens"),document.documentElement.dataset.theme=e,document.documentElement.style.colorScheme=e}function Pe(t,e){return t.scope?.truncated===!0?!0:t.scope?.truncated===!1?!1:!!(e&&e.isEager===!1&&t.complete===!1)}function De(t){let e=globalThis;return typeof window>"u"||e.__vitest_worker__||e.process?.env?.VITEST?null:Se(t())}var Y=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(e,n){this.sourcePartial||=Pe(e,n)}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(e){let n=e==="pl";return[this.sourcePartial&&(n?"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.":"Source data may be incomplete."),this.clipped&&(n?"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.":"Profile limit reached. Results are partial."),this.missingRelatives&&(n?"Brakuje danych o krewnych.":"Some relatives could not be loaded.")].filter(Boolean).join(" ")}};function Me(t,e){if(!e)return t;let n=t.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!n)throw new Error("Missing SVG dimensions");let r=Math.max(Number(n[1]),e.length*9+32),s=Number(n[2])+32;return t.replace(n[0],n[0].replace(/width="\d+" height="\d+"/,`width="${r}" height="${s}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${r} ${s}"`)).replace("</svg>",`<rect y="${s-32}" width="${r}" height="32" fill="#f1f5f9"/><text x="12" y="${s-11}" font-family="sans-serif" font-size="13" fill="#334155">${Z(e)}</text></svg>`)}function $e(t,e){let n=Number(t.getAttribute("width"))*e,r=Number(t.getAttribute("height"))*e;if(!(n>0&&r>0&&n<=16384&&r<=16384&&n*r<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var ee=class{notice=document.createElement("div");promote=document.createElement("button");section;mount(e){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=e,this.section.prepend(this.notice,this.promote)}update(e,n,r,s){this.section.lang=e.lang,this.section.setAttribute("aria-label",e.title),this.notice.textContent=n,this.notice.hidden=!n,this.promote.hidden=!r||r===s,this.promote.textContent=e.lang==="pl"?"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105":"Show chart for this person"}destroy(){this.section?.remove()}};var te=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],ne=["January","February","March","April","May","June","July","August","September","October","November","December"];function M(t){return typeof t=="string"?t.trim():""}function ge(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function pe(t){let e=M(t);if(!e||e.startsWith("0000"))return"unknown";let n=/^(\d{3,4})/.exec(e);if(!n)return"unknown";let r=Number.parseInt(n[1],10);return!Number.isFinite(r)||r<=0?"unknown":`${Math.floor(r/10)*10}s`}function Le(t){let e=M(t);return e||"0000-00-00"}function re(t){if(!t)return;let e=Array.isArray(t)?t.map(r=>[String(r.Id??r.Name??""),r]):Object.entries(t);if(e.length===0)return;let n={};for(let[r,s]of e){if(!s||typeof s!="object")continue;let o=se(s,!1),a=o.Id>0?String(o.Id):r;a&&(n[a]=o)}return Object.keys(n).length>0?n:void 0}function se(t,e=!0){let n=ge(t.Id),r=M(t.Name)||(n>0?String(n):""),s=M(t.FirstName),o=M(t.MiddleName),a=M(t.RealName)||s,i=M(t.LastNameAtBirth),l=M(t.LastNameCurrent)||i,b=M(t.LongName),v=M(t.LongNamePrivate),w=M(t.ShortName),C=M(t.BirthName),f=M(t.BirthNamePrivate),m=[a||s,l||i].filter(Boolean).join(" ").trim(),h=[M(t.Prefix),s||a,o,i&&l&&i!==l?`(${i}) ${l}`:l||i,M(t.Suffix)].filter(Boolean).join(" ").trim(),P=[s||a,o,i].filter(Boolean).join(" ").trim(),y=b||h||v||m||r||"Unknown",x=v||y,A=w||m||x||y||r||"Unknown",$=C||P||A,L=f||$,T=Le(t.BirthDate),d=Le(t.DeathDate),u=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},k={BirthDate:u.BirthDate??(T!=="0000-00-00"?"certain":""),DeathDate:u.DeathDate??(d!=="0000-00-00"?"certain":""),...u},I=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,c=typeof t.IsLiving=="number"?t.IsLiving:d!=="0000-00-00"?0:1,g=M(t.marriage_date)||void 0,N=M(t.marriage_location)||void 0,E=M(t.marriage_end_date)||void 0,{Parents:R,Spouses:S,Children:D,Siblings:B,...G}=t,z={...G,Id:n,Name:r,ShortName:A,BirthName:$,BirthNamePrivate:L,LongName:y,LongNamePrivate:x,RealName:a,FirstName:s,MiddleName:o,LastNameAtBirth:i,LastNameCurrent:l,Gender:M(t.Gender),BirthDate:T,DeathDate:d,BirthDateDecade:M(t.BirthDateDecade)||pe(T),DeathDateDecade:M(t.DeathDateDecade)||pe(d),BirthLocation:M(t.BirthLocation),DeathLocation:M(t.DeathLocation),Father:ge(t.Father),Mother:ge(t.Mother),IsLiving:c,Privacy:I,DataStatus:k,...g?{marriage_date:g}:{},...N?{marriage_location:N}:{},...E?{marriage_end_date:E}:{}};if(e){let j=re(R),K=re(S),F=re(D),O=re(B);j&&(z.Parents=j),K&&(z.Spouses=K),F&&(z.Children=F),O&&(z.Siblings=O)}return z}function ae(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,DataStatus:{...t.DataStatus,...e.DataStatus,BirthDate:e.BirthDate==="0000-00-00"?t.DataStatus.BirthDate:e.DataStatus.BirthDate,DeathDate:e.DeathDate==="0000-00-00"?t.DataStatus.DeathDate:e.DataStatus.DeathDate},BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function be(t,e,n={}){if(!t)return n.returnUnknown??"[unknown]";let r=M(t[e]),s=`${e}Decade`,o=M(t[s]),a=n.returnUnknown??"[unknown]";if(!r||r==="0000-00-00")return o&&o!=="unknown"?o:a;let i=r.split("-"),l=Number.parseInt(i[0]??"0",10),b=Number.parseInt(i[1]??"0",10),v=Number.parseInt(i[2]??"0",10);if(!Number.isFinite(l)||l<=0)return o&&o!=="unknown"?o:a;let w=n.formatString??"D MMM YYYY",C=Number.isFinite(b)&&b>=1&&b<=12,f=C&&Number.isFinite(v)&&v>=1&&v<=31,p;if(w==="YYYY")p=String(l);else if(w==="YYYY-MM-DD"){let m=C?String(b).padStart(2,"0"):"00",h=f?String(v).padStart(2,"0"):"00";p=`${String(l).padStart(4,"0")}-${m}-${h}`}else w==="MMMM D, YYYY"?f?p=`${ne[b-1]} ${v}, ${l}`:C?p=`${ne[b-1]} ${l}`:p=String(l):w==="MMM D, YYYY"?f?p=`${te[b-1]} ${v}, ${l}`:C?p=`${te[b-1]} ${l}`:p=String(l):w==="D MMMM YYYY"?f?p=`${v} ${ne[b-1]} ${l}`:C?p=`${ne[b-1]} ${l}`:p=String(l):f?p=`${v} ${te[b-1]} ${l}`:C?p=`${te[b-1]} ${l}`:p=String(l);if(n.withCertainty!==!1){let m=t.DataStatus?.[e],h=nt(m,n.statusFormat??"abbreviations");if(h)return`${h} ${p}`}return p}function nt(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function ye(t,e={}){if(!t)return"Unknown";let n=[],r=M(t.Prefix),s=M(t.FirstName)||M(t.RealName),o=M(t.MiddleName),a=e.noNicknames?"":M(t.Nicknames),i=M(t.LastNameAtBirth),l=M(t.LastNameCurrent),b=M(t.Suffix);return r&&n.push(r),s&&n.push(s),o&&n.push(o),a&&n.push(`"${a}"`),i&&l&&i!==l?n.push(`(${i}) ${l}`):(l||i)&&n.push(l||i),b&&n.push(b),n.join(" ").trim()||M(t.LongNamePrivate)||M(t.LongName)||M(t.ShortName)||M(t.Name)||"Unknown"}var H=class extends Error{constructor(e){super(e),this.name="ViewError"}},ie=class{close(){}},X=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function oe(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function _(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var le=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,n={}){this.ctx=e,this.callbacks=n,this.mediaCache=Ae(e),this.WikiTreeAPI={Person:X,getPerson:(r,s,o,a)=>this.getPerson(r,s,o,a),getPeople:(r,s,o,a)=>this.getPeople(r,s,o,a),getAncestors:(r,s,o,a)=>this.getAncestors(r,s,o,a),getRelatives:(r,s,o,a)=>this.getRelatives(r,s,o,a),postToAPI:(r,s)=>this.postToAPI(r,s),cookie:(r,s)=>this.cookie(r,s)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:r=>this.callbacks.onStatus?.("notice",r),showWarning:r=>this.callbacks.onStatus?.("warning",r),showError:r=>this.callbacks.onStatus?.("error",r),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:r=>{this.infoPanelHtml=r,this.callbacks.onInfoPanel?.(r,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:r=>{let s=this.resolveToOaksId(r);s&&(this.ctx.setRootPerson(s),this.callbacks.onNavigatePerson?.(s))},selectPerson:r=>{let s=this.resolveToOaksId(r);s&&(this.ctx.selectPerson(s),this.callbacks.onSelectPerson?.(s))}}}resolveToOaksId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;if(this.peopleByOaksId.has(n))return n;if(/^\d+$/.test(n)){let r=Number.parseInt(n,10),s=this.numericIdToOaksId.get(r);if(s)return s}return n}resolveToNumericId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;let r=this.oaksIdToNumericId.get(n);if(r!==void 0)return r;if(/^\d+$/.test(n)){let s=Number.parseInt(n,10);if(this.peopleByNumericId.has(s))return s}return null}getCachedPerson(e){let n=String(e).trim();if(n){if(this.peopleByOaksId.has(n))return this.peopleByOaksId.get(n);if(/^\d+$/.test(n))return this.peopleByNumericId.get(Number.parseInt(n,10))}}async getPhotoBlobUrl(e,n=128,r=128){let s=typeof e=="object"?e:this.getCachedPerson(e);if(!s)return null;let o=this.mediaIndex.get(s.Name)??(typeof s.Photo=="string"&&s.Photo?s.Photo:void 0);return o?this.mediaCache.get(o,{maxWidth:n,maxHeight:r}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let n={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:ie,ViewError:H,wtDate:be,wtCompleteName:ye},r={};for(let s of Object.keys(n))r[s]=e[s],e[s]=n[s];this.savedGlobals=r,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,n]of Object.entries(this.savedGlobals))n===void 0?delete this.installedTarget[e]:this.installedTarget[e]=n;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e,n,r){_(n);let s=this.oaksIdToNumericId.get(e);if(s!==void 0)return String(s);let o=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n});_(n),r?.observe(o,this.ctx.init?.sourceInfo),this.ingestData(o.data);let a=this.oaksIdToNumericId.get(e);return a!==void 0?String(a):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[r,s]of Object.entries(e.mediaIndex))r&&s&&this.mediaIndex.set(r,s);let n=[];for(let r of e.people??[]){let s=se(r,!0),o=this.storePerson(s);n.push(o);for(let a of[s.Parents,s.Spouses,s.Children,s.Siblings])if(a)for(let i of Object.values(a))this.storePerson(i)}return n}storePerson(e){let n=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),r=ae(n,e);return r.Id>0&&(this.peopleByNumericId.set(r.Id,r),r.Name&&(this.numericIdToOaksId.set(r.Id,r.Name),this.oaksIdToNumericId.set(r.Name,r.Id))),r.Name&&this.peopleByOaksId.set(r.Name,r),r}async getPerson(e,n,r,s,o){_(o);let a=this.resolveToOaksId(n);if(!a)return null;let i=await this.ctx.getPeople({ids:[a],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:o});_(o),this.ingestData(i.data);let l=this.getCachedPerson(n)??this.getCachedPerson(a);return l?new X(l):null}async getScopedPeople(e,n,r,s={}){let o=s.scope??new Y,[,a,i]=await this.getPeople(e,n,r,{...s,scope:o});return{people:i,byKey:a,scope:o}}async getPeople(e,n,r,s={}){let{signal:o}=s;_(o);let a=oe(n);if(a.length===0)return["",{},{}];let i=a.map(A=>({rawKey:A,oaksId:this.resolveToOaksId(A)??A})),l=typeof s.ancestors=="number"&&s.ancestors>0?Math.trunc(s.ancestors):0,b=typeof s.descendants=="number"&&s.descendants>0?Math.trunc(s.descendants):0,v=typeof s.nuclear=="number"&&s.nuclear>0?Math.trunc(s.nuclear):0,w=typeof s.limit=="number"&&s.limit>0?Math.trunc(s.limit):1e3,C=new Map,f=A=>{for(let $ of A){let L=$.Id>0?String($.Id):$.Name;if(!L)continue;let T=C.get(L);C.set(L,ae(T,$))}},p=[];if(l>0)for(let{oaksId:A}of i)p.push(this.ctx.getAncestors({personId:A,generations:l},{signal:o}).then($=>{_(o),s.scope?.observe($,this.ctx.init?.sourceInfo);let L=this.ingestData($.data);f(L)}));if(b>0)for(let{oaksId:A}of i)p.push(this.ctx.getDescendants({personId:A,generations:b},{signal:o}).then($=>{_(o),s.scope?.observe($,this.ctx.init?.sourceInfo);let L=this.ingestData($.data);f(L)}));if(v>0||l===0&&b===0){let A=[...new Set(i.map($=>$.oaksId))];p.push(this.ctx.getPeople({ids:A,depth:v,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:o}).then($=>{_(o),s.scope?.observe($,this.ctx.init?.sourceInfo);let L=this.ingestData($.data);f(L)}))}await Promise.all(p),_(o),s.scope&&C.size>w&&(s.scope.clipped=!0);let m=new Set(i.map(A=>A.oaksId)),h=[...C].sort(([,A],[,$])=>Number(m.has($.Name))-Number(m.has(A.Name))),P={},y=0;for(let[A,$]of h){if(y>=w)break;P[A]=$,y++}let x={};for(let{rawKey:A,oaksId:$}of i){let L=this.getCachedPerson(A)??this.getCachedPerson($);L&&C.has(L.Id?String(L.Id):L.Name)?x[A]={Id:L.Id,Name:L.Name,status:""}:x[A]={status:"Not found"}}return["",x,P]}async getAncestors(e,n,r=5,s,o){_(o);let a=this.resolveToOaksId(n);if(!a)return[];let i=await this.ctx.getAncestors({personId:a,generations:Math.max(0,Math.trunc(r))},{signal:o});return _(o),this.ingestData(i.data)}async getRelatives(e,n,r,s={}){let{signal:o}=s;_(o);let a=oe(n);if(a.length===0)return[];let i=a.map(w=>this.resolveToOaksId(w)??w),l=s.getParents!==void 0||s.getChildren!==void 0||s.getSiblings!==void 0||s.getSpouses!==void 0,b=await this.ctx.getPeople({ids:i,depth:0,includeParents:l?!!s.getParents:!0,includeChildren:l?!!s.getChildren:!0,includeSiblings:l?!!s.getSiblings:!0,includeSpouses:l?!!s.getSpouses:!0},{signal:o});_(o),this.ingestData(b.data);let v=[];for(let w=0;w<a.length;w++){let C=this.getCachedPerson(a[w])??this.getCachedPerson(i[w]);C&&v.push({key:a[w],person:C})}return v}async postToAPI(e,n){_(n);let r=e.appId??"OAKS",s=e.action;switch(s){case"getPerson":case"getProfile":{let o=e.key??oe(e.keys)[0];if(o==null)return[{status:"Missing key"}];let a=await this.getPerson(r,o,e.fields,void 0,n);return _(n),a?[{status:"",user_name:a.getName(),person:a._data,profile:a._data}]:[{status:"Not found",user_name:String(o)}]}case"getPeople":{let[o,a,i]=await this.getPeople(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return _(n),[{status:o,resultByKey:a,people:i}]}case"getAncestors":{let o=e.key??oe(e.keys)[0];if(o==null)return[{status:"Missing key",ancestors:[]}];let a=await this.getAncestors(r,o,e.depth??5,e.fields,n);return _(n),[{status:"",ancestors:a}]}case"getRelatives":{let o=await this.getRelatives(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return _(n),[{status:"",items:o}]}default:throw new H(`WikiTree API action "${s}" is not available in offline OAKS mode.`)}}cookie(e,n){return e===void 0?Object.fromEntries(this.cookieJar.entries()):n===void 0?this.cookieJar.get(e)??null:n===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(n)),String(n))}};function ke(t,e){return new le(t,e)}function rt(t,e,n,r,s){let o=e==="dark",a=s??(o?"#0f172a":"#ffffff"),i=o?"#1e293b":"#f8fafc",l=o?"#1e293b":"#f1f5f9",b=o?"#334155":"#cbd5e1",v=o?"#f1f5f9":"#0f172a",w=o?"#94a3b8":"#475569",C=o?"#38bdf8":"#0369a1",f=20,p=[44,195,92,78,70,70,76,86,76,82,78,78],m=p.reduce((S,D)=>S+D,0),h=m+f*2,P=30,y=54,x=56,A=y+x+18,$=A+34+t.rows.length*P+f,L=t.mode==="ancestors"?n.ancestors:n.descendants,T=r||n.summaryTitle(t.rootName,L),d=[{label:n.avgGenLength,value:t.overallAvgGenLength!==null?`${t.overallAvgGenLength} ${n.yearsUnit}`:"\u2014"},{label:n.avgLifespan,value:t.overallAvgLifespan!==null?`${t.overallAvgLifespan} ${n.yearsUnit}`:"\u2014"},{label:n.oldestRelative,value:t.oldestOverall?`${t.oldestOverall.displayName} (${n.yearsOld(t.oldestOverall.age.annotatedAge)})`:"\u2014"}],u=12,k=(m-u*(d.length-1))/d.length,I=[];d.forEach((S,D)=>{let B=f+D*(k+u);I.push(`<clipPath id="st-card-${D}"><rect x="${B+6}" y="${y}" width="${Math.max(20,k-14)}" height="${x}"/></clipPath>`)});let c=f;p.forEach((S,D)=>{I.push(`<clipPath id="st-col-${D}"><rect x="${c+2}" y="${A}" width="${Math.max(10,S-6)}" height="${$-A}"/></clipPath>`),c+=S});let g=[`<svg xmlns="http://www.w3.org/2000/svg" width="${h}" height="${$}" viewBox="0 0 ${h} ${$}">`,`<defs>${I.join("")}</defs>`,`<rect width="100%" height="100%" fill="${a}"/>`,`<text x="${f}" y="${f+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" font-weight="700" fill="${v}">${V(T)}</text>`];d.forEach((S,D)=>{let B=f+D*(k+u);g.push(`<rect x="${B}" y="${y}" width="${k}" height="${x}" rx="8" fill="${i}" stroke="${b}"/>`,`<g clip-path="url(#st-card-${D})"><text x="${B+12}" y="${y+20}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" fill="${w}">${V(S.label)}</text><text x="${B+12}" y="${y+42}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="13.5" font-weight="700" fill="${C}">${V(S.value)}</text></g>`)});let N=[n.colGen,n.colRelation,n.colProfiles,n.colWithBirth,n.colEarliest,n.colLatest,n.colAvgBirth,n.colAvgMarrAge,n.colGenLength,n.colAvgLifespan,n.colAvgChildren,n.colAvgSiblings],E=f;g.push(`<rect x="${f}" y="${A}" width="${m}" height="34" fill="${l}" stroke="${b}"/>`),N.forEach((S,D)=>{g.push(`<g clip-path="url(#st-col-${D})"><text x="${E+8}" y="${A+21}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="${w}">${V(S)}</text></g>`),E+=p[D]});let R=S=>S===null?"\u2014":String(S);return t.rows.forEach((S,D)=>{let B=A+34+D*P,G=D%2===1?i:a;g.push(`<rect x="${f}" y="${B}" width="${m}" height="${P}" fill="${G}" stroke="${b}" stroke-width="0.75"/>`);let z=t.mode==="ancestors"&&!t.includeSiblings?`${S.profileCount} (${S.uniqueCount}) / ${S.expectedCount}`:String(S.uniqueCount),j=[String(S.generationNumber),S.relationLabel,z,`${S.withBirthYear}/${S.uniqueCount}`,R(S.earliestBirthYear),R(S.latestBirthYear),R(S.avgBirthYear),R(S.avgMarriageAge),R(S.genLength),R(S.avgLifespan),R(S.avgChildren),R(S.avgSiblings)],K=f;j.forEach((F,O)=>{g.push(`<g clip-path="url(#st-col-${O})"><text x="${K+8}" y="${B+19}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="${O===1?"600":"400"}" fill="${O===1?C:v}">${V(F)}</text></g>`),K+=p[O]})}),g.push("</svg>"),g.join("")}async function Re(t,e,n){let r=e==="print-html"?"light":t.theme,s=typeof n?.backgroundColor=="string"?n.backgroundColor:e==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#ffffff",o=rt(t.report,r,t.messages,typeof n?.title=="string"?n.title:void 0,s),a=Me(o,t.notice),i=(t.rootOaksId||"stats").replace(/[^a-zA-Z0-9_-]+/g,"_");if(e==="svg")return{mimeType:"image/svg+xml",data:a,filename:`${i}-stats.svg`};if(e==="png"){let l=new DOMParser().parseFromString(a,"image/svg+xml").documentElement,b=typeof n?.scale=="number"&&Number.isFinite(n.scale)&&n.scale>0?n.scale:2;return $e(l,b),{mimeType:"image/png",data:await Ie(l,{scale:b,backgroundColor:s,inlineBlobImages:!1}),filename:`${i}-stats.png`}}if(e==="print-html"){let l=Z(`${t.messages.title} \u2014 ${t.report.rootName}`);return{mimeType:"text/html",data:`<!doctype html>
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
</html>`,filename:`${i}-stats.html`}}throw new Error(`Unsupported export format: ${e}`)}var st={lang:"en",title:"Generational Statistics",ancestors:"Ancestors",descendants:"Descendants",loading:"Calculating generational statistics\u2026",emptyNoRoot:"Select a person to compute generational statistics.",emptyError:t=>`Unable to load profiles for ${t}.`,summaryTitle:(t,e)=>`Statistics for ${t} (${e})`,avgGenLength:"Avg. Generation Length",avgLifespan:"Avg. Lifespan",oldestRelative:"Oldest Relative",oldestMale:"Oldest Male",oldestFemale:"Oldest Female",yearsOld:t=>`${t} yrs`,yearsUnit:"yrs",colGen:"Gen",colRelation:"Relation",colProfiles:"Profiles",colWithBirth:"w/ Birth Yr",colEarliest:"Earliest",colLatest:"Latest",colAvgBirth:"Avg Birth",colAvgMarrAge:"Marr. Age",colGenLength:"Gen Len",colAvgLifespan:"Lifespan",colAvgChildren:"Children",colAvgSiblings:"Siblings",drilldownHint:"Click a relation to inspect people in that generation.",closeDrilldown:"Close",drillColName:"Name",drillColBirth:"Birth",drillColMarrAge:"Marr. Age",drillColMarriage:"Marriage",drillColDeathAge:"Lifespan",drillColDeath:"Death",drillColChildren:"Children",drillColSiblings:"Siblings",focusPerson:"Set as root",relationName(t,e,n){let r=e==="ancestors"&&n?" & siblings":"";return t===0?e==="ancestors"&&n?"Self & siblings":"Self":e==="ancestors"?t===1?`Parents${r}`:t===2?`Grandparents${r}`:t===3?`Great-Grandparents${r}`:`${t-2}\xD7 Great-Grandparents${r}`:t===1?"Children":t===2?"Grandchildren":t===3?"Great-Grandchildren":`${t-2}\xD7 Great-Grandchildren`}},at={lang:"pl",title:"Statystyki pokoleniowe",ancestors:"Przodkowie",descendants:"Potomkowie",loading:"Obliczanie statystyk pokoleniowych\u2026",emptyNoRoot:"Wybierz osob\u0119, aby obliczy\u0107 statystyki pokoleniowe.",emptyError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 profili dla ${t}.`,summaryTitle:(t,e)=>`Statystyki dla: ${t} (${e})`,avgGenLength:"\u015Ar. d\u0142ugo\u015B\u0107 pokolenia",avgLifespan:"\u015Ar. d\u0142ugo\u015B\u0107 \u017Cycia",oldestRelative:"Najstarsza osoba",oldestMale:"Najstarszy m\u0119\u017Cczyzna",oldestFemale:"Najstarsza kobieta",yearsOld:t=>`${t} lat`,yearsUnit:"lat",colGen:"Pok.",colRelation:"Relacja",colProfiles:"Profile",colWithBirth:"Z rokiem ur.",colEarliest:"Najwcz. ur.",colLatest:"Najp\xF3\u017An. ur.",colAvgBirth:"\u015Ar. rok ur.",colAvgMarrAge:"\u015Ar. wiek \u015Bl.",colGenLength:"D\u0142. pokol.",colAvgLifespan:"\u015Ar. \u017Cycie",colAvgChildren:"\u015Ar. dzieci",colAvgSiblings:"\u015Ar. rodz.",drilldownHint:"Kliknij relacj\u0119, aby zobaczy\u0107 osoby w danym pokoleniu.",closeDrilldown:"Zamknij",drillColName:"Osoba",drillColBirth:"Urodzenie",drillColMarrAge:"Wiek \u015Bl.",drillColMarriage:"\u015Alub",drillColDeathAge:"Wiek",drillColDeath:"\u015Amier\u0107",drillColChildren:"Dzieci",drillColSiblings:"Rodz.",focusPerson:"Ustaw jako korze\u0144",relationName(t,e,n){let r=e==="ancestors"&&n?" i rodze\u0144stwo":"";return t===0?e==="ancestors"&&n?"Osoba g\u0142\xF3wna i rodze\u0144stwo":"Osoba g\u0142\xF3wna":e==="ancestors"?t===1?`Rodzice${r}`:t===2?`Dziadkowie${r}`:t===3?`Pradziadkowie${r}`:`${t-2}\xD7 Pradziadkowie${r}`:t===1?"Dzieci":t===2?"Wnuki":t===3?"Prawnuki":`${t-2}\xD7 Prawnuki`}};function ve(t){return(t??"en").toLowerCase().startsWith("pl")?at:st}function ce(t){let e=t.toLowerCase().startsWith("pl");return{sections:[{id:"stats",title:e?"Statystyki pokoleniowe":"Generational Statistics",fields:[{key:"mode",type:"select",label:e?"Tryb":"Mode",default:"ancestors",options:[{value:"ancestors",label:e?"Przodkowie":"Ancestors"},{value:"descendants",label:e?"Potomkowie":"Descendants"}]},{key:"generations",type:"number",label:e?"Maks. pokole\u0144":"Max generations",default:5,min:2,max:10,step:1},{key:"gender",type:"select",label:e?"P\u0142e\u0107":"Gender filter",default:"",options:[{value:"",label:e?"Wszystkie":"All"},{value:"Male",label:e?"Tylko m\u0119\u017Cczy\u017Ani":"Males only"},{value:"Female",label:e?"Tylko kobiety":"Females only"}]},{key:"includeSiblings",type:"boolean",label:e?"Uwzgl\u0119dnij rodze\u0144stwo":"Include siblings (ancestors)",default:!1}]}]}}function we(t){let e=t?.mode==="descendants"?"descendants":"ancestors",n=Number(t?.generations??5),r=Number.isInteger(n)&&n>=2&&n<=10?n:5,s=t?.gender==="Male"||t?.gender==="Female"?t.gender:"";return{mode:e,generations:r,gender:s,includeSiblings:t?.includeSiblings===!0}}var Be=["","<",">","~","<~",">~"],ot=[["","<",">","~","<~",">~"],[">","~",">",">~","~",">~"],["<","<","~","<~","<~","~"],["~","<~",">~","~","<~",">~"],[">~","~",">~",">~","~",">~"],["<~","<~","~","<~","<~","~"]];function de(t,e="",n=""){let r=(t||"").trim()||"0000-00-00",s="",o=r;if(r==="0000-00-00"||!/^\d{4}-\d{2}-\d{2}$/.test(r)){let v=(e||"").trim();if(v&&v!=="unknown"&&/^\d{3,4}0s$/.test(v))r=v.replace(/0s$/,"5-01-01"),s="~",o=v;else return{date:"0000-00-00",annotation:"",display:""}}let a=r.split("-"),i=a[0]??"0000",l=a[1]??"00",b=a[2]??"00";return i==="0000"?{date:"0000-00-00",annotation:"",display:""}:(l==="00"?(r=`${i}-07-02`,s="~",o=i):b==="00"&&(r=`${i}-${l}-15`,s="~",o=`${i}-${l}`),n&&((n==="certain"||n==="")&&s!=="~"?s="":n==="guess"?s="~":n==="before"?s=`<${s}`:n==="after"?s=`>${s}`:s!=="~"&&(s="~")),{date:r,annotation:s,display:s+o})}function it(t){if(!t.Spouses)return{date:"0000-00-00",annotation:"",display:""};let e="0000-00-00",n="",r=Number.POSITIVE_INFINITY;for(let s of Object.values(t.Spouses)){let o=typeof s.marriage_date=="string"&&s.marriage_date||typeof s.MarriageDate=="string"&&String(s.MarriageDate)||"0000-00-00",a=de(o);if(a.date==="0000-00-00")continue;let i=Date.parse(`${a.date}T00:00:00Z`);Number.isFinite(i)&&i<r&&(r=i,e=o,n=s.DataStatus?.MarriageDate??s.DataStatus?.marriage_date??"")}return de(e,"",n)}function lt(t,e){let n=Date.parse(`${t}T00:00:00Z`),r=Date.parse(`${e}T00:00:00Z`);if(!Number.isFinite(n)||!Number.isFinite(r))return null;let s=(r-n)/(365.2425*24*60*60*1e3);return s<0||s>130?null:s}function ct(t,e){let n=Be.indexOf(t),r=Be.indexOf(e);return n>=0&&r>=0?ot[n][r]:"~"}function Oe(t,e){if(t.date==="0000-00-00"||e.date==="0000-00-00")return{age:null,annotation:"",annotatedAge:"",sortValue:-9999};let n=lt(t.date,e.date);if(n===null)return{age:null,annotation:"",annotatedAge:"",sortValue:-9999};let r=Number(e.date.slice(0,4))-Number(t.date.slice(0,4))-+(e.date.slice(5)<t.date.slice(5)),s=ct(t.annotation,e.annotation);return{age:n,annotation:s,annotatedAge:`${s}${r}`,sortValue:n}}function W(t){if(t.length===0)return null;let e=t.reduce((n,r)=>n+r,0);return Math.round(e/t.length)}function Te(t){return t.BirthName||t.BirthNamePrivate||t.ShortName||t.LongNamePrivate||t.Name||`Profile ${t.Id}`}function _e(t){let{people:e,rootNumericId:n,maxGenerations:r,mode:s,gender:o,includeSiblings:a,messages:i}=t,l=e.get(n),b=Math.max(0,r-1);if(!l)return{rootName:String(n),rootOaksId:String(n),mode:s,gender:o,includeSiblings:a,rows:[],overallAvgGenLength:null,overallAvgLifespan:null,oldestOverall:null,oldestMale:null,oldestFemale:null};let v=new Map,w=new Map,C=new Map,f=(c,g)=>{if(!c||!g||c===g)return;let N=w.get(c);N||(N=new Set,w.set(c,N)),N.add(g);let E=v.get(g)??new Set;E.add(c),v.set(g,E)},p=(c,g)=>{if(!c||!g||c===g)return;let N=C.get(c);N||(N=new Set,C.set(c,N)),N.add(g)};for(let c of e.values()){if(c.Father&&f(c.Father,c.Id),c.Mother&&f(c.Mother,c.Id),c.Children)for(let g of Object.values(c.Children))g.Id&&f(c.Id,g.Id);if(c.Parents)for(let g of Object.values(c.Parents))g.Id&&f(g.Id,c.Id);if(c.Siblings)for(let g of Object.values(c.Siblings))g.Id&&(p(c.Id,g.Id),p(g.Id,c.Id))}function m(c){let g=new Set(C.get(c));for(let N of v.get(c)??[])for(let E of w.get(N)??[])E!==c&&g.add(E);return g}let h=new Map,P=new Set,y=(c,g)=>{let N=h.get(c);N||(N=new Map,h.set(c,N)),N.set(g,(N.get(g)??0)+1)},x=0;if(s==="ancestors"){P.add(l.Id),y(l.Id,0);let c=[{id:l.Id,degree:0,path:new Set([l.Id])}];for(;c.length>0;){let{id:g,degree:N,path:E}=c.shift();if(N>=b)continue;let R=e.get(g);if(!R)continue;let S=[R.Father,R.Mother].filter(D=>D>0&&e.has(D));for(let D of S){if(E.has(D))continue;let B=N+1;x=Math.max(x,B),P.add(D),y(D,B);let G=new Set(E);G.add(D),c.push({id:D,degree:B,path:G})}}if(a){let g=[...P];for(let N of g){let E=h.get(N);if(!E)continue;let R=m(N);if(R){for(let S of R)if(!(P.has(S)||!e.has(S)))for(let D of E.keys()){let B=h.get(S);B||(B=new Map,h.set(S,B)),B.has(D)||B.set(D,1)}}}}}else{let c=new Set([l.Id]);y(l.Id,0);let g=[{id:l.Id,degree:0}];for(;g.length>0;){let{id:N,degree:E}=g.shift();if(E>=b)continue;let R=w.get(N);if(R)for(let S of R){if(c.has(S)||!e.has(S))continue;c.add(S);let D=E+1;x=Math.max(x,D),y(S,D),g.push({id:S,degree:D})}}}let A=new Map,$=c=>{let g=A.get(c.Id);if(g)return g;let N=de(c.BirthDate,c.BirthDateDecade,c.DataStatus?.BirthDate),E=de(c.DeathDate,c.DeathDateDecade,c.DataStatus?.DeathDate),R=it(c),S=h.get(c.Id),D=S?[...S.values()].reduce((G,z)=>G+z,0):1,B={person:c,displayName:Te(c),oaksId:c.Name||String(c.Id),isDirectAncestor:P.has(c.Id),isDuplicate:D>1,birth:N,marriage:R,death:E,ageAtMarriage:Oe(N,R),ageAtDeath:Oe(N,E),childrenCount:w.get(c.Id)?.size??0,siblingsCount:m(c.Id).size};return A.set(c.Id,B),B},L=null,T=null,d=null,u=new Map,k=[];for(let c=0;c<=x;c++){let g=[],N=0,E=[],R=[],S=[],D=[],B=[];for(let[z,j]of h){let K=j.get(c);if(!K)continue;let F=e.get(z);if(!F||o&&F.Gender!==o&&F.Id!==l.Id)continue;let O=$(F);g.push(O),N+=K;let fe=O.birth.date!=="0000-00-00"?Number.parseInt(O.birth.date.slice(0,4),10):NaN;if(Number.isFinite(fe)&&fe>0&&E.push(fe),O.ageAtMarriage.age!==null&&O.ageAtMarriage.age>=10&&R.push(O.ageAtMarriage.age),O.ageAtDeath.age!==null&&O.ageAtDeath.age>=0){S.push(O.ageAtDeath.age),u.set(F.Id,O.ageAtDeath.age);let q={displayName:O.displayName,oaksId:O.oaksId,age:O.ageAtDeath};(!L||q.age.sortValue>L.age.sortValue)&&(L=q),F.Gender==="Male"&&(!T||q.age.sortValue>T.age.sortValue)&&(T=q),F.Gender==="Female"&&(!d||q.age.sortValue>d.age.sortValue)&&(d=q)}(s==="descendants"||O.isDirectAncestor)&&D.push(O.childrenCount),B.push(O.siblingsCount)}E.sort((z,j)=>z-j),g.sort((z,j)=>z.birth.date.localeCompare(j.birth.date));let G=W(E);k.push({degree:c,generationNumber:c+1,relationLabel:i.relationName(c,s,a),profileCount:N,uniqueCount:g.length,expectedCount:Math.pow(2,c),withBirthYear:E.length,earliestBirthYear:E.length>0?E[0]:null,latestBirthYear:E.length>0?E[E.length-1]:null,avgBirthYear:G,avgMarriageAge:W(R),genLength:null,avgLifespan:W(S),avgChildren:t.incompleteRelatives||c===0&&s==="ancestors"?null:W(D),avgSiblings:t.incompleteRelatives||c===0&&s==="descendants"?null:W(B),people:g})}let I=[];for(let c=0;c<k.length;c++){let g=k[c];if(c>0){let N=k[c-1];if(N.avgBirthYear!==null&&g.avgBirthYear!==null){let E=s==="ancestors"?N.avgBirthYear-g.avgBirthYear:g.avgBirthYear-N.avgBirthYear;E>0&&(g.genLength=E,I.push(E))}}}return{rootName:Te(l),rootOaksId:l.Name||String(l.Id),mode:s,gender:o,includeSiblings:a,rows:k,overallAvgGenLength:W(I),overallAvgLifespan:W([...u.values()]),oldestOverall:L,oldestMale:T,oldestFemale:d}}var ze=`/* Generational Statistics \u2014 OAKS v1 Plugin Styles */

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
`;var Fe="Stats",Ge=["Id","Name","BirthDate","BirthDateDecade","DeathDate","DeathDateDecade","Father","Mother","Derived.BirthName","Derived.BirthNamePrivate","Gender","Spouses","Parents","Children","Siblings"],ue=class{ctx;bridge;scope=new Y;chrome=new ee;style;get notice(){return this.scope.notice(this.messages.lang)}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=Ee();bodyEl;emptyEl;settings;theme;messages;currentRootOaksId;currentRootNumericId=null;selectedOaksId;people=new Map;report=null;openDrillDegree=null;drillSortKey="birth";drillSortAsc=!0;destroyed=!1;constructor(e,n){this.ctx=n,this.settings=we(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=ve(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=ke(n)}mount(){this.style=he(ze,"generational-stats-oaks-styles"),me(this.theme),this.buildShell(),this.chrome.mount(()=>{this.selectedOaksId&&this.ctx.setRootPerson(this.selectedOaksId)}),this.refreshChrome(),this.loadData()}async setRoot(e){this.currentRootOaksId=e,this.openDrillDegree=null,await this.loadData()}setSelected(e){this.selectedOaksId=e,this.refreshChrome(),this.syncSelectedRows()}async updateSettings(e){let n=this.settings;this.settings=we(e),n.mode!==this.settings.mode||n.generations!==this.settings.generations||n.includeSiblings!==this.settings.includeSiblings?(this.openDrillDegree=null,await this.loadData()):this.recomputeAndRender()}setTheme(e){this.theme=e==="dark"?"dark":"light",me(this.theme)}setLocale(e){this.messages=ve(e),this.refreshChrome(),this.ctx.setSettingsSchema(ce(e)),this.currentRootNumericId&&this.people.size>0?this.recomputeAndRender():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,n){if(!this.report||this.report.rows.length===0)throw new Error("No statistics available to export.");return Re({report:this.report,rootOaksId:this.currentRootOaksId,notice:this.notice,theme:this.theme,messages:this.messages},e,n)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.style?.remove(),this.chrome.destroy()}buildShell(){let e=document.getElementById("app"),n=document.createElement("section");n.className="st-root",n.setAttribute("aria-label",this.messages.title),this.bodyEl=document.createElement("div"),this.bodyEl.className="st-body",this.emptyEl=document.createElement("div"),this.emptyEl.className="st-empty",this.emptyEl.hidden=!0,n.append(this.bodyEl,this.emptyEl),e.replaceChildren(n)}showEmpty(e){this.bodyEl.replaceChildren(),this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:e,signal:n}=this.renderCtrl.begin(),r=new Y;if(this.scope=r,this.bridge.clearCache(),this.people.clear(),this.report=null,this.currentRootNumericId=null,this.refreshChrome(),!this.currentRootOaksId){this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let s=await this.bridge.resolveNumericRootId(this.currentRootOaksId,n,r);if(!e()||this.destroyed)return;let o=this.settings.mode==="ancestors"?this.settings.generations-1:this.settings.generations,{people:a}=await this.bridge.getScopedPeople(Fe,[s],Ge,this.settings.mode==="ancestors"?{signal:n,scope:r,ancestors:o,limit:2e3}:{signal:n,scope:r,descendants:o,limit:2e3});if(!e()||this.destroyed)return;let i=new Map;if((v=>{for(let w of Object.values(v))w.Id>0&&i.set(w.Id,w)})(a),this.settings.mode==="ancestors"){let v=[...new Set([...i.values()].map(w=>w.Name))];v.length>500&&(r.clipped=!0);for(let w=0;w<Math.min(v.length,500);w+=50)try{let{people:C,byKey:f}=await this.bridge.getScopedPeople(Fe,v.slice(w,w+50),Ge,{signal:n,scope:r,nuclear:1,limit:2e3});if(!e()||this.destroyed)return;Object.values(f).some(p=>p.status)&&(r.missingRelatives=!0);for(let p of Object.values(C))for(let m of[p,...Object.values(p.Children??{}),...Object.values(p.Siblings??{})])if(m.Id){if(!i.has(m.Id)&&i.size>=2e3){r.clipped=!0;continue}(m===p||!i.has(m.Id))&&i.set(m.Id,m)}}catch{if(n.aborted||!e())return;r.missingRelatives=!0;break}}if(i.size===0)throw new Error("No profiles returned");let b=Number(s);if(!i.has(b))throw new Error("Missing requested root");this.people=i,this.currentRootNumericId=b,this.refreshChrome(),this.hideEmpty(),this.recomputeAndRender()}catch(s){if(Q(s)||!e()||this.destroyed)return;this.people.clear(),this.report=null,this.bodyEl.replaceChildren(),this.refreshChrome(),this.hideEmpty();let o=document.createElement("div");o.className="st-error",o.textContent=this.messages.emptyError(this.currentRootOaksId),this.bodyEl.append(o)}}recomputeAndRender(){this.currentRootNumericId===null||this.people.size===0||(this.report=_e({incompleteRelatives:this.scope.incomplete,people:this.people,rootNumericId:this.currentRootNumericId,maxGenerations:this.settings.generations,mode:this.settings.mode,gender:this.settings.gender,includeSiblings:this.settings.includeSiblings,messages:this.messages}),this.renderReport())}renderReport(){if(!this.report)return;let e=this.report;this.bodyEl.replaceChildren();let n=e.mode==="ancestors"?this.messages.ancestors:this.messages.descendants,r=document.createElement("h2");r.className="st-heading",r.textContent=this.messages.summaryTitle(e.rootName,n),this.bodyEl.append(r);let s=document.createElement("div");s.className="st-cards";let o=(m,h)=>{let P=document.createElement("div");P.className="st-card";let y=document.createElement("span");y.className="st-card-label",y.textContent=m;let x=document.createElement("span");return x.className="st-card-value",x.textContent=h,P.append(y,x),P},a=(m,h)=>{let P=document.createElement("div");P.className="st-card";let y=document.createElement("span");if(y.className="st-card-label",y.textContent=m,P.append(y),h){let x=document.createElement("button");x.type="button",x.className="st-card-link",x.textContent=`${h.displayName} (${this.messages.yearsOld(h.age.annotatedAge)})`,x.addEventListener("click",()=>this.selectOaksPerson(h.oaksId)),x.addEventListener("keydown",A=>{A.key==="Enter"&&(A.preventDefault(),!A.repeat&&h.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(h.oaksId))}),x.addEventListener("dblclick",()=>{h.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(h.oaksId)}),P.append(x)}else{let x=document.createElement("span");x.className="st-card-value",x.textContent="\u2014",P.append(x)}return P};s.append(o(this.messages.avgGenLength,e.overallAvgGenLength!==null?`${e.overallAvgGenLength} ${this.messages.yearsUnit}`:"\u2014"),o(this.messages.avgLifespan,e.overallAvgLifespan!==null?`${e.overallAvgLifespan} ${this.messages.yearsUnit}`:"\u2014"),a(this.messages.oldestRelative,e.oldestOverall)),e.gender||s.append(a(this.messages.oldestMale,e.oldestMale),a(this.messages.oldestFemale,e.oldestFemale)),this.bodyEl.append(s);let i=document.createElement("div");i.className="st-table-wrap";let l=document.createElement("table");l.className="st-table";let b=document.createElement("thead"),v=document.createElement("tr"),w=[this.messages.colGen,this.messages.colRelation,this.messages.colProfiles,this.messages.colWithBirth,this.messages.colEarliest,this.messages.colLatest,this.messages.colAvgBirth,this.messages.colAvgMarrAge,this.messages.colGenLength,this.messages.colAvgLifespan,this.messages.colAvgChildren,this.messages.colAvgSiblings];for(let m of w){let h=document.createElement("th");h.textContent=m,v.append(h)}b.append(v);let C=document.createElement("tbody"),f=m=>m===null?"\u2014":String(m);for(let m of e.rows){let h=document.createElement("tr");this.openDrillDegree===m.degree&&h.classList.add("is-active-gen");let P=document.createElement("td");P.textContent=String(m.generationNumber);let y=document.createElement("td"),x=document.createElement("button");x.type="button",x.className="st-relation-btn",x.dataset.degree=String(m.degree),x.textContent=m.relationLabel,x.addEventListener("click",()=>{this.openDrillDegree=this.openDrillDegree===m.degree?null:m.degree,this.renderReport()}),y.append(x);let A=document.createElement("td");A.textContent=e.mode==="ancestors"&&!e.includeSiblings?`${m.profileCount} (${m.uniqueCount}) / ${m.expectedCount}`:String(m.uniqueCount);let $=[`${m.withBirthYear}/${m.uniqueCount}`,f(m.earliestBirthYear),f(m.latestBirthYear),f(m.avgBirthYear),f(m.avgMarriageAge),f(m.genLength),f(m.avgLifespan),f(m.avgChildren),f(m.avgSiblings)];h.append(P,y,A);for(let L of $){let T=document.createElement("td");T.textContent=L,h.append(T)}C.append(h)}l.append(b,C),i.append(l),this.bodyEl.append(i);let p=document.createElement("p");if(p.className="st-hint",p.textContent=this.messages.drilldownHint,this.bodyEl.append(p),this.openDrillDegree!==null){let m=e.rows.find(h=>h.degree===this.openDrillDegree);m&&this.bodyEl.append(this.buildDrilldownPanel(m))}}buildDrilldownPanel(e){let n=document.createElement("div");n.className="st-drilldown";let r=document.createElement("div");r.className="st-drilldown-header";let s=document.createElement("h3");s.className="st-drilldown-title",s.textContent=`${this.report?.rootName??""} \u2014 ${e.relationLabel} (${e.people.length})`;let o=document.createElement("button");o.type="button",o.className="st-close-btn",o.textContent=this.messages.closeDrilldown,o.addEventListener("click",()=>{this.openDrillDegree=null,this.renderReport()}),r.append(s,o);let a=document.createElement("div");a.className="st-table-wrap",a.style.border="none",a.style.borderRadius="0";let i=document.createElement("table");i.className="st-table";let l=[{key:"name",label:this.messages.drillColName},{key:"birth",label:this.messages.drillColBirth},{key:"marrAge",label:this.messages.drillColMarrAge},{key:"marriage",label:this.messages.drillColMarriage},{key:"deathAge",label:this.messages.drillColDeathAge},{key:"death",label:this.messages.drillColDeath},{key:"children",label:this.messages.drillColChildren},{key:"siblings",label:this.messages.drillColSiblings}],b=document.createElement("thead"),v=document.createElement("tr");for(let f of l){let p=document.createElement("th");p.className="st-sort-th";let m=this.drillSortKey===f.key?this.drillSortAsc?" \u25B2":" \u25BC":"",h=document.createElement("button");h.type="button",h.dataset.sort=f.key,h.textContent=`${f.label}${m}`,p.append(h),p.setAttribute("aria-sort",this.drillSortKey===f.key?this.drillSortAsc?"ascending":"descending":"none"),h.addEventListener("click",()=>{this.drillSortKey===f.key?this.drillSortAsc=!this.drillSortAsc:(this.drillSortKey=f.key,this.drillSortAsc=!0),this.renderReport(),this.bodyEl.querySelector(`[data-sort="${f.key}"]`)?.focus()}),v.append(p)}b.append(v);let w=[...e.people].sort((f,p)=>this.compareDrillEntries(f,p)),C=document.createElement("tbody");for(let f of w){let p=document.createElement("tr");p.dataset.oaksId=f.oaksId,this.selectedOaksId&&this.selectedOaksId===f.oaksId&&p.classList.add("is-selected-person");let m=document.createElement("td"),h=document.createElement("button");if(h.type="button",h.className="st-person-btn",h.textContent=`${f.isDuplicate?"* ":""}${f.displayName}`,h.addEventListener("click",()=>this.selectOaksPerson(f.oaksId)),h.addEventListener("keydown",y=>{y.key==="Enter"&&(y.preventDefault(),!y.repeat&&f.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(f.oaksId))}),h.addEventListener("dblclick",()=>{f.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(f.oaksId)}),m.append(h),f.oaksId!==this.currentRootOaksId){let y=document.createElement("button");y.type="button",y.className="st-focus-mini",y.title=this.messages.focusPerson,y.setAttribute("aria-label",y.title),y.textContent="\u25CE",y.addEventListener("click",()=>{this.ctx.setRootPerson(f.oaksId)}),m.append(y)}let P=[f.birth.display||"\u2014",f.ageAtMarriage.annotatedAge||"\u2014",f.marriage.display||"\u2014",f.ageAtDeath.annotatedAge||"\u2014",f.death.display||"\u2014",this.scope.incomplete?"\u2014":String(f.childrenCount),this.scope.incomplete?"\u2014":String(f.siblingsCount)];p.append(m);for(let y of P){let x=document.createElement("td");x.textContent=y,p.append(x)}C.append(p)}return i.append(b,C),a.append(i),n.append(r,a),n}compareDrillEntries(e,n){let r=this.drillSortAsc?1:-1;switch(this.drillSortKey){case"name":return r*e.displayName.localeCompare(n.displayName);case"birth":return r*e.birth.date.localeCompare(n.birth.date);case"marrAge":return r*(e.ageAtMarriage.sortValue-n.ageAtMarriage.sortValue);case"marriage":return r*e.marriage.date.localeCompare(n.marriage.date);case"deathAge":return r*(e.ageAtDeath.sortValue-n.ageAtDeath.sortValue);case"death":return r*e.death.date.localeCompare(n.death.date);case"children":return r*(e.childrenCount-n.childrenCount);case"siblings":return r*(e.siblingsCount-n.siblingsCount)}}selectOaksPerson(e){this.selectedOaksId=e,this.refreshChrome(),this.syncSelectedRows(),this.ctx.selectPerson(e)}syncSelectedRows(){for(let e of this.bodyEl.querySelectorAll("tr[data-oaks-id]"))e.classList.toggle("is-selected-person",!!(this.selectedOaksId&&e.dataset.oaksId===this.selectedOaksId))}};function ut(){let t=null;return{onInit(e,n){return t=new ue(e,n),t.mount(),{settingsSchema:ce(e.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(e){t?.setRoot(e)},onSelectedPersonChange(e){t?.setSelected(e)},onSettingsChange(e){t?.updateSettings(e)},onThemeChange(e){t?.setTheme(e)},onLocaleChange(e){t?.setLocale(e)},async onExport(e,n){if(!t)throw new Error("Plugin not initialized");return t.handleExport(e,n)},onDestroy(){t?.destroy(),t=null}}}De(ut);})();
/*!
 * generational-stats-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/stats/stats.js & views/shared/Utils.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
