"use strict";(()=>{var O=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},H=new Map;function ye(t){return H.get(t)}function ke(t,e){let r=null,n=!1,o=0,a=null,s=new Map,l=new Set,d=null,u=(m,i)=>{!r||n||(i&&i.length>0?r.postMessage(m,i):r.postMessage(m))},h=m=>u(m),f=(m,i,c)=>{if(n||!r)return Promise.reject(new O({code:"CANCELLED",message:"Plugin session is not active"}));if(c?.aborted)return Promise.reject(new O({code:"CANCELLED",message:"Request aborted"}));let b=`p_${++o}`;return new Promise((E,S)=>{let B;if(c){let A=()=>{s.get(b)&&(s.delete(b),h({kind:"notification",method:"cancelRequest",params:{requestId:b}}),S(new O({code:"CANCELLED",message:"Request cancelled"})))};c.addEventListener("abort",A,{once:!0}),B=()=>c.removeEventListener("abort",A)}s.set(b,{resolve:E,reject:S,cleanupAbort:B}),u({kind:"request",requestId:b,method:m,params:i})})},v=m=>({get init(){return a??m},getPeople:(i,c)=>f("getPeople",i,c?.signal),getAncestors:(i,c)=>f("getAncestors",i,c?.signal),getDescendants:(i,c)=>f("getDescendants",i,c?.signal),getAll:i=>f("getAll",{},i?.signal),getMedia:(i,c)=>f("getMedia",i,c?.signal),async getMediaObjectUrl(i,c){let b=await f("getMedia",{mediaId:i,maxWidth:c?.maxWidth,maxHeight:c?.maxHeight},c?.signal),E=new Blob([b.data],{type:b.mimeType||"application/octet-stream"}),S=URL.createObjectURL(E);return l.add(S),H.set(S,E),S},revokeMediaObjectUrl(i){if(l.delete(i)){H.delete(i);try{URL.revokeObjectURL(i)}catch{}}},openPersonLink:(i,c)=>f("openPersonLink",{personId:i,url:c}),selectPerson:i=>h({kind:"notification",method:"selectPerson",params:{personId:i}}),setRootPerson:i=>h({kind:"notification",method:"requestRootPerson",params:{personId:i}}),setPluginState:i=>h({kind:"notification",method:"updatePluginState",params:{pluginState:i}}),setSettingsSchema:i=>h({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:i}}),reportFatalError:(i,c)=>h({kind:"notification",method:"fatalError",params:{message:i,stack:c}})}),g=null,w=async m=>{if(n)return;let i=m.data;if(!(!i||typeof i!="object")){if(i.kind==="response"){let c=s.get(i.requestId);if(!c)return;s.delete(i.requestId),c.cleanupAbort?.();let b=i.payload;b.ok?c.resolve(b.result):c.reject(new O(b.error));return}if(i.kind==="request"&&i.method==="export"){if(!g||!t.onExport){u({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${i.params.format}" is not implemented`}}});return}try{let c=await t.onExport(i.params.format,i.params.options,g),b=c.data instanceof ArrayBuffer?[c.data]:[];u({kind:"response",requestId:i.requestId,payload:{ok:!0,result:c}},b)}catch(c){let b=c instanceof Error?c.message:String(c);u({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:b}}})}return}if(i.kind==="notification")try{switch(i.method){case"init":{a=i.params,g=v(i.params);let c=await t.onInit(i.params,g);h({kind:"notification",method:"ready",params:c});break}case"setRootPerson":{a&&(a={...a,rootPersonId:i.params.personId}),g&&t.onRootPersonChange&&await t.onRootPersonChange(i.params.personId,g);break}case"setSelectedPerson":{a&&(a={...a,selectedPersonId:i.params.personId}),g&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(i.params.personId,g);break}case"setSettings":{a&&(a={...a,settings:i.params.settings}),g&&t.onSettingsChange&&await t.onSettingsChange(i.params.settings,g);break}case"setLocale":{a&&(a={...a,locale:i.params.locale}),g&&t.onLocaleChange&&await t.onLocaleChange(i.params.locale,g);break}case"setTheme":{a&&(a={...a,theme:i.params.theme}),g&&t.onThemeChange&&await t.onThemeChange(i.params.theme,g);break}case"cancelRequest":break}}catch(c){let b=c instanceof Error?c.message:String(c),E=c instanceof Error?c.stack:void 0;h({kind:"notification",method:"fatalError",params:{message:b,stack:E}})}}},P=m=>{r||n||(r=m,r.onmessage=i=>{w(i)},r.start(),h({kind:"notification",method:"booted"}))};if(e?.port)P(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)P(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(P),d=m=>{if(m.source!==window.parent)return;let i=m.data;!i||i.type!=="oaks:bootstrap"||i.protocolVersion!=="1"||!m.ports?.[0]||(d&&(window.removeEventListener("message",d),d=null),P(m.ports[0]))},window.addEventListener("message",d);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!n){n=!0,d&&typeof window<"u"&&(window.removeEventListener("message",d),d=null);for(let[,m]of s)m.cleanupAbort?.(),m.reject(new O({code:"CANCELLED",message:"Plugin destroyed"}));s.clear();for(let m of l){H.delete(m);try{URL.revokeObjectURL(m)}catch{}}if(l.clear(),r){try{r.close()}catch{}r=null}t.onDestroy?.()}}}}var Fe={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Ue={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},Xe=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function Se(t){return t.replace(/[&<>"']/g,e=>Fe[e]??e)}function X(t){return t.replace(Xe,"").replace(/[&<>"']/g,e=>Ue[e]??e)}function Pe(t,e){if(e){let n=document.getElementById(e);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=t,n}let r=document.createElement("style");return e&&(r.id=e),r.textContent=t,(document.head??document.documentElement).appendChild(r),r}function le(t){return!!(t instanceof O&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Ne(){let t=0,e=null,r=()=>{t+=1,e?.abort(),e=null},n=()=>{e?.abort();let o=++t,a=new AbortController;return e=a,{seq:o,signal:a.signal,isCurrent:()=>o===t&&!a.signal.aborted}};return{begin:n,cancel:r,async run(o){let a=n();try{let s=await o(a);return a.isCurrent()?s:void 0}catch(s){if(!a.isCurrent()||le(s))return;throw s}}}}function ve(t){return new Promise((e,r)=>{let n=new FileReader;n.onload=()=>{typeof n.result=="string"?e(n.result):r(new Error("Failed to encode blob as data URL"))},n.onerror=()=>r(n.error??new Error("FileReader error")),n.readAsDataURL(t)})}function je(t){return new Promise((e,r)=>{let n=new Image;n.onload=()=>{let o=n.naturalWidth||n.width,a=n.naturalHeight||n.height;if(o<=0||a<=0){r(new Error("Image has zero dimensions"));return}let s=document.createElement("canvas");s.width=o,s.height=a;let l=s.getContext("2d");if(!l){r(new Error("Could not obtain 2D canvas context"));return}l.drawImage(n,0,0);try{e(s.toDataURL("image/png"))}catch(d){r(d instanceof Error?d:new Error(String(d)))}},n.onerror=()=>r(new Error("Failed to load blob image")),n.src=t})}async function We(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=ye(t);if(e)return ve(e);if(typeof Image<"u"&&typeof document<"u")return je(t);let r=await fetch(t);if(!r.ok)throw new Error(`Failed to read blob URL (${r.status})`);return ve(await r.blob())}async function Ge(t){let e=t.cloneNode(!0),r=new Map,n=s=>{let l=r.get(s);return l||(l=We(s),r.set(s,l)),l},o=Array.from(e.querySelectorAll("image")),a=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...o.map(async s=>{let l=s.getAttribute("href")??s.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(l.startsWith("blob:"))try{let d=await n(l);s.setAttribute("href",d),s.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&s.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",d)}catch{}}),...a.map(async s=>{let l=s.getAttribute("src")??"";if(l.startsWith("blob:"))try{let d=await n(l);s.setAttribute("src",d)}catch{}})]),e}async function qe(t,e={}){let n=e.inlineBlobImages??!0?await Ge(t):t.cloneNode(!0);for(let o of e.stripSelectors??[])n.querySelectorAll(o).forEach(a=>a.remove());if(e.css){let o=document.createElementNS("http://www.w3.org/2000/svg","style");o.textContent=e.css,n.insertBefore(o,n.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&n.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&n.setAttribute("height",String(Math.round(e.height))),n.getAttribute("xmlns")||n.setAttribute("xmlns","http://www.w3.org/2000/svg"),n.getAttribute("xmlns:xlink")||n.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(n)}function Ee(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let r=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!r)return;let n=Number(r[1]);return Number.isFinite(n)&&n>0?n:void 0}function He(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let r=Ee(t.getAttribute("width")),n=Ee(t.getAttribute("height"));if(r!==void 0&&n!==void 0)return{width:r,height:n};let o=t.getBoundingClientRect();return{width:Math.max(1,Math.round(o.width||800)),height:Math.max(1,Math.round(o.height||600))}}async function Ie(t,e={}){let r=He(t),n=e.width??r.width,o=e.height??r.height,a=e.scale??2;if(!Number.isFinite(n)||!Number.isFinite(o)||n<=0||o<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(a)||a<=0)throw new Error("PNG export scale must be a positive finite number");let s=Math.max(1,Math.round(n)),l=Math.max(1,Math.round(o)),d=Math.max(.25,a),u=e.maxCanvasPixels??64e6;s*d*(l*d)>u&&(d=Math.sqrt(u/(s*l)));let f=await qe(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,stripSelectors:e.stripSelectors,width:s,height:l}),v=new Blob([f],{type:"image/svg+xml;charset=utf-8"}),g=URL.createObjectURL(v);try{let w=await new Promise((c,b)=>{let E=new Image;E.onload=()=>c(E),E.onerror=()=>b(new Error("Failed to load serialized SVG into Image")),E.src=g}),P=document.createElement("canvas");P.width=Math.max(1,Math.round(s*d)),P.height=Math.max(1,Math.round(l*d));let m=P.getContext("2d");if(!m)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(m.fillStyle=e.backgroundColor,m.fillRect(0,0,P.width,P.height)),m.scale(d,d),m.drawImage(w,0,0,s,l),await(await new Promise((c,b)=>{P.toBlob(E=>E?c(E):b(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}finally{URL.revokeObjectURL(g)}}var Y=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}};function Le(t,e={}){let r=new Map,n=new Map,o=0,a=(s,l)=>{let d=l?.maxWidth??e.maxWidth??"",u=l?.maxHeight??e.maxHeight??"";return`${s}@${d}x${u}`};return{peek(s,l){return r.get(a(s,l))},async get(s,l){let d=a(s,l);if(r.has(d))return r.get(d)??null;let u=n.get(d);if(u)return u;let h=o,f=t.getMediaObjectUrl(s,{maxWidth:l?.maxWidth??e.maxWidth,maxHeight:l?.maxHeight??e.maxHeight,signal:l?.signal}).then(v=>h!==o?(t.revokeMediaObjectUrl(v),null):(r.set(d,v),v)).catch(v=>(h===o&&!Ye(v)&&r.set(d,null),null)).finally(()=>{n.get(d)===f&&n.delete(d)});return n.set(d,f),f},clear(){o+=1;for(let s of r.values())s&&t.revokeMediaObjectUrl(s);r.clear(),n.clear()}}}function Ye(t){return!!(t instanceof Y&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}var V=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],Z=["January","February","March","April","May","June","July","August","September","October","November","December"];function y(t){return typeof t=="string"?t.trim():""}function de(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function ce(t){let e=y(t);if(!e||e.startsWith("0000"))return"unknown";let r=/^(\d{3,4})/.exec(e);if(!r)return"unknown";let n=Number.parseInt(r[1],10);return!Number.isFinite(n)||n<=0?"unknown":`${Math.floor(n/10)*10}s`}function Ce(t){let e=y(t);return e||"0000-00-00"}function J(t){if(!t)return;let e=Array.isArray(t)?t.map(n=>[String(n.Id??n.Name??""),n]):Object.entries(t);if(e.length===0)return;let r={};for(let[n,o]of e){if(!o||typeof o!="object")continue;let a=K(o,!1),s=a.Id>0?String(a.Id):n;s&&(r[s]=a)}return Object.keys(r).length>0?r:void 0}function K(t,e=!0){let r=de(t.Id),n=y(t.Name)||(r>0?String(r):""),o=y(t.FirstName),a=y(t.MiddleName),s=y(t.RealName)||o,l=y(t.LastNameAtBirth),d=y(t.LastNameCurrent)||l,u=y(t.LongName),h=y(t.LongNamePrivate),f=y(t.ShortName),v=y(t.BirthName),g=y(t.BirthNamePrivate),P=[s||o,d||l].filter(Boolean).join(" ").trim(),m=[y(t.Prefix),o||s,a,l&&d&&l!==d?`(${l}) ${d}`:d||l,y(t.Suffix)].filter(Boolean).join(" ").trim(),i=[o||s,a,l].filter(Boolean).join(" ").trim(),c=u||m||h||P||n||"Unknown",b=h||c,E=f||P||b||c||n||"Unknown",S=v||i||E,B=g||S,A=Ce(t.BirthDate),T=Ce(t.DeathDate),k=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},x={BirthDate:k.BirthDate??(A!=="0000-00-00"?"certain":""),DeathDate:k.DeathDate??(T!=="0000-00-00"?"certain":""),...k},p=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,L=typeof t.IsLiving=="number"?t.IsLiving:T!=="0000-00-00"?0:1,N=y(t.marriage_date)||void 0,I=y(t.marriage_location)||void 0,C=y(t.marriage_end_date)||void 0,{Parents:$,Spouses:M,Children:R,Siblings:_,..._e}=t,U={..._e,Id:r,Name:n,ShortName:E,BirthName:S,BirthNamePrivate:B,LongName:c,LongNamePrivate:b,RealName:s,FirstName:o,MiddleName:a,LastNameAtBirth:l,LastNameCurrent:d,Gender:y(t.Gender),BirthDate:A,DeathDate:T,BirthDateDecade:y(t.BirthDateDecade)||ce(A),DeathDateDecade:y(t.DeathDateDecade)||ce(T),BirthLocation:y(t.BirthLocation),DeathLocation:y(t.DeathLocation),Father:de(t.Father),Mother:de(t.Mother),IsLiving:L,Privacy:p,DataStatus:x,...N?{marriage_date:N}:{},...I?{marriage_location:I}:{},...C?{marriage_end_date:C}:{}};if(e){let pe=J($),be=J(M),xe=J(R),we=J(_);pe&&(U.Parents=pe),be&&(U.Spouses=be),xe&&(U.Children=xe),we&&(U.Siblings=we)}return U}function Q(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function F(t,e,r={}){if(!t)return r.returnUnknown??"[unknown]";let n=y(t[e]),o=`${e}Decade`,a=y(t[o]),s=r.returnUnknown??"[unknown]";if(!n||n==="0000-00-00")return a&&a!=="unknown"?a:s;let l=n.split("-"),d=Number.parseInt(l[0]??"0",10),u=Number.parseInt(l[1]??"0",10),h=Number.parseInt(l[2]??"0",10);if(!Number.isFinite(d)||d<=0)return a&&a!=="unknown"?a:s;let f=r.formatString??"D MMM YYYY",v=Number.isFinite(u)&&u>=1&&u<=12,g=v&&Number.isFinite(h)&&h>=1&&h<=31,w;if(f==="YYYY")w=String(d);else if(f==="YYYY-MM-DD"){let P=v?String(u).padStart(2,"0"):"00",m=g?String(h).padStart(2,"0"):"00";w=`${String(d).padStart(4,"0")}-${P}-${m}`}else f==="MMMM D, YYYY"?g?w=`${Z[u-1]} ${h}, ${d}`:v?w=`${Z[u-1]} ${d}`:w=String(d):f==="MMM D, YYYY"?g?w=`${V[u-1]} ${h}, ${d}`:v?w=`${V[u-1]} ${d}`:w=String(d):f==="D MMMM YYYY"?g?w=`${h} ${Z[u-1]} ${d}`:v?w=`${Z[u-1]} ${d}`:w=String(d):g?w=`${h} ${V[u-1]} ${d}`:v?w=`${V[u-1]} ${d}`:w=String(d);if(r.withCertainty!==!1){let P=t.DataStatus?.[e],m=Ve(P,r.statusFormat??"abbreviations");if(m)return`${m} ${w}`}return w}function Ve(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function ue(t,e={}){if(!t)return"Unknown";let r=[],n=y(t.Prefix),o=y(t.FirstName)||y(t.RealName),a=y(t.MiddleName),s=e.noNicknames?"":y(t.Nicknames),l=y(t.LastNameAtBirth),d=y(t.LastNameCurrent),u=y(t.Suffix);return n&&r.push(n),o&&r.push(o),a&&r.push(a),s&&r.push(`"${s}"`),l&&d&&l!==d?r.push(`(${l}) ${d}`):(d||l)&&r.push(d||l),u&&r.push(u),r.join(" ").trim()||y(t.LongNamePrivate)||y(t.LongName)||y(t.ShortName)||y(t.Name)||"Unknown"}var W=class extends Error{constructor(e){super(e),this.name="ViewError"}},te=class{close(){}},G=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function ee(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function j(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var ne=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,r={}){this.ctx=e,this.callbacks=r,this.mediaCache=Le(e),this.WikiTreeAPI={Person:G,getPerson:(n,o,a,s)=>this.getPerson(n,o,a,s),getPeople:(n,o,a,s)=>this.getPeople(n,o,a,s),getAncestors:(n,o,a,s)=>this.getAncestors(n,o,a,s),getRelatives:(n,o,a,s)=>this.getRelatives(n,o,a,s),postToAPI:(n,o)=>this.postToAPI(n,o),cookie:(n,o)=>this.cookie(n,o)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:n=>this.callbacks.onStatus?.("notice",n),showWarning:n=>this.callbacks.onStatus?.("warning",n),showError:n=>this.callbacks.onStatus?.("error",n),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:n=>{this.infoPanelHtml=n,this.callbacks.onInfoPanel?.(n,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:n=>{let o=this.resolveToOaksId(n);o&&(this.ctx.setRootPerson(o),this.callbacks.onNavigatePerson?.(o))},selectPerson:n=>{let o=this.resolveToOaksId(n);o&&(this.ctx.selectPerson(o),this.callbacks.onSelectPerson?.(o))}}}resolveToOaksId(e){if(e==null)return null;let r=String(e).trim();if(!r)return null;if(this.peopleByOaksId.has(r))return r;if(/^\d+$/.test(r)){let n=Number.parseInt(r,10),o=this.numericIdToOaksId.get(n);if(o)return o}return r}resolveToNumericId(e){if(e==null)return null;let r=String(e).trim();if(!r)return null;let n=this.oaksIdToNumericId.get(r);if(n!==void 0)return n;if(/^\d+$/.test(r)){let o=Number.parseInt(r,10);if(this.peopleByNumericId.has(o))return o}return null}getCachedPerson(e){let r=String(e).trim();if(r){if(this.peopleByOaksId.has(r))return this.peopleByOaksId.get(r);if(/^\d+$/.test(r))return this.peopleByNumericId.get(Number.parseInt(r,10))}}async getPhotoBlobUrl(e,r=128,n=128){let o=typeof e=="object"?e:this.getCachedPerson(e);if(!o)return null;let a=this.mediaIndex.get(o.Name)??(typeof o.Photo=="string"&&o.Photo?o.Photo:void 0);return a?this.mediaCache.get(a,{maxWidth:r,maxHeight:n}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let r={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:te,ViewError:W,wtDate:F,wtCompleteName:ue},n={};for(let o of Object.keys(r))n[o]=e[o],e[o]=r[o];this.savedGlobals=n,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,r]of Object.entries(this.savedGlobals))r===void 0?delete this.installedTarget[e]:this.installedTarget[e]=r;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e){let r=this.oaksIdToNumericId.get(e);if(r!==void 0)return String(r);let n=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0});this.ingestData(n.data);let o=this.oaksIdToNumericId.get(e);return o!==void 0?String(o):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[n,o]of Object.entries(e.mediaIndex))n&&o&&this.mediaIndex.set(n,o);let r=[];for(let n of e.people??[]){let o=K(n,!0),a=this.storePerson(o);r.push(a);for(let s of[o.Parents,o.Spouses,o.Children,o.Siblings])if(s)for(let l of Object.values(s))this.storePerson(l)}return r}storePerson(e){let r=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),n=Q(r,e);return n.Id>0&&(this.peopleByNumericId.set(n.Id,n),n.Name&&(this.numericIdToOaksId.set(n.Id,n.Name),this.oaksIdToNumericId.set(n.Name,n.Id))),n.Name&&this.peopleByOaksId.set(n.Name,n),n}async getPerson(e,r,n,o){let a=this.resolveToOaksId(r);if(!a)return null;let s=await this.ctx.getPeople({ids:[a],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0});this.ingestData(s.data);let l=this.getCachedPerson(r)??this.getCachedPerson(a);return l?new G(l):null}async getPeople(e,r,n,o={}){let a=ee(r);if(a.length===0)return["",{},{}];let s=a.map(i=>({rawKey:i,oaksId:this.resolveToOaksId(i)??i})),l=typeof o.ancestors=="number"&&o.ancestors>0?Math.trunc(o.ancestors):0,d=typeof o.descendants=="number"&&o.descendants>0?Math.trunc(o.descendants):0,u=typeof o.nuclear=="number"&&o.nuclear>0?Math.trunc(o.nuclear):0,h=typeof o.limit=="number"&&o.limit>0?Math.trunc(o.limit):1e3,f=new Map,v=i=>{for(let c of i){let b=c.Id>0?String(c.Id):c.Name;if(!b)continue;let E=f.get(b);f.set(b,Q(E,c))}},g=[];if(l>0)for(let{oaksId:i}of s)g.push(this.ctx.getAncestors({personId:i,generations:l}).then(c=>{v(this.ingestData(c.data))}));if(d>0)for(let{oaksId:i}of s)g.push(this.ctx.getDescendants({personId:i,generations:d}).then(c=>{v(this.ingestData(c.data))}));if(u>0||l===0&&d===0){let i=[...new Set(s.map(c=>c.oaksId))];g.push(this.ctx.getPeople({ids:i,depth:u,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0}).then(c=>{v(this.ingestData(c.data))}))}await Promise.all(g);let w={},P=0;for(let[i,c]of f){if(P>=h)break;w[i]=c,P++}let m={};for(let{rawKey:i,oaksId:c}of s){let b=this.getCachedPerson(i)??this.getCachedPerson(c);b?m[i]={Id:b.Id,Name:b.Name,status:""}:m[i]={status:"Not found"}}return["",m,w]}async getAncestors(e,r,n=5,o){let a=this.resolveToOaksId(r);if(!a)return[];let s=await this.ctx.getAncestors({personId:a,generations:Math.max(0,Math.trunc(n))});return this.ingestData(s.data)}async getRelatives(e,r,n,o={}){let a=ee(r);if(a.length===0)return[];let s=a.map(h=>this.resolveToOaksId(h)??h),l=o.getParents!==void 0||o.getChildren!==void 0||o.getSiblings!==void 0||o.getSpouses!==void 0,d=await this.ctx.getPeople({ids:s,depth:0,includeParents:l?!!o.getParents:!0,includeChildren:l?!!o.getChildren:!0,includeSiblings:l?!!o.getSiblings:!0,includeSpouses:l?!!o.getSpouses:!0});this.ingestData(d.data);let u=[];for(let h=0;h<a.length;h++){let f=this.getCachedPerson(a[h])??this.getCachedPerson(s[h]);f&&u.push({key:a[h],person:f})}return u}async postToAPI(e,r){j(r);let n=e.appId??"OAKS",o=e.action;switch(o){case"getPerson":case"getProfile":{let a=e.key??ee(e.keys)[0];if(a==null)return[{status:"Missing key"}];let s=await this.getPerson(n,a,e.fields);return j(r),s?[{status:"",user_name:s.getName(),person:s._data,profile:s._data}]:[{status:"Not found",user_name:String(a)}]}case"getPeople":{let[a,s,l]=await this.getPeople(n,e.keys??(e.key!=null?[e.key]:[]),e.fields,{ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return j(r),[{status:a,resultByKey:s,people:l}]}case"getAncestors":{let a=e.key??ee(e.keys)[0];if(a==null)return[{status:"Missing key",ancestors:[]}];let s=await this.getAncestors(n,a,e.depth??5,e.fields);return j(r),[{status:"",ancestors:s}]}case"getRelatives":{let a=await this.getRelatives(n,e.keys??(e.key!=null?[e.key]:[]),e.fields,{getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return j(r),[{status:"",items:a}]}default:throw new W(`WikiTree API action "${o}" is not available in offline OAKS mode.`)}}cookie(e,r){return e===void 0?Object.fromEntries(this.cookieJar.entries()):r===void 0?this.cookieJar.get(e)??null:r===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(r)),String(r))}};function me(t,e){return new ne(t,e)}var Me=["#3b82f6","#ec4899","#10b981","#f59e0b","#8b5cf6","#06b6d4","#ef4444","#84cc16","#f97316","#6366f1","#14b8a6","#d946ef","#eab308","#0ea5e9","#22c55e","#e11d48","#a855f7","#2dd4bf","#fb923c","#60a5fa","#f472b6","#34d399","#facc15","#a78bfa"],Ae=["#93c5fd","#f9a8d4","#6ee7b7","#fcd34d","#c4b5fd","#67e8f9","#fca5a5","#bef264","#fdba74","#a5b4fc","#5eead4","#f0abfc","#fef08a","#7dd3fc","#86efac","#fda4af","#d8b4fe","#99f6e4","#fed7aa","#bfdbfe","#fbcfe8","#a7f3d0","#fef9c3","#ddd6fe"];function Ze(t,e){let r=2**Math.max(1,e),n=new Set([1]),o=a=>{if(a>=r)return;n.add(a);let s=a===1?t:a%2===1,l=2*a+1,d=2*a;s&&d<r&&o(d),l<r&&o(l)};return o(1),[...n].sort((a,s)=>a-s)}function Je(t,e,r){let n=[];for(let o of t){let a=Math.max(o.start,e),s=Math.min(o.end,r);s-a>1e-6&&n.push({start:a,end:s,color:o.color,sourceAhnen:o.sourceAhnen})}return n}function Be(t){let e=[];for(let r of t){let n=e[e.length-1];n&&n.color===r.color&&n.sourceAhnen===r.sourceAhnen&&Math.abs(n.end-r.start)<1e-6?n.end=r.end:e.push({...r})}return e}function Ke(t){let e=t>>>0||1;return()=>(e=e*1664525+1013904223>>>0,e/4294967296)}function Qe(t,e,r,n){if(r==="probability"){let f=t.map(g=>({...g,start:g.start/2,end:g.end/2})),v=e.map(g=>({...g,start:.5+g.start/2,end:.5+g.end/2}));return{segments:Be([...f,...v]),breakpoints:[]}}let o=n()*100;if(o>93)return{segments:t.map(f=>({...f})),breakpoints:[]};if(o>86)return{segments:e.map(f=>({...f})),breakpoints:[]};let a=n()<.5,s=[],l=0,d=4+Math.floor(o/12);for(;l<14;){let f=l+Math.round(2+d*n());if(f>=15)break;s.push(f/16),l=f}s.length===0&&s.push(.5);let u=[0,...s,1],h=[];for(let f=0;f<u.length-1;f++){let v=u[f],g=u[f+1],w=a?t:e;h.push(...Je(w,v,g)),a=!a}return{segments:Be(h),breakpoints:s}}var z=136,re=16,Te=96,q=120,fe=10;function De(t){let{people:e,rootNumericId:r,maxGenerations:n,mode:o,showUnknowns:a,seed:s,unknownLabel:l}=t,d=e.get(r)??null,u=d?.Gender==="Female",h=Ke(s),f=new Map;if(d){f.set(1,d);let k=2**n;for(let x=1;x<k/2;x++){let p=f.get(x);p&&(p.Father>0&&e.has(p.Father)&&f.set(2*x,e.get(p.Father)),p.Mother>0&&e.has(p.Mother)&&f.set(2*x+1,e.get(p.Mother)))}}let v=Ze(u,n),g=0;for(let k of v)f.has(k)&&(g=Math.max(g,Math.floor(Math.log2(k))));let w=a?Math.min(n,Math.max(1,g+1)):Math.max(1,g+1),P=Array.from({length:w},()=>[]);for(let k of v){let x=Math.floor(Math.log2(k));x>=w||!a&&k>1&&!f.has(k)||P[x].push(k)}let m=new Map,i=0;for(let k=0;k<w;k++)for(let x of P[k]){let p=f.get(x)??null,L=x===1?u:x%2===1,N=p!==null,I=N?Me[i%Me.length]:"#94a3b8",C=N?Ae[i%Ae.length]:"#cbd5e1";N&&i++;let $=p?p.FirstName||p.RealName||p.ShortName||p.Name:l,M=p&&(p.LastNameAtBirth||p.LastNameCurrent)||"",R=p?p.ShortName||p.LongNamePrivate||p.Name:l;m.set(x,{ahnen:x,generation:k,isFemale:L,person:p,oaksId:p?p.Name||String(p.Id):null,firstName:$,lastName:M,displayName:R,x:0,y:0,chr1:[{start:0,end:1,color:I,sourceAhnen:x}],chr2:L?[{start:0,end:1,color:C,sourceAhnen:x}]:[],recombinationPoints:[],fatherAhnen:null,motherAhnen:null})}let c=[];for(let k=w-1;k>=0;k--)for(let x of P[k]){let p=m.get(x),L=m.get(2*x+1),N=p.isFemale?m.get(2*x):void 0;if(L){p.motherAhnen=L.ahnen,c.push({fromAhnen:L.ahnen,toAhnen:p.ahnen,kind:"maternal"});let I=Qe(L.chr1,L.chr2,o,h);p.chr1=I.segments,L.recombinationPoints=I.breakpoints}N&&p.isFemale&&(p.fatherAhnen=N.ahnen,c.push({fromAhnen:N.ahnen,toAhnen:p.ahnen,kind:"paternal"}),p.chr2=N.chr1.map(I=>({...I})))}let b=28,E=30,S=Math.max(1,...P.map(k=>k.length)),B=S*z+Math.max(0,S-1)*re,A=Math.max(460,B+b*2),T=E+w*Te+24;for(let k=w-1;k>=0;k--){let x=P[k],p=E+(w-1-k)*Te,L=x.length*z+Math.max(0,x.length-1)*re,N=(A-L)/2;x.forEach((C,$)=>{let M=m.get(C);M.y=p;let R=M.fatherAhnen?m.get(M.fatherAhnen):void 0,_=M.motherAhnen?m.get(M.motherAhnen):void 0;R&&_?M.x=(R.x+_.x)/2:_?M.x=_.x:R?M.x=R.x:M.x=N+$*(z+re)});let I=z+re;for(let C=1;C<x.length;C++){let $=m.get(x[C-1]),M=m.get(x[C]);M.x<$.x+I&&(M.x=$.x+I)}if(x.length>0){let C=m.get(x[0]).x,$=m.get(x[x.length-1]).x+z;if($>A-b||C<b){let M=$-C,R=(A-M)/2-C;for(let _ of x)m.get(_).x+=R}}}return{rootName:d?.ShortName||d?.LongNamePrivate||d?.Name||String(r),rootIsFemale:u,mode:o,generationsRendered:w,nodes:[...m.values()],nodesByAhnen:m,edges:c,width:A,height:T}}function oe(t,e,r,n={}){let o=e==="dark",a=o?"#0f172a":"#ffffff",s=o?"#1e293b":"#f8fafc",l=o?"#475569":"#cbd5e1",d=o?"#60a5fa":"#2563eb",u=o?"#f1f5f9":"#0f172a",h=o?"#94a3b8":"#64748b",f=o?"#f472b6":"#db2777",v=o?"#60a5fa":"#2563eb",g=o?"#0f172a":"#1e293b",w=n.standalone?42:0,P=n.standalone?n.title||(t.mode==="probability"?r.headingProbability(t.rootName):r.headingRandom(t.rootName)):"",m=n.standalone?Math.ceil(P.length*8.8+48):0,i=Math.max(t.width,m),c=Math.round((i-t.width)/2),b=t.height+w,E=[`<svg xmlns="http://www.w3.org/2000/svg" class="xt-svg" width="${i}" height="${b}" viewBox="0 0 ${i} ${b}">`];n.standalone&&E.push(`<rect width="100%" height="100%" fill="${a}"/>`,`<text x="${(i/2).toFixed(1)}" y="28" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="15" font-weight="700" fill="${u}">${X(P)}</text>`),E.push(`<g transform="translate(${c}, ${w})">`);for(let S of t.edges){let B=t.nodesByAhnen.get(S.fromAhnen),A=t.nodesByAhnen.get(S.toAhnen);if(!B||!A)continue;let T=B.x+z/2,k=B.y+(B.isFemale?64:50),x=A.x+z/2,p=A.y,L=(k+p)/2,N=S.kind==="maternal"?f:v;E.push(`<path d="M ${T} ${k} C ${T} ${L}, ${x} ${L}, ${x} ${p}" fill="none" stroke="${N}" stroke-width="2" stroke-opacity="0.75"/>`)}for(let S of t.nodes){let B=!!(n.selectedOaksId&&S.oaksId===n.selectedOaksId),A=S.isFemale?64:50,T=S.person!==null,k=B?d:l,x=B?2.2:1;E.push(`<g class="xt-node${T?" is-known":" is-unknown"}${B?" is-selected":""}" data-ahnen="${S.ahnen}"${S.oaksId?` data-oaks-id="${X(S.oaksId)}"`:""} transform="translate(${S.x}, ${S.y})">`,`<rect x="0" y="0" width="${z}" height="${A}" rx="7" fill="${s}" stroke="${k}" stroke-width="${x}"/>`,`<text x="8" y="16" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="700" fill="${T?u:h}">${X($e(S.firstName,17))}</text>`,`<text x="8" y="29" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="10.5" fill="${h}">${X($e(S.lastName,19))}</text>`);let p=8,L=35;for(let N of S.chr1){let I=p+N.start*q,C=Math.max(1,(N.end-N.start)*q);E.push(`<rect class="xt-seg" data-source-ahnen="${N.sourceAhnen}" x="${I.toFixed(1)}" y="${L}" width="${C.toFixed(1)}" height="${fe}" fill="${N.color}" stroke="${g}" stroke-width="0.6"/>`)}if(S.isFemale&&S.chr2.length>0)for(let I of S.chr2){let C=p+I.start*q,$=Math.max(1,(I.end-I.start)*q);E.push(`<rect class="xt-seg" data-source-ahnen="${I.sourceAhnen}" x="${C.toFixed(1)}" y="49" width="${$.toFixed(1)}" height="${fe}" fill="${I.color}" stroke="${g}" stroke-width="0.6"/>`)}if(t.mode==="random"&&S.recombinationPoints.length>0)for(let N of S.recombinationPoints){let I=p+N*q;E.push(`<line x1="${I.toFixed(1)}" y1="${L-2}" x2="${I.toFixed(1)}" y2="${L+fe+16}" stroke="#ef4444" stroke-width="1.6"/>`)}E.push("</g>")}return E.push("</g></svg>"),E.join("")}function $e(t,e){return t.length>e?`${t.slice(0,e-1)}\u2026`:t}async function Re(t){let{layout:e,rootOaksId:r,theme:n,messages:o,format:a,options:s}=t;if(!e)throw new Error("No X-Chromosome Tree available to export.");let l=a==="print-html"?"light":n,d=oe(e,l,o,{standalone:!0,title:typeof s?.title=="string"?s.title:void 0}),u=(r||"xtree").replace(/[^a-zA-Z0-9_-]+/g,"_");if(a==="svg")return{mimeType:"image/svg+xml",data:d,filename:`${u}-xtree.svg`};if(a==="png"){let h=new DOMParser().parseFromString(d,"image/svg+xml").documentElement,f=typeof s?.scale=="number"&&s.scale>0?s.scale:2,v=typeof s?.backgroundColor=="string"?s.backgroundColor:l==="dark"?"#0f172a":"#ffffff";return{mimeType:"image/png",data:await Ie(h,{scale:f,backgroundColor:v,inlineBlobImages:!1}),filename:`${u}-xtree.png`}}if(a==="print-html"){let h=e.mode==="probability"?o.headingProbability(e.rootName):o.headingRandom(e.rootName);return{mimeType:"text/html",data:`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${Se(h)}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  </style>
</head>
<body>${d}</body>
</html>`,filename:`${u}-xtree.html`}}throw new Error(`Unsupported export format: ${a}`)}var et={title:"X-Chromosome Tree",randomizeBtn:"Randomize",loading:"Building X-chromosome inheritance tree\u2026",emptyNoRoot:"Select a person to display their X-Chromosome Tree.",emptyError:t=>`Unable to load ancestor data for profile ${t}.`,headingProbability:t=>`X-Chromosome Probability Tree for ${t}`,headingRandom:t=>`X-Chromosome Random Simulation for ${t}`,subtitleProbability:"Theoretical X-chromosome shares (50/50 maternal recombination per generation; fathers pass their X intact to daughters only).",subtitleRandom:"Simulated random X-chromosome inheritance path. Red ticks mark simulated maternal recombination crossovers.",unknownAncestor:"Unknown",bornPrefix:"b.",diedPrefix:"d.",setAsRoot:"Show chart for this person",closeDetail:"Close",ahnenLabel:t=>`Ahnentafel #${t}`,zoomIn:"Zoom in",zoomOut:"Zoom out",zoomReset:"Reset zoom (100%)",zoomFit:"Fit to view",legendMaternal:"Maternal X (recombines)",legendPaternal:"Paternal X (intact)",legendRecombination:"Crossover point"},tt={title:"Drzewo chromosomu X",randomizeBtn:"Losuj ponownie",loading:"Budowanie drzewa dziedziczenia chromosomu X\u2026",emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 drzewo chromosomu X.",emptyError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 przodk\xF3w dla profilu ${t}.`,headingProbability:t=>`Drzewo prawdopodobie\u0144stwa chromosomu X: ${t}`,headingRandom:t=>`Symulacja dziedziczenia chromosomu X: ${t}`,subtitleProbability:"Teoretyczny udzia\u0142 chromosomu X (rekombinacja 50/50 u matki w ka\u017Cdym pokoleniu; ojciec przekazuje sw\xF3j X bez zmian wy\u0142\u0105cznie c\xF3rkom).",subtitleRandom:"Losowa symulacja dziedziczenia chromosomu X. Czerwone kreski oznaczaj\u0105 punkty rekombinacji.",unknownAncestor:"Nieznany",bornPrefix:"ur.",diedPrefix:"zm.",setAsRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",closeDetail:"Zamknij",ahnenLabel:t=>`Ahnentafel #${t}`,zoomIn:"Powi\u0119ksz",zoomOut:"Pomniejsz",zoomReset:"Przywr\xF3\u0107 100%",zoomFit:"Dopasuj widok",legendMaternal:"Chromosom X matki (rekombinacja)",legendPaternal:"Chromosom X ojca (w ca\u0142o\u015Bci)",legendRecombination:"Punkt rekombinacji"};function he(t){return(t??"en").toLowerCase().startsWith("pl")?tt:et}function ae(t){let e=t.toLowerCase().startsWith("pl");return{sections:[{id:"xtree",title:e?"Drzewo chromosomu X":"X-Chromosome Tree",fields:[{key:"mode",type:"select",label:e?"Tryb":"Mode",default:"probability",options:[{value:"probability",label:e?"Drzewo prawdopodobie\u0144stwa":"Probability Tree"},{value:"random",label:e?"Symulacja losowa":"Random Simulation"}]},{key:"generations",type:"select",label:e?"Pokolenia":"Generations",default:String(5),options:Array.from({length:6},(r,n)=>{let o=String(2+n);return{value:o,label:o}})},{key:"showUnknowns",type:"boolean",label:e?"Poka\u017C nieznane miejsca":"Show unknown ancestor slots",default:!1}]}]}}function ge(t){let e=Number(t?.generations??5);return{mode:t?.mode==="random"?"random":"probability",generations:Number.isInteger(e)&&e>=2&&e<=7?e:5,showUnknowns:t?.showUnknowns===!0}}var Oe=`/* X-Chromosome Tree \u2014 OAKS v1 Plugin Styles */

:root {
  --xt-bg: #ffffff;
  --xt-surface: #f8fafc;
  --xt-surface-alt: #f1f5f9;
  --xt-text: #0f172a;
  --xt-muted: #64748b;
  --xt-border: #cbd5e1;
  --xt-accent: #0369a1;
  --xt-sel-border: #2563eb;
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
  --xt-sel-border: #38bdf8;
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
`;var rt="XTree",ot=["Id","Name","FirstName","LastNameAtBirth","LastNameCurrent","RealName","Gender","BirthDate","DeathDate","BirthLocation","DeathLocation","Father","Mother"],at=.45,st=3,se=.15,ie=class{ctx;bridge;renderCtrl=Ne();infobarLeftEl;legendEl;scrollerEl;stageEl;detailEl;emptyEl;zoomLabelEl;outBtnEl;inBtnEl;fitBtnEl;settings;theme;messages;currentRootOaksId;selectedOaksId;people=new Map;rootNumericId=null;layout=null;randomSeed=42;zoom=1;userAdjustedZoom=!1;destroyed=!1;isDragging=!1;didDrag=!1;dragStartX=0;dragStartY=0;dragScrollLeft=0;dragScrollTop=0;constructor(e,r){this.ctx=r,this.settings=ge(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=he(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=me(r)}async mount(){Pe(Oe,"x-chromosome-tree-oaks-styles"),document.documentElement.dataset.theme=this.theme,this.buildShell(),this.bindInteractions(),this.renderInfoBar(),await this.loadData()}async setRoot(e){this.currentRootOaksId=e,this.detailEl.hidden=!0,await this.loadData()}setSelected(e){this.selectedOaksId=e,this.syncSelectionInPlace()}async updateSettings(e){let r=this.settings.generations;this.settings=ge(e),this.renderInfoBar(),r!==this.settings.generations?await this.loadData():this.rootNumericId&&this.people.size>0&&this.rebuildAndRender()}setTheme(e){this.theme=e==="dark"?"dark":"light",document.documentElement.dataset.theme=this.theme,this.layout&&this.renderSvg()}setLocale(e){this.messages=he(e),this.ctx.setSettingsSchema(ae(e)),this.renderInfoBar(),this.updateToolbarTitles(),this.rootNumericId&&this.people.size>0?this.rebuildAndRender():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,r){return Re({layout:this.layout,rootOaksId:this.currentRootOaksId,theme:this.theme,messages:this.messages,format:e,options:r})}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),window.removeEventListener("pointercancel",this.onPointerUp)}buildShell(){document.body.replaceChildren();let e=document.createElement("section");e.className="xt-root",e.setAttribute("aria-label",this.messages.title);let r=document.createElement("header");r.className="xt-infobar",this.infobarLeftEl=document.createElement("div"),this.infobarLeftEl.className="xt-infobar-left",this.legendEl=document.createElement("div"),this.legendEl.className="xt-legend",r.append(this.infobarLeftEl,this.legendEl),this.scrollerEl=document.createElement("div"),this.scrollerEl.className="xt-scroller",this.stageEl=document.createElement("div"),this.stageEl.className="xt-stage",this.scrollerEl.append(this.stageEl),this.detailEl=document.createElement("div"),this.detailEl.className="xt-detail",this.detailEl.hidden=!0,this.emptyEl=document.createElement("div"),this.emptyEl.className="xt-empty",this.emptyEl.hidden=!0;let n=document.createElement("div");n.className="xt-toolbar",this.outBtnEl=document.createElement("button"),this.outBtnEl.type="button",this.outBtnEl.className="xt-toolbar-btn",this.outBtnEl.textContent="\u2212",this.outBtnEl.addEventListener("click",()=>this.setZoom(this.zoom-se,!0)),this.zoomLabelEl=document.createElement("button"),this.zoomLabelEl.type="button",this.zoomLabelEl.className="xt-toolbar-btn xt-zoom-label",this.zoomLabelEl.textContent="100%",this.zoomLabelEl.addEventListener("click",()=>this.setZoom(1,!0)),this.inBtnEl=document.createElement("button"),this.inBtnEl.type="button",this.inBtnEl.className="xt-toolbar-btn",this.inBtnEl.textContent="+",this.inBtnEl.addEventListener("click",()=>this.setZoom(this.zoom+se,!0)),this.fitBtnEl=document.createElement("button"),this.fitBtnEl.type="button",this.fitBtnEl.className="xt-toolbar-btn",this.fitBtnEl.textContent="\u2922",this.fitBtnEl.addEventListener("click",()=>{this.userAdjustedZoom=!1,this.fitZoomToViewport()}),this.updateToolbarTitles(),n.append(this.outBtnEl,this.zoomLabelEl,this.inBtnEl,this.fitBtnEl),e.append(r,this.scrollerEl,this.detailEl,this.emptyEl,n),document.body.append(e)}updateToolbarTitles(){this.outBtnEl.title=this.messages.zoomOut,this.zoomLabelEl.title=this.messages.zoomReset,this.inBtnEl.title=this.messages.zoomIn,this.fitBtnEl.title=this.messages.zoomFit}renderInfoBar(){if(this.infobarLeftEl.replaceChildren(),this.settings.mode==="random"){let n=document.createElement("button");n.type="button",n.className="xt-rand-btn",n.textContent=`\u{1F3B2} ${this.messages.randomizeBtn}`,n.addEventListener("click",()=>{this.randomSeed=this.randomSeed*1103515245+12345>>>0,this.rootNumericId&&this.people.size>0&&this.rebuildAndRender()}),this.infobarLeftEl.append(n)}let e=document.createElement("span");e.className="xt-subtitle",e.textContent=this.settings.mode==="probability"?this.messages.subtitleProbability:this.messages.subtitleRandom,this.infobarLeftEl.append(e),this.legendEl.replaceChildren();let r=[["is-mat",this.messages.legendMaternal],["is-pat",this.messages.legendPaternal]];this.settings.mode==="random"&&r.push(["is-recomb",this.messages.legendRecombination]);for(let[n,o]of r){let a=document.createElement("span");a.className="xt-legend-item";let s=document.createElement("span");s.className=`xt-swatch ${n}`;let l=document.createElement("span");l.textContent=o,a.append(s,l),this.legendEl.append(a)}}bindInteractions(){this.scrollerEl.addEventListener("click",e=>{if(this.didDrag){this.didDrag=!1;return}let n=e.target?.closest(".xt-node.is-known");if(!n){this.detailEl.hidden=!0;return}let o=Number(n.dataset.ahnen),a=this.layout?.nodesByAhnen.get(o);a?.oaksId&&(this.selectedOaksId=a.oaksId,this.ctx.selectPerson(a.oaksId),this.syncSelectionInPlace(),this.showDetail(a))}),this.scrollerEl.addEventListener("dblclick",e=>{let o=e.target?.closest(".xt-node.is-known")?.dataset.oaksId;o&&o!==this.currentRootOaksId&&(this.currentRootOaksId=o,this.detailEl.hidden=!0,this.ctx.setRootPerson(o),this.loadData())}),this.scrollerEl.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();let r=e.deltaY<0?se:-se;this.setZoom(this.zoom+r,!0)},{passive:!1}),this.scrollerEl.addEventListener("pointerdown",e=>{e.button!==0||e.target?.closest("button, select, input")||(this.isDragging=!0,this.didDrag=!1,this.dragStartX=e.clientX,this.dragStartY=e.clientY,this.dragScrollLeft=this.scrollerEl.scrollLeft,this.dragScrollTop=this.scrollerEl.scrollTop)}),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),window.addEventListener("pointercancel",this.onPointerUp)}onPointerMove=e=>{if(!this.isDragging)return;let r=e.clientX-this.dragStartX,n=e.clientY-this.dragStartY;!this.didDrag&&Math.hypot(r,n)>4&&(this.didDrag=!0,this.scrollerEl.classList.add("is-panning")),this.didDrag&&(this.scrollerEl.scrollLeft=this.dragScrollLeft-r,this.scrollerEl.scrollTop=this.dragScrollTop-n)};onPointerUp=()=>{this.isDragging&&(this.isDragging=!1,this.scrollerEl.classList.remove("is-panning"))};setZoom(e,r=!1){r&&(this.userAdjustedZoom=!0);let n=Math.round(Math.min(st,Math.max(at,e))*100)/100;this.zoom=n,this.zoomLabelEl.textContent=`${Math.round(n*100)}%`,this.applySvgZoom()}applySvgZoom(){let e=this.stageEl.querySelector("svg.xt-svg");!e||!this.layout||(e.setAttribute("width",String(Math.round(this.layout.width*this.zoom))),e.setAttribute("height",String(Math.round(this.layout.height*this.zoom))))}fitZoomToViewport(){if(!this.layout)return;let e=Math.max(240,this.scrollerEl.clientWidth-24),r=Math.max(180,this.scrollerEl.clientHeight-24),n=e/this.layout.width,o=r/this.layout.height,a=Math.max(.5,Math.min(1,n,o));this.setZoom(a,!1)}showEmpty(e){this.stageEl.replaceChildren(),this.detailEl.hidden=!0,this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:e}=this.renderCtrl.begin();if(this.detailEl.hidden=!0,!this.currentRootOaksId){this.people.clear(),this.layout=null,this.rootNumericId=null,this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let r=await this.bridge.resolveNumericRootId(this.currentRootOaksId);if(!e()||this.destroyed)return;let[,,n]=await this.bridge.WikiTreeAPI.getPeople(rt,[r],ot,{ancestors:this.settings.generations,limit:1e3});if(!e()||this.destroyed)return;let o=new Map;for(let s of Object.values(n))s.Id>0&&o.set(s.Id,s);if(o.size===0)throw new Error("No profiles returned");let a=Number(r);this.rootNumericId=o.has(a)?a:o.values().next().value.Id,this.people=o,this.hideEmpty(),this.rebuildAndRender()}catch(r){if(le(r)||!e()||this.destroyed)return;this.layout=null,this.showEmpty(this.messages.emptyError(this.currentRootOaksId))}}rebuildAndRender(){this.rootNumericId===null||this.people.size===0||(this.layout=De({people:this.people,rootNumericId:this.rootNumericId,maxGenerations:this.settings.generations,mode:this.settings.mode,showUnknowns:this.settings.showUnknowns,seed:this.randomSeed,unknownLabel:this.messages.unknownAncestor}),this.renderSvg(),this.userAdjustedZoom?this.applySvgZoom():this.fitZoomToViewport())}syncSelectionInPlace(){let e=this.stageEl.querySelector("svg.xt-svg");if(!e)return;let r=this.theme==="dark",n=r?"#475569":"#cbd5e1",o=r?"#38bdf8":"#2563eb";for(let a of e.querySelectorAll(".xt-node")){let s=!!(this.selectedOaksId&&a.dataset.oaksId===this.selectedOaksId);a.classList.toggle("is-selected",s);let l=a.querySelector("rect:first-child");l&&(l.setAttribute("stroke",s?o:n),l.setAttribute("stroke-width",s?"2.2":"1"))}}renderSvg(){if(!this.layout)return;let e=oe(this.layout,this.theme,this.messages,{standalone:!1,selectedOaksId:this.selectedOaksId}),r=new DOMParser().parseFromString(e,"image/svg+xml"),n=document.importNode(r.documentElement,!0);for(let o of n.querySelectorAll(".xt-node.is-known")){let a=o.dataset.ahnen;a&&(o.addEventListener("mouseenter",()=>{let s=n.querySelectorAll(`.xt-seg[data-source-ahnen="${a}"]`);s.length>0&&(n.classList.add("is-tracing"),s.forEach(l=>l.classList.add("is-traced")))}),o.addEventListener("mouseleave",()=>{n.classList.remove("is-tracing"),n.querySelectorAll(".xt-seg.is-traced").forEach(s=>s.classList.remove("is-traced"))}))}this.stageEl.replaceChildren(n),this.applySvgZoom()}showDetail(e){if(!e.person||!e.oaksId){this.detailEl.hidden=!0;return}let r=e.person;this.detailEl.replaceChildren();let n=document.createElement("div");n.className="xt-detail-top";let o=document.createElement("h3");o.className="xt-detail-name",o.textContent=e.displayName;let a=document.createElement("button");a.type="button",a.className="xt-detail-btn",a.textContent="\xD7",a.title=this.messages.closeDetail,a.addEventListener("click",()=>{this.detailEl.hidden=!0}),n.append(o,a);let s=document.createElement("div");s.className="xt-detail-meta",s.textContent=this.messages.ahnenLabel(e.ahnen);let l=F(r,"BirthDate",{returnUnknown:""}),d=F(r,"DeathDate",{returnUnknown:""});if(this.detailEl.append(n,s),l||r.BirthLocation){let u=document.createElement("div");u.className="xt-detail-meta",u.textContent=`${this.messages.bornPrefix} ${[l,r.BirthLocation].filter(Boolean).join(" \xB7 ")}`,this.detailEl.append(u)}if(d||r.DeathLocation){let u=document.createElement("div");u.className="xt-detail-meta",u.textContent=`${this.messages.diedPrefix} ${[d,r.DeathLocation].filter(Boolean).join(" \xB7 ")}`,this.detailEl.append(u)}if(e.oaksId!==this.currentRootOaksId){let u=document.createElement("div");u.className="xt-detail-actions";let h=document.createElement("button");h.type="button",h.className="xt-detail-btn is-primary",h.textContent=this.messages.setAsRoot,h.addEventListener("click",()=>{e.oaksId&&(this.currentRootOaksId=e.oaksId,this.detailEl.hidden=!0,this.ctx.setRootPerson(e.oaksId),this.loadData())}),u.append(h),this.detailEl.append(u)}this.detailEl.hidden=!1}};var D=null;ke({async onInit(t,e){return D=new ie(t,e),await D.mount(),{settingsSchema:ae(t.locale),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(t){await D?.setRoot(t)},onSelectedPersonChange(t){D?.setSelected(t)},async onSettingsChange(t){await D?.updateSettings(t)},onThemeChange(t){D?.setTheme(t)},onLocaleChange(t){D?.setLocale(t)},async onExport(t,e){if(!D)throw new Error("Plugin not initialized");return D.handleExport(t,e)},onDestroy(){D?.destroy(),D=null}});})();
/*!
 * x-chromosome-tree-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/xTree/XTreeView.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc, Greg Clarke, and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
