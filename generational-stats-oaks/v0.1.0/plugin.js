"use strict";(()=>{var U=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},J=new Map;function pe(t){return J.get(t)}function be(t,e){let n=null,r=!1,s=0,a=null,i=new Map,d=new Set,l=null,b=(f,o)=>{!n||r||(o&&o.length>0?n.postMessage(f,o):n.postMessage(f))},m=f=>b(f),k=(f,o,c)=>{if(r||!n)return Promise.reject(new U({code:"CANCELLED",message:"Plugin session is not active"}));if(c?.aborted)return Promise.reject(new U({code:"CANCELLED",message:"Request aborted"}));let p=`p_${++s}`;return new Promise((P,M)=>{let O;if(c){let B=()=>{i.get(p)&&(i.delete(p),m({kind:"notification",method:"cancelRequest",params:{requestId:p}}),M(new U({code:"CANCELLED",message:"Request cancelled"})))};c.addEventListener("abort",B,{once:!0}),O=()=>c.removeEventListener("abort",B)}i.set(p,{resolve:P,reject:M,cleanupAbort:O}),b({kind:"request",requestId:p,method:f,params:o})})},I=f=>({get init(){return a??f},getPeople:(o,c)=>k("getPeople",o,c?.signal),getAncestors:(o,c)=>k("getAncestors",o,c?.signal),getDescendants:(o,c)=>k("getDescendants",o,c?.signal),getAll:o=>k("getAll",{},o?.signal),getMedia:(o,c)=>k("getMedia",o,c?.signal),async getMediaObjectUrl(o,c){let p=await k("getMedia",{mediaId:o,maxWidth:c?.maxWidth,maxHeight:c?.maxHeight},c?.signal),P=new Blob([p.data],{type:p.mimeType||"application/octet-stream"}),M=URL.createObjectURL(P);return d.add(M),J.set(M,P),M},revokeMediaObjectUrl(o){if(d.delete(o)){J.delete(o);try{URL.revokeObjectURL(o)}catch{}}},openPersonLink:(o,c)=>k("openPersonLink",{personId:o,url:c}),selectPerson:o=>m({kind:"notification",method:"selectPerson",params:{personId:o}}),setRootPerson:o=>m({kind:"notification",method:"requestRootPerson",params:{personId:o}}),setPluginState:o=>m({kind:"notification",method:"updatePluginState",params:{pluginState:o}}),setSettingsSchema:o=>m({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:o}}),reportFatalError:(o,c)=>m({kind:"notification",method:"fatalError",params:{message:o,stack:c}})}),u=null,S=async f=>{if(r)return;let o=f.data;if(!(!o||typeof o!="object")){if(o.kind==="response"){let c=i.get(o.requestId);if(!c)return;i.delete(o.requestId),c.cleanupAbort?.();let p=o.payload;p.ok?c.resolve(p.result):c.reject(new U(p.error));return}if(o.kind==="request"&&o.method==="export"){if(!u||!t.onExport){b({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${o.params.format}" is not implemented`}}});return}try{let c=await t.onExport(o.params.format,o.params.options,u),p=c.data instanceof ArrayBuffer?[c.data]:[];b({kind:"response",requestId:o.requestId,payload:{ok:!0,result:c}},p)}catch(c){let p=c instanceof Error?c.message:String(c);b({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:p}}})}return}if(o.kind==="notification")try{switch(o.method){case"init":{a=o.params,u=I(o.params);let c=await t.onInit(o.params,u);m({kind:"notification",method:"ready",params:c});break}case"setRootPerson":{a&&(a={...a,rootPersonId:o.params.personId}),u&&t.onRootPersonChange&&await t.onRootPersonChange(o.params.personId,u);break}case"setSelectedPerson":{a&&(a={...a,selectedPersonId:o.params.personId}),u&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(o.params.personId,u);break}case"setSettings":{a&&(a={...a,settings:o.params.settings}),u&&t.onSettingsChange&&await t.onSettingsChange(o.params.settings,u);break}case"setLocale":{a&&(a={...a,locale:o.params.locale}),u&&t.onLocaleChange&&await t.onLocaleChange(o.params.locale,u);break}case"setTheme":{a&&(a={...a,theme:o.params.theme}),u&&t.onThemeChange&&await t.onThemeChange(o.params.theme,u);break}case"cancelRequest":break}}catch(c){let p=c instanceof Error?c.message:String(c),P=c instanceof Error?c.stack:void 0;m({kind:"notification",method:"fatalError",params:{message:p,stack:P}})}}},g=f=>{n||r||(n=f,n.onmessage=o=>{S(o)},n.start(),m({kind:"notification",method:"booted"}))};if(e?.port)g(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)g(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(g),l=f=>{if(f.source!==window.parent)return;let o=f.data;!o||o.type!=="oaks:bootstrap"||o.protocolVersion!=="1"||!f.ports?.[0]||(l&&(window.removeEventListener("message",l),l=null),g(f.ports[0]))},window.addEventListener("message",l);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!r){r=!0,l&&typeof window<"u"&&(window.removeEventListener("message",l),l=null);for(let[,f]of i)f.cleanupAbort?.(),f.reject(new U({code:"CANCELLED",message:"Plugin destroyed"}));i.clear();for(let f of d){J.delete(f);try{URL.revokeObjectURL(f)}catch{}}if(d.clear(),n){try{n.close()}catch{}n=null}t.onDestroy?.()}}}}var Re={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Oe={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},Te=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function we(t){return t.replace(/[&<>"']/g,e=>Re[e]??e)}function q(t){return t.replace(Te,"").replace(/[&<>"']/g,e=>Oe[e]??e)}function ve(t,e){if(e){let r=document.getElementById(e);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=t,r}let n=document.createElement("style");return e&&(n.id=e),n.textContent=t,(document.head??document.documentElement).appendChild(n),n}function ke(t,e={}){let n=new Map,r=new Map,s=0,a=(i,d)=>{let l=d?.maxWidth??e.maxWidth??"",b=d?.maxHeight??e.maxHeight??"";return`${i}@${l}x${b}`};return{peek(i,d){return n.get(a(i,d))},async get(i,d){let l=a(i,d);if(n.has(l))return n.get(l)??null;let b=r.get(l);if(b)return b;let m=s,k=t.getMediaObjectUrl(i,{maxWidth:d?.maxWidth??e.maxWidth,maxHeight:d?.maxHeight??e.maxHeight,signal:d?.signal}).then(I=>m!==s?(t.revokeMediaObjectUrl(I),null):(n.set(l,I),I)).catch(I=>(m===s&&!X(I)&&n.set(l,null),null)).finally(()=>{r.get(l)===k&&r.delete(l)});return r.set(l,k),k},clear(){s+=1;for(let i of n.values())i&&t.revokeMediaObjectUrl(i);n.clear(),r.clear()}}}function X(t){return!!(t instanceof U&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Ne(){let t=0,e=null,n=()=>{t+=1,e?.abort(),e=null},r=()=>{e?.abort();let s=++t,a=new AbortController;return e=a,{seq:s,signal:a.signal,isCurrent:()=>s===t&&!a.signal.aborted}};return{begin:r,cancel:n,async run(s){let a=r();try{let i=await s(a);return a.isCurrent()?i:void 0}catch(i){if(!a.isCurrent()||X(i))return;throw i}}}}function ye(t){return new Promise((e,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?e(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(t)})}function _e(t){return new Promise((e,n)=>{let r=new Image;r.onload=()=>{let s=r.naturalWidth||r.width,a=r.naturalHeight||r.height;if(s<=0||a<=0){n(new Error("Image has zero dimensions"));return}let i=document.createElement("canvas");i.width=s,i.height=a;let d=i.getContext("2d");if(!d){n(new Error("Could not obtain 2D canvas context"));return}d.drawImage(r,0,0);try{e(i.toDataURL("image/png"))}catch(l){n(l instanceof Error?l:new Error(String(l)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=t})}async function Ge(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=pe(t);if(e)return ye(e);if(typeof Image<"u"&&typeof document<"u")return _e(t);let n=await fetch(t);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return ye(await n.blob())}async function Fe(t){let e=t.cloneNode(!0),n=new Map,r=i=>{let d=n.get(i);return d||(d=Ge(i),n.set(i,d)),d},s=Array.from(e.querySelectorAll("image")),a=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...s.map(async i=>{let d=i.getAttribute("href")??i.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(d.startsWith("blob:"))try{let l=await r(d);i.setAttribute("href",l),i.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&i.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",l)}catch{}}),...a.map(async i=>{let d=i.getAttribute("src")??"";if(d.startsWith("blob:"))try{let l=await r(d);i.setAttribute("src",l)}catch{}})]),e}async function ze(t,e={}){let r=e.inlineBlobImages??!0?await Fe(t):t.cloneNode(!0);for(let s of e.stripSelectors??[])r.querySelectorAll(s).forEach(a=>a.remove());if(e.css){let s=document.createElementNS("http://www.w3.org/2000/svg","style");s.textContent=e.css,r.insertBefore(s,r.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&r.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&r.setAttribute("height",String(Math.round(e.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Se(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function je(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let n=Se(t.getAttribute("width")),r=Se(t.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let s=t.getBoundingClientRect();return{width:Math.max(1,Math.round(s.width||800)),height:Math.max(1,Math.round(s.height||600))}}async function xe(t,e={}){let n=je(t),r=e.width??n.width,s=e.height??n.height,a=e.scale??2;if(!Number.isFinite(r)||!Number.isFinite(s)||r<=0||s<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(a)||a<=0)throw new Error("PNG export scale must be a positive finite number");let i=Math.max(1,Math.round(r)),d=Math.max(1,Math.round(s)),l=Math.max(.25,a),b=e.maxCanvasPixels??64e6;i*l*(d*l)>b&&(l=Math.sqrt(b/(i*d)));let k=await ze(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,stripSelectors:e.stripSelectors,width:i,height:d}),I=new Blob([k],{type:"image/svg+xml;charset=utf-8"}),u=URL.createObjectURL(I);try{let S=await new Promise((c,p)=>{let P=new Image;P.onload=()=>c(P),P.onerror=()=>p(new Error("Failed to load serialized SVG into Image")),P.src=u}),g=document.createElement("canvas");g.width=Math.max(1,Math.round(i*l)),g.height=Math.max(1,Math.round(d*l));let f=g.getContext("2d");if(!f)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(f.fillStyle=e.backgroundColor,f.fillRect(0,0,g.width,g.height)),f.scale(l,l),f.drawImage(S,0,0,i,d),await(await new Promise((c,p)=>{g.toBlob(P=>P?c(P):p(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}finally{URL.revokeObjectURL(u)}}var Q=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],Z=["January","February","March","April","May","June","July","August","September","October","November","December"];function x(t){return typeof t=="string"?t.trim():""}function de(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function ce(t){let e=x(t);if(!e||e.startsWith("0000"))return"unknown";let n=/^(\d{3,4})/.exec(e);if(!n)return"unknown";let r=Number.parseInt(n[1],10);return!Number.isFinite(r)||r<=0?"unknown":`${Math.floor(r/10)*10}s`}function Ie(t){let e=x(t);return e||"0000-00-00"}function ee(t){if(!t)return;let e=Array.isArray(t)?t.map(r=>[String(r.Id??r.Name??""),r]):Object.entries(t);if(e.length===0)return;let n={};for(let[r,s]of e){if(!s||typeof s!="object")continue;let a=te(s,!1),i=a.Id>0?String(a.Id):r;i&&(n[i]=a)}return Object.keys(n).length>0?n:void 0}function te(t,e=!0){let n=de(t.Id),r=x(t.Name)||(n>0?String(n):""),s=x(t.FirstName),a=x(t.MiddleName),i=x(t.RealName)||s,d=x(t.LastNameAtBirth),l=x(t.LastNameCurrent)||d,b=x(t.LongName),m=x(t.LongNamePrivate),k=x(t.ShortName),I=x(t.BirthName),u=x(t.BirthNamePrivate),g=[i||s,l||d].filter(Boolean).join(" ").trim(),f=[x(t.Prefix),s||i,a,d&&l&&d!==l?`(${d}) ${l}`:l||d,x(t.Suffix)].filter(Boolean).join(" ").trim(),o=[s||i,a,d].filter(Boolean).join(" ").trim(),c=b||f||m||g||r||"Unknown",p=m||c,P=k||g||p||c||r||"Unknown",M=I||o||P,O=u||M,B=Ie(t.BirthDate),T=Ie(t.DeathDate),F=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},h={BirthDate:F.BirthDate??(B!=="0000-00-00"?"certain":""),DeathDate:F.DeathDate??(T!=="0000-00-00"?"certain":""),...F},y=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,v=typeof t.IsLiving=="number"?t.IsLiving:T!=="0000-00-00"?0:1,N=x(t.marriage_date)||void 0,$=x(t.marriage_location)||void 0,C=x(t.marriage_end_date)||void 0,{Parents:A,Spouses:w,Children:D,Siblings:L,...j}=t,z={...j,Id:n,Name:r,ShortName:P,BirthName:M,BirthNamePrivate:O,LongName:c,LongNamePrivate:p,RealName:i,FirstName:s,MiddleName:a,LastNameAtBirth:d,LastNameCurrent:l,Gender:x(t.Gender),BirthDate:B,DeathDate:T,BirthDateDecade:x(t.BirthDateDecade)||ce(B),DeathDateDecade:x(t.DeathDateDecade)||ce(T),BirthLocation:x(t.BirthLocation),DeathLocation:x(t.DeathLocation),Father:de(t.Father),Mother:de(t.Mother),IsLiving:v,Privacy:y,DataStatus:h,...N?{marriage_date:N}:{},...$?{marriage_location:$}:{},...C?{marriage_end_date:C}:{}};if(e){let _=ee(A),E=ee(w),W=ee(D),R=ee(L);_&&(z.Parents=_),E&&(z.Spouses=E),W&&(z.Children=W),R&&(z.Siblings=R)}return z}function ne(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function ue(t,e,n={}){if(!t)return n.returnUnknown??"[unknown]";let r=x(t[e]),s=`${e}Decade`,a=x(t[s]),i=n.returnUnknown??"[unknown]";if(!r||r==="0000-00-00")return a&&a!=="unknown"?a:i;let d=r.split("-"),l=Number.parseInt(d[0]??"0",10),b=Number.parseInt(d[1]??"0",10),m=Number.parseInt(d[2]??"0",10);if(!Number.isFinite(l)||l<=0)return a&&a!=="unknown"?a:i;let k=n.formatString??"D MMM YYYY",I=Number.isFinite(b)&&b>=1&&b<=12,u=I&&Number.isFinite(m)&&m>=1&&m<=31,S;if(k==="YYYY")S=String(l);else if(k==="YYYY-MM-DD"){let g=I?String(b).padStart(2,"0"):"00",f=u?String(m).padStart(2,"0"):"00";S=`${String(l).padStart(4,"0")}-${g}-${f}`}else k==="MMMM D, YYYY"?u?S=`${Z[b-1]} ${m}, ${l}`:I?S=`${Z[b-1]} ${l}`:S=String(l):k==="MMM D, YYYY"?u?S=`${Q[b-1]} ${m}, ${l}`:I?S=`${Q[b-1]} ${l}`:S=String(l):k==="D MMMM YYYY"?u?S=`${m} ${Z[b-1]} ${l}`:I?S=`${Z[b-1]} ${l}`:S=String(l):u?S=`${m} ${Q[b-1]} ${l}`:I?S=`${Q[b-1]} ${l}`:S=String(l);if(n.withCertainty!==!1){let g=t.DataStatus?.[e],f=Ue(g,n.statusFormat??"abbreviations");if(f)return`${f} ${S}`}return S}function Ue(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function he(t,e={}){if(!t)return"Unknown";let n=[],r=x(t.Prefix),s=x(t.FirstName)||x(t.RealName),a=x(t.MiddleName),i=e.noNicknames?"":x(t.Nicknames),d=x(t.LastNameAtBirth),l=x(t.LastNameCurrent),b=x(t.Suffix);return r&&n.push(r),s&&n.push(s),a&&n.push(a),i&&n.push(`"${i}"`),d&&l&&d!==l?n.push(`(${d}) ${l}`):(l||d)&&n.push(l||d),b&&n.push(b),n.join(" ").trim()||x(t.LongNamePrivate)||x(t.LongName)||x(t.ShortName)||x(t.Name)||"Unknown"}var H=class extends Error{constructor(e){super(e),this.name="ViewError"}},se=class{close(){}},K=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function re(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function V(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var ae=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,n={}){this.ctx=e,this.callbacks=n,this.mediaCache=ke(e),this.WikiTreeAPI={Person:K,getPerson:(r,s,a,i)=>this.getPerson(r,s,a,i),getPeople:(r,s,a,i)=>this.getPeople(r,s,a,i),getAncestors:(r,s,a,i)=>this.getAncestors(r,s,a,i),getRelatives:(r,s,a,i)=>this.getRelatives(r,s,a,i),postToAPI:(r,s)=>this.postToAPI(r,s),cookie:(r,s)=>this.cookie(r,s)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:r=>this.callbacks.onStatus?.("notice",r),showWarning:r=>this.callbacks.onStatus?.("warning",r),showError:r=>this.callbacks.onStatus?.("error",r),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:r=>{this.infoPanelHtml=r,this.callbacks.onInfoPanel?.(r,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:r=>{let s=this.resolveToOaksId(r);s&&(this.ctx.setRootPerson(s),this.callbacks.onNavigatePerson?.(s))},selectPerson:r=>{let s=this.resolveToOaksId(r);s&&(this.ctx.selectPerson(s),this.callbacks.onSelectPerson?.(s))}}}resolveToOaksId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;if(this.peopleByOaksId.has(n))return n;if(/^\d+$/.test(n)){let r=Number.parseInt(n,10),s=this.numericIdToOaksId.get(r);if(s)return s}return n}resolveToNumericId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;let r=this.oaksIdToNumericId.get(n);if(r!==void 0)return r;if(/^\d+$/.test(n)){let s=Number.parseInt(n,10);if(this.peopleByNumericId.has(s))return s}return null}getCachedPerson(e){let n=String(e).trim();if(n){if(this.peopleByOaksId.has(n))return this.peopleByOaksId.get(n);if(/^\d+$/.test(n))return this.peopleByNumericId.get(Number.parseInt(n,10))}}async getPhotoBlobUrl(e,n=128,r=128){let s=typeof e=="object"?e:this.getCachedPerson(e);if(!s)return null;let a=this.mediaIndex.get(s.Name)??(typeof s.Photo=="string"&&s.Photo?s.Photo:void 0);return a?this.mediaCache.get(a,{maxWidth:n,maxHeight:r}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let n={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:se,ViewError:H,wtDate:ue,wtCompleteName:he},r={};for(let s of Object.keys(n))r[s]=e[s],e[s]=n[s];this.savedGlobals=r,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,n]of Object.entries(this.savedGlobals))n===void 0?delete this.installedTarget[e]:this.installedTarget[e]=n;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e){let n=this.oaksIdToNumericId.get(e);if(n!==void 0)return String(n);let r=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0});this.ingestData(r.data);let s=this.oaksIdToNumericId.get(e);return s!==void 0?String(s):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[r,s]of Object.entries(e.mediaIndex))r&&s&&this.mediaIndex.set(r,s);let n=[];for(let r of e.people??[]){let s=te(r,!0),a=this.storePerson(s);n.push(a);for(let i of[s.Parents,s.Spouses,s.Children,s.Siblings])if(i)for(let d of Object.values(i))this.storePerson(d)}return n}storePerson(e){let n=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),r=ne(n,e);return r.Id>0&&(this.peopleByNumericId.set(r.Id,r),r.Name&&(this.numericIdToOaksId.set(r.Id,r.Name),this.oaksIdToNumericId.set(r.Name,r.Id))),r.Name&&this.peopleByOaksId.set(r.Name,r),r}async getPerson(e,n,r,s){let a=this.resolveToOaksId(n);if(!a)return null;let i=await this.ctx.getPeople({ids:[a],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0});this.ingestData(i.data);let d=this.getCachedPerson(n)??this.getCachedPerson(a);return d?new K(d):null}async getPeople(e,n,r,s={}){let a=re(n);if(a.length===0)return["",{},{}];let i=a.map(o=>({rawKey:o,oaksId:this.resolveToOaksId(o)??o})),d=typeof s.ancestors=="number"&&s.ancestors>0?Math.trunc(s.ancestors):0,l=typeof s.descendants=="number"&&s.descendants>0?Math.trunc(s.descendants):0,b=typeof s.nuclear=="number"&&s.nuclear>0?Math.trunc(s.nuclear):0,m=typeof s.limit=="number"&&s.limit>0?Math.trunc(s.limit):1e3,k=new Map,I=o=>{for(let c of o){let p=c.Id>0?String(c.Id):c.Name;if(!p)continue;let P=k.get(p);k.set(p,ne(P,c))}},u=[];if(d>0)for(let{oaksId:o}of i)u.push(this.ctx.getAncestors({personId:o,generations:d}).then(c=>{I(this.ingestData(c.data))}));if(l>0)for(let{oaksId:o}of i)u.push(this.ctx.getDescendants({personId:o,generations:l}).then(c=>{I(this.ingestData(c.data))}));if(b>0||d===0&&l===0){let o=[...new Set(i.map(c=>c.oaksId))];u.push(this.ctx.getPeople({ids:o,depth:b,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0}).then(c=>{I(this.ingestData(c.data))}))}await Promise.all(u);let S={},g=0;for(let[o,c]of k){if(g>=m)break;S[o]=c,g++}let f={};for(let{rawKey:o,oaksId:c}of i){let p=this.getCachedPerson(o)??this.getCachedPerson(c);p?f[o]={Id:p.Id,Name:p.Name,status:""}:f[o]={status:"Not found"}}return["",f,S]}async getAncestors(e,n,r=5,s){let a=this.resolveToOaksId(n);if(!a)return[];let i=await this.ctx.getAncestors({personId:a,generations:Math.max(0,Math.trunc(r))});return this.ingestData(i.data)}async getRelatives(e,n,r,s={}){let a=re(n);if(a.length===0)return[];let i=a.map(m=>this.resolveToOaksId(m)??m),d=s.getParents!==void 0||s.getChildren!==void 0||s.getSiblings!==void 0||s.getSpouses!==void 0,l=await this.ctx.getPeople({ids:i,depth:0,includeParents:d?!!s.getParents:!0,includeChildren:d?!!s.getChildren:!0,includeSiblings:d?!!s.getSiblings:!0,includeSpouses:d?!!s.getSpouses:!0});this.ingestData(l.data);let b=[];for(let m=0;m<a.length;m++){let k=this.getCachedPerson(a[m])??this.getCachedPerson(i[m]);k&&b.push({key:a[m],person:k})}return b}async postToAPI(e,n){V(n);let r=e.appId??"OAKS",s=e.action;switch(s){case"getPerson":case"getProfile":{let a=e.key??re(e.keys)[0];if(a==null)return[{status:"Missing key"}];let i=await this.getPerson(r,a,e.fields);return V(n),i?[{status:"",user_name:i.getName(),person:i._data,profile:i._data}]:[{status:"Not found",user_name:String(a)}]}case"getPeople":{let[a,i,d]=await this.getPeople(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return V(n),[{status:a,resultByKey:i,people:d}]}case"getAncestors":{let a=e.key??re(e.keys)[0];if(a==null)return[{status:"Missing key",ancestors:[]}];let i=await this.getAncestors(r,a,e.depth??5,e.fields);return V(n),[{status:"",ancestors:i}]}case"getRelatives":{let a=await this.getRelatives(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return V(n),[{status:"",items:a}]}default:throw new H(`WikiTree API action "${s}" is not available in offline OAKS mode.`)}}cookie(e,n){return e===void 0?Object.fromEntries(this.cookieJar.entries()):n===void 0?this.cookieJar.get(e)??null:n===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(n)),String(n))}};function ge(t,e){return new ae(t,e)}function We(t,e,n,r,s){let a=e==="dark",i=s??(a?"#0f172a":"#ffffff"),d=a?"#1e293b":"#f8fafc",l=a?"#1e293b":"#f1f5f9",b=a?"#334155":"#cbd5e1",m=a?"#f1f5f9":"#0f172a",k=a?"#94a3b8":"#64748b",I=a?"#38bdf8":"#0369a1",u=20,S=[44,195,92,78,70,70,76,86,76,82,78,78],g=S.reduce((w,D)=>w+D,0),f=g+u*2,o=30,c=54,p=56,P=c+p+18,M=P+34+t.rows.length*o+u,O=t.mode==="ancestors"?n.ancestors:n.descendants,B=r||n.summaryTitle(t.rootName,O),T=[{label:n.avgGenLength,value:t.overallAvgGenLength!==null?`${t.overallAvgGenLength} ${n.yearsUnit}`:"\u2014"},{label:n.avgLifespan,value:t.overallAvgLifespan!==null?`${t.overallAvgLifespan} ${n.yearsUnit}`:"\u2014"},{label:n.oldestRelative,value:t.oldestOverall?`${t.oldestOverall.displayName} (${n.yearsOld(t.oldestOverall.age.annotatedAge)})`:"\u2014"}],F=12,h=(g-F*(T.length-1))/T.length,y=[];T.forEach((w,D)=>{let L=u+D*(h+F);y.push(`<clipPath id="st-card-${D}"><rect x="${L+6}" y="${c}" width="${Math.max(20,h-14)}" height="${p}"/></clipPath>`)});let v=u;S.forEach((w,D)=>{y.push(`<clipPath id="st-col-${D}"><rect x="${v+2}" y="${P}" width="${Math.max(10,w-6)}" height="${M-P}"/></clipPath>`),v+=w});let N=[`<svg xmlns="http://www.w3.org/2000/svg" width="${f}" height="${M}" viewBox="0 0 ${f} ${M}">`,`<defs>${y.join("")}</defs>`,`<rect width="100%" height="100%" fill="${i}"/>`,`<text x="${u}" y="${u+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" font-weight="700" fill="${m}">${q(B)}</text>`];T.forEach((w,D)=>{let L=u+D*(h+F);N.push(`<rect x="${L}" y="${c}" width="${h}" height="${p}" rx="8" fill="${d}" stroke="${b}"/>`,`<g clip-path="url(#st-card-${D})"><text x="${L+12}" y="${c+20}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" fill="${k}">${q(w.label)}</text><text x="${L+12}" y="${c+42}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="13.5" font-weight="700" fill="${I}">${q(w.value)}</text></g>`)});let $=[n.colGen,n.colRelation,n.colProfiles,n.colWithBirth,n.colEarliest,n.colLatest,n.colAvgBirth,n.colAvgMarrAge,n.colGenLength,n.colAvgLifespan,n.colAvgChildren,n.colAvgSiblings],C=u;N.push(`<rect x="${u}" y="${P}" width="${g}" height="34" fill="${l}" stroke="${b}"/>`),$.forEach((w,D)=>{N.push(`<g clip-path="url(#st-col-${D})"><text x="${C+8}" y="${P+21}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="${k}">${q(w)}</text></g>`),C+=S[D]});let A=w=>w===null?"\u2014":String(w);return t.rows.forEach((w,D)=>{let L=P+34+D*o,j=D%2===1?d:i;N.push(`<rect x="${u}" y="${L}" width="${g}" height="${o}" fill="${j}" stroke="${b}" stroke-width="0.75"/>`);let z=t.mode==="ancestors"&&!t.includeSiblings?`${w.profileCount} (${w.uniqueCount}) / ${w.expectedCount}`:String(w.uniqueCount),_=[String(w.generationNumber),w.relationLabel,z,`${w.withBirthYear}/${w.uniqueCount}`,A(w.earliestBirthYear),A(w.latestBirthYear),A(w.avgBirthYear),A(w.avgMarriageAge),A(w.genLength),A(w.avgLifespan),A(w.avgChildren),A(w.avgSiblings)],E=u;_.forEach((W,R)=>{N.push(`<g clip-path="url(#st-col-${R})"><text x="${E+8}" y="${L+19}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="${R===1?"600":"400"}" fill="${R===1?I:m}">${q(W)}</text></g>`),E+=S[R]})}),N.push("</svg>"),N.join("")}async function Pe(t,e,n){let r=e==="print-html"?"light":t.theme,s=typeof n?.backgroundColor=="string"?n.backgroundColor:e==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#ffffff",a=We(t.report,r,t.messages,typeof n?.title=="string"?n.title:void 0,s),i=(t.rootOaksId||"stats").replace(/[^a-zA-Z0-9_-]+/g,"_");if(e==="svg")return{mimeType:"image/svg+xml",data:a,filename:`${i}-stats.svg`};if(e==="png"){let d=new DOMParser().parseFromString(a,"image/svg+xml").documentElement,l=typeof n?.scale=="number"&&Number.isFinite(n.scale)&&n.scale>0?n.scale:2;return{mimeType:"image/png",data:await xe(d,{scale:l,backgroundColor:s,inlineBlobImages:!1}),filename:`${i}-stats.png`}}if(e==="print-html")return{mimeType:"text/html",data:`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${we(`${t.messages.title} \u2014 ${t.report.rootName}`)}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; }
  </style>
</head>
<body>${a}</body>
</html>`,filename:`${i}-stats.html`};throw new Error(`Unsupported export format: ${e}`)}var Ye={title:"Generational Statistics",ancestors:"Ancestors",descendants:"Descendants",loading:"Calculating generational statistics\u2026",emptyNoRoot:"Select a person to compute generational statistics.",emptyError:t=>`Unable to load profiles for ${t}.`,summaryTitle:(t,e)=>`Statistics for ${t} (${e})`,avgGenLength:"Avg. Generation Length",avgLifespan:"Avg. Lifespan",oldestRelative:"Oldest Relative",oldestMale:"Oldest Male",oldestFemale:"Oldest Female",yearsOld:t=>`${t} yrs`,yearsUnit:"yrs",colGen:"Gen",colRelation:"Relation",colProfiles:"Profiles",colWithBirth:"w/ Birth Yr",colEarliest:"Earliest",colLatest:"Latest",colAvgBirth:"Avg Birth",colAvgMarrAge:"Marr. Age",colGenLength:"Gen Len",colAvgLifespan:"Lifespan",colAvgChildren:"Children",colAvgSiblings:"Siblings",drilldownHint:"Click a relation to inspect people in that generation.",closeDrilldown:"Close",drillColName:"Name",drillColBirth:"Birth",drillColMarrAge:"Marr. Age",drillColMarriage:"Marriage",drillColDeathAge:"Lifespan",drillColDeath:"Death",drillColChildren:"Children",drillColSiblings:"Siblings",focusPerson:"Set as root",relationName(t,e,n){let r=e==="ancestors"&&n?" & siblings":"";return t===0?e==="ancestors"&&n?"Self & siblings":"Self":e==="ancestors"?t===1?`Parents${r}`:t===2?`Grandparents${r}`:t===3?`Great-Grandparents${r}`:`${t-2}\xD7 Great-Grandparents${r}`:t===1?"Children":t===2?"Grandchildren":t===3?"Great-Grandchildren":`${t-2}\xD7 Great-Grandchildren`}},qe={title:"Statystyki pokoleniowe",ancestors:"Przodkowie",descendants:"Potomkowie",loading:"Obliczanie statystyk pokoleniowych\u2026",emptyNoRoot:"Wybierz osob\u0119, aby obliczy\u0107 statystyki pokoleniowe.",emptyError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 profili dla ${t}.`,summaryTitle:(t,e)=>`Statystyki dla: ${t} (${e})`,avgGenLength:"\u015Ar. d\u0142ugo\u015B\u0107 pokolenia",avgLifespan:"\u015Ar. d\u0142ugo\u015B\u0107 \u017Cycia",oldestRelative:"Najstarsza osoba",oldestMale:"Najstarszy m\u0119\u017Cczyzna",oldestFemale:"Najstarsza kobieta",yearsOld:t=>`${t} lat`,yearsUnit:"lat",colGen:"Pok.",colRelation:"Relacja",colProfiles:"Profile",colWithBirth:"Z rokiem ur.",colEarliest:"Najwcz. ur.",colLatest:"Najp\xF3\u017An. ur.",colAvgBirth:"\u015Ar. rok ur.",colAvgMarrAge:"\u015Ar. wiek \u015Bl.",colGenLength:"D\u0142. pokol.",colAvgLifespan:"\u015Ar. \u017Cycie",colAvgChildren:"\u015Ar. dzieci",colAvgSiblings:"\u015Ar. rodz.",drilldownHint:"Kliknij relacj\u0119, aby zobaczy\u0107 osoby w danym pokoleniu.",closeDrilldown:"Zamknij",drillColName:"Osoba",drillColBirth:"Urodzenie",drillColMarrAge:"Wiek \u015Bl.",drillColMarriage:"\u015Alub",drillColDeathAge:"Wiek",drillColDeath:"\u015Amier\u0107",drillColChildren:"Dzieci",drillColSiblings:"Rodz.",focusPerson:"Ustaw jako korze\u0144",relationName(t,e,n){let r=e==="ancestors"&&n?" i rodze\u0144stwo":"";return t===0?e==="ancestors"&&n?"Osoba g\u0142\xF3wna i rodze\u0144stwo":"Osoba g\u0142\xF3wna":e==="ancestors"?t===1?`Rodzice${r}`:t===2?`Dziadkowie${r}`:t===3?`Pradziadkowie${r}`:`${t-2}\xD7 Pradziadkowie${r}`:t===1?"Dzieci":t===2?"Wnuki":t===3?"Prawnuki":`${t-2}\xD7 Prawnuki`}};function fe(t){return(t??"en").toLowerCase().startsWith("pl")?qe:Ye}function ie(t){let e=t.toLowerCase().startsWith("pl");return{sections:[{id:"stats",title:e?"Statystyki pokoleniowe":"Generational Statistics",fields:[{key:"mode",type:"select",label:e?"Tryb":"Mode",default:"ancestors",options:[{value:"ancestors",label:e?"Przodkowie":"Ancestors"},{value:"descendants",label:e?"Potomkowie":"Descendants"}]},{key:"generations",type:"select",label:e?"Maks. pokole\u0144":"Max Generations",default:String(5),options:Array.from({length:9},(n,r)=>{let s=String(2+r);return{value:s,label:s}})},{key:"gender",type:"select",label:e?"P\u0142e\u0107":"Gender Filter",default:"",options:[{value:"",label:e?"Wszystkie":"All"},{value:"Male",label:e?"Tylko m\u0119\u017Cczy\u017Ani":"Males only"},{value:"Female",label:e?"Tylko kobiety":"Females only"}]},{key:"includeSiblings",type:"boolean",label:e?"Uwzgl\u0119dnij rodze\u0144stwo":"Include siblings (Ancestors)",default:!1}]}]}}function me(t){let e=t?.mode==="descendants"?"descendants":"ancestors",n=Number(t?.generations??5),r=Number.isInteger(n)&&n>=2&&n<=10?n:5,s=t?.gender==="Male"||t?.gender==="Female"?t.gender:"";return{mode:e,generations:r,gender:s,includeSiblings:t?.includeSiblings===!0}}var Ae=["","<",">","~","<~",">~"],Ve=[["","<",">","~","<~",">~"],[">","~",">",">~","~",">~"],["<","<","~","<~","<~","~"],["~","<~",">~","~","<~",">~"],[">~","~",">~",">~","~",">~"],["<~","<~","~","<~","<~","~"]],He=["<~","<","","~",">",">~"],Ke=[-.2,-.1,0,.1,.2,.3];function oe(t,e="",n=""){let r=(t||"").trim()||"0000-00-00",s="",a=r;if(r==="0000-00-00"||!/^\d{4}-\d{2}-\d{2}$/.test(r)){let m=(e||"").trim();if(m&&m!=="unknown"&&/^\d{3,4}0s$/.test(m))r=m.replace(/0s$/,"5-01-01"),s="~",a=m;else return{date:"0000-00-00",annotation:"",display:""}}let i=r.split("-"),d=i[0]??"0000",l=i[1]??"00",b=i[2]??"00";return d==="0000"?{date:"0000-00-00",annotation:"",display:""}:(l==="00"?(r=`${d}-07-02`,s="~",a=d):b==="00"&&(r=`${d}-${l}-15`,s="~",a=`${d}-${l}`),n&&((n==="certain"||n==="")&&s!=="~"?s="":n==="guess"?s="~":n==="before"?s=`<${s}`:n==="after"?s=`>${s}`:s!=="~"&&(s="~")),{date:r,annotation:s,display:a})}function Je(t){if(!t.Spouses)return{date:"0000-00-00",annotation:"",display:""};let e="0000-00-00",n="",r=Number.POSITIVE_INFINITY;for(let s of Object.values(t.Spouses)){let a=typeof s.marriage_date=="string"&&s.marriage_date||typeof s.MarriageDate=="string"&&String(s.MarriageDate)||"0000-00-00",i=oe(a);if(i.date==="0000-00-00")continue;let d=Date.parse(`${i.date}T00:00:00Z`);Number.isFinite(d)&&d<r&&(r=d,e=a,n=s.DataStatus?.MarriageDate??s.DataStatus?.marriage_date??"")}return oe(e,"",n)}function Xe(t,e){let n=Date.parse(`${t}T00:00:00Z`),r=Date.parse(`${e}T00:00:00Z`);if(!Number.isFinite(n)||!Number.isFinite(r))return null;let s=(r-n)/(365.2425*24*60*60*1e3);return s<-1||s>130?null:s}function Qe(t,e){let n=Ae.indexOf(t),r=Ae.indexOf(e);return n>=0&&r>=0?Ve[n][r]:"~"}function Ce(t,e){if(t.date==="0000-00-00"||e.date==="0000-00-00")return{age:null,annotation:"",annotatedAge:"",sortValue:-9999};let n=Xe(t.date,e.date);if(n===null)return{age:null,annotation:"",annotatedAge:"",sortValue:-9999};let r=n<0?-Math.floor(Math.abs(n)):Math.floor(n),s=Qe(t.annotation,e.annotation),a=He.indexOf(s),i=a>=0?Ke[a]:0;return{age:n,annotation:s,annotatedAge:`${s}${r}`,sortValue:r+i}}function Y(t){if(t.length===0)return null;let e=t.reduce((n,r)=>n+r,0);return Math.round(e/t.length)}function De(t){return t.BirthName||t.BirthNamePrivate||t.ShortName||t.LongNamePrivate||t.Name||`Profile ${t.Id}`}function Ee(t){let{people:e,rootNumericId:n,maxGenerations:r,mode:s,gender:a,includeSiblings:i,messages:d}=t,l=e.get(n),b=Math.max(0,r-1);if(!l)return{rootName:String(n),rootOaksId:String(n),mode:s,gender:a,includeSiblings:i,rows:[],overallAvgGenLength:null,overallAvgLifespan:null,oldestOverall:null,oldestMale:null,oldestFemale:null};let m=new Map,k=new Map,I=(h,y)=>{if(!h||!y||h===y)return;let v=m.get(h);v||(v=new Set,m.set(h,v)),v.add(y)},u=(h,y)=>{if(!h||!y||h===y)return;let v=k.get(h);v||(v=new Set,k.set(h,v)),v.add(y)};for(let h of e.values()){if(h.Father&&I(h.Father,h.Id),h.Mother&&I(h.Mother,h.Id),h.Children)for(let y of Object.values(h.Children))y.Id&&I(h.Id,y.Id);if(h.Parents)for(let y of Object.values(h.Parents))y.Id&&I(y.Id,h.Id);if(h.Siblings)for(let y of Object.values(h.Siblings))y.Id&&(u(h.Id,y.Id),u(y.Id,h.Id))}for(let h of m.values()){let y=[...h];for(let v=0;v<y.length;v++)for(let N=v+1;N<y.length;N++)u(y[v],y[N]),u(y[N],y[v])}let S=new Map,g=new Set,f=(h,y)=>{let v=S.get(h);v||(v=new Map,S.set(h,v)),v.set(y,(v.get(y)??0)+1)},o=0;if(s==="ancestors"){g.add(l.Id),f(l.Id,0);let h=[{id:l.Id,degree:0,path:new Set([l.Id])}];for(;h.length>0;){let{id:y,degree:v,path:N}=h.shift();if(v>=b)continue;let $=e.get(y);if(!$)continue;let C=[$.Father,$.Mother].filter(A=>A>0&&e.has(A));for(let A of C){if(N.has(A))continue;let w=v+1;o=Math.max(o,w),g.add(A),f(A,w);let D=new Set(N);D.add(A),h.push({id:A,degree:w,path:D})}}if(i){let y=[...g];for(let v of y){let N=S.get(v);if(!N)continue;let $=k.get(v);if($){for(let C of $)if(!(g.has(C)||!e.has(C)))for(let A of N.keys()){let w=S.get(C);w||(w=new Map,S.set(C,w)),w.has(A)||w.set(A,1)}}}}}else{let h=new Set([l.Id]);f(l.Id,0);let y=[{id:l.Id,degree:0}];for(;y.length>0;){let{id:v,degree:N}=y.shift();if(N>=b)continue;let $=m.get(v);if($)for(let C of $){if(h.has(C)||!e.has(C))continue;h.add(C);let A=N+1;o=Math.max(o,A),f(C,A),y.push({id:C,degree:A})}}}let c=new Map,p=h=>{let y=c.get(h.Id);if(y)return y;let v=oe(h.BirthDate,h.BirthDateDecade,h.DataStatus?.BirthDate),N=oe(h.DeathDate,h.DeathDateDecade,h.DataStatus?.DeathDate),$=Je(h),C=S.get(h.Id),A=C?[...C.values()].reduce((D,L)=>D+L,0):1,w={person:h,displayName:De(h),oaksId:h.Name||String(h.Id),isDirectAncestor:g.has(h.Id),isDuplicate:A>1,birth:v,marriage:$,death:N,ageAtMarriage:Ce(v,$),ageAtDeath:Ce(v,N),childrenCount:m.get(h.Id)?.size??0,siblingsCount:k.get(h.Id)?.size??0};return c.set(h.Id,w),w},P=null,M=null,O=null,B=[];for(let h=0;h<=o;h++){let y=[],v=0,N=[],$=[],C=[],A=[],w=[];for(let[L,j]of S){let z=j.get(h);if(!z)continue;let _=e.get(L);if(!_||a&&_.Gender!==a&&_.Id!==l.Id)continue;let E=p(_);y.push(E),v+=z;let W=E.birth.date!=="0000-00-00"?Number.parseInt(E.birth.date.slice(0,4),10):NaN;if(Number.isFinite(W)&&W>0&&N.push(W),E.ageAtMarriage.age!==null&&E.ageAtMarriage.age>=10&&$.push(E.ageAtMarriage.age),E.ageAtDeath.age!==null&&E.ageAtDeath.age>=0){C.push(E.ageAtDeath.age);let R={displayName:E.displayName,oaksId:E.oaksId,age:E.ageAtDeath};(!P||R.age.sortValue>P.age.sortValue)&&(P=R),_.Gender==="Male"&&(!M||R.age.sortValue>M.age.sortValue)&&(M=R),_.Gender==="Female"&&(!O||R.age.sortValue>O.age.sortValue)&&(O=R)}(s==="descendants"||E.isDirectAncestor)&&A.push(E.childrenCount),w.push(E.siblingsCount)}N.sort((L,j)=>L-j),y.sort((L,j)=>L.birth.date.localeCompare(j.birth.date));let D=Y(N);B.push({degree:h,generationNumber:h+1,relationLabel:d.relationName(h,s,i),profileCount:v,uniqueCount:y.length,expectedCount:Math.pow(2,h),withBirthYear:N.length,earliestBirthYear:N.length>0?N[0]:null,latestBirthYear:N.length>0?N[N.length-1]:null,avgBirthYear:D,avgMarriageAge:Y($),genLength:null,avgLifespan:Y(C),avgChildren:h===0&&s==="ancestors"?null:Y(A),avgSiblings:h===0&&s==="descendants"?null:Y(w),people:y})}let T=[],F=[];for(let h=0;h<B.length;h++){let y=B[h];if(y.avgLifespan!==null&&F.push(y.avgLifespan),h>0){let v=B[h-1];if(v.avgBirthYear!==null&&y.avgBirthYear!==null){let N=s==="ancestors"?v.avgBirthYear-y.avgBirthYear:y.avgBirthYear-v.avgBirthYear;N>0&&(y.genLength=N,T.push(N))}}}return{rootName:De(l),rootOaksId:l.Name||String(l.Id),mode:s,gender:a,includeSiblings:i,rows:B,overallAvgGenLength:Y(T),overallAvgLifespan:Y(F),oldestOverall:P,oldestMale:M,oldestFemale:O}}var Me=`/* Generational Statistics \u2014 OAKS v1 Plugin Styles */

:root {
  --st-bg: #ffffff;
  --st-surface: #f8fafc;
  --st-surface-alt: #f1f5f9;
  --st-text: #0f172a;
  --st-muted: #64748b;
  --st-border: #cbd5e1;
  --st-accent: #0369a1;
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
  --st-accent: #38bdf8;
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
`;var $e="Stats",Le=["Id","Name","BirthDate","BirthDateDecade","DeathDate","DeathDateDecade","Father","Mother","Derived.BirthName","Derived.BirthNamePrivate","Gender","Spouses","Parents","Children","Siblings"],le=class{ctx;bridge;renderCtrl=Ne();bodyEl;emptyEl;settings;theme;messages;currentRootOaksId;currentRootNumericId=null;selectedOaksId;people=new Map;report=null;openDrillDegree=null;drillSortKey="birth";drillSortAsc=!0;destroyed=!1;constructor(e,n){this.ctx=n,this.settings=me(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=fe(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=ge(n)}async mount(){ve(Me,"generational-stats-oaks-styles"),document.documentElement.dataset.theme=this.theme,this.buildShell(),await this.loadData()}async setRoot(e){this.currentRootOaksId=e,this.openDrillDegree=null,await this.loadData()}setSelected(e){this.selectedOaksId=e,this.syncSelectedRows()}async updateSettings(e){let n=this.settings;this.settings=me(e),n.mode!==this.settings.mode||n.generations!==this.settings.generations||n.includeSiblings!==this.settings.includeSiblings?(this.openDrillDegree=null,await this.loadData()):this.recomputeAndRender()}setTheme(e){this.theme=e==="dark"?"dark":"light",document.documentElement.dataset.theme=this.theme}setLocale(e){this.messages=fe(e),this.ctx.setSettingsSchema(ie(e)),this.currentRootNumericId&&this.people.size>0?this.recomputeAndRender():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,n){if(!this.report||this.report.rows.length===0)throw new Error("No statistics available to export.");return Pe({report:this.report,rootOaksId:this.currentRootOaksId,theme:this.theme,messages:this.messages},e,n)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy()}buildShell(){let e=document.getElementById("app")??document.body,n=document.createElement("section");n.className="st-root",n.setAttribute("aria-label",this.messages.title),this.bodyEl=document.createElement("div"),this.bodyEl.className="st-body",this.emptyEl=document.createElement("div"),this.emptyEl.className="st-empty",this.emptyEl.hidden=!0,n.append(this.bodyEl,this.emptyEl),e.replaceChildren(n)}showEmpty(e){this.bodyEl.replaceChildren(),this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:e}=this.renderCtrl.begin();if(!this.currentRootOaksId){this.people.clear(),this.report=null,this.currentRootNumericId=null,this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let n=await this.bridge.resolveNumericRootId(this.currentRootOaksId);if(!e()||this.destroyed)return;let r=this.settings.generations,[,,s]=await this.bridge.WikiTreeAPI.getPeople($e,[n],Le,this.settings.mode==="ancestors"?{ancestors:r,limit:2e3}:{descendants:r,limit:2e3});if(!e()||this.destroyed)return;let a=new Map,i=b=>{for(let m of Object.values(b))m.Id>0&&a.set(m.Id,m)};if(i(s),this.settings.mode==="ancestors"&&this.settings.includeSiblings){let b=[];for(let m of a.values())if(m.Siblings)for(let k of Object.values(m.Siblings))k.Id>0&&!a.has(k.Id)&&b.push(String(k.Id));if(b.length>0){let[,,m]=await this.bridge.WikiTreeAPI.getPeople($e,b.slice(0,500),Le,{limit:500});if(!e()||this.destroyed)return;i(m)}}if(a.size===0)throw new Error("No profiles returned");let d=Number(n),l=a.has(d)?d:a.values().next().value.Id;this.people=a,this.currentRootNumericId=l,this.hideEmpty(),this.recomputeAndRender()}catch(n){if(X(n)||!e()||this.destroyed)return;this.people.clear(),this.report=null,this.bodyEl.replaceChildren(),this.hideEmpty();let r=document.createElement("div");r.className="st-error",r.textContent=this.messages.emptyError(this.currentRootOaksId),this.bodyEl.append(r)}}recomputeAndRender(){this.currentRootNumericId===null||this.people.size===0||(this.report=Ee({people:this.people,rootNumericId:this.currentRootNumericId,maxGenerations:this.settings.generations,mode:this.settings.mode,gender:this.settings.gender,includeSiblings:this.settings.includeSiblings,messages:this.messages}),this.renderReport())}renderReport(){if(!this.report)return;let e=this.report;this.bodyEl.replaceChildren();let n=e.mode==="ancestors"?this.messages.ancestors:this.messages.descendants,r=document.createElement("h2");r.className="st-heading",r.textContent=this.messages.summaryTitle(e.rootName,n),this.bodyEl.append(r);let s=document.createElement("div");s.className="st-cards";let a=(g,f)=>{let o=document.createElement("div");o.className="st-card";let c=document.createElement("span");c.className="st-card-label",c.textContent=g;let p=document.createElement("span");return p.className="st-card-value",p.textContent=f,o.append(c,p),o},i=(g,f)=>{let o=document.createElement("div");o.className="st-card";let c=document.createElement("span");if(c.className="st-card-label",c.textContent=g,o.append(c),f){let p=document.createElement("button");p.type="button",p.className="st-card-link",p.textContent=`${f.displayName} (${this.messages.yearsOld(f.age.annotatedAge)})`,p.addEventListener("click",()=>this.selectOaksPerson(f.oaksId)),o.append(p)}else{let p=document.createElement("span");p.className="st-card-value",p.textContent="\u2014",o.append(p)}return o};s.append(a(this.messages.avgGenLength,e.overallAvgGenLength!==null?`${e.overallAvgGenLength} ${this.messages.yearsUnit}`:"\u2014"),a(this.messages.avgLifespan,e.overallAvgLifespan!==null?`${e.overallAvgLifespan} ${this.messages.yearsUnit}`:"\u2014"),i(this.messages.oldestRelative,e.oldestOverall)),e.gender||s.append(i(this.messages.oldestMale,e.oldestMale),i(this.messages.oldestFemale,e.oldestFemale)),this.bodyEl.append(s);let d=document.createElement("div");d.className="st-table-wrap";let l=document.createElement("table");l.className="st-table";let b=document.createElement("thead"),m=document.createElement("tr"),k=[this.messages.colGen,this.messages.colRelation,this.messages.colProfiles,this.messages.colWithBirth,this.messages.colEarliest,this.messages.colLatest,this.messages.colAvgBirth,this.messages.colAvgMarrAge,this.messages.colGenLength,this.messages.colAvgLifespan,this.messages.colAvgChildren,this.messages.colAvgSiblings];for(let g of k){let f=document.createElement("th");f.textContent=g,m.append(f)}b.append(m);let I=document.createElement("tbody"),u=g=>g===null?"\u2014":String(g);for(let g of e.rows){let f=document.createElement("tr");this.openDrillDegree===g.degree&&f.classList.add("is-active-gen");let o=document.createElement("td");o.textContent=String(g.generationNumber);let c=document.createElement("td"),p=document.createElement("button");p.type="button",p.className="st-relation-btn",p.dataset.degree=String(g.degree),p.textContent=g.relationLabel,p.addEventListener("click",()=>{this.openDrillDegree=this.openDrillDegree===g.degree?null:g.degree,this.renderReport()}),c.append(p);let P=document.createElement("td");P.textContent=e.mode==="ancestors"&&!e.includeSiblings?`${g.profileCount} (${g.uniqueCount}) / ${g.expectedCount}`:String(g.uniqueCount);let M=[`${g.withBirthYear}/${g.uniqueCount}`,u(g.earliestBirthYear),u(g.latestBirthYear),u(g.avgBirthYear),u(g.avgMarriageAge),u(g.genLength),u(g.avgLifespan),u(g.avgChildren),u(g.avgSiblings)];f.append(o,c,P);for(let O of M){let B=document.createElement("td");B.textContent=O,f.append(B)}I.append(f)}l.append(b,I),d.append(l),this.bodyEl.append(d);let S=document.createElement("p");if(S.className="st-hint",S.textContent=this.messages.drilldownHint,this.bodyEl.append(S),this.openDrillDegree!==null){let g=e.rows.find(f=>f.degree===this.openDrillDegree);g&&this.bodyEl.append(this.buildDrilldownPanel(g))}}buildDrilldownPanel(e){let n=document.createElement("div");n.className="st-drilldown";let r=document.createElement("div");r.className="st-drilldown-header";let s=document.createElement("h3");s.className="st-drilldown-title",s.textContent=`${this.report?.rootName??""} \u2014 ${e.relationLabel} (${e.people.length})`;let a=document.createElement("button");a.type="button",a.className="st-close-btn",a.textContent=this.messages.closeDrilldown,a.addEventListener("click",()=>{this.openDrillDegree=null,this.renderReport()}),r.append(s,a);let i=document.createElement("div");i.className="st-table-wrap",i.style.border="none",i.style.borderRadius="0";let d=document.createElement("table");d.className="st-table";let l=[{key:"name",label:this.messages.drillColName},{key:"birth",label:this.messages.drillColBirth},{key:"marrAge",label:this.messages.drillColMarrAge},{key:"marriage",label:this.messages.drillColMarriage},{key:"deathAge",label:this.messages.drillColDeathAge},{key:"death",label:this.messages.drillColDeath},{key:"children",label:this.messages.drillColChildren},{key:"siblings",label:this.messages.drillColSiblings}],b=document.createElement("thead"),m=document.createElement("tr");for(let u of l){let S=document.createElement("th");S.className="st-sort-th";let g=this.drillSortKey===u.key?this.drillSortAsc?" \u25B2":" \u25BC":"";S.textContent=`${u.label}${g}`,S.addEventListener("click",()=>{this.drillSortKey===u.key?this.drillSortAsc=!this.drillSortAsc:(this.drillSortKey=u.key,this.drillSortAsc=!0),this.renderReport()}),m.append(S)}b.append(m);let k=[...e.people].sort((u,S)=>this.compareDrillEntries(u,S)),I=document.createElement("tbody");for(let u of k){let S=document.createElement("tr");S.dataset.oaksId=u.oaksId,this.selectedOaksId&&this.selectedOaksId===u.oaksId&&S.classList.add("is-selected-person");let g=document.createElement("td"),f=document.createElement("button");if(f.type="button",f.className="st-person-btn",f.textContent=`${u.isDuplicate?"* ":""}${u.displayName}`,f.addEventListener("click",()=>this.selectOaksPerson(u.oaksId)),g.append(f),u.oaksId!==this.currentRootOaksId){let c=document.createElement("button");c.type="button",c.className="st-focus-mini",c.title=this.messages.focusPerson,c.textContent="\u25CE",c.addEventListener("click",()=>{this.currentRootOaksId=u.oaksId,this.openDrillDegree=null,this.ctx.setRootPerson(u.oaksId),this.loadData()}),g.append(c)}let o=[u.birth.display||"\u2014",u.ageAtMarriage.annotatedAge||"\u2014",u.marriage.display||"\u2014",u.ageAtDeath.annotatedAge||"\u2014",u.death.display||"\u2014",String(u.childrenCount),String(u.siblingsCount)];S.append(g);for(let c of o){let p=document.createElement("td");p.textContent=c,S.append(p)}I.append(S)}return d.append(b,I),i.append(d),n.append(r,i),n}compareDrillEntries(e,n){let r=this.drillSortAsc?1:-1;switch(this.drillSortKey){case"name":return r*e.displayName.localeCompare(n.displayName);case"birth":return r*e.birth.date.localeCompare(n.birth.date);case"marrAge":return r*(e.ageAtMarriage.sortValue-n.ageAtMarriage.sortValue);case"marriage":return r*e.marriage.date.localeCompare(n.marriage.date);case"deathAge":return r*(e.ageAtDeath.sortValue-n.ageAtDeath.sortValue);case"death":return r*e.death.date.localeCompare(n.death.date);case"children":return r*(e.childrenCount-n.childrenCount);case"siblings":return r*(e.siblingsCount-n.siblingsCount)}}selectOaksPerson(e){this.selectedOaksId=e,this.syncSelectedRows(),this.ctx.selectPerson(e)}syncSelectedRows(){for(let e of this.bodyEl.querySelectorAll("tr[data-oaks-id]"))e.classList.toggle("is-selected-person",!!(this.selectedOaksId&&e.dataset.oaksId===this.selectedOaksId))}};var G=null;be({async onInit(t,e){return G=new le(t,e),await G.mount(),{settingsSchema:ie(t.locale),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(t){await G?.setRoot(t)},onSelectedPersonChange(t){G?.setSelected(t)},async onSettingsChange(t){await G?.updateSettings(t)},onThemeChange(t){G?.setTheme(t)},onLocaleChange(t){G?.setLocale(t)},async onExport(t,e){if(!G)throw new Error("Plugin not initialized");return G.handleExport(t,e)},onDestroy(){G?.destroy(),G=null}});})();
/*!
 * generational-stats-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/stats/stats.js & views/shared/Utils.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
