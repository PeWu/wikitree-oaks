"use strict";(()=>{var _=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},Q=new Map;function $e(t){return Q.get(t)}function Ee(t,e){let n=null,r=d=>{e?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=d)},o=!1,a=0,s=null,l=new Map,i=new Map,u=new Set,b=null,g=null,k=(d,c)=>{!n||o||(c&&c.length>0?n.postMessage(d,c):n.postMessage(d))},m=d=>k(d),p=(d,c,f)=>{if(o||!n)return Promise.reject(new _({code:"CANCELLED",message:"Plugin session is not active"}));if(f?.aborted)return Promise.reject(new _({code:"CANCELLED",message:"Request aborted"}));let h=`p_${++a}`;return new Promise((I,L)=>{let R;if(f){let A=()=>{l.get(h)&&(l.delete(h),m({kind:"notification",method:"cancelRequest",params:{requestId:h}}),L(new _({code:"CANCELLED",message:"Request cancelled"})))};f.addEventListener("abort",A,{once:!0}),R=()=>f.removeEventListener("abort",A)}l.set(h,{resolve:I,reject:L,cleanupAbort:R}),k({kind:"request",requestId:h,method:d,params:c})})},y=d=>({get init(){return s??d},getPeople:(c,f)=>p("getPeople",c,f?.signal),getAncestors:(c,f)=>p("getAncestors",c,f?.signal),getDescendants:(c,f)=>p("getDescendants",c,f?.signal),getAll:c=>p("getAll",{},c?.signal),getMedia:(c,f)=>p("getMedia",c,f?.signal),async getMediaObjectUrl(c,f){let h=await p("getMedia",{mediaId:c,maxWidth:f?.maxWidth,maxHeight:f?.maxHeight},f?.signal),I=new Blob([h.data],{type:h.mimeType||"application/octet-stream"}),L=URL.createObjectURL(I);return u.add(L),Q.set(L,I),L},revokeMediaObjectUrl(c){if(u.delete(c)){Q.delete(c);try{URL.revokeObjectURL(c)}catch{}}},openPersonLink:(c,f,h)=>p("openPersonLink",{personId:c,url:f},h?.signal),selectPerson:c=>m({kind:"notification",method:"selectPerson",params:{personId:c}}),setRootPerson:c=>m({kind:"notification",method:"requestRootPerson",params:{personId:c}}),setPluginState:c=>m({kind:"notification",method:"updatePluginState",params:{pluginState:c}}),setSettingsSchema:c=>m({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:c}}),reportFatalError:(c,f)=>m({kind:"notification",method:"fatalError",params:{message:c,stack:f}})}),w=null,S=!1,N=!1,$=[],v=Promise.resolve(),P=async d=>{if(!o)try{switch(d.method){case"setRootPerson":{s&&(s={...s,rootPersonId:d.params.personId}),w&&t.onRootPersonChange&&await t.onRootPersonChange(d.params.personId,w);break}case"setSelectedPerson":{s&&(s={...s,selectedPersonId:d.params.personId}),w&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(d.params.personId,w);break}case"setSettings":{s&&(s={...s,settings:d.params.settings}),w&&t.onSettingsChange&&await t.onSettingsChange(d.params.settings,w);break}case"setLocale":{r(d.params.locale),s&&(s={...s,locale:d.params.locale}),w&&t.onLocaleChange&&await t.onLocaleChange(d.params.locale,w);break}case"setTheme":{s&&(s={...s,theme:d.params.theme}),w&&t.onThemeChange&&await t.onThemeChange(d.params.theme,w);break}}}catch(c){let f=c instanceof Error?c.message:String(c),h=c instanceof Error?c.stack:void 0;m({kind:"notification",method:"fatalError",params:{message:f,stack:h}})}},E=d=>{v=v.then(()=>P(d))},B=async d=>{if(o)return;let c=d.data;if(!(!c||typeof c!="object")){if(c.kind==="response"){let f=l.get(c.requestId);if(!f)return;l.delete(c.requestId),f.cleanupAbort?.();let h=c.payload;h.ok?f.resolve(h.result):f.reject(new _(h.error));return}if(c.kind==="request"){if(c.method!=="export"){let h=c;typeof h.requestId=="string"&&k({kind:"response",requestId:h.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_METHOD",message:`Unknown RPC method: ${String(h.method)}`}}});return}if(!N||!w){k({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:"Plugin is not initialized yet"}}});return}if(!t.onExport){k({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${c.params.format}" is not implemented`}}});return}let f=new AbortController;i.set(c.requestId,f);try{let h=f.signal;if(await new Promise(R=>{let A=()=>{h.removeEventListener("abort",A),R()};h.addEventListener("abort",A,{once:!0}),v.then(A)}),h.aborted)throw new DOMException("Export cancelled","AbortError");let I=await t.onExport(c.params.format,c.params.options,w,f.signal);if(f.signal.aborted){k({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let L=I.data instanceof ArrayBuffer?[I.data]:[];k({kind:"response",requestId:c.requestId,payload:{ok:!0,result:I}},L)}catch(h){if(f.signal.aborted||h instanceof DOMException&&h.name==="AbortError"){k({kind:"response",requestId:c.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let I=h instanceof Error?h.message:String(h),L=h instanceof _?{code:h.code,message:h.message,...h.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:I};k({kind:"response",requestId:c.requestId,payload:{ok:!1,error:L}})}finally{i.get(c.requestId)===f&&i.delete(c.requestId)}return}if(c.kind==="notification"){if(c.method==="cancelRequest"){let f=i.get(c.params.requestId);f&&(f.abort(),i.delete(c.params.requestId));return}if(c.method==="init"){if(S)return;S=!0;try{r(c.params.locale),s=c.params,w=y(c.params);let f=await t.onInit(c.params,w);if(o)return;N=!0,m({kind:"notification",method:"ready",params:f});let h=$.splice(0);for(let I of h)E(I)}catch(f){let h=f instanceof Error?f.message:String(f),I=f instanceof Error?f.stack:void 0;m({kind:"notification",method:"fatalError",params:{message:h,stack:I}})}return}N?E(c):$.push(c)}}},D=d=>{n||o||(n=d,n.onmessage=c=>{B(c)},n.start(),m({kind:"notification",method:"booted"}))};if(e?.port)D(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)D(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(D),b=d=>{if(d.source!==window.parent)return;let c=d.data;!c||c.type!=="oaks:bootstrap"||c.protocolVersion!=="1"||!d.ports?.[0]||(b&&(window.removeEventListener("message",b),b=null),D(d.ports[0]))},window.addEventListener("message",b);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return e?.forwardHostShortcuts!==!1&&typeof window<"u"&&typeof window.addEventListener=="function"&&(g=d=>{if(o||!n||d.defaultPrevented)return;let c=d.target;if(c){let R=c.tagName?.toUpperCase();if(R==="INPUT"||R==="TEXTAREA"||R==="SELECT"||c.isContentEditable||c.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let f=d.key==="Escape"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,h=d.key==="/"&&!d.ctrlKey&&!d.metaKey&&!d.altKey,I=(d.key==="k"||d.key==="K")&&(d.metaKey||d.ctrlKey)&&!d.altKey,L=d.altKey&&!d.ctrlKey&&!d.metaKey&&(d.key==="1"||d.key==="2"||d.key==="3"||d.code==="Digit1"||d.code==="Digit2"||d.code==="Digit3");!f&&!h&&!I&&!L||(d.preventDefault(),m({kind:"notification",method:"hostShortcut",params:{key:d.key,...d.code?{code:d.code}:{},...d.ctrlKey?{ctrlKey:!0}:{},...d.metaKey?{metaKey:!0}:{},...d.altKey?{altKey:!0}:{},...d.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",g)),{destroy(){if(!o){if(o=!0,$.length=0,typeof window<"u"&&(b&&(window.removeEventListener("message",b),b=null),g&&(window.removeEventListener("keydown",g),g=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let d=window.__OAKS_PORT_CALLBACKS__.indexOf(D);d!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(d,1)}for(let[,d]of i)d.abort();i.clear();for(let[,d]of l)d.cleanupAbort?.(),d.reject(new _({code:"CANCELLED",message:"Plugin destroyed"}));l.clear();for(let d of u){Q.delete(d);try{URL.revokeObjectURL(d)}catch{}}if(u.clear(),n){try{n.close()}catch{}n=null}t.onDestroy?.()}}}}var rt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},ot={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},st=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function ee(t){return t.replace(/[&<>"']/g,e=>rt[e]??e)}function F(t){return t.replace(st,"").replace(/[&<>"']/g,e=>ot[e]??e)}function fe(t,e){if(e){let r=document.getElementById(e);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=t,r}let n=document.createElement("style");return e&&(n.id=e),n.textContent=t,(document.head??document.documentElement).appendChild(n),n}function Le(t,e={}){let n=new Map,r=new Map,o=0,a=(s,l)=>{let i=l?.maxWidth??e.maxWidth??"",u=l?.maxHeight??e.maxHeight??"";return`${s}@${i}x${u}`};return{peek(s,l){return n.get(a(s,l))},async get(s,l){let i=l?.signal;if(i?.aborted)return null;let u=a(s,l);if(n.has(u))return n.get(u)??null;let b=r.get(u),g=b??{controller:new AbortController,subscribers:new Set},{controller:k,subscribers:m}=g,p=new Promise(S=>{let N=v=>{i?.removeEventListener("abort",$),m.delete(N),S(v)},$=()=>{N(null),m.size||(r.delete(u),k.abort())};m.add(N),i?.addEventListener("abort",$,{once:!0})});if(b)return p;r.set(u,g);let y=o;return(async()=>{let S=null;try{let N=await t.getMediaObjectUrl(s,{maxWidth:l?.maxWidth??e.maxWidth,maxHeight:l?.maxHeight??e.maxHeight,signal:k.signal});y!==o||k.signal.aborted?t.revokeMediaObjectUrl(N):(n.set(u,N),S=N)}catch(N){y===o&&!k.signal.aborted&&!te(N)&&n.set(u,null)}finally{r.get(u)===g&&r.delete(u);for(let N of m)N(S)}})(),p},clear(){o+=1;for(let s of n.values())s&&t.revokeMediaObjectUrl(s);n.clear();for(let{controller:s,subscribers:l}of r.values()){for(let i of l)i(null);s.abort()}r.clear()}}}function te(t){return!!(t instanceof _&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Me(){let t=0,e=null,n=()=>{t+=1,e?.abort(),e=null},r=()=>{e?.abort();let o=++t,a=new AbortController;return e=a,{seq:o,signal:a.signal,isCurrent:()=>o===t&&!a.signal.aborted}};return{begin:r,cancel:n,async run(o){let a=r();try{let s=await o(a);return a.isCurrent()?s:void 0}catch(s){if(!a.isCurrent()||te(s))return;throw s}}}}function Ie(t){return new Promise((e,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?e(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(t)})}function at(t){return new Promise((e,n)=>{let r=new Image;r.onload=()=>{let o=r.naturalWidth||r.width,a=r.naturalHeight||r.height;if(o<=0||a<=0){n(new Error("Image has zero dimensions"));return}let s=document.createElement("canvas");s.width=o,s.height=a;let l=s.getContext("2d");if(!l){n(new Error("Could not obtain 2D canvas context"));return}l.drawImage(r,0,0);try{e(s.toDataURL("image/png"))}catch(i){n(i instanceof Error?i:new Error(String(i)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=t})}async function it(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=$e(t);if(e)return Ie(e);if(typeof Image<"u"&&typeof document<"u")return at(t);let n=await fetch(t);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Ie(await n.blob())}async function lt(t){let e=t.cloneNode(!0),n=new Map,r=s=>{let l=n.get(s);return l||(l=it(s),n.set(s,l)),l},o=Array.from(e.querySelectorAll("image")),a=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...o.map(async s=>{let l=s.getAttribute("href")??s.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(l.startsWith("blob:"))try{let i=await r(l);s.setAttribute("href",i),s.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&s.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",i)}catch{}}),...a.map(async s=>{let l=s.getAttribute("src")??"";if(l.startsWith("blob:"))try{let i=await r(l);s.setAttribute("src",i)}catch{}})]),e}var ct={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-selection":"#0f172a","--oaks-selection-soft":"rgba(15, 23, 42, 0.14)","--oaks-selection-shadow":"drop-shadow(0 0 4px rgba(15, 23, 42, 0.48))","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},dt={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-selection":"#f8fafc","--oaks-selection-soft":"rgba(248, 250, 252, 0.22)","--oaks-selection-shadow":"drop-shadow(0 0 5px rgba(248, 250, 252, 0.55))","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function ut(t){let e=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",r=(t??e)==="dark"?dt:ct,o=!t&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,a=[];for(let[s,l]of Object.entries(r)){let i=o?.getPropertyValue(s).trim();a.push(`${s}: ${i||l};`)}return`:root, svg {
  ${a.join(`
  `)}
}`}async function mt(t,e={}){let r=e.inlineBlobImages??!0?await lt(t):t.cloneNode(!0);for(let a of e.stripSelectors??[])r.querySelectorAll(a).forEach(s=>s.remove());let o=[];if(e.resolveCssVariables&&o.push(ut(e.theme)),e.css&&o.push(e.css),o.length>0){let a=document.createElementNS("http://www.w3.org/2000/svg","style");a.textContent=o.join(`
`),r.insertBefore(a,r.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&r.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&r.setAttribute("height",String(Math.round(e.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Ce(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function ft(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let n=Ce(t.getAttribute("width")),r=Ce(t.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let o=t.getBoundingClientRect();return{width:Math.max(1,Math.round(o.width||800)),height:Math.max(1,Math.round(o.height||600))}}async function pt(t,e={}){let n=ft(t),r=e.width??n.width,o=e.height??n.height,a=e.scale??2;if(!Number.isFinite(r)||!Number.isFinite(o)||r<=0||o<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(a)||a<=0)throw new Error("SVG rasterization scale must be a positive finite number");let s=Math.max(1,Math.round(r)),l=Math.max(1,Math.round(o)),i=Math.max(.25,a),u=e.maxCanvasPixels??64e6;s*i*(l*i)>u&&(i=Math.sqrt(u/(s*l)));let g=await mt(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,resolveCssVariables:e.resolveCssVariables??!0,theme:e.theme,stripSelectors:e.stripSelectors,width:s,height:l}),k=new Blob([g],{type:"image/svg+xml;charset=utf-8"}),m=URL.createObjectURL(k);try{let p=await new Promise((S,N)=>{let $=new Image;$.onload=()=>S($),$.onerror=()=>N(new Error("Failed to load serialized SVG into Image")),$.src=m}),y=document.createElement("canvas");y.width=Math.max(1,Math.round(s*i)),y.height=Math.max(1,Math.round(l*i));let w=y.getContext("2d");if(!w)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(w.fillStyle=e.backgroundColor,w.fillRect(0,0,y.width,y.height)),w.scale(i,i),w.drawImage(p,0,0,s,l),y}finally{URL.revokeObjectURL(m)}}async function Ae(t,e={}){let n=await pt(t,e);return(await new Promise((o,a)=>{n.toBlob(s=>s?o(s):a(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var ht=`:root {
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
`;function pe(t){let e=t==="dark"?"dark":"light";fe(ht,"oaks-theme-tokens"),document.documentElement.dataset.theme=e,document.documentElement.style.colorScheme=e}function ze(t,e){return t.scope?.truncated===!0?!0:t.scope?.truncated===!1?!1:!!(e&&e.isEager===!1&&t.complete===!1)}function De(t){let e=globalThis;return typeof window>"u"||e.__vitest_worker__||e.process?.env?.VITEST?null:Ee(t())}var Re=["bg","cs","de","en","es","fi","fr","hu","it","nl","pl","pt","ru","sv","uk"],gt=new Set(Re);function W(t){let e=t?.trim().split(/[-_.@]/)[0]?.toLowerCase();return e&&gt.has(e)?e:"en"}function he(t,e,n,r){if(t===1)return e;let o=t%10,a=t%100;return o>=2&&o<=4&&(a<12||a>14)?n:r}function ge(t,e,n,r){return t===1?e:t>=2&&t<=4?n:r}function V(t,e,n,r){let o=t%10,a=t%100;return o===1&&a!==11?e:o>=2&&o<=4&&(a<12||a>14)?n:r}var Te={bg:{sourcePartial:"\u0418\u0437\u0445\u043E\u0434\u043D\u0438\u0442\u0435 \u0434\u0430\u043D\u043D\u0438 \u043C\u043E\u0436\u0435 \u0434\u0430 \u0441\u0430 \u043D\u0435\u043F\u044A\u043B\u043D\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0430\u0442 \u0435 \u043B\u0438\u043C\u0438\u0442\u044A\u0442 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u0438. \u0420\u0435\u0437\u0443\u043B\u0442\u0430\u0442\u0438\u0442\u0435 \u0441\u0430 \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u0438.",missingRelatives:"\u041D\u044F\u043A\u043E\u0438 \u0440\u043E\u0434\u043D\u0438\u043D\u0438 \u043D\u0435 \u043C\u043E\u0436\u0430\u0445\u0430 \u0434\u0430 \u0431\u044A\u0434\u0430\u0442 \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438.",promote:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435"},cs:{sourcePartial:"Zdrojov\xE1 data mohou b\xFDt ne\xFApln\xE1.",clipped:"Byl dosa\u017Een limit profil\u016F. V\xFDsledky jsou \u010D\xE1ste\u010Dn\xE9.",missingRelatives:"N\u011Bkter\xE9 p\u0159\xEDbuzn\xE9 se nepoda\u0159ilo na\u010D\xEDst.",promote:"Zobrazit graf pro tuto osobu"},de:{sourcePartial:"Die Quelldaten sind m\xF6glicherweise unvollst\xE4ndig.",clipped:"Profillimit erreicht. Die Ergebnisse sind unvollst\xE4ndig.",missingRelatives:"Einige Verwandte konnten nicht geladen werden.",promote:"Diagramm f\xFCr diese Person anzeigen"},en:{sourcePartial:"Source data may be incomplete.",clipped:"Profile limit reached. Results are partial.",missingRelatives:"Some relatives could not be loaded.",promote:"Show chart for this person"},es:{sourcePartial:"Los datos de origen pueden estar incompletos.",clipped:"Se alcanz\xF3 el l\xEDmite de perfiles. Los resultados son parciales.",missingRelatives:"No se pudieron cargar algunos parientes.",promote:"Mostrar gr\xE1fico de esta persona"},fi:{sourcePartial:"L\xE4hdetiedot saattavat olla puutteellisia.",clipped:"Profiiliraja saavutettu. Tulokset ovat osittaisia.",missingRelatives:"Joitakin sukulaisia ei voitu ladata.",promote:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle"},fr:{sourcePartial:"Les donn\xE9es sources peuvent \xEAtre incompl\xE8tes.",clipped:"Limite de profils atteinte. Les r\xE9sultats sont partiels.",missingRelatives:"Certains proches n'ont pas pu \xEAtre charg\xE9s.",promote:"Afficher le graphique pour cette personne"},hu:{sourcePartial:"A forr\xE1sadatok hi\xE1nyosak lehetnek.",clipped:"A profillimit el\xE9rve. Az eredm\xE9nyek r\xE9szlegesek.",missingRelatives:"N\xE9h\xE1ny rokont nem siker\xFClt bet\xF6lteni.",promote:"Diagram megjelen\xEDt\xE9se ehhez a szem\xE9lyhez"},it:{sourcePartial:"I dati di origine potrebbero essere incompleti.",clipped:"Limite di profili raggiunto. I risultati sono parziali.",missingRelatives:"Alcuni parenti non sono stati caricati.",promote:"Mostra il grafico per questa persona"},nl:{sourcePartial:"De brongegevens zijn mogelijk onvolledig.",clipped:"Profiellimiet bereikt. De resultaten zijn onvolledig.",missingRelatives:"Sommige verwanten konden niet worden geladen.",promote:"Diagram voor deze persoon tonen"},pl:{sourcePartial:"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.",clipped:"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.",missingRelatives:"Brakuje danych o krewnych.",promote:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105"},pt:{sourcePartial:"Os dados de origem podem estar incompletos.",clipped:"Limite de perfis atingido. Os resultados s\xE3o parciais.",missingRelatives:"N\xE3o foi poss\xEDvel carregar alguns parentes.",promote:"Mostrar gr\xE1fico para esta pessoa"},ru:{sourcePartial:"\u0418\u0441\u0445\u043E\u0434\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u043C\u043E\u0433\u0443\u0442 \u0431\u044B\u0442\u044C \u043D\u0435\u043F\u043E\u043B\u043D\u044B\u043C\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0443\u0442 \u043B\u0438\u043C\u0438\u0442 \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u044B\u0435.",missingRelatives:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043D\u0435\u043A\u043E\u0442\u043E\u0440\u044B\u0445 \u0440\u043E\u0434\u0441\u0442\u0432\u0435\u043D\u043D\u0438\u043A\u043E\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430"},sv:{sourcePartial:"K\xE4lldata kan vara ofullst\xE4ndiga.",clipped:"Profilgr\xE4nsen har n\xE5tts. Resultaten \xE4r ofullst\xE4ndiga.",missingRelatives:"Vissa sl\xE4ktingar kunde inte laddas.",promote:"Visa diagram f\xF6r denna person"},uk:{sourcePartial:"\u0412\u0438\u0445\u0456\u0434\u043D\u0456 \u0434\u0430\u043D\u0456 \u043C\u043E\u0436\u0443\u0442\u044C \u0431\u0443\u0442\u0438 \u043D\u0435\u043F\u043E\u0432\u043D\u0438\u043C\u0438.",clipped:"\u0414\u043E\u0441\u044F\u0433\u043D\u0443\u0442\u043E \u043B\u0456\u043C\u0456\u0442 \u043F\u0440\u043E\u0444\u0456\u043B\u0456\u0432. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0438 \u0447\u0430\u0441\u0442\u043A\u043E\u0432\u0456.",missingRelatives:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0435\u044F\u043A\u0438\u0445 \u0440\u043E\u0434\u0438\u0447\u0456\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438"}};function bt(t,e){let n=t.scope;return!n||n.truncated!==!0||n.reason?!1:e?.requestedAncestors!==void 0&&typeof n.ancestorGenerations=="number"&&n.ancestorGenerations>=e.requestedAncestors||e?.requestedDescendants!==void 0&&typeof n.descendantGenerations=="number"&&n.descendantGenerations>=e.requestedDescendants}var K=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(e,n,r){bt(e,r)||(this.sourcePartial||=ze(e,n))}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(e){let n=Te[W(e)];return[this.sourcePartial&&n.sourcePartial,this.clipped&&n.clipped,this.missingRelatives&&n.missingRelatives].filter(Boolean).join(" ")}};function Be(t,e){if(!e)return t;let n=t.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!n)throw new Error("Missing SVG dimensions");let r=Math.max(Number(n[1]),e.length*9+32),o=Number(n[2])+32;return t.replace(n[0],n[0].replace(/width="\d+" height="\d+"/,`width="${r}" height="${o}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${r} ${o}"`)).replace("</svg>",`<rect y="${o-32}" width="${r}" height="32" fill="#f1f5f9"/><text x="12" y="${o-11}" font-family="sans-serif" font-size="13" fill="#334155">${ee(e)}</text></svg>`)}function Oe(t,e){let n=Number(t.getAttribute("width"))*e,r=Number(t.getAttribute("height"))*e;if(!(n>0&&r>0&&n<=16384&&r<=16384&&n*r<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var ne=class{notice=document.createElement("div");promote;section;mount(e){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",e?(this.promote=document.createElement("button"),this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=e,this.section.prepend(this.notice,this.promote)):this.section.prepend(this.notice)}update(e,n,r,o){this.section.lang=e.lang,this.section.setAttribute("aria-label",e.title),this.notice.textContent=n,this.notice.hidden=!n,this.promote&&(this.promote.hidden=!r||r===o,this.promote.textContent=Te[W(e.lang)].promote)}destroy(){this.section?.remove()}};var re=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],oe=["January","February","March","April","May","June","July","August","September","October","November","December"];function x(t){return typeof t=="string"?t.trim():""}function be(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function ke(t){let e=x(t);if(!e||e.startsWith("0000"))return"unknown";let n=/^(\d{3,4})/.exec(e);if(!n)return"unknown";let r=Number.parseInt(n[1],10);return!Number.isFinite(r)||r<=0?"unknown":`${Math.floor(r/10)*10}s`}function _e(t){let e=x(t);return e||"0000-00-00"}function se(t){if(!t)return;let e=Array.isArray(t)?t.map(r=>[String(r.Id??r.Name??""),r]):Object.entries(t);if(e.length===0)return;let n={};for(let[r,o]of e){if(!o||typeof o!="object")continue;let a=ae(o,!1),s=a.Id>0?String(a.Id):r;s&&(n[s]=a)}return Object.keys(n).length>0?n:void 0}function ae(t,e=!0){let n=be(t.Id),r=x(t.Name)||(n>0?String(n):""),o=x(t.FirstName),a=x(t.MiddleName),s=x(t.RealName)||o,l=x(t.LastNameAtBirth),i=x(t.LastNameCurrent)||l,u=x(t.LongName),b=x(t.LongNamePrivate),g=x(t.ShortName),k=x(t.BirthName),m=x(t.BirthNamePrivate),y=[s||o,i||l].filter(Boolean).join(" ").trim(),w=[x(t.Prefix),o||s,a,l&&i&&l!==i?`(${l}) ${i}`:i||l,x(t.Suffix)].filter(Boolean).join(" ").trim(),S=[o||s,a,l].filter(Boolean).join(" ").trim(),N=u||w||b||y||r||"Unknown",$=b||N,v=g||y||$||N||r||"Unknown",P=k||S||v,E=m||P,B=_e(t.BirthDate),D=_e(t.DeathDate),d=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},c={BirthDate:d.BirthDate??(B!=="0000-00-00"?"certain":""),DeathDate:d.DeathDate??(D!=="0000-00-00"?"certain":""),...d},f=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,h=typeof t.IsLiving=="number"?t.IsLiving:D!=="0000-00-00"?0:1,I=x(t.marriage_date)||void 0,L=x(t.marriage_location)||void 0,R=x(t.marriage_end_date)||void 0,{Parents:A,Spouses:U,Children:M,Siblings:z,...j}=t,O={...j,Id:n,Name:r,ShortName:v,BirthName:P,BirthNamePrivate:E,LongName:N,LongNamePrivate:$,RealName:s,FirstName:o,MiddleName:a,LastNameAtBirth:l,LastNameCurrent:i,Gender:x(t.Gender),BirthDate:B,DeathDate:D,BirthDateDecade:x(t.BirthDateDecade)||ke(B),DeathDateDecade:x(t.DeathDateDecade)||ke(D),BirthLocation:x(t.BirthLocation),DeathLocation:x(t.DeathLocation),Father:be(t.Father),Mother:be(t.Mother),IsLiving:h,Privacy:f,DataStatus:c,...I?{marriage_date:I}:{},...L?{marriage_location:L}:{},...R?{marriage_end_date:R}:{}};if(e){let q=se(A),T=se(U),G=se(M),H=se(z);q&&(O.Parents=q),T&&(O.Spouses=T),G&&(O.Children=G),H&&(O.Siblings=H)}return O}function ie(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,DataStatus:{...t.DataStatus,...e.DataStatus,BirthDate:e.BirthDate==="0000-00-00"?t.DataStatus.BirthDate:e.DataStatus.BirthDate,DeathDate:e.DeathDate==="0000-00-00"?t.DataStatus.DeathDate:e.DataStatus.DeathDate},BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function ye(t,e,n={}){if(!t)return n.returnUnknown??"[unknown]";let r=x(t[e]),o=`${e}Decade`,a=x(t[o]),s=n.returnUnknown??"[unknown]";if(!r||r==="0000-00-00")return a&&a!=="unknown"?a:s;let l=r.split("-"),i=Number.parseInt(l[0]??"0",10),u=Number.parseInt(l[1]??"0",10),b=Number.parseInt(l[2]??"0",10);if(!Number.isFinite(i)||i<=0)return a&&a!=="unknown"?a:s;let g=n.formatString??"D MMM YYYY",k=Number.isFinite(u)&&u>=1&&u<=12,m=k&&Number.isFinite(b)&&b>=1&&b<=31,p;if(g==="YYYY")p=String(i);else if(g==="YYYY-MM-DD"){let y=k?String(u).padStart(2,"0"):"00",w=m?String(b).padStart(2,"0"):"00";p=`${String(i).padStart(4,"0")}-${y}-${w}`}else g==="MMMM D, YYYY"?m?p=`${oe[u-1]} ${b}, ${i}`:k?p=`${oe[u-1]} ${i}`:p=String(i):g==="MMM D, YYYY"?m?p=`${re[u-1]} ${b}, ${i}`:k?p=`${re[u-1]} ${i}`:p=String(i):g==="D MMMM YYYY"?m?p=`${b} ${oe[u-1]} ${i}`:k?p=`${oe[u-1]} ${i}`:p=String(i):m?p=`${b} ${re[u-1]} ${i}`:k?p=`${re[u-1]} ${i}`:p=String(i);if(n.withCertainty!==!1){let y=t.DataStatus?.[e],w=kt(y,n.statusFormat??"abbreviations");if(w)return`${w} ${p}`}return p}function kt(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function we(t,e={}){if(!t)return"Unknown";let n=[],r=x(t.Prefix),o=x(t.FirstName)||x(t.RealName),a=x(t.MiddleName),s=e.noNicknames?"":x(t.Nicknames),l=x(t.LastNameAtBirth),i=x(t.LastNameCurrent),u=x(t.Suffix);return r&&n.push(r),o&&n.push(o),a&&n.push(a),s&&n.push(`"${s}"`),l&&i&&l!==i?n.push(`(${l}) ${i}`):(i||l)&&n.push(i||l),u&&n.push(u),n.join(" ").trim()||x(t.LongNamePrivate)||x(t.LongName)||x(t.ShortName)||x(t.Name)||"Unknown"}var J=class extends Error{constructor(e){super(e),this.name="ViewError"}},ce=class{close(){}},Y=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function le(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function C(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var de=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,n={}){this.ctx=e,this.callbacks=n,this.mediaCache=Le(e),this.WikiTreeAPI={Person:Y,getPerson:(r,o,a,s)=>this.getPerson(r,o,a,s),getPeople:(r,o,a,s)=>this.getPeople(r,o,a,s),getAncestors:(r,o,a,s)=>this.getAncestors(r,o,a,s),getRelatives:(r,o,a,s)=>this.getRelatives(r,o,a,s),postToAPI:(r,o)=>this.postToAPI(r,o),cookie:(r,o)=>this.cookie(r,o)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:r=>this.callbacks.onStatus?.("notice",r),showWarning:r=>this.callbacks.onStatus?.("warning",r),showError:r=>this.callbacks.onStatus?.("error",r),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:r=>{this.infoPanelHtml=r,this.callbacks.onInfoPanel?.(r,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:r=>{let o=this.resolveToOaksId(r);o&&(this.ctx.setRootPerson(o),this.callbacks.onNavigatePerson?.(o))},selectPerson:r=>{let o=this.resolveToOaksId(r);o&&(this.ctx.selectPerson(o),this.callbacks.onSelectPerson?.(o))}}}resolveToOaksId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;if(this.peopleByOaksId.has(n))return n;if(/^\d+$/.test(n)){let r=Number.parseInt(n,10),o=this.numericIdToOaksId.get(r);if(o)return o}return n}resolveToNumericId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;let r=this.oaksIdToNumericId.get(n);if(r!==void 0)return r;if(/^\d+$/.test(n)){let o=Number.parseInt(n,10);if(this.peopleByNumericId.has(o))return o}return null}getCachedPerson(e){let n=String(e).trim();if(n){if(this.peopleByOaksId.has(n))return this.peopleByOaksId.get(n);if(/^\d+$/.test(n))return this.peopleByNumericId.get(Number.parseInt(n,10))}}async getPhotoBlobUrl(e,n=128,r=128){let o=typeof e=="object"?e:this.getCachedPerson(e);if(!o)return null;let a=this.mediaIndex.get(o.Name)??(typeof o.Photo=="string"&&o.Photo?o.Photo:void 0);return a?this.mediaCache.get(a,{maxWidth:n,maxHeight:r}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let n={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:ce,ViewError:J,wtDate:ye,wtCompleteName:we},r={};for(let o of Object.keys(n))r[o]=e[o],e[o]=n[o];this.savedGlobals=r,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,n]of Object.entries(this.savedGlobals))n===void 0?delete this.installedTarget[e]:this.installedTarget[e]=n;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e,n,r){C(n);let o=this.oaksIdToNumericId.get(e);if(o!==void 0)return String(o);let a=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n});C(n),r?.observe(a,this.ctx.init?.sourceInfo),this.ingestData(a.data);let s=this.oaksIdToNumericId.get(e);return s!==void 0?String(s):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[r,o]of Object.entries(e.mediaIndex))r&&o&&this.mediaIndex.set(r,o);let n=[];for(let r of e.people??[]){let o=ae(r,!0),a=this.storePerson(o);n.push(a);for(let s of[o.Parents,o.Spouses,o.Children,o.Siblings])if(s)for(let l of Object.values(s))this.storePerson(l)}return n}storePerson(e){let n=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),r=ie(n,e);return r.Id>0&&(this.peopleByNumericId.set(r.Id,r),r.Name&&(this.numericIdToOaksId.set(r.Id,r.Name),this.oaksIdToNumericId.set(r.Name,r.Id))),r.Name&&this.peopleByOaksId.set(r.Name,r),r}async getPerson(e,n,r,o,a){C(a);let s=this.resolveToOaksId(n);if(!s)return null;let l=await this.ctx.getPeople({ids:[s],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:a});C(a),this.ingestData(l.data);let i=this.getCachedPerson(n)??this.getCachedPerson(s);return i?new Y(i):null}async getScopedPeople(e,n,r,o={}){let a=o.scope??new K,[,s,l]=await this.getPeople(e,n,r,{...o,scope:a});return{people:l,byKey:s,scope:a}}async getPeople(e,n,r,o={}){let{signal:a}=o;C(a);let s=le(n);if(s.length===0)return["",{},{}];let l=s.map(v=>({rawKey:v,oaksId:this.resolveToOaksId(v)??v})),i=typeof o.ancestors=="number"&&o.ancestors>0?Math.trunc(o.ancestors):0,u=typeof o.descendants=="number"&&o.descendants>0?Math.trunc(o.descendants):0,b=typeof o.nuclear=="number"&&o.nuclear>0?Math.trunc(o.nuclear):0,g=typeof o.limit=="number"&&o.limit>0?Math.trunc(o.limit):1e3,k=new Map,m=v=>{for(let P of v){let E=P.Id>0?String(P.Id):P.Name;if(!E)continue;let B=k.get(E);k.set(E,ie(B,P))}},p=[];if(i>0)for(let{oaksId:v}of l)p.push(this.ctx.getAncestors({personId:v,generations:i},{signal:a}).then(P=>{C(a),o.scope?.observe(P,this.ctx.init?.sourceInfo,{requestedAncestors:i});let E=this.ingestData(P.data);m(E)}));if(u>0)for(let{oaksId:v}of l)p.push(this.ctx.getDescendants({personId:v,generations:u},{signal:a}).then(P=>{C(a),o.scope?.observe(P,this.ctx.init?.sourceInfo,{requestedDescendants:u});let E=this.ingestData(P.data);m(E)}));if(b>0||i===0&&u===0){let v=[...new Set(l.map(P=>P.oaksId))];p.push(this.ctx.getPeople({ids:v,depth:b,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:a}).then(P=>{C(a),o.scope?.observe(P,this.ctx.init?.sourceInfo);let E=this.ingestData(P.data);m(E)}))}await Promise.all(p),C(a),o.scope&&k.size>g&&(o.scope.clipped=!0);let y=new Set(l.map(v=>v.oaksId)),w=[...k].sort(([,v],[,P])=>Number(y.has(P.Name))-Number(y.has(v.Name))),S={},N=0;for(let[v,P]of w){if(N>=g)break;S[v]=P,N++}let $={};for(let{rawKey:v,oaksId:P}of l){let E=this.getCachedPerson(v)??this.getCachedPerson(P);E&&k.has(E.Id?String(E.Id):E.Name)?$[v]={Id:E.Id,Name:E.Name,status:""}:$[v]={status:"Not found"}}return["",$,S]}async getAncestors(e,n,r=5,o,a){C(a);let s=this.resolveToOaksId(n);if(!s)return[];let l=await this.ctx.getAncestors({personId:s,generations:Math.max(0,Math.trunc(r))},{signal:a});return C(a),this.ingestData(l.data)}async getRelatives(e,n,r,o={}){let{signal:a}=o;C(a);let s=le(n);if(s.length===0)return[];let l=s.map(g=>this.resolveToOaksId(g)??g),i=o.getParents!==void 0||o.getChildren!==void 0||o.getSiblings!==void 0||o.getSpouses!==void 0,u=await this.ctx.getPeople({ids:l,depth:0,includeParents:i?!!o.getParents:!0,includeChildren:i?!!o.getChildren:!0,includeSiblings:i?!!o.getSiblings:!0,includeSpouses:i?!!o.getSpouses:!0},{signal:a});C(a),this.ingestData(u.data);let b=[];for(let g=0;g<s.length;g++){let k=this.getCachedPerson(s[g])??this.getCachedPerson(l[g]);k&&b.push({key:s[g],person:k})}return b}async postToAPI(e,n){C(n);let r=e.appId??"OAKS",o=e.action;switch(o){case"getPerson":case"getProfile":{let a=e.key??le(e.keys)[0];if(a==null)return[{status:"Missing key"}];let s=await this.getPerson(r,a,e.fields,void 0,n);return C(n),s?[{status:"",user_name:s.getName(),person:s._data,profile:s._data}]:[{status:"Not found",user_name:String(a)}]}case"getPeople":{let[a,s,l]=await this.getPeople(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return C(n),[{status:a,resultByKey:s,people:l}]}case"getAncestors":{let a=e.key??le(e.keys)[0];if(a==null)return[{status:"Missing key",ancestors:[]}];let s=await this.getAncestors(r,a,e.depth??5,e.fields,n);return C(n),[{status:"",ancestors:s}]}case"getRelatives":{let a=await this.getRelatives(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:n,getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return C(n),[{status:"",items:a}]}default:throw new J(`WikiTree API action "${o}" is not available in offline OAKS mode.`)}}cookie(e,n){return e===void 0?Object.fromEntries(this.cookieJar.entries()):n===void 0?this.cookieJar.get(e)??null:n===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(n)),String(n))}};function xe(t,e){return new de(t,e)}function Ue(t,e,n){if(t.length===0)return[];let r=[],o=[],a=0,s=e*1.15;for(let l of t){let i=l.person?e*.62:Math.min(e,12)*.62,u=Math.max(24,l.surname.length*i+8);o.length>0&&a+s+u>n?(r.push(o),o=[l],a=u):(a+=(o.length>0?s:0)+u,o.push(l))}return o.length>0&&r.push(o),r}function yt(t,e,n,r,o,a){let s=n==="dark",l=a??(s?"#0f172a":"#ffffff"),i=s?"#1e2948":"#eef2ff",u=s?"#3b1d2e":"#fff1f2",b=s?"#334155":"#cbd5e1",g=s?"#f1f5f9":"#0f172a",k=s?"#94a3b8":"#475569",m=s?"#93c5fd":"#1d4ed8",p=s?"#f9a8d4":"#be185d",y=20,w=54,S=420,N=14,$=y+w+N,v=$+S+N,P=v+S+y,E=M=>Math.max(12,26-M*2.5),B=M=>e?M:M.filter(z=>z.person!==null),D=t.rows.map(M=>{let z=E(M.generation),j=Math.round(z*1.45),O=Ue(B(M.paternal),z,S-24),q=Ue(B(M.maternal),z,S-24),T=Math.max(O.length,q.length,1),G=Math.max(46,T*j+22);return{row:M,fs:z,lineH:j,patLines:O,matLines:q,height:G}}),d=56,c=54,f=d+c+14,h=f+26,I=h+D.reduce((M,z)=>M+z.height+10,0)+y,L=o||r.heading(t.rootName),R=r.summary(t.uniqueSurnames.length,t.knownCount),A=[`<svg xmlns="http://www.w3.org/2000/svg" width="${P}" height="${I}" viewBox="0 0 ${P} ${I}">`,`<rect width="100%" height="100%" fill="${l}"/>`,`<text x="${y}" y="${y+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" font-weight="700" fill="${g}">${F(L)}</text>`,`<text x="${P-y}" y="${y+18}" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" fill="${k}">${F(R)}</text>`,`<rect x="${y}" y="${d}" width="${P-y*2}" height="${c}" rx="8" fill="${s?"#1e293b":"#f8fafc"}" stroke="${b}"/>`,`<text x="${P/2}" y="${d+36}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="28" font-weight="800" fill="${g}">${F(t.rootSlot.surname)}</text>`,`<text x="${$+S/2}" y="${f+16}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${m}">${F(r.paternal.toUpperCase())}</text>`,`<text x="${v+S/2}" y="${f+16}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${p}">${F(r.maternal.toUpperCase())}</text>`],U=h;for(let{row:M,fs:z,lineH:j,patLines:O,matLines:q,height:T}of D){A.push(`<text x="${y+w/2}" y="${U+T/2+4}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="${k}">${F(r.genLabel(M.generation).toUpperCase())}</text>`,`<rect x="${$}" y="${U}" width="${S}" height="${T}" rx="6" fill="${i}" stroke="${b}" stroke-width="0.75"/>`,`<rect x="${v}" y="${U}" width="${S}" height="${T}" rx="6" fill="${u}" stroke="${b}" stroke-width="0.75"/>`);let G=(H,Ne,He)=>{if(H.length===0){A.push(`<text x="${Ne+S/2}" y="${U+T/2+4}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="13" fill="${k}">\u2014</text>`);return}let We=H.length*j,Ve=U+(T-We)/2+z*.88;H.forEach((Je,Ye)=>{let Xe=Ve+Ye*j,Ze=Je.map((Z,Qe)=>{let Pe=Qe>0?`<tspan font-size="${Math.max(11,z-2)}" font-weight="400" fill="${k}" fill-opacity="0.6">  \xB7  </tspan>`:"";if(!Z.person)return`${Pe}<tspan font-size="12" font-weight="400" fill="${k}" fill-opacity="0.6">[?]</tspan>`;let et=Z.isNew?"800":"400",tt=Z.isNew?"1":"0.72";return`${Pe}<tspan font-size="${z}" font-weight="${et}" fill="${He}" fill-opacity="${tt}">${F(Z.surname)}</tspan>`}).join("");A.push(`<text x="${Ne+S/2}" y="${Xe}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif">${Ze}</text>`)})};G(O,$,m),G(q,v,p),U+=T+10}return A.push("</svg>"),A.join("")}async function Fe(t,e,n){let r=e==="print-html"?"light":t.theme,o=typeof n?.backgroundColor=="string"?n.backgroundColor:e==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#ffffff",a=yt(t.model,t.showUnknowns,r,t.messages,typeof n?.title=="string"?n.title:void 0,o),s=Be(a,t.notice),l=(t.rootOaksId||"surnames").replace(/[^a-zA-Z0-9_-]+/g,"_");if(e==="svg")return{mimeType:"image/svg+xml",data:s,filename:`${l}-surnames.svg`};if(e==="png"){let i=new DOMParser().parseFromString(s,"image/svg+xml").documentElement,u=typeof n?.scale=="number"&&Number.isFinite(n.scale)&&n.scale>0?n.scale:2;return Oe(i,u),{mimeType:"image/png",data:await Ae(i,{scale:u,backgroundColor:o,inlineBlobImages:!1}),filename:`${l}-surnames.png`}}if(e==="print-html"){let i=ee(t.messages.heading(t.model.rootName));return{mimeType:"text/html",data:`<!doctype html>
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
</html>`,filename:`${l}-surnames.html`}}throw new Error(`Unsupported export format: ${e}`)}var wt={lang:"en",title:"Ancestor Surnames",paternal:"Paternal",maternal:"Maternal",loading:"Gathering ancestor surnames\u2026",emptyNoRoot:"Select a person to display their ancestor surnames.",emptyError:t=>`Unable to load ancestors for profile ${t}.`,summary:(t,e)=>`${t} unique ${t===1?"surname":"surnames"} \xB7 ${e} known ${e===1?"profile":"profiles"}`,genLabel:t=>t===0?"Root":`Gen ${t}`,uniqueSurnamesLabel:"Unique surnames:",heading:t=>`Ancestor Surnames for ${t}`,focusHint:"Click to select \xB7 double-click to set as root",unknownSurname:"Unknown surname",settingsGenerations:"Ancestor generations",settingsShowUnknowns:"Show unknown [?] placeholders"},xt={lang:"pl",title:"Nazwiska przodk\xF3w",paternal:"Ze strony ojca",maternal:"Ze strony matki",loading:"Zbieranie nazwisk przodk\xF3w\u2026",emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 nazwiska jej przodk\xF3w.",emptyError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 przodk\xF3w dla profilu ${t}.`,summary:(t,e)=>`${t} ${he(t,"unikalne nazwisko","unikalne nazwiska","unikalnych nazwisk")} \xB7 ${e} ${he(e,"znany profil","znane profile","znanych profili")}`,genLabel:t=>t===0?"Osoba g\u0142\xF3wna":`Pok. ${t}`,uniqueSurnamesLabel:"Unikalne nazwiska:",heading:t=>`Nazwiska przodk\xF3w: ${t}`,focusHint:"Kliknij, aby zaznaczy\u0107 \xB7 kliknij dwukrotnie, aby ustawi\u0107 jako osob\u0119 g\u0142\xF3wn\u0105",unknownSurname:"Nieznane nazwisko",settingsGenerations:"Pokolenia przodk\xF3w",settingsShowUnknowns:"Poka\u017C nieznane [?]"},vt={bg:{lang:"bg",title:"\u0424\u0430\u043C\u0438\u043B\u0438\u0438 \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435",paternal:"\u041F\u043E \u0431\u0430\u0449\u0438\u043D\u0430 \u043B\u0438\u043D\u0438\u044F",maternal:"\u041F\u043E \u043C\u0430\u0439\u0447\u0438\u043D\u0430 \u043B\u0438\u043D\u0438\u044F",loading:"\u0421\u044A\u0431\u0438\u0440\u0430\u043D\u0435 \u043D\u0430 \u0444\u0430\u043C\u0438\u043B\u0438\u0438\u0442\u0435 \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435\u2026",emptyNoRoot:"\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u043B\u0438\u0446\u0435, \u0437\u0430 \u0434\u0430 \u0432\u0438\u0434\u0438\u0442\u0435 \u0444\u0430\u043C\u0438\u043B\u0438\u0438\u0442\u0435 \u043D\u0430 \u043D\u0435\u0433\u043E\u0432\u0438\u0442\u0435 \u043F\u0440\u0435\u0434\u0446\u0438.",emptyError:t=>`\u041D\u0435\u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B ${t}.`,summary:(t,e)=>`${t} ${t===1?"\u0443\u043D\u0438\u043A\u0430\u043B\u043D\u0430 \u0444\u0430\u043C\u0438\u043B\u0438\u044F":"\u0443\u043D\u0438\u043A\u0430\u043B\u043D\u0438 \u0444\u0430\u043C\u0438\u043B\u0438\u0438"} \xB7 ${e} ${e===1?"\u0438\u0437\u0432\u0435\u0441\u0442\u0435\u043D \u043F\u0440\u043E\u0444\u0438\u043B":"\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0438 \u043F\u0440\u043E\u0444\u0438\u043B\u0430"}`,genLabel:t=>t===0?"\u041E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435":`\u041F\u043E\u043A. ${t}`,uniqueSurnamesLabel:"\u0423\u043D\u0438\u043A\u0430\u043B\u043D\u0438 \u0444\u0430\u043C\u0438\u043B\u0438\u0438:",heading:t=>`\u0424\u0430\u043C\u0438\u043B\u0438\u0438 \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435 \u0437\u0430 ${t}`,focusHint:"\u0429\u0440\u0430\u043A\u043D\u0435\u0442\u0435 \u0437\u0430 \u0438\u0437\u0431\u043E\u0440 \xB7 \u0434\u0432\u043E\u0439\u043D\u043E \u0449\u0440\u0430\u043A\u0432\u0430\u043D\u0435 \u0437\u0430 \u043E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435",unknownSurname:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0430 \u0444\u0430\u043C\u0438\u043B\u0438\u044F",settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F \u043F\u0440\u0435\u0434\u0446\u0438",settingsShowUnknowns:"\u041F\u043E\u043A\u0430\u0436\u0438 \u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0438 [?]"},cs:{lang:"cs",title:"P\u0159\xEDjmen\xED p\u0159edk\u016F",paternal:"Z otcovy strany",maternal:"Z mat\u010Diny strany",loading:"Na\u010D\xEDt\xE1n\xED p\u0159\xEDjmen\xED p\u0159edk\u016F\u2026",emptyNoRoot:"Vyberte osobu pro zobrazen\xED p\u0159\xEDjmen\xED jej\xEDch p\u0159edk\u016F.",emptyError:t=>`Nepoda\u0159ilo se na\u010D\xEDst p\u0159edky pro profil ${t}.`,summary:(t,e)=>`${t} ${ge(t,"jedine\u010Dn\xE9 p\u0159\xEDjmen\xED","jedine\u010Dn\xE1 p\u0159\xEDjmen\xED","jedine\u010Dn\xFDch p\u0159\xEDjmen\xED")} \xB7 ${e} ${ge(e,"zn\xE1m\xFD profil","zn\xE1m\xE9 profily","zn\xE1m\xFDch profil\u016F")}`,genLabel:t=>t===0?"V\xFDchoz\xED":`Gen. ${t}`,uniqueSurnamesLabel:"Jedine\u010Dn\xE1 p\u0159\xEDjmen\xED:",heading:t=>`P\u0159\xEDjmen\xED p\u0159edk\u016F: ${t}`,focusHint:"Kliknut\xEDm vyberete \xB7 dvojklikem nastav\xEDte jako v\xFDchoz\xED osobu",unknownSurname:"Nezn\xE1m\xE9 p\u0159\xEDjmen\xED",settingsGenerations:"Generace p\u0159edk\u016F",settingsShowUnknowns:"Zobrazit nezn\xE1m\xE9 [?]"},de:{lang:"de",title:"Nachnamen der Vorfahren",paternal:"V\xE4terlicherseits",maternal:"M\xFCtterlicherseits",loading:"Nachnamen der Vorfahren werden gesammelt\u2026",emptyNoRoot:"W\xE4hlen Sie eine Person aus, um die Nachnamen ihrer Vorfahren anzuzeigen.",emptyError:t=>`Vorfahren f\xFCr Profil ${t} konnten nicht geladen werden.`,summary:(t,e)=>`${t} ${t===1?"eindeutiger Nachname":"eindeutige Nachnamen"} \xB7 ${e} ${e===1?"bekanntes Profil":"bekannte Profile"}`,genLabel:t=>t===0?"Ausgang":`Gen. ${t}`,uniqueSurnamesLabel:"Eindeutige Nachnamen:",heading:t=>`Nachnamen der Vorfahren von ${t}`,focusHint:"Klicken zum Ausw\xE4hlen \xB7 Doppelklick als Ausgangsperson",unknownSurname:"Unbekannter Nachname",settingsGenerations:"Vorfahrengenerationen",settingsShowUnknowns:"Unbekannte [?]-Platzhalter anzeigen"},en:wt,es:{lang:"es",title:"Apellidos de antepasados",paternal:"Paterno",maternal:"Materno",loading:"Recopilando apellidos de antepasados\u2026",emptyNoRoot:"Seleccione una persona para mostrar los apellidos de sus antepasados.",emptyError:t=>`No se pudieron cargar los antepasados del perfil ${t}.`,summary:(t,e)=>`${t} ${t===1?"apellido \xFAnico":"apellidos \xFAnicos"} \xB7 ${e} ${e===1?"perfil conocido":"perfiles conocidos"}`,genLabel:t=>t===0?"Ra\xEDz":`Gen. ${t}`,uniqueSurnamesLabel:"Apellidos \xFAnicos:",heading:t=>`Apellidos de antepasados de ${t}`,focusHint:"Clic para seleccionar \xB7 doble clic para fijar como ra\xEDz",unknownSurname:"Apellido desconocido",settingsGenerations:"Generaciones de antepasados",settingsShowUnknowns:"Mostrar marcadores desconocidos [?]"},fi:{lang:"fi",title:"Esivanhempien sukunimet",paternal:"Is\xE4n puolelta",maternal:"\xC4idin puolelta",loading:"Ker\xE4t\xE4\xE4n esivanhempien sukunimi\xE4\u2026",emptyNoRoot:"Valitse henkil\xF6 n\xE4hd\xE4ksesi h\xE4nen esivanhempiensa sukunimet.",emptyError:t=>`Esivanhempien lataaminen ep\xE4onnistui profiilille ${t}.`,summary:(t,e)=>`${t} ${t===1?"eri sukunimi":"eri sukunime\xE4"} \xB7 ${e} ${e===1?"tunnettu profiili":"tunnettua profiilia"}`,genLabel:t=>t===0?"P\xE4\xE4henkil\xF6":`Sukup. ${t}`,uniqueSurnamesLabel:"Eri sukunimet:",heading:t=>`Esivanhempien sukunimet: ${t}`,focusHint:"Valitse napsauttamalla \xB7 aseta p\xE4\xE4henkil\xF6ksi kaksoisnapsauttamalla",unknownSurname:"Tuntematon sukunimi",settingsGenerations:"Esivanhempien sukupolvet",settingsShowUnknowns:"N\xE4yt\xE4 tuntemattomat [?]"},fr:{lang:"fr",title:"Patronymes des anc\xEAtres",paternal:"Paternel",maternal:"Maternel",loading:"Collecte des patronymes des anc\xEAtres\u2026",emptyNoRoot:"S\xE9lectionnez une personne pour afficher les patronymes de ses anc\xEAtres.",emptyError:t=>`Impossible de charger les anc\xEAtres pour le profil ${t}.`,summary:(t,e)=>`${t} ${t===1?"patronyme unique":"patronymes uniques"} \xB7 ${e} ${e===1?"profil connu":"profils connus"}`,genLabel:t=>t===0?"Racine":`G\xE9n. ${t}`,uniqueSurnamesLabel:"Patronymes uniques :",heading:t=>`Patronymes des anc\xEAtres de ${t}`,focusHint:"Cliquer pour s\xE9lectionner \xB7 double-cliquer pour d\xE9finir comme racine",unknownSurname:"Patronyme inconnu",settingsGenerations:"G\xE9n\xE9rations d'anc\xEAtres",settingsShowUnknowns:"Afficher les inconnus [?]"},hu:{lang:"hu",title:"\u0150s\xF6k vezet\xE9knevei",paternal:"Apai \xE1g",maternal:"Anyai \xE1g",loading:"\u0150s\xF6k vezet\xE9kneveinek gy\u0171jt\xE9se\u2026",emptyNoRoot:"V\xE1lasszon ki egy szem\xE9lyt az \u0151sei vezet\xE9kneveinek megjelen\xEDt\xE9s\xE9hez.",emptyError:t=>`Nem siker\xFClt bet\xF6lteni az \u0151s\xF6ket a(z) ${t} profilhoz.`,summary:(t,e)=>`${t} egyedi vezet\xE9kn\xE9v \xB7 ${e} ismert profil`,genLabel:t=>t===0?"Kiindul\xF3":`Gen. ${t}`,uniqueSurnamesLabel:"Egyedi vezet\xE9knevek:",heading:t=>`\u0150s\xF6k vezet\xE9knevei: ${t}`,focusHint:"Kattint\xE1s a kijel\xF6l\xE9shez \xB7 dupla kattint\xE1s a kiindul\xF3 szem\xE9lyhez",unknownSurname:"Ismeretlen vezet\xE9kn\xE9v",settingsGenerations:"\u0150s\xF6k gener\xE1ci\xF3i",settingsShowUnknowns:"Ismeretlen [?] hely\u0151rz\u0151k megjelen\xEDt\xE9se"},it:{lang:"it",title:"Cognomi degli antenati",paternal:"Paterno",maternal:"Materno",loading:"Raccolta dei cognomi degli antenati\u2026",emptyNoRoot:"Seleziona una persona per visualizzare i cognomi dei suoi antenati.",emptyError:t=>`Impossibile caricare gli antenati per il profilo ${t}.`,summary:(t,e)=>`${t} ${t===1?"cognome unico":"cognomi unici"} \xB7 ${e} ${e===1?"profilo noto":"profili noti"}`,genLabel:t=>t===0?"Radice":`Gen. ${t}`,uniqueSurnamesLabel:"Cognomi unici:",heading:t=>`Cognomi degli antenati di ${t}`,focusHint:"Fai clic per selezionare \xB7 doppio clic per impostare come radice",unknownSurname:"Cognome sconosciuto",settingsGenerations:"Generazioni di antenati",settingsShowUnknowns:"Mostra segnaposto sconosciuti [?]"},nl:{lang:"nl",title:"Achternamen van voorouders",paternal:"Vaderszijde",maternal:"Moederszijde",loading:"Achternamen van voorouders verzamelen\u2026",emptyNoRoot:"Selecteer een persoon om de achternamen van de voorouders te tonen.",emptyError:t=>`Kan voorouders voor profiel ${t} niet laden.`,summary:(t,e)=>`${t} unieke ${t===1?"achternaam":"achternamen"} \xB7 ${e} bekende ${e===1?"profiel":"profielen"}`,genLabel:t=>t===0?"Hoofdpersoon":`Gen. ${t}`,uniqueSurnamesLabel:"Unieke achternamen:",heading:t=>`Achternamen van voorouders van ${t}`,focusHint:"Klik om te selecteren \xB7 dubbelklik als hoofdpersoon",unknownSurname:"Onbekende achternaam",settingsGenerations:"Vooroudergeneraties",settingsShowUnknowns:"Onbekende [?]-aanduidingen tonen"},pl:xt,pt:{lang:"pt",title:"Sobrenomes dos antepassados",paternal:"Paterno",maternal:"Materno",loading:"Reunindo sobrenomes dos antepassados\u2026",emptyNoRoot:"Selecione uma pessoa para exibir os sobrenomes de seus antepassados.",emptyError:t=>`N\xE3o foi poss\xEDvel carregar os antepassados do perfil ${t}.`,summary:(t,e)=>`${t} ${t===1?"sobrenome \xFAnico":"sobrenomes \xFAnicos"} \xB7 ${e} ${e===1?"perfil conhecido":"perfis conhecidos"}`,genLabel:t=>t===0?"Raiz":`Ger. ${t}`,uniqueSurnamesLabel:"Sobrenomes \xFAnicos:",heading:t=>`Sobrenomes dos antepassados de ${t}`,focusHint:"Clique para selecionar \xB7 clique duplo para definir como raiz",unknownSurname:"Sobrenome desconhecido",settingsGenerations:"Gera\xE7\xF5es de antepassados",settingsShowUnknowns:"Mostrar marcadores desconhecidos [?]"},ru:{lang:"ru",title:"\u0424\u0430\u043C\u0438\u043B\u0438\u0438 \u043F\u0440\u0435\u0434\u043A\u043E\u0432",paternal:"\u041F\u043E \u043E\u0442\u0446\u043E\u0432\u0441\u043A\u043E\u0439 \u043B\u0438\u043D\u0438\u0438",maternal:"\u041F\u043E \u043C\u0430\u0442\u0435\u0440\u0438\u043D\u0441\u043A\u043E\u0439 \u043B\u0438\u043D\u0438\u0438",loading:"\u0421\u0431\u043E\u0440 \u0444\u0430\u043C\u0438\u043B\u0438\u0439 \u043F\u0440\u0435\u0434\u043A\u043E\u0432\u2026",emptyNoRoot:"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u044C \u0444\u0430\u043C\u0438\u043B\u0438\u0438 \u0435\u0433\u043E \u043F\u0440\u0435\u0434\u043A\u043E\u0432.",emptyError:t=>`\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043F\u0440\u0435\u0434\u043A\u043E\u0432 \u0434\u043B\u044F \u043F\u0440\u043E\u0444\u0438\u043B\u044F ${t}.`,summary:(t,e)=>`${t} ${V(t,"\u0443\u043D\u0438\u043A\u0430\u043B\u044C\u043D\u0430\u044F \u0444\u0430\u043C\u0438\u043B\u0438\u044F","\u0443\u043D\u0438\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0444\u0430\u043C\u0438\u043B\u0438\u0438","\u0443\u043D\u0438\u043A\u0430\u043B\u044C\u043D\u044B\u0445 \u0444\u0430\u043C\u0438\u043B\u0438\u0439")} \xB7 ${e} ${V(e,"\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0439 \u043F\u0440\u043E\u0444\u0438\u043B\u044C","\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0445 \u043F\u0440\u043E\u0444\u0438\u043B\u044F","\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0445 \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439")}`,genLabel:t=>t===0?"\u0418\u0441\u0445\u043E\u0434\u043D\u043E\u0435":`\u041F\u043E\u043A. ${t}`,uniqueSurnamesLabel:"\u0423\u043D\u0438\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0444\u0430\u043C\u0438\u043B\u0438\u0438:",heading:t=>`\u0424\u0430\u043C\u0438\u043B\u0438\u0438 \u043F\u0440\u0435\u0434\u043A\u043E\u0432: ${t}`,focusHint:"\u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u0434\u043B\u044F \u0432\u044B\u0431\u043E\u0440\u0430 \xB7 \u0434\u0432\u043E\u0439\u043D\u043E\u0439 \u0449\u0435\u043B\u0447\u043E\u043A \u2014 \u0441\u0434\u0435\u043B\u0430\u0442\u044C \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u043C \u043B\u0438\u0446\u043E\u043C",unknownSurname:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0430\u044F \u0444\u0430\u043C\u0438\u043B\u0438\u044F",settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F \u043F\u0440\u0435\u0434\u043A\u043E\u0432",settingsShowUnknowns:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0445 [?]"},sv:{lang:"sv",title:"Anors efternamn",paternal:"P\xE5 f\xE4dernet",maternal:"P\xE5 m\xF6dernet",loading:"Samlar in anors efternamn\u2026",emptyNoRoot:"V\xE4lj en person f\xF6r att visa anornas efternamn.",emptyError:t=>`Kunde inte l\xE4sa in anor f\xF6r profil ${t}.`,summary:(t,e)=>`${t} ${t===1?"unikt efternamn":"unika efternamn"} \xB7 ${e} ${e===1?"k\xE4nd profil":"k\xE4nda profiler"}`,genLabel:t=>t===0?"Huvudperson":`Gen. ${t}`,uniqueSurnamesLabel:"Unika efternamn:",heading:t=>`Anors efternamn f\xF6r ${t}`,focusHint:"Klicka f\xF6r att v\xE4lja \xB7 dubbelklicka f\xF6r att ange som huvudperson",unknownSurname:"Ok\xE4nt efternamn",settingsGenerations:"Anors generationer",settingsShowUnknowns:"Visa ok\xE4nda [?]-platsh\xE5llare"},uk:{lang:"uk",title:"\u041F\u0440\u0456\u0437\u0432\u0438\u0449\u0430 \u043F\u0440\u0435\u0434\u043A\u0456\u0432",paternal:"\u0417\u0430 \u0431\u0430\u0442\u044C\u043A\u0456\u0432\u0441\u044C\u043A\u043E\u044E \u043B\u0456\u043D\u0456\u0454\u044E",maternal:"\u0417\u0430 \u043C\u0430\u0442\u0435\u0440\u0438\u043D\u0441\u044C\u043A\u043E\u044E \u043B\u0456\u043D\u0456\u0454\u044E",loading:"\u0417\u0431\u0456\u0440 \u043F\u0440\u0456\u0437\u0432\u0438\u0449 \u043F\u0440\u0435\u0434\u043A\u0456\u0432\u2026",emptyNoRoot:"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043E\u0441\u043E\u0431\u0443, \u0449\u043E\u0431 \u0432\u0456\u0434\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u0438 \u043F\u0440\u0456\u0437\u0432\u0438\u0449\u0430 \u0457\u0457 \u043F\u0440\u0435\u0434\u043A\u0456\u0432.",emptyError:t=>`\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u043F\u0440\u0435\u0434\u043A\u0456\u0432 \u0434\u043B\u044F \u043F\u0440\u043E\u0444\u0456\u043B\u044E ${t}.`,summary:(t,e)=>`${t} ${V(t,"\u0443\u043D\u0456\u043A\u0430\u043B\u044C\u043D\u0435 \u043F\u0440\u0456\u0437\u0432\u0438\u0449\u0435","\u0443\u043D\u0456\u043A\u0430\u043B\u044C\u043D\u0456 \u043F\u0440\u0456\u0437\u0432\u0438\u0449\u0430","\u0443\u043D\u0456\u043A\u0430\u043B\u044C\u043D\u0438\u0445 \u043F\u0440\u0456\u0437\u0432\u0438\u0449")} \xB7 ${e} ${V(e,"\u0432\u0456\u0434\u043E\u043C\u0438\u0439 \u043F\u0440\u043E\u0444\u0456\u043B\u044C","\u0432\u0456\u0434\u043E\u043C\u0456 \u043F\u0440\u043E\u0444\u0456\u043B\u0456","\u0432\u0456\u0434\u043E\u043C\u0438\u0445 \u043F\u0440\u043E\u0444\u0456\u043B\u0456\u0432")}`,genLabel:t=>t===0?"\u0413\u043E\u043B\u043E\u0432\u043D\u0430":`\u041F\u043E\u043A. ${t}`,uniqueSurnamesLabel:"\u0423\u043D\u0456\u043A\u0430\u043B\u044C\u043D\u0456 \u043F\u0440\u0456\u0437\u0432\u0438\u0449\u0430:",heading:t=>`\u041F\u0440\u0456\u0437\u0432\u0438\u0449\u0430 \u043F\u0440\u0435\u0434\u043A\u0456\u0432: ${t}`,focusHint:"\u041D\u0430\u0442\u0438\u0441\u043D\u0456\u0442\u044C \u0434\u043B\u044F \u0432\u0438\u0431\u043E\u0440\u0443 \xB7 \u043F\u043E\u0434\u0432\u0456\u0439\u043D\u0435 \u043D\u0430\u0442\u0438\u0441\u043A\u0430\u043D\u043D\u044F \u2014 \u0437\u0440\u043E\u0431\u0438\u0442\u0438 \u0433\u043E\u043B\u043E\u0432\u043D\u043E\u044E \u043E\u0441\u043E\u0431\u043E\u044E",unknownSurname:"\u041D\u0435\u0432\u0456\u0434\u043E\u043C\u0435 \u043F\u0440\u0456\u0437\u0432\u0438\u0449\u0435",settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F \u043F\u0440\u0435\u0434\u043A\u0456\u0432",settingsShowUnknowns:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u043D\u0435\u0432\u0456\u0434\u043E\u043C\u0438\u0445 [?]"}};function X(t){return vt[W(t)]}var je=2,qe=8,ve=6;function ue(t){let e=X(t);return{sections:[{id:"surnames",title:e.title,fields:[{key:"generations",type:"number",label:e.settingsGenerations,default:ve,min:je,max:qe,step:1},{key:"showUnknowns",type:"boolean",label:e.settingsShowUnknowns,default:!0}]}]}}function Se(t){let e=Number(t?.generations??ve);return{generations:Number.isInteger(e)&&e>=je&&e<=qe?e:ve,showUnknowns:t?.showUnknowns!==!1}}var Ge=`/* WikiTree Surnames List \u2014 OAKS v1 Plugin Styles */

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
`;function Nt(t){return t?t.LastNameAtBirth.trim()||t.LastNameCurrent.trim():""}function Ke(t,e,n){let r=t.get(e)??null,o=new Map,a=(m,p)=>{if(!m)return{person:null,surname:"[?]",normalizedKey:"",oaksId:null,displayName:"",isNew:!1,generation:p};s.add(m.Id);let y=Nt(m),w=y.toLocaleLowerCase(),S=o.get(w),N=!S&&!!w;return w&&(S?S.count+=1:o.set(w,{surname:y,count:1,firstGen:p})),{person:m,surname:y||"[?]",normalizedKey:w,oaksId:m.Name||String(m.Id),displayName:m.ShortName||m.LongNamePrivate||m.Name,isNew:N,generation:p}},s=new Set,l=a(r,0),i=(m,p)=>{if(!m)return null;let y=m[p];return y>0?t.get(y)??null:null},u=[],b=[i(r,"Father")],g=[i(r,"Mother")];for(let m=1;m<=n;m++){let p=b.some(Boolean)||g.some(Boolean);if(!p)break;let y=[],w=[];for(let $ of b)y.push(a($,m)),w.push(i($,"Father"),i($,"Mother"));let S=[],N=[];for(let $ of g)S.push(a($,m)),N.push(i($,"Father"),i($,"Mother"));u.push({generation:m,paternal:y,maternal:S,hasAnyKnown:p}),b=w,g=N}let k=[...o.entries()].map(([m,p])=>({normalizedKey:m,...p})).sort((m,p)=>m.firstGen-p.firstGen||m.surname.localeCompare(p.surname));return{rootName:r?.ShortName||r?.LongNamePrivate||r?.Name||String(e),rootSlot:l,rows:u,uniqueSurnames:k,knownCount:s.size}}var Pt="SurnamesList",$t=["Id","Name","FirstName","RealName","LastNameAtBirth","LastNameCurrent","Gender","Father","Mother"],me=class{ctx;bridge;scope=new K;chrome=new ne;style;get notice(){return this.scope.notice(this.messages.lang)}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=Me();bodyEl;emptyEl;settings;theme;messages;currentRootOaksId;selectedOaksId;people=new Map;rootNumericId=null;model=null;destroyed=!1;constructor(e,n){this.ctx=n,this.settings=Se(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=X(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=xe(n)}mount(){this.style=fe(Ge,"surnames-list-oaks-styles"),pe(this.theme),this.buildShell(),this.chrome.mount(()=>{this.selectedOaksId&&this.ctx.setRootPerson(this.selectedOaksId)}),this.refreshChrome(),this.loadData()}async setRoot(e){this.currentRootOaksId=e,await this.loadData()}setSelected(e){this.selectedOaksId=e,this.refreshChrome(),this.syncSelected()}async updateSettings(e){let n=this.settings.generations;this.settings=Se(e),n!==this.settings.generations?await this.loadData():this.model&&this.renderModel()}setTheme(e){this.theme=e==="dark"?"dark":"light",pe(this.theme)}setLocale(e){this.messages=X(e),this.refreshChrome(),this.ctx.setSettingsSchema(ue(e)),this.model?this.renderModel():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,n){if(!this.model)throw new Error("No surname data available to export.");return Fe({model:this.model,rootOaksId:this.currentRootOaksId,notice:this.notice,showUnknowns:this.settings.showUnknowns,theme:this.theme,messages:this.messages},e,n)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.style?.remove(),this.chrome.destroy()}buildShell(){let e=document.getElementById("app"),n=document.createElement("section");n.className="sn-root",n.setAttribute("aria-label",this.messages.title),this.bodyEl=document.createElement("div"),this.bodyEl.className="sn-body",this.emptyEl=document.createElement("div"),this.emptyEl.className="sn-empty",this.emptyEl.hidden=!0,n.append(this.bodyEl,this.emptyEl),e.replaceChildren(n)}showEmpty(e){this.bodyEl.replaceChildren(),this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:e,signal:n}=this.renderCtrl.begin(),r=new K;if(this.scope=r,this.bridge.clearCache(),this.people.clear(),this.model=null,this.rootNumericId=null,this.refreshChrome(),!this.currentRootOaksId){this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let o=await this.bridge.resolveNumericRootId(this.currentRootOaksId,n,r);if(!e()||this.destroyed)return;let{people:a}=await this.bridge.getScopedPeople(Pt,[o],$t,{signal:n,scope:r,ancestors:this.settings.generations,limit:1e3});if(!e()||this.destroyed)return;let s=new Map;for(let i of Object.values(a))i.Id>0&&s.set(i.Id,i);if(s.size===0)throw new Error("No profiles returned");let l=Number(o);if(!s.has(l))throw new Error("Missing requested root");this.rootNumericId=l,this.people=s,this.model=Ke(this.people,this.rootNumericId,this.settings.generations),this.refreshChrome(),this.hideEmpty(),this.renderModel()}catch(o){if(te(o)||!e()||this.destroyed)return;this.people.clear(),this.rootNumericId=null,this.model=null,this.showEmpty(this.messages.emptyError(this.currentRootOaksId))}}highlightSurname(e){let n=this.bodyEl.querySelectorAll("[data-surname-key]");for(let r of n)r.classList.toggle("is-surname-match",!!(e&&r.dataset.surnameKey===e))}createSlotButton(e){if(!e.person){let a=document.createElement("span");return a.className="sn-item is-unknown",a.textContent="[?]",a}let n=document.createElement("button");n.type="button";let r=`gen-${Math.min(6,e.generation)}`,o=!!(this.selectedOaksId&&e.oaksId===this.selectedOaksId);return n.className=`sn-item ${r} ${e.isNew?"is-new":"is-repeat"}${o?" is-selected":""}`,n.textContent=e.surname,e.normalizedKey||n.setAttribute("aria-label",this.messages.unknownSurname),n.addEventListener("keydown",a=>{a.key==="Enter"&&(a.preventDefault(),!a.repeat&&e.oaksId&&e.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(e.oaksId))}),n.title=`${e.displayName} (${this.messages.genLabel(e.generation)})`,n.dataset.surnameKey=e.normalizedKey,e.oaksId&&(n.dataset.oaksId=e.oaksId),n.addEventListener("focus",()=>this.highlightSurname(e.normalizedKey)),n.addEventListener("blur",()=>this.highlightSurname(null)),n.addEventListener("mouseenter",()=>this.highlightSurname(e.normalizedKey)),n.addEventListener("mouseleave",()=>this.highlightSurname(null)),n.addEventListener("click",()=>{e.oaksId&&(this.selectedOaksId=e.oaksId,this.refreshChrome(),this.syncSelected(),this.ctx.selectPerson(e.oaksId))}),n.addEventListener("dblclick",()=>{e.oaksId&&e.oaksId!==this.currentRootOaksId&&this.ctx.setRootPerson(e.oaksId)}),n}renderModel(){if(!this.model)return;let e=this.model;this.bodyEl.replaceChildren();let n=document.createElement("div");n.className="sn-root-banner";let r=document.createElement("span");r.className="sn-root-name",r.textContent=this.messages.heading(e.rootName);let o=document.createElement("p");if(o.className="sn-summary",o.setAttribute("role","status"),o.textContent=this.messages.summary(e.uniqueSurnames.length,e.knownCount),n.append(r,this.createSlotButton(e.rootSlot),o),this.bodyEl.append(n),e.rows.length>0){let s=document.createElement("div");s.className="sn-col-headers";let l=document.createElement("div"),i=document.createElement("div");i.className="sn-col-title is-pat",i.textContent=this.messages.paternal;let u=document.createElement("div");u.className="sn-col-title is-mat",u.textContent=this.messages.maternal,s.append(l,i,u),this.bodyEl.append(s)}for(let s of e.rows){let l=document.createElement("div");l.className="sn-gen-row";let i=document.createElement("div");i.className="sn-gen-badge",i.textContent=this.messages.genLabel(s.generation);let u=document.createElement("div");u.className="sn-col is-pat";for(let g of s.paternal)!this.settings.showUnknowns&&!g.person||u.append(this.createSlotButton(g));let b=document.createElement("div");b.className="sn-col is-mat";for(let g of s.maternal)!this.settings.showUnknowns&&!g.person||b.append(this.createSlotButton(g));l.append(i,u,b),this.bodyEl.append(l)}if(e.uniqueSurnames.length>0){let s=document.createElement("div");s.className="sn-ribbon";let l=document.createElement("span");l.className="sn-ribbon-label",l.textContent=this.messages.uniqueSurnamesLabel,s.append(l);for(let i of e.uniqueSurnames){let u=document.createElement("button");u.type="button",u.className="sn-chip",u.dataset.surnameKey=i.normalizedKey,u.textContent=i.count>1?`${i.surname} \xD7${i.count}`:i.surname,u.addEventListener("focus",()=>this.highlightSurname(i.normalizedKey)),u.addEventListener("blur",()=>this.highlightSurname(null)),u.addEventListener("mouseenter",()=>this.highlightSurname(i.normalizedKey)),u.addEventListener("mouseleave",()=>this.highlightSurname(null)),s.append(u)}this.bodyEl.append(s)}let a=document.createElement("p");a.className="sn-hint",a.textContent=this.messages.focusHint,this.bodyEl.append(a)}syncSelected(){for(let e of this.bodyEl.querySelectorAll(".sn-item[data-oaks-id]"))e.classList.toggle("is-selected",!!(this.selectedOaksId&&e.dataset.oaksId===this.selectedOaksId))}};function Et(){let t=null;return{onInit(e,n){return t=new me(e,n),t.mount(),{settingsSchema:ue(e.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(e){t?.setRoot(e)},onSelectedPersonChange(e){t?.setSelected(e)},onSettingsChange(e){t?.updateSettings(e)},onThemeChange(e){t?.setTheme(e)},onLocaleChange(e){t?.setLocale(e)},async onExport(e,n){if(!t)throw new Error("Plugin not initialized");return t.handleExport(e,n)},onDestroy(){t?.destroy(),t=null}}}De(Et);})();
/*!
 * surnames-list-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/surnames/surnames.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
