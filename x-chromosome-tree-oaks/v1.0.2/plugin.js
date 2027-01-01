"use strict";(()=>{var X=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},H=new Map;function Ee(t){return H.get(t)}function Ne(t,e){let o=null,n=c=>{e?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=c)},r=!1,i=0,s=null,l=new Map,a=new Map,u=new Set,p=null,f=null,k=(c,d)=>{!o||r||(d&&d.length>0?o.postMessage(c,d):o.postMessage(c))},g=c=>k(c),b=(c,d,m)=>{if(r||!o)return Promise.reject(new X({code:"CANCELLED",message:"Plugin session is not active"}));if(m?.aborted)return Promise.reject(new X({code:"CANCELLED",message:"Request aborted"}));let h=`p_${++i}`;return new Promise((v,S)=>{let M;if(m){let L=()=>{l.get(h)&&(l.delete(h),g({kind:"notification",method:"cancelRequest",params:{requestId:h}}),S(new X({code:"CANCELLED",message:"Request cancelled"})))};m.addEventListener("abort",L,{once:!0}),M=()=>m.removeEventListener("abort",L)}l.set(h,{resolve:v,reject:S,cleanupAbort:M}),k({kind:"request",requestId:h,method:c,params:d})})},N=c=>({get init(){return s??c},getPeople:(d,m)=>b("getPeople",d,m?.signal),getAncestors:(d,m)=>b("getAncestors",d,m?.signal),getDescendants:(d,m)=>b("getDescendants",d,m?.signal),getAll:d=>b("getAll",{},d?.signal),getMedia:(d,m)=>b("getMedia",d,m?.signal),async getMediaObjectUrl(d,m){let h=await b("getMedia",{mediaId:d,maxWidth:m?.maxWidth,maxHeight:m?.maxHeight},m?.signal),v=new Blob([h.data],{type:h.mimeType||"application/octet-stream"}),S=URL.createObjectURL(v);return u.add(S),H.set(S,v),S},revokeMediaObjectUrl(d){if(u.delete(d)){H.delete(d);try{URL.revokeObjectURL(d)}catch{}}},openPersonLink:(d,m,h)=>b("openPersonLink",{personId:d,url:m},h?.signal),selectPerson:d=>g({kind:"notification",method:"selectPerson",params:{personId:d}}),setRootPerson:d=>g({kind:"notification",method:"requestRootPerson",params:{personId:d}}),setPluginState:d=>g({kind:"notification",method:"updatePluginState",params:{pluginState:d}}),setSettingsSchema:d=>g({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:d}}),reportFatalError:(d,m)=>g({kind:"notification",method:"fatalError",params:{message:d,stack:m}})}),y=null,I=!1,A=!1,z=[],w=Promise.resolve(),x=async c=>{if(!r)try{switch(c.method){case"setRootPerson":{s&&(s={...s,rootPersonId:c.params.personId}),y&&t.onRootPersonChange&&await t.onRootPersonChange(c.params.personId,y);break}case"setSelectedPerson":{s&&(s={...s,selectedPersonId:c.params.personId}),y&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(c.params.personId,y);break}case"setSettings":{s&&(s={...s,settings:c.params.settings}),y&&t.onSettingsChange&&await t.onSettingsChange(c.params.settings,y);break}case"setLocale":{n(c.params.locale),s&&(s={...s,locale:c.params.locale}),y&&t.onLocaleChange&&await t.onLocaleChange(c.params.locale,y);break}case"setTheme":{s&&(s={...s,theme:c.params.theme}),y&&t.onThemeChange&&await t.onThemeChange(c.params.theme,y);break}}}catch(d){let m=d instanceof Error?d.message:String(d),h=d instanceof Error?d.stack:void 0;g({kind:"notification",method:"fatalError",params:{message:m,stack:h}})}},E=c=>{w=w.then(()=>x(c))},$=async c=>{if(r)return;let d=c.data;if(!(!d||typeof d!="object")){if(d.kind==="response"){let m=l.get(d.requestId);if(!m)return;l.delete(d.requestId),m.cleanupAbort?.();let h=d.payload;h.ok?m.resolve(h.result):m.reject(new X(h.error));return}if(d.kind==="request"){if(d.method!=="export"){let h=d;typeof h.requestId=="string"&&k({kind:"response",requestId:h.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_METHOD",message:`Unknown RPC method: ${String(h.method)}`}}});return}if(!A||!y){k({kind:"response",requestId:d.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:"Plugin is not initialized yet"}}});return}if(!t.onExport){k({kind:"response",requestId:d.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${d.params.format}" is not implemented`}}});return}let m=new AbortController;a.set(d.requestId,m);try{let h=m.signal;if(await new Promise(M=>{let L=()=>{h.removeEventListener("abort",L),M()};h.addEventListener("abort",L,{once:!0}),w.then(L)}),h.aborted)throw new DOMException("Export cancelled","AbortError");let v=await t.onExport(d.params.format,d.params.options,y,m.signal);if(m.signal.aborted){k({kind:"response",requestId:d.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let S=v.data instanceof ArrayBuffer?[v.data]:[];k({kind:"response",requestId:d.requestId,payload:{ok:!0,result:v}},S)}catch(h){if(m.signal.aborted||h instanceof DOMException&&h.name==="AbortError"){k({kind:"response",requestId:d.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let v=h instanceof Error?h.message:String(h),S=h instanceof X?{code:h.code,message:h.message,...h.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:v};k({kind:"response",requestId:d.requestId,payload:{ok:!1,error:S}})}finally{a.get(d.requestId)===m&&a.delete(d.requestId)}return}if(d.kind==="notification"){if(d.method==="cancelRequest"){let m=a.get(d.params.requestId);m&&(m.abort(),a.delete(d.params.requestId));return}if(d.method==="init"){if(I)return;I=!0;try{n(d.params.locale),s=d.params,y=N(d.params);let m=await t.onInit(d.params,y);if(r)return;A=!0,g({kind:"notification",method:"ready",params:m});let h=z.splice(0);for(let v of h)E(v)}catch(m){let h=m instanceof Error?m.message:String(m),v=m instanceof Error?m.stack:void 0;g({kind:"notification",method:"fatalError",params:{message:h,stack:v}})}return}A?E(d):z.push(d)}}},R=c=>{o||r||(o=c,o.onmessage=d=>{$(d)},o.start(),g({kind:"notification",method:"booted"}))};if(e?.port)R(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)R(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(R),p=c=>{if(c.source!==window.parent)return;let d=c.data;!d||d.type!=="oaks:bootstrap"||d.protocolVersion!=="1"||!c.ports?.[0]||(p&&(window.removeEventListener("message",p),p=null),R(c.ports[0]))},window.addEventListener("message",p);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return e?.forwardHostShortcuts!==!1&&typeof window<"u"&&typeof window.addEventListener=="function"&&(f=c=>{if(r||!o||c.defaultPrevented)return;let d=c.target;if(d){let M=d.tagName?.toUpperCase();if(M==="INPUT"||M==="TEXTAREA"||M==="SELECT"||d.isContentEditable||d.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let m=c.key==="Escape"&&!c.ctrlKey&&!c.metaKey&&!c.altKey,h=c.key==="/"&&!c.ctrlKey&&!c.metaKey&&!c.altKey,v=(c.key==="k"||c.key==="K")&&(c.metaKey||c.ctrlKey)&&!c.altKey,S=c.altKey&&!c.ctrlKey&&!c.metaKey&&(c.key==="1"||c.key==="2"||c.key==="3"||c.code==="Digit1"||c.code==="Digit2"||c.code==="Digit3");!m&&!h&&!v&&!S||(c.preventDefault(),g({kind:"notification",method:"hostShortcut",params:{key:c.key,...c.code?{code:c.code}:{},...c.ctrlKey?{ctrlKey:!0}:{},...c.metaKey?{metaKey:!0}:{},...c.altKey?{altKey:!0}:{},...c.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",f)),{destroy(){if(!r){if(r=!0,z.length=0,typeof window<"u"&&(p&&(window.removeEventListener("message",p),p=null),f&&(window.removeEventListener("keydown",f),f=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let c=window.__OAKS_PORT_CALLBACKS__.indexOf(R);c!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(c,1)}for(let[,c]of a)c.abort();a.clear();for(let[,c]of l)c.cleanupAbort?.(),c.reject(new X({code:"CANCELLED",message:"Plugin destroyed"}));l.clear();for(let c of u){H.delete(c);try{URL.revokeObjectURL(c)}catch{}}if(u.clear(),o){try{o.close()}catch{}o=null}t.onDestroy?.()}}}}var Qe={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},et={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},tt=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function Y(t){return t.replace(/[&<>"']/g,e=>Qe[e]??e)}function F(t){return t.replace(tt,"").replace(/[&<>"']/g,e=>et[e]??e)}function ue(t,e){if(e){let n=document.getElementById(e);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=t,n}let o=document.createElement("style");return e&&(o.id=e),o.textContent=t,(document.head??document.documentElement).appendChild(o),o}function ze(t,e={}){let o=new Map,n=new Map,r=0,i=(s,l)=>{let a=l?.maxWidth??e.maxWidth??"",u=l?.maxHeight??e.maxHeight??"";return`${s}@${a}x${u}`};return{peek(s,l){return o.get(i(s,l))},async get(s,l){let a=l?.signal;if(a?.aborted)return null;let u=i(s,l);if(o.has(u))return o.get(u)??null;let p=n.get(u),f=p??{controller:new AbortController,subscribers:new Set},{controller:k,subscribers:g}=f,b=new Promise(I=>{let A=w=>{a?.removeEventListener("abort",z),g.delete(A),I(w)},z=()=>{A(null),g.size||(n.delete(u),k.abort())};g.add(A),a?.addEventListener("abort",z,{once:!0})});if(p)return b;n.set(u,f);let N=r;return(async()=>{let I=null;try{let A=await t.getMediaObjectUrl(s,{maxWidth:l?.maxWidth??e.maxWidth,maxHeight:l?.maxHeight??e.maxHeight,signal:k.signal});N!==r||k.signal.aborted?t.revokeMediaObjectUrl(A):(o.set(u,A),I=A)}catch(A){N===r&&!k.signal.aborted&&!Z(A)&&o.set(u,null)}finally{n.get(u)===f&&n.delete(u);for(let A of g)A(I)}})(),b},clear(){r+=1;for(let s of o.values())s&&t.revokeMediaObjectUrl(s);o.clear();for(let{controller:s,subscribers:l}of n.values()){for(let a of l)a(null);s.abort()}n.clear()}}}function Z(t){return!!(t instanceof X&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Ie(){let t=0,e=null,o=()=>{t+=1,e?.abort(),e=null},n=()=>{e?.abort();let r=++t,i=new AbortController;return e=i,{seq:r,signal:i.signal,isCurrent:()=>r===t&&!i.signal.aborted}};return{begin:n,cancel:o,async run(r){let i=n();try{let s=await r(i);return i.isCurrent()?s:void 0}catch(s){if(!i.isCurrent()||Z(s))return;throw s}}}}function Ae(t){return new Promise((e,o)=>{let n=new FileReader;n.onload=()=>{typeof n.result=="string"?e(n.result):o(new Error("Failed to encode blob as data URL"))},n.onerror=()=>o(n.error??new Error("FileReader error")),n.readAsDataURL(t)})}function ot(t){return new Promise((e,o)=>{let n=new Image;n.onload=()=>{let r=n.naturalWidth||n.width,i=n.naturalHeight||n.height;if(r<=0||i<=0){o(new Error("Image has zero dimensions"));return}let s=document.createElement("canvas");s.width=r,s.height=i;let l=s.getContext("2d");if(!l){o(new Error("Could not obtain 2D canvas context"));return}l.drawImage(n,0,0);try{e(s.toDataURL("image/png"))}catch(a){o(a instanceof Error?a:new Error(String(a)))}},n.onerror=()=>o(new Error("Failed to load blob image")),n.src=t})}async function nt(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=Ee(t);if(e)return Ae(e);if(typeof Image<"u"&&typeof document<"u")return ot(t);let o=await fetch(t);if(!o.ok)throw new Error(`Failed to read blob URL (${o.status})`);return Ae(await o.blob())}async function rt(t){let e=t.cloneNode(!0),o=new Map,n=s=>{let l=o.get(s);return l||(l=nt(s),o.set(s,l)),l},r=Array.from(e.querySelectorAll("image")),i=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...r.map(async s=>{let l=s.getAttribute("href")??s.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(l.startsWith("blob:"))try{let a=await n(l);s.setAttribute("href",a),s.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&s.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a)}catch{}}),...i.map(async s=>{let l=s.getAttribute("src")??"";if(l.startsWith("blob:"))try{let a=await n(l);s.setAttribute("src",a)}catch{}})]),e}var st={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-selection":"#0f172a","--oaks-selection-soft":"rgba(15, 23, 42, 0.14)","--oaks-selection-shadow":"drop-shadow(0 0 4px rgba(15, 23, 42, 0.48))","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},it={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-selection":"#f8fafc","--oaks-selection-soft":"rgba(248, 250, 252, 0.22)","--oaks-selection-shadow":"drop-shadow(0 0 5px rgba(248, 250, 252, 0.55))","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function at(t){let e=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",n=(t??e)==="dark"?it:st,r=!t&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,i=[];for(let[s,l]of Object.entries(n)){let a=r?.getPropertyValue(s).trim();i.push(`${s}: ${a||l};`)}return`:root, svg {
  ${i.join(`
  `)}
}`}async function lt(t,e={}){let n=e.inlineBlobImages??!0?await rt(t):t.cloneNode(!0);for(let i of e.stripSelectors??[])n.querySelectorAll(i).forEach(s=>s.remove());let r=[];if(e.resolveCssVariables&&r.push(at(e.theme)),e.css&&r.push(e.css),r.length>0){let i=document.createElementNS("http://www.w3.org/2000/svg","style");i.textContent=r.join(`
`),n.insertBefore(i,n.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&n.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&n.setAttribute("height",String(Math.round(e.height))),n.getAttribute("xmlns")||n.setAttribute("xmlns","http://www.w3.org/2000/svg"),n.getAttribute("xmlns:xlink")||n.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(n)}function Me(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let o=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!o)return;let n=Number(o[1]);return Number.isFinite(n)&&n>0?n:void 0}function dt(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let o=Me(t.getAttribute("width")),n=Me(t.getAttribute("height"));if(o!==void 0&&n!==void 0)return{width:o,height:n};let r=t.getBoundingClientRect();return{width:Math.max(1,Math.round(r.width||800)),height:Math.max(1,Math.round(r.height||600))}}async function ct(t,e={}){let o=dt(t),n=e.width??o.width,r=e.height??o.height,i=e.scale??2;if(!Number.isFinite(n)||!Number.isFinite(r)||n<=0||r<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(i)||i<=0)throw new Error("SVG rasterization scale must be a positive finite number");let s=Math.max(1,Math.round(n)),l=Math.max(1,Math.round(r)),a=Math.max(.25,i),u=e.maxCanvasPixels??64e6;s*a*(l*a)>u&&(a=Math.sqrt(u/(s*l)));let f=await lt(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,resolveCssVariables:e.resolveCssVariables??!0,theme:e.theme,stripSelectors:e.stripSelectors,width:s,height:l}),k=new Blob([f],{type:"image/svg+xml;charset=utf-8"}),g=URL.createObjectURL(k);try{let b=await new Promise((I,A)=>{let z=new Image;z.onload=()=>I(z),z.onerror=()=>A(new Error("Failed to load serialized SVG into Image")),z.src=g}),N=document.createElement("canvas");N.width=Math.max(1,Math.round(s*a)),N.height=Math.max(1,Math.round(l*a));let y=N.getContext("2d");if(!y)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(y.fillStyle=e.backgroundColor,y.fillRect(0,0,N.width,N.height)),y.scale(a,a),y.drawImage(b,0,0,s,l),N}finally{URL.revokeObjectURL(g)}}async function Le(t,e={}){let o=await ct(t,e);return(await new Promise((r,i)=>{o.toBlob(s=>s?r(s):i(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var mt=`:root {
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
`;function fe(t){let e=t==="dark"?"dark":"light";ue(mt,"oaks-theme-tokens"),document.documentElement.dataset.theme=e,document.documentElement.style.colorScheme=e}function Re(t,e){return t.scope?.truncated===!0?!0:t.scope?.truncated===!1?!1:!!(e&&e.isEager===!1&&t.complete===!1)}function Ce(t){let e=globalThis;return typeof window>"u"||e.__vitest_worker__||e.process?.env?.VITEST?null:Ne(t())}var $e=["bg","cs","de","en","es","fi","fr","hu","it","nl","pl","pt","ru","sv","uk"],ut=new Set($e);function G(t){let e=t?.trim().split(/[-_.@]/)[0]?.toLowerCase();return e&&ut.has(e)?e:"en"}var De={bg:{sourcePartial:"\u0418\u0437\u0445\u043E\u0434\u043D\u0438\u0442\u0435 \u0434\u0430\u043D\u043D\u0438 \u043C\u043E\u0436\u0435 \u0434\u0430 \u0441\u0430 \u043D\u0435\u043F\u044A\u043B\u043D\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0430\u0442 \u0435 \u043B\u0438\u043C\u0438\u0442\u044A\u0442 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u0438. \u0420\u0435\u0437\u0443\u043B\u0442\u0430\u0442\u0438\u0442\u0435 \u0441\u0430 \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u0438.",missingRelatives:"\u041D\u044F\u043A\u043E\u0438 \u0440\u043E\u0434\u043D\u0438\u043D\u0438 \u043D\u0435 \u043C\u043E\u0436\u0430\u0445\u0430 \u0434\u0430 \u0431\u044A\u0434\u0430\u0442 \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438.",promote:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435"},cs:{sourcePartial:"Zdrojov\xE1 data mohou b\xFDt ne\xFApln\xE1.",clipped:"Byl dosa\u017Een limit profil\u016F. V\xFDsledky jsou \u010D\xE1ste\u010Dn\xE9.",missingRelatives:"N\u011Bkter\xE9 p\u0159\xEDbuzn\xE9 se nepoda\u0159ilo na\u010D\xEDst.",promote:"Zobrazit graf pro tuto osobu"},de:{sourcePartial:"Die Quelldaten sind m\xF6glicherweise unvollst\xE4ndig.",clipped:"Profillimit erreicht. Die Ergebnisse sind unvollst\xE4ndig.",missingRelatives:"Einige Verwandte konnten nicht geladen werden.",promote:"Diagramm f\xFCr diese Person anzeigen"},en:{sourcePartial:"Source data may be incomplete.",clipped:"Profile limit reached. Results are partial.",missingRelatives:"Some relatives could not be loaded.",promote:"Show chart for this person"},es:{sourcePartial:"Los datos de origen pueden estar incompletos.",clipped:"Se alcanz\xF3 el l\xEDmite de perfiles. Los resultados son parciales.",missingRelatives:"No se pudieron cargar algunos parientes.",promote:"Mostrar gr\xE1fico de esta persona"},fi:{sourcePartial:"L\xE4hdetiedot saattavat olla puutteellisia.",clipped:"Profiiliraja saavutettu. Tulokset ovat osittaisia.",missingRelatives:"Joitakin sukulaisia ei voitu ladata.",promote:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle"},fr:{sourcePartial:"Les donn\xE9es sources peuvent \xEAtre incompl\xE8tes.",clipped:"Limite de profils atteinte. Les r\xE9sultats sont partiels.",missingRelatives:"Certains proches n'ont pas pu \xEAtre charg\xE9s.",promote:"Afficher le graphique pour cette personne"},hu:{sourcePartial:"A forr\xE1sadatok hi\xE1nyosak lehetnek.",clipped:"A profillimit el\xE9rve. Az eredm\xE9nyek r\xE9szlegesek.",missingRelatives:"N\xE9h\xE1ny rokont nem siker\xFClt bet\xF6lteni.",promote:"Diagram megjelen\xEDt\xE9se ehhez a szem\xE9lyhez"},it:{sourcePartial:"I dati di origine potrebbero essere incompleti.",clipped:"Limite di profili raggiunto. I risultati sono parziali.",missingRelatives:"Alcuni parenti non sono stati caricati.",promote:"Mostra il grafico per questa persona"},nl:{sourcePartial:"De brongegevens zijn mogelijk onvolledig.",clipped:"Profiellimiet bereikt. De resultaten zijn onvolledig.",missingRelatives:"Sommige verwanten konden niet worden geladen.",promote:"Diagram voor deze persoon tonen"},pl:{sourcePartial:"\u0179r\xF3d\u0142o mo\u017Ce by\u0107 niepe\u0142ne.",clipped:"Osi\u0105gni\u0119to limit profili. Wyniki s\u0105 cz\u0119\u015Bciowe.",missingRelatives:"Brakuje danych o krewnych.",promote:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105"},pt:{sourcePartial:"Os dados de origem podem estar incompletos.",clipped:"Limite de perfis atingido. Os resultados s\xE3o parciais.",missingRelatives:"N\xE3o foi poss\xEDvel carregar alguns parentes.",promote:"Mostrar gr\xE1fico para esta pessoa"},ru:{sourcePartial:"\u0418\u0441\u0445\u043E\u0434\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u043C\u043E\u0433\u0443\u0442 \u0431\u044B\u0442\u044C \u043D\u0435\u043F\u043E\u043B\u043D\u044B\u043C\u0438.",clipped:"\u0414\u043E\u0441\u0442\u0438\u0433\u043D\u0443\u0442 \u043B\u0438\u043C\u0438\u0442 \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u044B\u0435.",missingRelatives:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043D\u0435\u043A\u043E\u0442\u043E\u0440\u044B\u0445 \u0440\u043E\u0434\u0441\u0442\u0432\u0435\u043D\u043D\u0438\u043A\u043E\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430"},sv:{sourcePartial:"K\xE4lldata kan vara ofullst\xE4ndiga.",clipped:"Profilgr\xE4nsen har n\xE5tts. Resultaten \xE4r ofullst\xE4ndiga.",missingRelatives:"Vissa sl\xE4ktingar kunde inte laddas.",promote:"Visa diagram f\xF6r denna person"},uk:{sourcePartial:"\u0412\u0438\u0445\u0456\u0434\u043D\u0456 \u0434\u0430\u043D\u0456 \u043C\u043E\u0436\u0443\u0442\u044C \u0431\u0443\u0442\u0438 \u043D\u0435\u043F\u043E\u0432\u043D\u0438\u043C\u0438.",clipped:"\u0414\u043E\u0441\u044F\u0433\u043D\u0443\u0442\u043E \u043B\u0456\u043C\u0456\u0442 \u043F\u0440\u043E\u0444\u0456\u043B\u0456\u0432. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0438 \u0447\u0430\u0441\u0442\u043A\u043E\u0432\u0456.",missingRelatives:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0435\u044F\u043A\u0438\u0445 \u0440\u043E\u0434\u0438\u0447\u0456\u0432.",promote:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438"}};function ft(t,e){let o=t.scope;return!o||o.truncated!==!0||o.reason?!1:e?.requestedAncestors!==void 0&&typeof o.ancestorGenerations=="number"&&o.ancestorGenerations>=e.requestedAncestors||e?.requestedDescendants!==void 0&&typeof o.descendantGenerations=="number"&&o.descendantGenerations>=e.requestedDescendants}var _=class{sourcePartial=!1;clipped=!1;missingRelatives=!1;observe(e,o,n){ft(e,n)||(this.sourcePartial||=Re(e,o))}get incomplete(){return this.sourcePartial||this.clipped||this.missingRelatives}notice(e){let o=De[G(e)];return[this.sourcePartial&&o.sourcePartial,this.clipped&&o.clipped,this.missingRelatives&&o.missingRelatives].filter(Boolean).join(" ")}};function Te(t,e){if(!e)return t;let o=t.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);if(!o)throw new Error("Missing SVG dimensions");let n=Math.max(Number(o[1]),e.length*9+32),r=Number(o[2])+32;return t.replace(o[0],o[0].replace(/width="\d+" height="\d+"/,`width="${n}" height="${r}"`).replace(/viewBox="[^"]+"/,`viewBox="0 0 ${n} ${r}"`)).replace("</svg>",`<rect y="${r-32}" width="${n}" height="32" fill="#f1f5f9"/><text x="12" y="${r-11}" font-family="sans-serif" font-size="13" fill="#334155">${Y(e)}</text></svg>`)}function Xe(t,e){let o=Number(t.getAttribute("width"))*e,n=Number(t.getAttribute("height"))*e;if(!(o>0&&n>0&&o<=16384&&n<=16384&&o*n<=32e6))throw new Error("PNG too large. Use SVG or a smaller scale.")}var J=class{notice=document.createElement("div");promote;section;mount(e){this.section=document.querySelector("#app > section"),this.notice.setAttribute("role","status"),this.notice.style.cssText="font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;",e?(this.promote=document.createElement("button"),this.promote.type="button",this.promote.className="wt-promote",this.promote.onclick=e,this.section.prepend(this.notice,this.promote)):this.section.prepend(this.notice)}update(e,o,n,r){this.section.lang=e.lang,this.section.setAttribute("aria-label",e.title),this.notice.textContent=o,this.notice.hidden=!o,this.promote&&(this.promote.hidden=!n||n===r,this.promote.textContent=De[G(e.lang)].promote)}destroy(){this.section?.remove()}};var Q=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],ee=["January","February","March","April","May","June","July","August","September","October","November","December"];function P(t){return typeof t=="string"?t.trim():""}function he(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function pe(t){let e=P(t);if(!e||e.startsWith("0000"))return"unknown";let o=/^(\d{3,4})/.exec(e);if(!o)return"unknown";let n=Number.parseInt(o[1],10);return!Number.isFinite(n)||n<=0?"unknown":`${Math.floor(n/10)*10}s`}function Be(t){let e=P(t);return e||"0000-00-00"}function te(t){if(!t)return;let e=Array.isArray(t)?t.map(n=>[String(n.Id??n.Name??""),n]):Object.entries(t);if(e.length===0)return;let o={};for(let[n,r]of e){if(!r||typeof r!="object")continue;let i=oe(r,!1),s=i.Id>0?String(i.Id):n;s&&(o[s]=i)}return Object.keys(o).length>0?o:void 0}function oe(t,e=!0){let o=he(t.Id),n=P(t.Name)||(o>0?String(o):""),r=P(t.FirstName),i=P(t.MiddleName),s=P(t.RealName)||r,l=P(t.LastNameAtBirth),a=P(t.LastNameCurrent)||l,u=P(t.LongName),p=P(t.LongNamePrivate),f=P(t.ShortName),k=P(t.BirthName),g=P(t.BirthNamePrivate),N=[s||r,a||l].filter(Boolean).join(" ").trim(),y=[P(t.Prefix),r||s,i,l&&a&&l!==a?`(${l}) ${a}`:a||l,P(t.Suffix)].filter(Boolean).join(" ").trim(),I=[r||s,i,l].filter(Boolean).join(" ").trim(),A=u||y||p||N||n||"Unknown",z=p||A,w=f||N||z||A||n||"Unknown",x=k||I||w,E=g||x,$=Be(t.BirthDate),R=Be(t.DeathDate),c=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},d={BirthDate:c.BirthDate??($!=="0000-00-00"?"certain":""),DeathDate:c.DeathDate??(R!=="0000-00-00"?"certain":""),...c},m=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,h=typeof t.IsLiving=="number"?t.IsLiving:R!=="0000-00-00"?0:1,v=P(t.marriage_date)||void 0,S=P(t.marriage_location)||void 0,M=P(t.marriage_end_date)||void 0,{Parents:L,Spouses:C,Children:T,Siblings:B,...Ze}=t,U={...Ze,Id:o,Name:n,ShortName:w,BirthName:x,BirthNamePrivate:E,LongName:A,LongNamePrivate:z,RealName:s,FirstName:r,MiddleName:i,LastNameAtBirth:l,LastNameCurrent:a,Gender:P(t.Gender),BirthDate:$,DeathDate:R,BirthDateDecade:P(t.BirthDateDecade)||pe($),DeathDateDecade:P(t.DeathDateDecade)||pe(R),BirthLocation:P(t.BirthLocation),DeathLocation:P(t.DeathLocation),Father:he(t.Father),Mother:he(t.Mother),IsLiving:h,Privacy:m,DataStatus:d,...v?{marriage_date:v}:{},...S?{marriage_location:S}:{},...M?{marriage_end_date:M}:{}};if(e){let we=te(L),ve=te(C),Se=te(T),Pe=te(B);we&&(U.Parents=we),ve&&(U.Spouses=ve),Se&&(U.Children=Se),Pe&&(U.Siblings=Pe)}return U}function ne(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,DataStatus:{...t.DataStatus,...e.DataStatus,BirthDate:e.BirthDate==="0000-00-00"?t.DataStatus.BirthDate:e.DataStatus.BirthDate,DeathDate:e.DeathDate==="0000-00-00"?t.DataStatus.DeathDate:e.DataStatus.DeathDate},BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function j(t,e,o={}){if(!t)return o.returnUnknown??"[unknown]";let n=P(t[e]),r=`${e}Decade`,i=P(t[r]),s=o.returnUnknown??"[unknown]";if(!n||n==="0000-00-00")return i&&i!=="unknown"?i:s;let l=n.split("-"),a=Number.parseInt(l[0]??"0",10),u=Number.parseInt(l[1]??"0",10),p=Number.parseInt(l[2]??"0",10);if(!Number.isFinite(a)||a<=0)return i&&i!=="unknown"?i:s;let f=o.formatString??"D MMM YYYY",k=Number.isFinite(u)&&u>=1&&u<=12,g=k&&Number.isFinite(p)&&p>=1&&p<=31,b;if(f==="YYYY")b=String(a);else if(f==="YYYY-MM-DD"){let N=k?String(u).padStart(2,"0"):"00",y=g?String(p).padStart(2,"0"):"00";b=`${String(a).padStart(4,"0")}-${N}-${y}`}else f==="MMMM D, YYYY"?g?b=`${ee[u-1]} ${p}, ${a}`:k?b=`${ee[u-1]} ${a}`:b=String(a):f==="MMM D, YYYY"?g?b=`${Q[u-1]} ${p}, ${a}`:k?b=`${Q[u-1]} ${a}`:b=String(a):f==="D MMMM YYYY"?g?b=`${p} ${ee[u-1]} ${a}`:k?b=`${ee[u-1]} ${a}`:b=String(a):g?b=`${p} ${Q[u-1]} ${a}`:k?b=`${Q[u-1]} ${a}`:b=String(a);if(o.withCertainty!==!1){let N=t.DataStatus?.[e],y=ht(N,o.statusFormat??"abbreviations");if(y)return`${y} ${b}`}return b}function ht(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function ge(t,e={}){if(!t)return"Unknown";let o=[],n=P(t.Prefix),r=P(t.FirstName)||P(t.RealName),i=P(t.MiddleName),s=e.noNicknames?"":P(t.Nicknames),l=P(t.LastNameAtBirth),a=P(t.LastNameCurrent),u=P(t.Suffix);return n&&o.push(n),r&&o.push(r),i&&o.push(i),s&&o.push(`"${s}"`),l&&a&&l!==a?o.push(`(${l}) ${a}`):(a||l)&&o.push(a||l),u&&o.push(u),o.join(" ").trim()||P(t.LongNamePrivate)||P(t.LongName)||P(t.ShortName)||P(t.Name)||"Unknown"}var V=class extends Error{constructor(e){super(e),this.name="ViewError"}},se=class{close(){}},q=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function re(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function D(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var ie=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,o={}){this.ctx=e,this.callbacks=o,this.mediaCache=ze(e),this.WikiTreeAPI={Person:q,getPerson:(n,r,i,s)=>this.getPerson(n,r,i,s),getPeople:(n,r,i,s)=>this.getPeople(n,r,i,s),getAncestors:(n,r,i,s)=>this.getAncestors(n,r,i,s),getRelatives:(n,r,i,s)=>this.getRelatives(n,r,i,s),postToAPI:(n,r)=>this.postToAPI(n,r),cookie:(n,r)=>this.cookie(n,r)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:n=>this.callbacks.onStatus?.("notice",n),showWarning:n=>this.callbacks.onStatus?.("warning",n),showError:n=>this.callbacks.onStatus?.("error",n),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:n=>{this.infoPanelHtml=n,this.callbacks.onInfoPanel?.(n,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:n=>{let r=this.resolveToOaksId(n);r&&(this.ctx.setRootPerson(r),this.callbacks.onNavigatePerson?.(r))},selectPerson:n=>{let r=this.resolveToOaksId(n);r&&(this.ctx.selectPerson(r),this.callbacks.onSelectPerson?.(r))}}}resolveToOaksId(e){if(e==null)return null;let o=String(e).trim();if(!o)return null;if(this.peopleByOaksId.has(o))return o;if(/^\d+$/.test(o)){let n=Number.parseInt(o,10),r=this.numericIdToOaksId.get(n);if(r)return r}return o}resolveToNumericId(e){if(e==null)return null;let o=String(e).trim();if(!o)return null;let n=this.oaksIdToNumericId.get(o);if(n!==void 0)return n;if(/^\d+$/.test(o)){let r=Number.parseInt(o,10);if(this.peopleByNumericId.has(r))return r}return null}getCachedPerson(e){let o=String(e).trim();if(o){if(this.peopleByOaksId.has(o))return this.peopleByOaksId.get(o);if(/^\d+$/.test(o))return this.peopleByNumericId.get(Number.parseInt(o,10))}}async getPhotoBlobUrl(e,o=128,n=128){let r=typeof e=="object"?e:this.getCachedPerson(e);if(!r)return null;let i=this.mediaIndex.get(r.Name)??(typeof r.Photo=="string"&&r.Photo?r.Photo:void 0);return i?this.mediaCache.get(i,{maxWidth:o,maxHeight:n}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let o={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:se,ViewError:V,wtDate:j,wtCompleteName:ge},n={};for(let r of Object.keys(o))n[r]=e[r],e[r]=o[r];this.savedGlobals=n,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,o]of Object.entries(this.savedGlobals))o===void 0?delete this.installedTarget[e]:this.installedTarget[e]=o;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e,o,n){D(o);let r=this.oaksIdToNumericId.get(e);if(r!==void 0)return String(r);let i=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:o});D(o),n?.observe(i,this.ctx.init?.sourceInfo),this.ingestData(i.data);let s=this.oaksIdToNumericId.get(e);return s!==void 0?String(s):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[n,r]of Object.entries(e.mediaIndex))n&&r&&this.mediaIndex.set(n,r);let o=[];for(let n of e.people??[]){let r=oe(n,!0),i=this.storePerson(r);o.push(i);for(let s of[r.Parents,r.Spouses,r.Children,r.Siblings])if(s)for(let l of Object.values(s))this.storePerson(l)}return o}storePerson(e){let o=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),n=ne(o,e);return n.Id>0&&(this.peopleByNumericId.set(n.Id,n),n.Name&&(this.numericIdToOaksId.set(n.Id,n.Name),this.oaksIdToNumericId.set(n.Name,n.Id))),n.Name&&this.peopleByOaksId.set(n.Name,n),n}async getPerson(e,o,n,r,i){D(i);let s=this.resolveToOaksId(o);if(!s)return null;let l=await this.ctx.getPeople({ids:[s],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:i});D(i),this.ingestData(l.data);let a=this.getCachedPerson(o)??this.getCachedPerson(s);return a?new q(a):null}async getScopedPeople(e,o,n,r={}){let i=r.scope??new _,[,s,l]=await this.getPeople(e,o,n,{...r,scope:i});return{people:l,byKey:s,scope:i}}async getPeople(e,o,n,r={}){let{signal:i}=r;D(i);let s=re(o);if(s.length===0)return["",{},{}];let l=s.map(w=>({rawKey:w,oaksId:this.resolveToOaksId(w)??w})),a=typeof r.ancestors=="number"&&r.ancestors>0?Math.trunc(r.ancestors):0,u=typeof r.descendants=="number"&&r.descendants>0?Math.trunc(r.descendants):0,p=typeof r.nuclear=="number"&&r.nuclear>0?Math.trunc(r.nuclear):0,f=typeof r.limit=="number"&&r.limit>0?Math.trunc(r.limit):1e3,k=new Map,g=w=>{for(let x of w){let E=x.Id>0?String(x.Id):x.Name;if(!E)continue;let $=k.get(E);k.set(E,ne($,x))}},b=[];if(a>0)for(let{oaksId:w}of l)b.push(this.ctx.getAncestors({personId:w,generations:a},{signal:i}).then(x=>{D(i),r.scope?.observe(x,this.ctx.init?.sourceInfo,{requestedAncestors:a});let E=this.ingestData(x.data);g(E)}));if(u>0)for(let{oaksId:w}of l)b.push(this.ctx.getDescendants({personId:w,generations:u},{signal:i}).then(x=>{D(i),r.scope?.observe(x,this.ctx.init?.sourceInfo,{requestedDescendants:u});let E=this.ingestData(x.data);g(E)}));if(p>0||a===0&&u===0){let w=[...new Set(l.map(x=>x.oaksId))];b.push(this.ctx.getPeople({ids:w,depth:p,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:i}).then(x=>{D(i),r.scope?.observe(x,this.ctx.init?.sourceInfo);let E=this.ingestData(x.data);g(E)}))}await Promise.all(b),D(i),r.scope&&k.size>f&&(r.scope.clipped=!0);let N=new Set(l.map(w=>w.oaksId)),y=[...k].sort(([,w],[,x])=>Number(N.has(x.Name))-Number(N.has(w.Name))),I={},A=0;for(let[w,x]of y){if(A>=f)break;I[w]=x,A++}let z={};for(let{rawKey:w,oaksId:x}of l){let E=this.getCachedPerson(w)??this.getCachedPerson(x);E&&k.has(E.Id?String(E.Id):E.Name)?z[w]={Id:E.Id,Name:E.Name,status:""}:z[w]={status:"Not found"}}return["",z,I]}async getAncestors(e,o,n=5,r,i){D(i);let s=this.resolveToOaksId(o);if(!s)return[];let l=await this.ctx.getAncestors({personId:s,generations:Math.max(0,Math.trunc(n))},{signal:i});return D(i),this.ingestData(l.data)}async getRelatives(e,o,n,r={}){let{signal:i}=r;D(i);let s=re(o);if(s.length===0)return[];let l=s.map(f=>this.resolveToOaksId(f)??f),a=r.getParents!==void 0||r.getChildren!==void 0||r.getSiblings!==void 0||r.getSpouses!==void 0,u=await this.ctx.getPeople({ids:l,depth:0,includeParents:a?!!r.getParents:!0,includeChildren:a?!!r.getChildren:!0,includeSiblings:a?!!r.getSiblings:!0,includeSpouses:a?!!r.getSpouses:!0},{signal:i});D(i),this.ingestData(u.data);let p=[];for(let f=0;f<s.length;f++){let k=this.getCachedPerson(s[f])??this.getCachedPerson(l[f]);k&&p.push({key:s[f],person:k})}return p}async postToAPI(e,o){D(o);let n=e.appId??"OAKS",r=e.action;switch(r){case"getPerson":case"getProfile":{let i=e.key??re(e.keys)[0];if(i==null)return[{status:"Missing key"}];let s=await this.getPerson(n,i,e.fields,void 0,o);return D(o),s?[{status:"",user_name:s.getName(),person:s._data,profile:s._data}]:[{status:"Not found",user_name:String(i)}]}case"getPeople":{let[i,s,l]=await this.getPeople(n,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:o,ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return D(o),[{status:i,resultByKey:s,people:l}]}case"getAncestors":{let i=e.key??re(e.keys)[0];if(i==null)return[{status:"Missing key",ancestors:[]}];let s=await this.getAncestors(n,i,e.depth??5,e.fields,o);return D(o),[{status:"",ancestors:s}]}case"getRelatives":{let i=await this.getRelatives(n,e.keys??(e.key!=null?[e.key]:[]),e.fields,{signal:o,getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return D(o),[{status:"",items:i}]}default:throw new V(`WikiTree API action "${r}" is not available in offline OAKS mode.`)}}cookie(e,o){return e===void 0?Object.fromEntries(this.cookieJar.entries()):o===void 0?this.cookieJar.get(e)??null:o===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(o)),String(o))}};function be(t,e){return new ie(t,e)}var Oe=["#3b82f6","#ec4899","#10b981","#f59e0b","#8b5cf6","#06b6d4","#ef4444","#84cc16","#f97316","#6366f1","#14b8a6","#d946ef","#eab308","#0ea5e9","#22c55e","#e11d48","#a855f7","#2dd4bf","#fb923c","#60a5fa","#f472b6","#34d399","#facc15","#a78bfa"],_e=["#93c5fd","#f9a8d4","#6ee7b7","#fcd34d","#c4b5fd","#67e8f9","#fca5a5","#bef264","#fdba74","#a5b4fc","#5eead4","#f0abfc","#fef08a","#7dd3fc","#86efac","#fda4af","#d8b4fe","#99f6e4","#fed7aa","#bfdbfe","#fbcfe8","#a7f3d0","#fef9c3","#ddd6fe"];function pt(t,e){let o=2**Math.max(1,e),n=new Set([1]),r=i=>{if(i>=o)return;n.add(i);let s=i===1?t:i%2===1,l=2*i+1,a=2*i;s&&a<o&&r(a),l<o&&r(l)};return r(1),[...n].sort((i,s)=>i-s)}function gt(t,e,o){let n=[];for(let r of t){let i=Math.max(r.start,e),s=Math.min(r.end,o);s-i>1e-6&&n.push({start:i,end:s,color:r.color,sourceAhnen:r.sourceAhnen})}return n}function Fe(t){let e=[];for(let o of t){let n=e[e.length-1];n&&n.color===o.color&&n.sourceAhnen===o.sourceAhnen&&Math.abs(n.end-o.start)<1e-6?n.end=o.end:e.push({...o})}return e}function bt(t){let e=t>>>0||1;return()=>(e=e*1664525+1013904223>>>0,e/4294967296)}function xt(t,e,o,n){if(o==="probability"){let f=t.map(g=>({...g,start:g.start/2,end:g.end/2})),k=e.map(g=>({...g,start:.5+g.start/2,end:.5+g.end/2}));return{segments:Fe([...f,...k]),breakpoints:[]}}let r=n()*100;if(r>93)return{segments:t.map(f=>({...f})),breakpoints:[]};if(r>86)return{segments:e.map(f=>({...f})),breakpoints:[]};let i=n()<.5,s=[],l=0,a=4+Math.floor(r/12);for(;l<14;){let f=l+Math.round(2+a*n());if(f>=15)break;s.push(f/16),l=f}s.length===0&&s.push(.5);let u=[0,...s,1],p=[];for(let f=0;f<u.length-1;f++){let k=u[f],g=u[f+1],b=i?t:e;p.push(...gt(b,k,g)),i=!i}return{segments:Fe(p),breakpoints:s}}var O=136,ae=16,je=96,K=120,xe=10;function Ve(t){let{people:e,rootNumericId:o,maxGenerations:n,mode:r,showUnknowns:i,seed:s,unknownLabel:l}=t,a=e.get(o)??null;if(a?.Gender!=="Female"&&a?.Gender!=="Male")throw new Error("Unsupported X inheritance scenario");let u=a.Gender==="Female",p=bt(s),f=new Map;if(a){f.set(1,a);let c=2**n;for(let d=1;d<c/2;d++){let m=f.get(d);m&&((!m.FatherPedigree||m.FatherPedigree==="birth")&&m.Father>0&&e.has(m.Father)&&f.set(2*d,e.get(m.Father)),(!m.MotherPedigree||m.MotherPedigree==="birth")&&m.Mother>0&&e.has(m.Mother)&&f.set(2*d+1,e.get(m.Mother)))}}let k=pt(u,n),g=0;for(let c of k)f.has(c)&&(g=Math.max(g,Math.floor(Math.log2(c))));let b=i?Math.min(n,Math.max(1,g+1)):Math.max(1,g+1),N=Array.from({length:b},()=>[]);for(let c of k){let d=Math.floor(Math.log2(c));d>=b||!i&&c>1&&!f.has(c)||N[d].push(c)}let y=new Map,I=0;for(let c=0;c<b;c++)for(let d of N[c]){let m=f.get(d)??null,h=d===1?u:d%2===1,v=m!==null,S=v?Oe[I%Oe.length]:"#94a3b8",M=v?_e[I%_e.length]:"#cbd5e1";v&&I++;let L=m?m.FirstName||m.RealName||m.ShortName||m.Name:l,C=m&&(m.LastNameAtBirth||m.LastNameCurrent)||"",T=m?m.ShortName||m.LongNamePrivate||m.Name:l;y.set(d,{ahnen:d,generation:c,isFemale:h,person:m,oaksId:m?m.Name||String(m.Id):null,firstName:L,lastName:C,displayName:T,x:0,y:0,chr1:[{start:0,end:1,color:S,sourceAhnen:d}],chr2:h?[{start:0,end:1,color:M,sourceAhnen:d}]:[],recombinationPoints:[],fatherAhnen:null,motherAhnen:null})}let A=[];for(let c=b-1;c>=0;c--)for(let d of N[c]){let m=y.get(d),h=y.get(2*d+1),v=m.isFemale?y.get(2*d):void 0;if(h){m.motherAhnen=h.ahnen,A.push({fromAhnen:h.ahnen,toAhnen:m.ahnen,kind:"maternal"});let S=xt(h.chr1,h.chr2,r,p);m.chr1=S.segments,h.recombinationPoints=S.breakpoints}v&&m.isFemale&&(m.fatherAhnen=v.ahnen,A.push({fromAhnen:v.ahnen,toAhnen:m.ahnen,kind:"paternal"}),m.chr2=v.chr1.map(S=>({...S})))}let z=28,w=30,x=Math.max(1,...N.map(c=>c.length)),E=x*O+Math.max(0,x-1)*ae,$=Math.max(460,E+z*2),R=w+b*je+24;for(let c=b-1;c>=0;c--){let d=N[c],m=w+(b-1-c)*je,h=d.length*O+Math.max(0,d.length-1)*ae,v=($-h)/2;d.forEach((M,L)=>{let C=y.get(M);C.y=m;let T=C.fatherAhnen?y.get(C.fatherAhnen):void 0,B=C.motherAhnen?y.get(C.motherAhnen):void 0;T&&B?C.x=(T.x+B.x)/2:B?C.x=B.x:T?C.x=T.x:C.x=v+L*(O+ae)});let S=O+ae;for(let M=1;M<d.length;M++){let L=y.get(d[M-1]),C=y.get(d[M]);C.x<L.x+S&&(C.x=L.x+S)}if(d.length>0){let M=y.get(d[0]).x,L=y.get(d[d.length-1]).x+O;if(L>$-z||M<z){let C=L-M,T=($-C)/2-M;for(let B of d)y.get(B).x+=T}}}return{rootName:a?.ShortName||a?.LongNamePrivate||a?.Name||String(o),rootIsFemale:u,mode:r,generationsRendered:b,nodes:[...y.values()],nodesByAhnen:y,edges:A,width:$,height:R}}function Ue(t,e){let o=[];for(;t>=e&&e>0;){if(o.push(t),t===e)return o;t=Math.floor(t/2)}return[]}function le(t,e,o,n={}){let r=e==="dark",i=r?"#0f172a":"#ffffff",s=r?"#1e293b":"#f8fafc",l=r?"#475569":"#cbd5e1",a=r?"#60a5fa":"#2563eb",u=r?"#f1f5f9":"#0f172a",p=r?"#94a3b8":"#64748b",f=r?"#f472b6":"#db2777",k=r?"#60a5fa":"#2563eb",g=r?"#0f172a":"#1e293b",b=n.standalone?42:0,N=n.standalone?n.title||(t.mode==="probability"?o.headingProbability(t.rootName):o.headingRandom(t.rootName)):"",y=n.standalone?Math.ceil(N.length*8.8+48):0,I=Math.max(t.width,y),A=Math.round((I-t.width)/2),z=t.height+b,w=[`<svg xmlns="http://www.w3.org/2000/svg" class="xt-svg" width="${I}" height="${z}" viewBox="0 0 ${I} ${z}">`];n.standalone&&w.push(`<rect width="100%" height="100%" fill="${i}"/>`,`<text x="${(I/2).toFixed(1)}" y="28" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="15" font-weight="700" fill="${u}">${F(N)}</text>`),w.push(`<g transform="translate(${A}, ${b})">`);for(let x of t.edges){let E=t.nodesByAhnen.get(x.fromAhnen),$=t.nodesByAhnen.get(x.toAhnen);if(!E||!$)continue;let R=E.x+O/2,c=E.y+(E.isFemale?64:50),d=$.x+O/2,m=$.y,h=(c+m)/2,v=x.kind==="maternal"?f:k;w.push(`<path d="M ${R} ${c} C ${R} ${h}, ${d} ${h}, ${d} ${m}" fill="none" stroke="${v}" stroke-width="2" stroke-opacity="0.75"/>`)}for(let x of t.nodes){let E=!!(n.selectedOaksId&&x.oaksId===n.selectedOaksId),$=x.isFemale?64:50,R=x.person!==null,c=E?a:l,d=E?2.2:1;w.push(`<g ${!n.standalone&&R?`role="button" tabindex="${x.ahnen===1?0:-1}" aria-label="${F(x.displayName)}"`:""} class="xt-node${R?" is-known":" is-unknown"}${E?" is-selected":""}" data-ahnen="${x.ahnen}"${x.oaksId?` data-oaks-id="${F(x.oaksId)}"`:""} transform="translate(${x.x}, ${x.y})">`,`<rect x="0" y="0" width="${O}" height="${$}" rx="7" fill="${s}" stroke="${c}" stroke-width="${d}"/>`,`<text x="8" y="16" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="700" fill="${R?u:p}">${F(Ge(x.firstName,17))}</text>`,`<text x="8" y="29" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="10.5" fill="${p}">${F(Ge(x.lastName,19))}</text>`);let m=8,h=35;for(let v of x.chr1){let S=m+v.start*K,M=Math.max(1,(v.end-v.start)*K);w.push(`<rect class="xt-seg" data-source-ahnen="${v.sourceAhnen}" data-path="${Ue(v.sourceAhnen,x.ahnen).join(" ")}" x="${S.toFixed(1)}" y="${h}" width="${M.toFixed(1)}" height="${xe}" fill="${v.color}" stroke="${g}" stroke-width="0.6"/>`)}if(x.isFemale&&x.chr2.length>0)for(let S of x.chr2){let M=m+S.start*K,L=Math.max(1,(S.end-S.start)*K);w.push(`<rect class="xt-seg" data-source-ahnen="${S.sourceAhnen}" data-path="${Ue(S.sourceAhnen,x.ahnen).join(" ")}" x="${M.toFixed(1)}" y="49" width="${L.toFixed(1)}" height="${xe}" fill="${S.color}" stroke="${g}" stroke-width="0.6"/>`)}if(t.mode==="random"&&x.recombinationPoints.length>0)for(let v of x.recombinationPoints){let S=m+v*K;w.push(`<line x1="${S.toFixed(1)}" y1="${h-2}" x2="${S.toFixed(1)}" y2="${h+xe+16}" stroke="#ef4444" stroke-width="1.6"/>`)}w.push("</g>")}return w.push("</g></svg>"),w.join("")}function qe(t,e,o){let n=t.filter(s=>s.person!==null),r=n.find(s=>s.ahnen===e);if(!r)return null;if(o==="ArrowLeft"||o==="ArrowRight"){let s=n.filter(l=>l.y===r.y&&(o==="ArrowLeft"?l.x<r.x:l.x>r.x));return s.length===0?null:(s.sort((l,a)=>o==="ArrowLeft"?a.x-l.x:l.x-a.x),s[0])}let i=n.filter(s=>o==="ArrowUp"?s.y<r.y:s.y>r.y);return i.length===0?null:(i.sort((s,l)=>{let a=o==="ArrowUp"?l.y-s.y:s.y-l.y;if(a!==0)return a;let u=Math.abs(s.x-r.x)-Math.abs(l.x-r.x);return u!==0?u:s.x-l.x}),i[0])}function Ge(t,e){return t.length>e?`${t.slice(0,e-1)}\u2026`:t}async function Ke(t){let{layout:e,rootOaksId:o,theme:n,messages:r,format:i,options:s}=t;if(!e)throw new Error("No X-Chromosome Tree available to export.");let l=i==="print-html"?"light":n,a=le(e,l,r,{standalone:!0,title:typeof s?.title=="string"?s.title:void 0}),u=Te(a,t.notice),p=(o||"xtree").replace(/[^a-zA-Z0-9_-]+/g,"_");if(i==="svg")return{mimeType:"image/svg+xml",data:u,filename:`${p}-xtree.svg`};if(i==="png"){let f=new DOMParser().parseFromString(u,"image/svg+xml").documentElement,k=typeof s?.scale=="number"&&s.scale>0?s.scale:2,g=typeof s?.backgroundColor=="string"?s.backgroundColor:l==="dark"?"#0f172a":"#ffffff";return Xe(f,k),{mimeType:"image/png",data:await Le(f,{scale:k,backgroundColor:g,inlineBlobImages:!1}),filename:`${p}-xtree.png`}}if(i==="print-html"){let f=e.mode==="probability"?r.headingProbability(e.rootName):r.headingRandom(e.rootName);return{mimeType:"text/html",data:`<!doctype html>
<html lang="${t.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${Y(f)}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  </style>
</head>
<body>${u}</body>
</html>`,filename:`${p}-xtree.html`}}throw new Error(`Unsupported export format: ${i}`)}var kt={lang:"en",title:"X-Chromosome Tree",randomizeBtn:"Randomize",loading:"Building X-chromosome inheritance tree\u2026",emptyNoRoot:"Select a person to display their X-Chromosome Tree.",emptyError:t=>`Unable to load ancestor data for profile ${t}.`,emptyUnsupportedScenario:"No supported X inheritance scenario for this profile.",modelNotice:t=>`${t} model. Unspecified links assumed biological. Not a DNA result.`,headingProbability:t=>`X-Chromosome Probability Tree for ${t}`,headingRandom:t=>`X-Chromosome Random Simulation for ${t}`,subtitleProbability:"Theoretical X-chromosome shares (50/50 maternal recombination per generation; fathers pass their X intact to daughters only).",subtitleRandom:"Simulated random X-chromosome inheritance path. Red ticks mark simulated maternal recombination crossovers.",unknownAncestor:"Unknown",bornPrefix:"b.",diedPrefix:"d.",setAsRoot:"Show chart for this person",closeDetail:"Close",ahnenLabel:t=>`Ahnentafel #${t}`,zoomIn:"Zoom in",zoomOut:"Zoom out",zoomReset:"Reset zoom (100%)",zoomFit:"Fit to view",legendMaternal:"Maternal X (recombines)",legendPaternal:"Paternal X (intact)",legendRecombination:"Crossover point",settingsMode:"Mode",settingsModeProbability:"Probability tree",settingsModeRandom:"Random simulation",settingsGenerations:"Generations",settingsShowUnknowns:"Show unknown ancestor slots"},yt={lang:"pl",title:"Drzewo chromosomu X",randomizeBtn:"Losuj ponownie",loading:"Budowanie drzewa dziedziczenia chromosomu X\u2026",emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 drzewo chromosomu X.",emptyError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 przodk\xF3w dla profilu ${t}.`,emptyUnsupportedScenario:"Brak danych do wyboru modelu dziedziczenia chromosomu X.",modelNotice:t=>`Model ${t}. Nieopisane wi\u0119zi uznano za biologiczne. To nie jest wynik badania DNA.`,headingProbability:t=>`Drzewo prawdopodobie\u0144stwa chromosomu X: ${t}`,headingRandom:t=>`Symulacja dziedziczenia chromosomu X: ${t}`,subtitleProbability:"Teoretyczny udzia\u0142 chromosomu X (rekombinacja 50/50 u matki w ka\u017Cdym pokoleniu; ojciec przekazuje sw\xF3j X bez zmian wy\u0142\u0105cznie c\xF3rkom).",subtitleRandom:"Losowa symulacja dziedziczenia chromosomu X. Czerwone kreski oznaczaj\u0105 punkty rekombinacji.",unknownAncestor:"Nieznany",bornPrefix:"ur.",diedPrefix:"zm.",setAsRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",closeDetail:"Zamknij",ahnenLabel:t=>`Ahnentafel #${t}`,zoomIn:"Powi\u0119ksz",zoomOut:"Pomniejsz",zoomReset:"Przywr\xF3\u0107 100%",zoomFit:"Dopasuj widok",legendMaternal:"Chromosom X matki (rekombinacja)",legendPaternal:"Chromosom X ojca (w ca\u0142o\u015Bci)",legendRecombination:"Punkt rekombinacji",settingsMode:"Tryb",settingsModeProbability:"Drzewo prawdopodobie\u0144stwa",settingsModeRandom:"Symulacja losowa",settingsGenerations:"Pokolenia",settingsShowUnknowns:"Poka\u017C nieznane miejsca"},wt={bg:{lang:"bg",title:"\u0414\u044A\u0440\u0432\u043E \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430",randomizeBtn:"\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u0430 \u0433\u0435\u043D\u0435\u0440\u0430\u0446\u0438\u044F",loading:"\u0418\u0437\u0433\u0440\u0430\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u0434\u044A\u0440\u0432\u043E\u0442\u043E \u043D\u0430 \u0443\u043D\u0430\u0441\u043B\u0435\u0434\u044F\u0432\u0430\u043D\u0435 \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430\u2026",emptyNoRoot:"\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u043B\u0438\u0446\u0435, \u0437\u0430 \u0434\u0430 \u0432\u0438\u0434\u0438\u0442\u0435 \u0434\u044A\u0440\u0432\u043E\u0442\u043E \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430.",emptyError:t=>`\u041D\u0435\u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u0434\u0430\u043D\u043D\u0438 \u0437\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435 \u0437\u0430 \u043F\u0440\u043E\u0444\u0438\u043B ${t}.`,emptyUnsupportedScenario:"\u041D\u044F\u043C\u0430 \u043F\u043E\u0434\u0434\u044A\u0440\u0436\u0430\u043D \u0441\u0446\u0435\u043D\u0430\u0440\u0438\u0439 \u0437\u0430 \u0443\u043D\u0430\u0441\u043B\u0435\u0434\u044F\u0432\u0430\u043D\u0435 \u043D\u0430 X \u0437\u0430 \u0442\u043E\u0437\u0438 \u043F\u0440\u043E\u0444\u0438\u043B.",modelNotice:t=>`\u041C\u043E\u0434\u0435\u043B ${t}. \u041D\u0435\u043F\u043E\u0441\u043E\u0447\u0435\u043D\u0438\u0442\u0435 \u0432\u0440\u044A\u0437\u043A\u0438 \u0441\u0435 \u043F\u0440\u0438\u0435\u043C\u0430\u0442 \u0437\u0430 \u0431\u0438\u043E\u043B\u043E\u0433\u0438\u0447\u043D\u0438. \u0422\u043E\u0432\u0430 \u043D\u0435 \u0435 \u0414\u041D\u041A \u0440\u0435\u0437\u0443\u043B\u0442\u0430\u0442.`,headingProbability:t=>`\u0412\u0435\u0440\u043E\u044F\u0442\u043D\u043E\u0441\u0442\u043D\u043E \u0434\u044A\u0440\u0432\u043E \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430 \u0437\u0430 ${t}`,headingRandom:t=>`\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u0430 \u0441\u0438\u043C\u0443\u043B\u0430\u0446\u0438\u044F \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430 \u0437\u0430 ${t}`,subtitleProbability:"\u0422\u0435\u043E\u0440\u0435\u0442\u0438\u0447\u043D\u0438 \u0434\u044F\u043B\u043E\u0432\u0435 \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430 (50/50 \u043C\u0430\u0439\u0447\u0438\u043D\u0430 \u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u044F \u043D\u0430 \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435; \u0431\u0430\u0449\u0438\u0442\u0435 \u043F\u0440\u0435\u0434\u0430\u0432\u0430\u0442 \u0441\u0432\u043E\u044F X \u043D\u0435\u043F\u0440\u043E\u043C\u0435\u043D\u0435\u043D \u0441\u0430\u043C\u043E \u043D\u0430 \u0434\u044A\u0449\u0435\u0440\u0438).",subtitleRandom:"\u0421\u0438\u043C\u0443\u043B\u0438\u0440\u0430\u043D \u0441\u043B\u0443\u0447\u0430\u0435\u043D \u043F\u044A\u0442 \u043D\u0430 \u0443\u043D\u0430\u0441\u043B\u0435\u0434\u044F\u0432\u0430\u043D\u0435 \u043D\u0430 X-\u0445\u0440\u043E\u043C\u043E\u0437\u043E\u043C\u0430\u0442\u0430. \u0427\u0435\u0440\u0432\u0435\u043D\u0438\u0442\u0435 \u043E\u0442\u043C\u0435\u0442\u043A\u0438 \u043F\u043E\u043A\u0430\u0437\u0432\u0430\u0442 \u0441\u0438\u043C\u0443\u043B\u0438\u0440\u0430\u043D\u0438 \u0442\u043E\u0447\u043A\u0438 \u043D\u0430 \u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u044F.",unknownAncestor:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u0435\u043D",bornPrefix:"\u0440.",diedPrefix:"\u043F.",setAsRoot:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435",closeDetail:"\u0417\u0430\u0442\u0432\u043E\u0440\u0438",ahnenLabel:t=>`\u0410\u043D\u0435\u043D\u0442\u0430\u0444\u0435\u043B \u2116${t}`,zoomIn:"\u0423\u0432\u0435\u043B\u0438\u0447\u0438",zoomOut:"\u041D\u0430\u043C\u0430\u043B\u0438",zoomReset:"\u041D\u0443\u043B\u0438\u0440\u0430\u0439 \u043C\u0430\u0449\u0430\u0431\u0430 (100%)",zoomFit:"\u041F\u043E\u043C\u0435\u0441\u0442\u0438 \u0432 \u0438\u0437\u0433\u043B\u0435\u0434\u0430",legendMaternal:"\u041C\u0430\u0439\u0447\u0438\u043D\u0430 X (\u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0438\u0440\u0430)",legendPaternal:"\u0411\u0430\u0449\u0438\u043D\u0430 X (\u0446\u044F\u043B\u0430)",legendRecombination:"\u0422\u043E\u0447\u043A\u0430 \u043D\u0430 \u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u044F",settingsMode:"\u0420\u0435\u0436\u0438\u043C",settingsModeProbability:"\u0412\u0435\u0440\u043E\u044F\u0442\u043D\u043E\u0441\u0442\u043D\u043E \u0434\u044A\u0440\u0432\u043E",settingsModeRandom:"\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u0430 \u0441\u0438\u043C\u0443\u043B\u0430\u0446\u0438\u044F",settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",settingsShowUnknowns:"\u041F\u043E\u043A\u0430\u0436\u0438 \u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0438 \u043C\u0435\u0441\u0442\u0430 \u0437\u0430 \u043F\u0440\u0435\u0434\u0446\u0438"},cs:{lang:"cs",title:"Strom chromozomu X",randomizeBtn:"N\xE1hodn\u011B znovu",loading:"Sestavov\xE1n\xED stromu d\u011Bdi\u010Dnosti chromozomu X\u2026",emptyNoRoot:"Vyberte osobu pro zobrazen\xED stromu chromozomu X.",emptyError:t=>`Nepoda\u0159ilo se na\u010D\xEDst data p\u0159edk\u016F pro profil ${t}.`,emptyUnsupportedScenario:"Pro tento profil nen\xED podporovan\xFD sc\xE9n\xE1\u0159 d\u011Bdi\u010Dnosti X.",modelNotice:t=>`Model ${t}. Neuveden\xE9 vazby jsou pova\u017Eov\xE1ny za biologick\xE9. Nejedn\xE1 se o v\xFDsledek DNA.`,headingProbability:t=>`Pravd\u011Bpodobnostn\xED strom chromozomu X: ${t}`,headingRandom:t=>`N\xE1hodn\xE1 simulace chromozomu X: ${t}`,subtitleProbability:"Teoretick\xE9 pod\xEDly chromozomu X (mate\u0159sk\xE1 rekombinace 50/50 v ka\u017Ed\xE9 generaci; otcov\xE9 p\u0159ed\xE1vaj\xED sv\u016Fj X beze zm\u011Bny pouze dcer\xE1m).",subtitleRandom:"Simulovan\xE1 n\xE1hodn\xE1 cesta d\u011Bdi\u010Dnosti chromozomu X. \u010Cerven\xE9 zna\u010Dky ozna\u010Duj\xED simulovan\xE9 body rekombinace.",unknownAncestor:"Nezn\xE1m\xFD",bornPrefix:"nar.",diedPrefix:"zem\u0159.",setAsRoot:"Zobrazit graf pro tuto osobu",closeDetail:"Zav\u0159\xEDt",ahnenLabel:t=>`Ahnentafel #${t}`,zoomIn:"P\u0159ibl\xED\u017Eit",zoomOut:"Odd\xE1lit",zoomReset:"Obnovit p\u0159ibl\xED\u017Een\xED (100 %)",zoomFit:"P\u0159izp\u016Fsobit zobrazen\xED",legendMaternal:"Mate\u0159sk\xFD X (rekombinuje)",legendPaternal:"Otcovsk\xFD X (cel\xFD)",legendRecombination:"Bod rekombinace",settingsMode:"Re\u017Eim",settingsModeProbability:"Pravd\u011Bpodobnostn\xED strom",settingsModeRandom:"N\xE1hodn\xE1 simulace",settingsGenerations:"Generace",settingsShowUnknowns:"Zobrazit nezn\xE1m\xE1 m\xEDsta p\u0159edk\u016F"},de:{lang:"de",title:"X-Chromosom-Baum",randomizeBtn:"Neu auslosen",loading:"X-Chromosom-Vererbungsbaum wird erstellt\u2026",emptyNoRoot:"W\xE4hlen Sie eine Person aus, um ihren X-Chromosom-Baum anzuzeigen.",emptyError:t=>`Vorfahrendaten f\xFCr Profil ${t} konnten nicht geladen werden.`,emptyUnsupportedScenario:"Kein unterst\xFCtztes X-Vererbungsszenario f\xFCr dieses Profil.",modelNotice:t=>`${t}-Modell. Nicht angegebene Verbindungen gelten als biologisch. Kein DNA-Ergebnis.`,headingProbability:t=>`X-Chromosom-Wahrscheinlichkeitsbaum f\xFCr ${t}`,headingRandom:t=>`X-Chromosom-Zufallssimulation f\xFCr ${t}`,subtitleProbability:"Theoretische X-Chromosom-Anteile (50/50 m\xFCtterliche Rekombination pro Generation; V\xE4ter geben ihr X unver\xE4ndert nur an T\xF6chter weiter).",subtitleRandom:"Simulierter zuf\xE4lliger X-Chromosom-Vererbungspfad. Rote Markierungen zeigen simulierte Rekombinationspunkte.",unknownAncestor:"Unbekannt",bornPrefix:"geb.",diedPrefix:"gest.",setAsRoot:"Diagramm f\xFCr diese Person anzeigen",closeDetail:"Schlie\xDFen",ahnenLabel:t=>`Ahnentafel #${t}`,zoomIn:"Vergr\xF6\xDFern",zoomOut:"Verkleinern",zoomReset:"Zoom zur\xFCcksetzen (100 %)",zoomFit:"An Ansicht anpassen",legendMaternal:"M\xFCtterliches X (rekombiniert)",legendPaternal:"V\xE4terliches X (intakt)",legendRecombination:"Rekombinationspunkt",settingsMode:"Modus",settingsModeProbability:"Wahrscheinlichkeitsbaum",settingsModeRandom:"Zufallssimulation",settingsGenerations:"Generationen",settingsShowUnknowns:"Unbekannte Vorfahrenpl\xE4tze anzeigen"},en:kt,es:{lang:"es",title:"\xC1rbol del cromosoma X",randomizeBtn:"Aleatorizar",loading:"Construyendo el \xE1rbol de herencia del cromosoma X\u2026",emptyNoRoot:"Seleccione una persona para mostrar su \xE1rbol del cromosoma X.",emptyError:t=>`No se pudieron cargar los datos de antepasados del perfil ${t}.`,emptyUnsupportedScenario:"No hay un escenario de herencia X compatible para este perfil.",modelNotice:t=>`Modelo ${t}. Los v\xEDnculos no especificados se asumen biol\xF3gicos. No es un resultado de ADN.`,headingProbability:t=>`\xC1rbol de probabilidad del cromosoma X de ${t}`,headingRandom:t=>`Simulaci\xF3n aleatoria del cromosoma X de ${t}`,subtitleProbability:"Proporciones te\xF3ricas del cromosoma X (recombinaci\xF3n materna 50/50 por generaci\xF3n; los padres transmiten su X intacto solo a sus hijas).",subtitleRandom:"Ruta aleatoria simulada de herencia del cromosoma X. Las marcas rojas indican puntos de recombinaci\xF3n materna simulados.",unknownAncestor:"Desconocido",bornPrefix:"n.",diedPrefix:"f.",setAsRoot:"Mostrar gr\xE1fico de esta persona",closeDetail:"Cerrar",ahnenLabel:t=>`Ahnentafel n.\xBA ${t}`,zoomIn:"Acercar",zoomOut:"Alejar",zoomReset:"Restablecer zoom (100 %)",zoomFit:"Ajustar a la vista",legendMaternal:"X materno (recombina)",legendPaternal:"X paterno (intacto)",legendRecombination:"Punto de recombinaci\xF3n",settingsMode:"Modo",settingsModeProbability:"\xC1rbol de probabilidad",settingsModeRandom:"Simulaci\xF3n aleatoria",settingsGenerations:"Generaciones",settingsShowUnknowns:"Mostrar espacios de antepasados desconocidos"},fi:{lang:"fi",title:"X-kromosomipuu",randomizeBtn:"Arvo uudelleen",loading:"Rakennetaan X-kromosomin periytymispuuta\u2026",emptyNoRoot:"Valitse henkil\xF6 n\xE4hd\xE4ksesi h\xE4nen X-kromosomipuunsa.",emptyError:t=>`Esivanhempien tietojen lataaminen ep\xE4onnistui profiilille ${t}.`,emptyUnsupportedScenario:"T\xE4lle profiilille ei ole tuettua X-periytymismallia.",modelNotice:t=>`${t}-malli. M\xE4\xE4rittelem\xE4tt\xF6m\xE4t yhteydet oletetaan biologisiksi. T\xE4m\xE4 ei ole DNA-tulos.`,headingProbability:t=>`X-kromosomin todenn\xE4k\xF6isyyspuu: ${t}`,headingRandom:t=>`X-kromosomin satunnaissimulaatio: ${t}`,subtitleProbability:"Teoreettiset X-kromosomiosuudet (50/50 \xE4idin rekombinaatio sukupolvea kohden; is\xE4t periytt\xE4v\xE4t X-kromosominsa muuttumattomana vain tytt\xE4rille).",subtitleRandom:"Simuloitu satunnainen X-kromosomin periytymispolku. Punaiset viivat merkitsev\xE4t simuloituja rekombinaatiokohtia.",unknownAncestor:"Tuntematon",bornPrefix:"s.",diedPrefix:"k.",setAsRoot:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle",closeDetail:"Sulje",ahnenLabel:t=>`Ahnentafel #${t}`,zoomIn:"L\xE4henn\xE4",zoomOut:"Loitonna",zoomReset:"Palauta zoomaus (100 %)",zoomFit:"Sovita n\xE4kym\xE4\xE4n",legendMaternal:"\xC4idin X (rekombinoituu)",legendPaternal:"Is\xE4n X (ehj\xE4)",legendRecombination:"Rekombinaatiokohta",settingsMode:"Tila",settingsModeProbability:"Todenn\xE4k\xF6isyyspuu",settingsModeRandom:"Satunnaissimulaatio",settingsGenerations:"Sukupolvet",settingsShowUnknowns:"N\xE4yt\xE4 tuntemattomien esivanhempien paikat"},fr:{lang:"fr",title:"Arbre du chromosome X",randomizeBtn:"G\xE9n\xE9rer",loading:"Construction de l'arbre de transmission du chromosome X\u2026",emptyNoRoot:"S\xE9lectionnez une personne pour afficher son arbre du chromosome X.",emptyError:t=>`Impossible de charger les donn\xE9es des anc\xEAtres pour le profil ${t}.`,emptyUnsupportedScenario:"Aucun sc\xE9nario de transmission X pris en charge pour ce profil.",modelNotice:t=>`Mod\xE8le ${t}. Les liens non pr\xE9cis\xE9s sont suppos\xE9s biologiques. Ce n'est pas un r\xE9sultat ADN.`,headingProbability:t=>`Arbre de probabilit\xE9 du chromosome X de ${t}`,headingRandom:t=>`Simulation al\xE9atoire du chromosome X de ${t}`,subtitleProbability:"Parts th\xE9oriques du chromosome X (recombinaison maternelle 50/50 par g\xE9n\xE9ration ; les p\xE8res transmettent leur X intact uniquement \xE0 leurs filles).",subtitleRandom:"Parcours al\xE9atoire simul\xE9 de transmission du chromosome X. Les traits rouges marquent les points de recombinaison simul\xE9s.",unknownAncestor:"Inconnu",bornPrefix:"n.",diedPrefix:"d.",setAsRoot:"Afficher le graphique pour cette personne",closeDetail:"Fermer",ahnenLabel:t=>`Ahnentafel n\xB0 ${t}`,zoomIn:"Zoomer",zoomOut:"D\xE9zoomer",zoomReset:"R\xE9initialiser le zoom (100 %)",zoomFit:"Ajuster \xE0 la vue",legendMaternal:"X maternel (se recombine)",legendPaternal:"X paternel (intact)",legendRecombination:"Point de recombinaison",settingsMode:"Mode",settingsModeProbability:"Arbre de probabilit\xE9",settingsModeRandom:"Simulation al\xE9atoire",settingsGenerations:"G\xE9n\xE9rations",settingsShowUnknowns:"Afficher les emplacements d'anc\xEAtres inconnus"},hu:{lang:"hu",title:"X-kromosz\xF3ma fa",randomizeBtn:"\xDAjrasorsol\xE1s",loading:"Az X-kromosz\xF3ma \xF6r\xF6kl\u0151d\xE9si f\xE1j\xE1nak \xE9p\xEDt\xE9se\u2026",emptyNoRoot:"V\xE1lasszon ki egy szem\xE9lyt az X-kromosz\xF3ma fa megjelen\xEDt\xE9s\xE9hez.",emptyError:t=>`Nem siker\xFClt bet\xF6lteni az \u0151s\xF6k adatait a(z) ${t} profilhoz.`,emptyUnsupportedScenario:"Ehhez a profilhoz nincs t\xE1mogatott X-\xF6r\xF6kl\u0151d\xE9si modell.",modelNotice:t=>`${t} modell. A meg nem adott kapcsolatok biol\xF3giainak min\u0151s\xFClnek. Ez nem DNS-eredm\xE9ny.`,headingProbability:t=>`X-kromosz\xF3ma val\xF3sz\xEDn\u0171s\xE9gi fa: ${t}`,headingRandom:t=>`X-kromosz\xF3ma v\xE9letlenszer\u0171 szimul\xE1ci\xF3: ${t}`,subtitleProbability:"Elm\xE9leti X-kromosz\xF3ma ar\xE1nyok (50/50 anyai rekombin\xE1ci\xF3 gener\xE1ci\xF3nk\xE9nt; az ap\xE1k v\xE1ltozatlanul csak a l\xE1nyaiknak adj\xE1k tov\xE1bb az X-kromosz\xF3m\xE1jukat).",subtitleRandom:"Szimul\xE1lt v\xE9letlenszer\u0171 X-kromosz\xF3ma \xF6r\xF6kl\u0151d\xE9si \xFAtvonal. A piros jel\xF6l\xE9sek a szimul\xE1lt rekombin\xE1ci\xF3s pontokat mutatj\xE1k.",unknownAncestor:"Ismeretlen",bornPrefix:"sz\xFCl.",diedPrefix:"megh.",setAsRoot:"Diagram megjelen\xEDt\xE9se ehhez a szem\xE9lyhez",closeDetail:"Bez\xE1r\xE1s",ahnenLabel:t=>`Ahnentafel #${t}`,zoomIn:"Nagy\xEDt\xE1s",zoomOut:"Kicsiny\xEDt\xE9s",zoomReset:"Nagy\xEDt\xE1s vissza\xE1ll\xEDt\xE1sa (100%)",zoomFit:"N\xE9zetbe illeszt\xE9s",legendMaternal:"Anyai X (rekombin\xE1l\xF3dik)",legendPaternal:"Apai X (\xE9p)",legendRecombination:"Rekombin\xE1ci\xF3s pont",settingsMode:"M\xF3d",settingsModeProbability:"Val\xF3sz\xEDn\u0171s\xE9gi fa",settingsModeRandom:"V\xE9letlenszer\u0171 szimul\xE1ci\xF3",settingsGenerations:"Gener\xE1ci\xF3k",settingsShowUnknowns:"Ismeretlen \u0151s\xF6k helyeinek megjelen\xEDt\xE9se"},it:{lang:"it",title:"Albero del cromosoma X",randomizeBtn:"Casuale",loading:"Costruzione dell'albero di ereditariet\xE0 del cromosoma X\u2026",emptyNoRoot:"Seleziona una persona per visualizzare il suo albero del cromosoma X.",emptyError:t=>`Impossibile caricare i dati degli antenati per il profilo ${t}.`,emptyUnsupportedScenario:"Nessuno scenario di ereditariet\xE0 X supportato per questo profilo.",modelNotice:t=>`Modello ${t}. I legami non specificati sono considerati biologici. Non \xE8 un risultato del DNA.`,headingProbability:t=>`Albero di probabilit\xE0 del cromosoma X per ${t}`,headingRandom:t=>`Simulazione casuale del cromosoma X per ${t}`,subtitleProbability:"Quote teoriche del cromosoma X (ricombinazione materna 50/50 per generazione; i padri trasmettono il proprio X intatto solo alle figlie).",subtitleRandom:"Percorso casuale simulato di ereditariet\xE0 del cromosoma X. I segni rossi indicano i punti di ricombinazione simulati.",unknownAncestor:"Sconosciuto",bornPrefix:"n.",diedPrefix:"m.",setAsRoot:"Mostra il grafico per questa persona",closeDetail:"Chiudi",ahnenLabel:t=>`Ahnentafel n. ${t}`,zoomIn:"Ingrandisci",zoomOut:"Riduci",zoomReset:"Ripristina zoom (100%)",zoomFit:"Adatta alla vista",legendMaternal:"X materno (ricombina)",legendPaternal:"X paterno (intatto)",legendRecombination:"Punto di ricombinazione",settingsMode:"Modalit\xE0",settingsModeProbability:"Albero di probabilit\xE0",settingsModeRandom:"Simulazione casuale",settingsGenerations:"Generazioni",settingsShowUnknowns:"Mostra spazi per antenati sconosciuti"},nl:{lang:"nl",title:"X-chromosoomboom",randomizeBtn:"Willekeurig",loading:"X-chromosoomoverervingsboom opbouwen\u2026",emptyNoRoot:"Selecteer een persoon om de X-chromosoomboom weer te geven.",emptyError:t=>`Kan vooroudergegevens voor profiel ${t} niet laden.`,emptyUnsupportedScenario:"Geen ondersteund X-overervingsscenario voor dit profiel.",modelNotice:t=>`${t}-model. Niet-gespecificeerde relaties worden als biologisch beschouwd. Geen DNA-resultaat.`,headingProbability:t=>`X-chromosoom-waarschijnlijkheidsboom voor ${t}`,headingRandom:t=>`X-chromosoom-willekeurige simulatie voor ${t}`,subtitleProbability:"Theoretische X-chromosoomaandelen (50/50 recombinatie via de moeder per generatie; vaders geven hun X intact alleen aan dochters door).",subtitleRandom:"Gesimuleerd willekeurig X-chromosoomoverervingspad. Rode streepjes markeren gesimuleerde recombinatiepunten.",unknownAncestor:"Onbekend",bornPrefix:"geb.",diedPrefix:"overl.",setAsRoot:"Diagram voor deze persoon tonen",closeDetail:"Sluiten",ahnenLabel:t=>`Ahnentafel #${t}`,zoomIn:"Inzoomen",zoomOut:"Uitzoomen",zoomReset:"Zoom resetten (100%)",zoomFit:"Aanpassen aan weergave",legendMaternal:"Moederlijk X (recombineert)",legendPaternal:"Vaderlijk X (intact)",legendRecombination:"Recombinatiepunt",settingsMode:"Modus",settingsModeProbability:"Waarschijnlijkheidsboom",settingsModeRandom:"Willekeurige simulatie",settingsGenerations:"Generaties",settingsShowUnknowns:"Onbekende voorouderplaatsen tonen"},pl:yt,pt:{lang:"pt",title:"\xC1rvore do cromossomo X",randomizeBtn:"Aleatorizar",loading:"Construindo a \xE1rvore de heran\xE7a do cromossomo X\u2026",emptyNoRoot:"Selecione uma pessoa para exibir sua \xE1rvore do cromossomo X.",emptyError:t=>`N\xE3o foi poss\xEDvel carregar os dados de antepassados do perfil ${t}.`,emptyUnsupportedScenario:"Nenhum cen\xE1rio de heran\xE7a X compat\xEDvel para este perfil.",modelNotice:t=>`Modelo ${t}. V\xEDnculos n\xE3o especificados s\xE3o assumidos como biol\xF3gicos. N\xE3o \xE9 um resultado de DNA.`,headingProbability:t=>`\xC1rvore de probabilidade do cromossomo X de ${t}`,headingRandom:t=>`Simula\xE7\xE3o aleat\xF3ria do cromossomo X de ${t}`,subtitleProbability:"Parcelas te\xF3ricas do cromossomo X (recombina\xE7\xE3o materna 50/50 por gera\xE7\xE3o; pais transmitem seu X intacto apenas para as filhas).",subtitleRandom:"Caminho aleat\xF3rio simulado de heran\xE7a do cromossomo X. As marcas vermelhas indicam pontos simulados de recombina\xE7\xE3o materna.",unknownAncestor:"Desconhecido",bornPrefix:"n.",diedPrefix:"f.",setAsRoot:"Mostrar gr\xE1fico para esta pessoa",closeDetail:"Fechar",ahnenLabel:t=>`Ahnentafel n\xBA ${t}`,zoomIn:"Ampliar",zoomOut:"Reduzir",zoomReset:"Redefinir zoom (100%)",zoomFit:"Ajustar \xE0 visualiza\xE7\xE3o",legendMaternal:"X materno (recombina)",legendPaternal:"X paterno (intacto)",legendRecombination:"Ponto de recombina\xE7\xE3o",settingsMode:"Modo",settingsModeProbability:"\xC1rvore de probabilidade",settingsModeRandom:"Simula\xE7\xE3o aleat\xF3ria",settingsGenerations:"Gera\xE7\xF5es",settingsShowUnknowns:"Mostrar espa\xE7os de antepassados desconhecidos"},ru:{lang:"ru",title:"\u0414\u0435\u0440\u0435\u0432\u043E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B",randomizeBtn:"\u041F\u0435\u0440\u0435\u043C\u0435\u0448\u0430\u0442\u044C",loading:"\u041F\u043E\u0441\u0442\u0440\u043E\u0435\u043D\u0438\u0435 \u0434\u0435\u0440\u0435\u0432\u0430 \u043D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u044F X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B\u2026",emptyNoRoot:"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u044C \u0435\u0433\u043E \u0434\u0435\u0440\u0435\u0432\u043E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B.",emptyError:t=>`\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0434\u0430\u043D\u043D\u044B\u0435 \u043F\u0440\u0435\u0434\u043A\u043E\u0432 \u0434\u043B\u044F \u043F\u0440\u043E\u0444\u0438\u043B\u044F ${t}.`,emptyUnsupportedScenario:"\u041D\u0435\u0442 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043C\u043E\u0433\u043E \u0441\u0446\u0435\u043D\u0430\u0440\u0438\u044F \u043D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u044F X \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u043F\u0440\u043E\u0444\u0438\u043B\u044F.",modelNotice:t=>`\u041C\u043E\u0434\u0435\u043B\u044C ${t}. \u041D\u0435\u0443\u043A\u0430\u0437\u0430\u043D\u043D\u044B\u0435 \u0441\u0432\u044F\u0437\u0438 \u0441\u0447\u0438\u0442\u0430\u044E\u0442\u0441\u044F \u0431\u0438\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u043C\u0438. \u042D\u0442\u043E \u043D\u0435 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442 \u0414\u041D\u041A-\u0442\u0435\u0441\u0442\u0430.`,headingProbability:t=>`\u0412\u0435\u0440\u043E\u044F\u0442\u043D\u043E\u0441\u0442\u043D\u043E\u0435 \u0434\u0435\u0440\u0435\u0432\u043E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B: ${t}`,headingRandom:t=>`\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u0430\u044F \u0441\u0438\u043C\u0443\u043B\u044F\u0446\u0438\u044F X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B: ${t}`,subtitleProbability:"\u0422\u0435\u043E\u0440\u0435\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0434\u043E\u043B\u0438 X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B (\u043C\u0430\u0442\u0435\u0440\u0438\u043D\u0441\u043A\u0430\u044F \u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u044F 50/50 \u0432 \u043A\u0430\u0436\u0434\u043E\u043C \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0438; \u043E\u0442\u0446\u044B \u043F\u0435\u0440\u0435\u0434\u0430\u044E\u0442 \u0441\u0432\u043E\u044E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0443 \u0446\u0435\u043B\u0438\u043A\u043E\u043C \u0442\u043E\u043B\u044C\u043A\u043E \u0434\u043E\u0447\u0435\u0440\u044F\u043C).",subtitleRandom:"\u0421\u043C\u043E\u0434\u0435\u043B\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u0441\u043B\u0443\u0447\u0430\u0439\u043D\u044B\u0439 \u043F\u0443\u0442\u044C \u043D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u044F X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u044B. \u041A\u0440\u0430\u0441\u043D\u044B\u0435 \u043C\u0435\u0442\u043A\u0438 \u043E\u0431\u043E\u0437\u043D\u0430\u0447\u0430\u044E\u0442 \u0441\u043C\u043E\u0434\u0435\u043B\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0442\u043E\u0447\u043A\u0438 \u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u0438.",unknownAncestor:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u043E",bornPrefix:"\u0440\u043E\u0434.",diedPrefix:"\u0443\u043C.",setAsRoot:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430",closeDetail:"\u0417\u0430\u043A\u0440\u044B\u0442\u044C",ahnenLabel:t=>`\u0410\u043D\u0435\u043D\u0442\u0430\u0444\u0435\u043B\u044C \u2116${t}`,zoomIn:"\u0423\u0432\u0435\u043B\u0438\u0447\u0438\u0442\u044C",zoomOut:"\u0423\u043C\u0435\u043D\u044C\u0448\u0438\u0442\u044C",zoomReset:"\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043C\u0430\u0441\u0448\u0442\u0430\u0431 (100%)",zoomFit:"\u041F\u043E \u0440\u0430\u0437\u043C\u0435\u0440\u0443 \u043E\u043A\u043D\u0430",legendMaternal:"\u041C\u0430\u0442\u0435\u0440\u0438\u043D\u0441\u043A\u0430\u044F X (\u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0438\u0440\u0443\u0435\u0442)",legendPaternal:"\u041E\u0442\u0446\u043E\u0432\u0441\u043A\u0430\u044F X (\u0446\u0435\u043B\u0438\u043A\u043E\u043C)",legendRecombination:"\u0422\u043E\u0447\u043A\u0430 \u0440\u0435\u043A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u0438",settingsMode:"\u0420\u0435\u0436\u0438\u043C",settingsModeProbability:"\u0412\u0435\u0440\u043E\u044F\u0442\u043D\u043E\u0441\u0442\u043D\u043E\u0435 \u0434\u0435\u0440\u0435\u0432\u043E",settingsModeRandom:"\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u0430\u044F \u0441\u0438\u043C\u0443\u043B\u044F\u0446\u0438\u044F",settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",settingsShowUnknowns:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0445 \u043F\u0440\u0435\u0434\u043A\u043E\u0432"},sv:{lang:"sv",title:"X-kromosomtr\xE4d",randomizeBtn:"Slumpa",loading:"Bygger arvstr\xE4d f\xF6r X-kromosom\u2026",emptyNoRoot:"V\xE4lj en person f\xF6r att visa X-kromosomtr\xE4det.",emptyError:t=>`Kunde inte l\xE4sa in anors data f\xF6r profil ${t}.`,emptyUnsupportedScenario:"Inget X-arvsscenario st\xF6ds f\xF6r denna profil.",modelNotice:t=>`${t}-modell. Ospecificerade kopplingar antas vara biologiska. Detta \xE4r inte ett DNA-resultat.`,headingProbability:t=>`Sannolikhetstr\xE4d f\xF6r X-kromosom: ${t}`,headingRandom:t=>`Slumpm\xE4ssig simulering av X-kromosom: ${t}`,subtitleProbability:"Teoretiska X-kromosomandelar (50/50 rekombination fr\xE5n modern per generation; f\xE4der f\xF6r sin X vidare intakt endast till d\xF6ttrar).",subtitleRandom:"Simulerad slumpm\xE4ssig arvsv\xE4g f\xF6r X-kromosom. R\xF6da markeringar visar simulerade rekombinationspunkter.",unknownAncestor:"Ok\xE4nd",bornPrefix:"f.",diedPrefix:"d.",setAsRoot:"Visa diagram f\xF6r denna person",closeDetail:"St\xE4ng",ahnenLabel:t=>`Ahnentafel #${t}`,zoomIn:"Zooma in",zoomOut:"Zooma ut",zoomReset:"\xC5terst\xE4ll zoom (100 %)",zoomFit:"Anpassa till vy",legendMaternal:"Moderns X (rekombinerar)",legendPaternal:"Faderns X (intakt)",legendRecombination:"Rekombinationspunkt",settingsMode:"L\xE4ge",settingsModeProbability:"Sannolikhetstr\xE4d",settingsModeRandom:"Slumpm\xE4ssig simulering",settingsGenerations:"Generationer",settingsShowUnknowns:"Visa ok\xE4nda anplatser"},uk:{lang:"uk",title:"\u0414\u0435\u0440\u0435\u0432\u043E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438",randomizeBtn:"\u0417\u0433\u0435\u043D\u0435\u0440\u0443\u0432\u0430\u0442\u0438 \u0437\u043D\u043E\u0432\u0443",loading:"\u041F\u043E\u0431\u0443\u0434\u043E\u0432\u0430 \u0434\u0435\u0440\u0435\u0432\u0430 \u0443\u0441\u043F\u0430\u0434\u043A\u0443\u0432\u0430\u043D\u043D\u044F X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438\u2026",emptyNoRoot:"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043E\u0441\u043E\u0431\u0443, \u0449\u043E\u0431 \u0432\u0456\u0434\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u0438 \u0457\u0457 \u0434\u0435\u0440\u0435\u0432\u043E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438.",emptyError:t=>`\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0430\u043D\u0456 \u043F\u0440\u0435\u0434\u043A\u0456\u0432 \u0434\u043B\u044F \u043F\u0440\u043E\u0444\u0456\u043B\u044E ${t}.`,emptyUnsupportedScenario:"\u041D\u0435\u043C\u0430\u0454 \u043F\u0456\u0434\u0442\u0440\u0438\u043C\u0443\u0432\u0430\u043D\u043E\u0433\u043E \u0441\u0446\u0435\u043D\u0430\u0440\u0456\u044E \u0443\u0441\u043F\u0430\u0434\u043A\u0443\u0432\u0430\u043D\u043D\u044F X \u0434\u043B\u044F \u0446\u044C\u043E\u0433\u043E \u043F\u0440\u043E\u0444\u0456\u043B\u044E.",modelNotice:t=>`\u041C\u043E\u0434\u0435\u043B\u044C ${t}. \u041D\u0435\u0432\u043A\u0430\u0437\u0430\u043D\u0456 \u0437\u0432\u02BC\u044F\u0437\u043A\u0438 \u0432\u0432\u0430\u0436\u0430\u044E\u0442\u044C\u0441\u044F \u0431\u0456\u043E\u043B\u043E\u0433\u0456\u0447\u043D\u0438\u043C\u0438. \u0426\u0435 \u043D\u0435 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442 \u0414\u041D\u041A-\u0442\u0435\u0441\u0442\u0443.`,headingProbability:t=>`\u0419\u043C\u043E\u0432\u0456\u0440\u043D\u0456\u0441\u043D\u0435 \u0434\u0435\u0440\u0435\u0432\u043E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438: ${t}`,headingRandom:t=>`\u0412\u0438\u043F\u0430\u0434\u043A\u043E\u0432\u0430 \u0441\u0438\u043C\u0443\u043B\u044F\u0446\u0456\u044F X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438: ${t}`,subtitleProbability:"\u0422\u0435\u043E\u0440\u0435\u0442\u0438\u0447\u043D\u0456 \u0447\u0430\u0441\u0442\u043A\u0438 X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438 (\u043C\u0430\u0442\u0435\u0440\u0438\u043D\u0441\u044C\u043A\u0430 \u0440\u0435\u043A\u043E\u043C\u0431\u0456\u043D\u0430\u0446\u0456\u044F 50/50 \u0443 \u043A\u043E\u0436\u043D\u043E\u043C\u0443 \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u0456; \u0431\u0430\u0442\u044C\u043A\u0438 \u043F\u0435\u0440\u0435\u0434\u0430\u044E\u0442\u044C \u0441\u0432\u043E\u044E X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0443 \u0446\u0456\u043B\u043A\u043E\u043C \u043B\u0438\u0448\u0435 \u0434\u043E\u0447\u043A\u0430\u043C).",subtitleRandom:"\u0417\u043C\u043E\u0434\u0435\u043B\u044C\u043E\u0432\u0430\u043D\u0438\u0439 \u0432\u0438\u043F\u0430\u0434\u043A\u043E\u0432\u0438\u0439 \u0448\u043B\u044F\u0445 \u0443\u0441\u043F\u0430\u0434\u043A\u0443\u0432\u0430\u043D\u043D\u044F X-\u0445\u0440\u043E\u043C\u043E\u0441\u043E\u043C\u0438. \u0427\u0435\u0440\u0432\u043E\u043D\u0456 \u043F\u043E\u0437\u043D\u0430\u0447\u043A\u0438 \u0432\u043A\u0430\u0437\u0443\u044E\u0442\u044C \u043D\u0430 \u0437\u043C\u043E\u0434\u0435\u043B\u044C\u043E\u0432\u0430\u043D\u0456 \u0442\u043E\u0447\u043A\u0438 \u0440\u0435\u043A\u043E\u043C\u0431\u0456\u043D\u0430\u0446\u0456\u0457.",unknownAncestor:"\u041D\u0435\u0432\u0456\u0434\u043E\u043C\u043E",bornPrefix:"\u043D\u0430\u0440.",diedPrefix:"\u043F\u043E\u043C.",setAsRoot:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438",closeDetail:"\u0417\u0430\u043A\u0440\u0438\u0442\u0438",ahnenLabel:t=>`\u0410\u043D\u0435\u043D\u0442\u0430\u0444\u0435\u043B\u044C \u2116${t}`,zoomIn:"\u0417\u0431\u0456\u043B\u044C\u0448\u0438\u0442\u0438",zoomOut:"\u0417\u043C\u0435\u043D\u0448\u0438\u0442\u0438",zoomReset:"\u0421\u043A\u0438\u043D\u0443\u0442\u0438 \u043C\u0430\u0441\u0448\u0442\u0430\u0431 (100%)",zoomFit:"\u0423\u043C\u0456\u0441\u0442\u0438\u0442\u0438 \u0443 \u0432\u0456\u043A\u043D\u043E",legendMaternal:"\u041C\u0430\u0442\u0435\u0440\u0438\u043D\u0441\u044C\u043A\u0430 X (\u0440\u0435\u043A\u043E\u043C\u0431\u0456\u043D\u0443\u0454)",legendPaternal:"\u0411\u0430\u0442\u044C\u043A\u0456\u0432\u0441\u044C\u043A\u0430 X (\u0446\u0456\u043B\u043A\u043E\u043C)",legendRecombination:"\u0422\u043E\u0447\u043A\u0430 \u0440\u0435\u043A\u043E\u043C\u0431\u0456\u043D\u0430\u0446\u0456\u0457",settingsMode:"\u0420\u0435\u0436\u0438\u043C",settingsModeProbability:"\u0419\u043C\u043E\u0432\u0456\u0440\u043D\u0456\u0441\u043D\u0435 \u0434\u0435\u0440\u0435\u0432\u043E",settingsModeRandom:"\u0412\u0438\u043F\u0430\u0434\u043A\u043E\u0432\u0430 \u0441\u0438\u043C\u0443\u043B\u044F\u0446\u0456\u044F",settingsGenerations:"\u041F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F",settingsShowUnknowns:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u043D\u0435\u0432\u0456\u0434\u043E\u043C\u0438\u0445 \u043F\u0440\u0435\u0434\u043A\u0456\u0432"}};function W(t){return wt[G(t)]}var We=2,He=7,ke=5;function de(t){let e=W(t);return{sections:[{id:"xtree",title:e.title,fields:[{key:"mode",type:"select",label:e.settingsMode,default:"probability",options:[{value:"probability",label:e.settingsModeProbability},{value:"random",label:e.settingsModeRandom}]},{key:"generations",type:"number",label:e.settingsGenerations,default:ke,min:We,max:He,step:1},{key:"showUnknowns",type:"boolean",label:e.settingsShowUnknowns,default:!1}]}]}}function ye(t){let e=Number(t?.generations??ke);return{mode:t?.mode==="random"?"random":"probability",generations:Number.isInteger(e)&&e>=We&&e<=He?e:ke,showUnknowns:t?.showUnknowns===!0}}var Ye=`/* X-Chromosome Tree \u2014 OAKS v1 Plugin Styles */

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

[data-theme='dark'] .xt-rand-btn:hover,
[data-theme='dark'] .xt-detail-btn.is-primary:hover {
  color: #0f172a;
}

@media (max-width: 600px) {
  .xt-detail {
    bottom: 62px;
    max-width: calc(100% - 28px);
  }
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
`;var St="XTree",Pt=["Id","Name","FirstName","LastNameAtBirth","LastNameCurrent","RealName","Gender","BirthDate","DeathDate","BirthLocation","DeathLocation","Father","Mother"],Et=.45,Nt=3,ce=.15,me=class{ctx;bridge;scope=new _;chrome=new J;style;get notice(){let e=this.rootNumericId?this.people.get(this.rootNumericId)?.Gender:null,o=e==="Female"?"XX":e==="Male"?"XY":"",n=o?this.messages.modelNotice(o):"";return[this.scope.notice(this.messages.lang),n].filter(Boolean).join(" ")}refreshChrome(){this.chrome.update(this.messages,this.notice,this.selectedOaksId,this.currentRootOaksId)}renderCtrl=Ie();infobarLeftEl;legendEl;scrollerEl;stageEl;detailEl;emptyEl;zoomLabelEl;outBtnEl;inBtnEl;fitBtnEl;settings;theme;messages;currentRootOaksId;selectedOaksId;people=new Map;rootNumericId=null;layout=null;randomSeed=42;zoom=1;resizeObserver;userAdjustedZoom=!1;destroyed=!1;isDragging=!1;didDrag=!1;dragStartX=0;dragStartY=0;dragScrollLeft=0;dragScrollTop=0;constructor(e,o){this.ctx=o,this.settings=ye(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=W(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=be(o)}mount(){this.style=ue(Ye,"x-chromosome-tree-oaks-styles"),fe(this.theme),this.buildShell(),this.chrome.mount(),this.refreshChrome(),this.bindInteractions(),this.resizeObserver=new ResizeObserver(([e])=>{!this.destroyed&&!this.userAdjustedZoom&&e&&e.contentRect.width>0&&e.contentRect.height>0&&this.fitZoomToViewport()}),this.resizeObserver.observe(this.scrollerEl),this.renderInfoBar(),this.loadData()}async setRoot(e){this.currentRootOaksId=e,this.detailEl.hidden=!0,await this.loadData()}setSelected(e){if(this.selectedOaksId=e,this.refreshChrome(),this.syncSelectionInPlace(),!e||e===this.currentRootOaksId){this.detailEl.hidden=!0;return}let o=this.layout?.nodes.find(n=>n.oaksId===e);o?this.showDetail(o):this.showOffGraphDetail(e)}async updateSettings(e){let o=this.settings.generations;this.settings=ye(e),this.renderInfoBar(),o!==this.settings.generations?await this.loadData():this.rootNumericId&&this.people.size>0&&this.rebuildAndRender()}setTheme(e){this.theme=e==="dark"?"dark":"light",fe(this.theme),this.layout&&this.renderSvg()}setLocale(e){this.messages=W(e),this.refreshChrome(),this.ctx.setSettingsSchema(de(e)),this.renderInfoBar(),this.updateToolbarTitles(),this.rootNumericId&&this.people.size>0?this.rebuildAndRender():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,o){return Ke({layout:this.layout,rootOaksId:this.currentRootOaksId,notice:this.notice,theme:this.theme,messages:this.messages,format:e,options:o})}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),this.resizeObserver?.disconnect(),this.style?.remove(),this.chrome.destroy(),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),window.removeEventListener("pointercancel",this.onPointerUp)}buildShell(){let e=document.createElement("section");e.className="xt-root",e.setAttribute("aria-label",this.messages.title);let o=document.createElement("header");o.className="xt-infobar",this.infobarLeftEl=document.createElement("div"),this.infobarLeftEl.className="xt-infobar-left",this.legendEl=document.createElement("div"),this.legendEl.className="xt-legend",o.append(this.infobarLeftEl,this.legendEl),this.scrollerEl=document.createElement("div"),this.scrollerEl.className="xt-scroller",this.stageEl=document.createElement("div"),this.stageEl.className="xt-stage",this.scrollerEl.append(this.stageEl),this.detailEl=document.createElement("div"),this.detailEl.className="xt-detail",this.detailEl.hidden=!0,this.emptyEl=document.createElement("div"),this.emptyEl.className="xt-empty",this.emptyEl.hidden=!0;let n=document.createElement("div");n.className="xt-toolbar",this.outBtnEl=document.createElement("button"),this.outBtnEl.type="button",this.outBtnEl.className="xt-toolbar-btn",this.outBtnEl.textContent="\u2212",this.outBtnEl.addEventListener("click",()=>this.setZoom(this.zoom-ce,!0)),this.zoomLabelEl=document.createElement("button"),this.zoomLabelEl.type="button",this.zoomLabelEl.className="xt-toolbar-btn xt-zoom-label",this.zoomLabelEl.textContent="100%",this.zoomLabelEl.addEventListener("click",()=>this.setZoom(1,!0)),this.inBtnEl=document.createElement("button"),this.inBtnEl.type="button",this.inBtnEl.className="xt-toolbar-btn",this.inBtnEl.textContent="+",this.inBtnEl.addEventListener("click",()=>this.setZoom(this.zoom+ce,!0)),this.fitBtnEl=document.createElement("button"),this.fitBtnEl.type="button",this.fitBtnEl.className="xt-toolbar-btn",this.fitBtnEl.textContent="\u2922",this.fitBtnEl.addEventListener("click",()=>{this.userAdjustedZoom=!1,this.fitZoomToViewport()}),this.updateToolbarTitles(),n.append(this.outBtnEl,this.zoomLabelEl,this.inBtnEl,this.fitBtnEl),e.append(o,this.scrollerEl,this.detailEl,this.emptyEl,n),document.getElementById("app").replaceChildren(e)}updateToolbarTitles(){this.outBtnEl.title=this.messages.zoomOut,this.zoomLabelEl.title=this.messages.zoomReset,this.inBtnEl.title=this.messages.zoomIn,this.fitBtnEl.title=this.messages.zoomFit;for(let e of[this.outBtnEl,this.zoomLabelEl,this.inBtnEl,this.fitBtnEl])e.setAttribute("aria-label",e.title)}renderInfoBar(){if(this.infobarLeftEl.replaceChildren(),this.settings.mode==="random"){let n=document.createElement("button");n.type="button",n.className="xt-rand-btn",n.textContent=`\u{1F3B2} ${this.messages.randomizeBtn}`,n.addEventListener("click",()=>{this.randomSeed=this.randomSeed*1103515245+12345>>>0,this.rootNumericId&&this.people.size>0&&this.rebuildAndRender()}),this.infobarLeftEl.append(n)}let e=document.createElement("span");e.className="xt-subtitle",e.textContent=this.settings.mode==="probability"?this.messages.subtitleProbability:this.messages.subtitleRandom,this.infobarLeftEl.append(e),this.legendEl.replaceChildren();let o=[["is-mat",this.messages.legendMaternal],["is-pat",this.messages.legendPaternal]];this.settings.mode==="random"&&o.push(["is-recomb",this.messages.legendRecombination]);for(let[n,r]of o){let i=document.createElement("span");i.className="xt-legend-item";let s=document.createElement("span");s.className=`xt-swatch ${n}`;let l=document.createElement("span");l.textContent=r,i.append(s,l),this.legendEl.append(i)}}bindInteractions(){this.scrollerEl.addEventListener("click",e=>{if(this.didDrag){this.didDrag=!1;return}let n=e.target?.closest(".xt-node.is-known");if(!n){this.detailEl.hidden=!0;return}let r=Number(n.dataset.ahnen),i=this.layout?.nodesByAhnen.get(r);i?.oaksId&&(this.selectedOaksId=i.oaksId,this.refreshChrome(),this.ctx.selectPerson(i.oaksId),this.syncSelectionInPlace(),this.showDetail(i))}),this.scrollerEl.addEventListener("dblclick",e=>{let r=e.target?.closest(".xt-node.is-known")?.dataset.oaksId;r&&r!==this.currentRootOaksId&&(this.detailEl.hidden=!0,this.ctx.setRootPerson(r))}),this.scrollerEl.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();let o=e.deltaY<0?ce:-ce;this.setZoom(this.zoom+o,!0)},{passive:!1}),this.scrollerEl.addEventListener("pointerdown",e=>{e.button!==0||e.target?.closest("button, select, input")||(this.isDragging=!0,this.didDrag=!1,this.dragStartX=e.clientX,this.dragStartY=e.clientY,this.dragScrollLeft=this.scrollerEl.scrollLeft,this.dragScrollTop=this.scrollerEl.scrollTop)}),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),window.addEventListener("pointercancel",this.onPointerUp)}onPointerMove=e=>{if(!this.isDragging)return;let o=e.clientX-this.dragStartX,n=e.clientY-this.dragStartY;!this.didDrag&&Math.hypot(o,n)>4&&(this.userAdjustedZoom=!0,this.didDrag=!0,this.scrollerEl.classList.add("is-panning")),this.didDrag&&(this.scrollerEl.scrollLeft=this.dragScrollLeft-o,this.scrollerEl.scrollTop=this.dragScrollTop-n)};onPointerUp=()=>{this.isDragging&&(this.isDragging=!1,this.scrollerEl.classList.remove("is-panning"))};setZoom(e,o=!1){o&&(this.userAdjustedZoom=!0);let n=Math.round(Math.min(Nt,Math.max(Et,e))*100)/100;this.zoom=n,this.zoomLabelEl.textContent=`${Math.round(n*100)}%`,this.applySvgZoom()}applySvgZoom(){let e=this.stageEl.querySelector("svg.xt-svg");!e||!this.layout||(e.setAttribute("width",String(Math.round(this.layout.width*this.zoom))),e.setAttribute("height",String(Math.round(this.layout.height*this.zoom))))}fitZoomToViewport(){if(!this.layout)return;let e=Math.max(240,this.scrollerEl.clientWidth-24),o=Math.max(180,this.scrollerEl.clientHeight-24),n=e/this.layout.width,r=o/this.layout.height,i=Math.max(.5,Math.min(1,n,r));this.setZoom(i,!1)}showEmpty(e){this.stageEl.replaceChildren(),this.detailEl.hidden=!0,this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:e,signal:o}=this.renderCtrl.begin(),n=new _;if(this.scope=n,this.bridge.clearCache(),this.people.clear(),this.layout=null,this.rootNumericId=null,this.refreshChrome(),this.detailEl.hidden=!0,!this.currentRootOaksId){this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let r=await this.bridge.resolveNumericRootId(this.currentRootOaksId,o,n);if(!e()||this.destroyed)return;let{people:i}=await this.bridge.getScopedPeople(St,[r],Pt,{signal:o,scope:n,ancestors:this.settings.generations,limit:1e3});if(!e()||this.destroyed)return;let s=new Map;for(let a of Object.values(i))a.Id>0&&s.set(a.Id,a);if(s.size===0)throw new Error("No profiles returned");let l=Number(r);if(!s.has(l))throw new Error("Missing requested root");this.rootNumericId=l,this.people=s,this.refreshChrome(),this.hideEmpty(),this.rebuildAndRender()}catch(r){if(Z(r)||!e()||this.destroyed)return;this.people.clear(),this.rootNumericId=null,this.layout=null,this.showEmpty(this.messages.emptyError(this.currentRootOaksId))}}rebuildAndRender(){if(this.rootNumericId===null||this.people.size===0)return;let e=this.people.get(this.rootNumericId)?.Gender;if(e!=="Male"&&e!=="Female"){this.layout=null,this.showEmpty(this.messages.emptyUnsupportedScenario);return}this.layout=Ve({people:this.people,rootNumericId:this.rootNumericId,maxGenerations:this.settings.generations,mode:this.settings.mode,showUnknowns:this.settings.showUnknowns,seed:this.randomSeed,unknownLabel:this.messages.unknownAncestor}),this.renderSvg(),this.userAdjustedZoom?this.applySvgZoom():this.fitZoomToViewport()}syncSelectionInPlace(){let e=this.stageEl.querySelector("svg.xt-svg");if(!e)return;let o=this.theme==="dark",n=o?"#475569":"#cbd5e1",r=o?"#38bdf8":"#2563eb";for(let i of e.querySelectorAll(".xt-node")){let s=!!(this.selectedOaksId&&i.dataset.oaksId===this.selectedOaksId);i.classList.toggle("is-selected",s);let l=i.querySelector("rect:first-child");l&&(l.setAttribute("stroke",s?r:n),l.setAttribute("stroke-width",s?"2.2":"1"))}}renderSvg(){if(!this.layout)return;let e=le(this.layout,this.theme,this.messages,{standalone:!1,selectedOaksId:this.selectedOaksId}),o=new DOMParser().parseFromString(e,"image/svg+xml"),n=document.importNode(o.documentElement,!0),r=this.layout.nodes,i=[...n.querySelectorAll(".xt-node.is-known")],s=new Map;for(let a of i){let u=Number(a.dataset.ahnen);Number.isFinite(u)&&s.set(u,a)}let l=()=>{n.classList.remove("is-tracing"),n.querySelectorAll(".xt-seg.is-traced").forEach(a=>a.classList.remove("is-traced"))};i.forEach(a=>{let u=()=>{l();let p=n.querySelectorAll(`.xt-seg[data-path~="${a.dataset.ahnen}"]`);p.length&&n.classList.add("is-tracing"),p.forEach(f=>f.classList.add("is-traced"))};a.addEventListener("mouseenter",u),a.addEventListener("mouseleave",l),a.addEventListener("focus",u),a.addEventListener("blur",l),a.addEventListener("keydown",p=>{let f=a.dataset.oaksId;if(!(!f||p.repeat)){if(p.key==="Enter")p.preventDefault(),f!==this.currentRootOaksId&&this.ctx.setRootPerson(f);else if(p.key===" ")p.preventDefault(),a.dispatchEvent(new MouseEvent("click",{bubbles:!0}));else if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(p.key)){p.preventDefault();let k=Number(a.dataset.ahnen),g=qe(r,k,p.key),b=g?s.get(g.ahnen):void 0;b&&(a.tabIndex=-1,b.tabIndex=0,b.focus())}}})}),this.stageEl.replaceChildren(n),this.applySvgZoom()}showDetail(e){if(!e.person||!e.oaksId){this.detailEl.hidden=!0;return}let o=e.person;this.detailEl.replaceChildren();let n=document.createElement("div");n.className="xt-detail-top";let r=document.createElement("h3");r.className="xt-detail-name",r.textContent=e.displayName;let i=document.createElement("button");i.type="button",i.className="xt-detail-btn",i.textContent="\xD7",i.title=this.messages.closeDetail,i.addEventListener("click",()=>{this.detailEl.hidden=!0}),n.append(r,i);let s=document.createElement("div");s.className="xt-detail-meta",s.textContent=this.messages.ahnenLabel(e.ahnen);let l=j(o,"BirthDate",{returnUnknown:""}),a=j(o,"DeathDate",{returnUnknown:""});if(this.detailEl.append(n,s),l||o.BirthLocation){let u=document.createElement("div");u.className="xt-detail-meta",u.textContent=`${this.messages.bornPrefix} ${[l,o.BirthLocation].filter(Boolean).join(" \xB7 ")}`,this.detailEl.append(u)}if(a||o.DeathLocation){let u=document.createElement("div");u.className="xt-detail-meta",u.textContent=`${this.messages.diedPrefix} ${[a,o.DeathLocation].filter(Boolean).join(" \xB7 ")}`,this.detailEl.append(u)}if(e.oaksId!==this.currentRootOaksId){let u=document.createElement("div");u.className="xt-detail-actions";let p=document.createElement("button");p.type="button",p.className="xt-detail-btn is-primary",p.textContent=this.messages.setAsRoot,p.addEventListener("click",()=>{e.oaksId&&(this.detailEl.hidden=!0,this.ctx.setRootPerson(e.oaksId))}),u.append(p),this.detailEl.append(u)}this.detailEl.hidden=!1}showOffGraphDetail(e){this.detailEl.replaceChildren();let o=document.createElement("div");o.className="xt-detail-top";let n=document.createElement("h3");n.className="xt-detail-name",n.textContent=this.messages.unknownAncestor;let r=document.createElement("button");r.type="button",r.className="xt-detail-btn",r.textContent="\xD7",r.title=this.messages.closeDetail,r.setAttribute("aria-label",this.messages.closeDetail),r.addEventListener("click",()=>{this.detailEl.hidden=!0}),o.append(n,r);let i=document.createElement("div");i.className="xt-detail-actions";let s=document.createElement("button");s.type="button",s.className="xt-detail-btn is-primary",s.textContent=this.messages.setAsRoot,s.addEventListener("click",()=>{this.detailEl.hidden=!0,this.ctx.setRootPerson(e)}),i.append(s),this.detailEl.append(o,i),this.detailEl.hidden=!1,this.ctx.getPeople({ids:[e],depth:0}).then(l=>{if(this.destroyed||this.selectedOaksId!==e||this.detailEl.hidden)return;let a=l.data.people[0],u=a?.LongName?.trim()||a?.RealName?.trim()||[a?.FirstName,a?.LastNameCurrent||a?.LastNameAtBirth].filter(Boolean).join(" ").trim();u&&(n.textContent=u)}).catch(()=>{})}};function At(){let t=null;return{onInit(e,o){return t=new me(e,o),t.mount(),{settingsSchema:de(e.locale),supportedExports:["svg","png","print-html"]}},onRootPersonChange(e){t?.setRoot(e)},onSelectedPersonChange(e){t?.setSelected(e)},onSettingsChange(e){t?.updateSettings(e)},onThemeChange(e){t?.setTheme(e)},onLocaleChange(e){t?.setLocale(e)},async onExport(e,o){if(!t)throw new Error("Plugin not initialized");return t.handleExport(e,o)},onDestroy(){t?.destroy(),t=null}}}Ce(At);})();
/*!
 * x-chromosome-tree-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/xTree/XTreeView.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc, Greg Clarke, and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
