"use strict";(()=>{var M=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},V=new Map;function be(t){return V.get(t)}function ye(t,e){let n=null,r=!1,s=0,o=null,a=new Map,d=new Set,l=null,u=(f,i)=>{!n||r||(i&&i.length>0?n.postMessage(f,i):n.postMessage(f))},h=f=>u(f),b=(f,i,c)=>{if(r||!n)return Promise.reject(new M({code:"CANCELLED",message:"Plugin session is not active"}));if(c?.aborted)return Promise.reject(new M({code:"CANCELLED",message:"Request aborted"}));let g=`p_${++s}`;return new Promise((k,x)=>{let R;if(c){let $=()=>{a.get(g)&&(a.delete(g),h({kind:"notification",method:"cancelRequest",params:{requestId:g}}),x(new M({code:"CANCELLED",message:"Request cancelled"})))};c.addEventListener("abort",$,{once:!0}),R=()=>c.removeEventListener("abort",$)}a.set(g,{resolve:k,reject:x,cleanupAbort:R}),u({kind:"request",requestId:g,method:f,params:i})})},S=f=>({get init(){return o??f},getPeople:(i,c)=>b("getPeople",i,c?.signal),getAncestors:(i,c)=>b("getAncestors",i,c?.signal),getDescendants:(i,c)=>b("getDescendants",i,c?.signal),getAll:i=>b("getAll",{},i?.signal),getMedia:(i,c)=>b("getMedia",i,c?.signal),async getMediaObjectUrl(i,c){let g=await b("getMedia",{mediaId:i,maxWidth:c?.maxWidth,maxHeight:c?.maxHeight},c?.signal),k=new Blob([g.data],{type:g.mimeType||"application/octet-stream"}),x=URL.createObjectURL(k);return d.add(x),V.set(x,k),x},revokeMediaObjectUrl(i){if(d.delete(i)){V.delete(i);try{URL.revokeObjectURL(i)}catch{}}},openPersonLink:(i,c)=>b("openPersonLink",{personId:i,url:c}),selectPerson:i=>h({kind:"notification",method:"selectPerson",params:{personId:i}}),setRootPerson:i=>h({kind:"notification",method:"requestRootPerson",params:{personId:i}}),setPluginState:i=>h({kind:"notification",method:"updatePluginState",params:{pluginState:i}}),setSettingsSchema:i=>h({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:i}}),reportFatalError:(i,c)=>h({kind:"notification",method:"fatalError",params:{message:i,stack:c}})}),m=null,y=async f=>{if(r)return;let i=f.data;if(!(!i||typeof i!="object")){if(i.kind==="response"){let c=a.get(i.requestId);if(!c)return;a.delete(i.requestId),c.cleanupAbort?.();let g=i.payload;g.ok?c.resolve(g.result):c.reject(new M(g.error));return}if(i.kind==="request"&&i.method==="export"){if(!m||!t.onExport){u({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${i.params.format}" is not implemented`}}});return}try{let c=await t.onExport(i.params.format,i.params.options,m),g=c.data instanceof ArrayBuffer?[c.data]:[];u({kind:"response",requestId:i.requestId,payload:{ok:!0,result:c}},g)}catch(c){let g=c instanceof Error?c.message:String(c);u({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:g}}})}return}if(i.kind==="notification")try{switch(i.method){case"init":{o=i.params,m=S(i.params);let c=await t.onInit(i.params,m);h({kind:"notification",method:"ready",params:c});break}case"setRootPerson":{o&&(o={...o,rootPersonId:i.params.personId}),m&&t.onRootPersonChange&&await t.onRootPersonChange(i.params.personId,m);break}case"setSelectedPerson":{o&&(o={...o,selectedPersonId:i.params.personId}),m&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(i.params.personId,m);break}case"setSettings":{o&&(o={...o,settings:i.params.settings}),m&&t.onSettingsChange&&await t.onSettingsChange(i.params.settings,m);break}case"setLocale":{o&&(o={...o,locale:i.params.locale}),m&&t.onLocaleChange&&await t.onLocaleChange(i.params.locale,m);break}case"setTheme":{o&&(o={...o,theme:i.params.theme}),m&&t.onThemeChange&&await t.onThemeChange(i.params.theme,m);break}case"cancelRequest":break}}catch(c){let g=c instanceof Error?c.message:String(c),k=c instanceof Error?c.stack:void 0;h({kind:"notification",method:"fatalError",params:{message:g,stack:k}})}}},p=f=>{n||r||(n=f,n.onmessage=i=>{y(i)},n.start(),h({kind:"notification",method:"booted"}))};if(e?.port)p(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)p(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(p),l=f=>{if(f.source!==window.parent)return;let i=f.data;!i||i.type!=="oaks:bootstrap"||i.protocolVersion!=="1"||!f.ports?.[0]||(l&&(window.removeEventListener("message",l),l=null),p(f.ports[0]))},window.addEventListener("message",l);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!r){r=!0,l&&typeof window<"u"&&(window.removeEventListener("message",l),l=null);for(let[,f]of a)f.cleanupAbort?.(),f.reject(new M({code:"CANCELLED",message:"Plugin destroyed"}));a.clear();for(let f of d){V.delete(f);try{URL.revokeObjectURL(f)}catch{}}if(d.clear(),n){try{n.close()}catch{}n=null}t.onDestroy?.()}}}}var Ge={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},je={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},qe=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function ke(t){return t.replace(/[&<>"']/g,e=>Ge[e]??e)}function B(t){return t.replace(qe,"").replace(/[&<>"']/g,e=>je[e]??e)}function xe(t,e){if(e){let r=document.getElementById(e);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=t,r}let n=document.createElement("style");return e&&(n.id=e),n.textContent=t,(document.head??document.documentElement).appendChild(n),n}function Ne(t,e={}){let n=new Map,r=new Map,s=0,o=(a,d)=>{let l=d?.maxWidth??e.maxWidth??"",u=d?.maxHeight??e.maxHeight??"";return`${a}@${l}x${u}`};return{peek(a,d){return n.get(o(a,d))},async get(a,d){let l=o(a,d);if(n.has(l))return n.get(l)??null;let u=r.get(l);if(u)return u;let h=s,b=t.getMediaObjectUrl(a,{maxWidth:d?.maxWidth??e.maxWidth,maxHeight:d?.maxHeight??e.maxHeight,signal:d?.signal}).then(S=>h!==s?(t.revokeMediaObjectUrl(S),null):(n.set(l,S),S)).catch(S=>(h===s&&!X(S)&&n.set(l,null),null)).finally(()=>{r.get(l)===b&&r.delete(l)});return r.set(l,b),b},clear(){s+=1;for(let a of n.values())a&&t.revokeMediaObjectUrl(a);n.clear(),r.clear()}}}function X(t){return!!(t instanceof M&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Pe(){let t=0,e=null,n=()=>{t+=1,e?.abort(),e=null},r=()=>{e?.abort();let s=++t,o=new AbortController;return e=o,{seq:s,signal:o.signal,isCurrent:()=>s===t&&!o.signal.aborted}};return{begin:r,cancel:n,async run(s){let o=r();try{let a=await s(o);return o.isCurrent()?a:void 0}catch(a){if(!o.isCurrent()||X(a))return;throw a}}}}function we(t){return new Promise((e,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?e(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(t)})}function He(t){return new Promise((e,n)=>{let r=new Image;r.onload=()=>{let s=r.naturalWidth||r.width,o=r.naturalHeight||r.height;if(s<=0||o<=0){n(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=s,a.height=o;let d=a.getContext("2d");if(!d){n(new Error("Could not obtain 2D canvas context"));return}d.drawImage(r,0,0);try{e(a.toDataURL("image/png"))}catch(l){n(l instanceof Error?l:new Error(String(l)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=t})}async function Ke(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=be(t);if(e)return we(e);if(typeof Image<"u"&&typeof document<"u")return He(t);let n=await fetch(t);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return we(await n.blob())}async function Ye(t){let e=t.cloneNode(!0),n=new Map,r=a=>{let d=n.get(a);return d||(d=Ke(a),n.set(a,d)),d},s=Array.from(e.querySelectorAll("image")),o=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...s.map(async a=>{let d=a.getAttribute("href")??a.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(d.startsWith("blob:"))try{let l=await r(d);a.setAttribute("href",l),a.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&a.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",l)}catch{}}),...o.map(async a=>{let d=a.getAttribute("src")??"";if(d.startsWith("blob:"))try{let l=await r(d);a.setAttribute("src",l)}catch{}})]),e}async function Je(t,e={}){let r=e.inlineBlobImages??!0?await Ye(t):t.cloneNode(!0);for(let s of e.stripSelectors??[])r.querySelectorAll(s).forEach(o=>o.remove());if(e.css){let s=document.createElementNS("http://www.w3.org/2000/svg","style");s.textContent=e.css,r.insertBefore(s,r.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&r.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&r.setAttribute("height",String(Math.round(e.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Se(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function Ve(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let n=Se(t.getAttribute("width")),r=Se(t.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let s=t.getBoundingClientRect();return{width:Math.max(1,Math.round(s.width||800)),height:Math.max(1,Math.round(s.height||600))}}async function Ie(t,e={}){let n=Ve(t),r=e.width??n.width,s=e.height??n.height,o=e.scale??2;if(!Number.isFinite(r)||!Number.isFinite(s)||r<=0||s<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(o)||o<=0)throw new Error("PNG export scale must be a positive finite number");let a=Math.max(1,Math.round(r)),d=Math.max(1,Math.round(s)),l=Math.max(.25,o),u=e.maxCanvasPixels??64e6;a*l*(d*l)>u&&(l=Math.sqrt(u/(a*d)));let b=await Je(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,stripSelectors:e.stripSelectors,width:a,height:d}),S=new Blob([b],{type:"image/svg+xml;charset=utf-8"}),m=URL.createObjectURL(S);try{let y=await new Promise((c,g)=>{let k=new Image;k.onload=()=>c(k),k.onerror=()=>g(new Error("Failed to load serialized SVG into Image")),k.src=m}),p=document.createElement("canvas");p.width=Math.max(1,Math.round(a*l)),p.height=Math.max(1,Math.round(d*l));let f=p.getContext("2d");if(!f)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(f.fillStyle=e.backgroundColor,f.fillRect(0,0,p.width,p.height)),f.scale(l,l),f.drawImage(y,0,0,a,d),await(await new Promise((c,g)=>{p.toBlob(k=>k?c(k):g(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}finally{URL.revokeObjectURL(m)}}var Q=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],Z=["January","February","March","April","May","June","July","August","September","October","November","December"];function w(t){return typeof t=="string"?t.trim():""}function le(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function de(t){let e=w(t);if(!e||e.startsWith("0000"))return"unknown";let n=/^(\d{3,4})/.exec(e);if(!n)return"unknown";let r=Number.parseInt(n[1],10);return!Number.isFinite(r)||r<=0?"unknown":`${Math.floor(r/10)*10}s`}function ve(t){let e=w(t);return e||"0000-00-00"}function ee(t){if(!t)return;let e=Array.isArray(t)?t.map(r=>[String(r.Id??r.Name??""),r]):Object.entries(t);if(e.length===0)return;let n={};for(let[r,s]of e){if(!s||typeof s!="object")continue;let o=te(s,!1),a=o.Id>0?String(o.Id):r;a&&(n[a]=o)}return Object.keys(n).length>0?n:void 0}function te(t,e=!0){let n=le(t.Id),r=w(t.Name)||(n>0?String(n):""),s=w(t.FirstName),o=w(t.MiddleName),a=w(t.RealName)||s,d=w(t.LastNameAtBirth),l=w(t.LastNameCurrent)||d,u=w(t.LongName),h=w(t.LongNamePrivate),b=w(t.ShortName),S=w(t.BirthName),m=w(t.BirthNamePrivate),p=[a||s,l||d].filter(Boolean).join(" ").trim(),f=[w(t.Prefix),s||a,o,d&&l&&d!==l?`(${d}) ${l}`:l||d,w(t.Suffix)].filter(Boolean).join(" ").trim(),i=[s||a,o,d].filter(Boolean).join(" ").trim(),c=u||f||h||p||r||"Unknown",g=h||c,k=b||p||g||c||r||"Unknown",x=S||i||k,R=m||x,$=ve(t.BirthDate),C=ve(t.DeathDate),A=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},q={BirthDate:A.BirthDate??($!=="0000-00-00"?"certain":""),DeathDate:A.DeathDate??(C!=="0000-00-00"?"certain":""),...A},U=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,H=typeof t.IsLiving=="number"?t.IsLiving:C!=="0000-00-00"?0:1,F=w(t.marriage_date)||void 0,K=w(t.marriage_location)||void 0,Y=w(t.marriage_end_date)||void 0,{Parents:D,Spouses:L,Children:N,Siblings:P,...T}=t,E={...T,Id:n,Name:r,ShortName:k,BirthName:x,BirthNamePrivate:R,LongName:c,LongNamePrivate:g,RealName:a,FirstName:s,MiddleName:o,LastNameAtBirth:d,LastNameCurrent:l,Gender:w(t.Gender),BirthDate:$,DeathDate:C,BirthDateDecade:w(t.BirthDateDecade)||de($),DeathDateDecade:w(t.DeathDateDecade)||de(C),BirthLocation:w(t.BirthLocation),DeathLocation:w(t.DeathLocation),Father:le(t.Father),Mother:le(t.Mother),IsLiving:H,Privacy:U,DataStatus:q,...F?{marriage_date:F}:{},...K?{marriage_location:K}:{},...Y?{marriage_end_date:Y}:{}};if(e){let _=ee(D),I=ee(L),O=ee(N),z=ee(P);_&&(E.Parents=_),I&&(E.Spouses=I),O&&(E.Children=O),z&&(E.Siblings=z)}return E}function ne(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function ce(t,e,n={}){if(!t)return n.returnUnknown??"[unknown]";let r=w(t[e]),s=`${e}Decade`,o=w(t[s]),a=n.returnUnknown??"[unknown]";if(!r||r==="0000-00-00")return o&&o!=="unknown"?o:a;let d=r.split("-"),l=Number.parseInt(d[0]??"0",10),u=Number.parseInt(d[1]??"0",10),h=Number.parseInt(d[2]??"0",10);if(!Number.isFinite(l)||l<=0)return o&&o!=="unknown"?o:a;let b=n.formatString??"D MMM YYYY",S=Number.isFinite(u)&&u>=1&&u<=12,m=S&&Number.isFinite(h)&&h>=1&&h<=31,y;if(b==="YYYY")y=String(l);else if(b==="YYYY-MM-DD"){let p=S?String(u).padStart(2,"0"):"00",f=m?String(h).padStart(2,"0"):"00";y=`${String(l).padStart(4,"0")}-${p}-${f}`}else b==="MMMM D, YYYY"?m?y=`${Z[u-1]} ${h}, ${l}`:S?y=`${Z[u-1]} ${l}`:y=String(l):b==="MMM D, YYYY"?m?y=`${Q[u-1]} ${h}, ${l}`:S?y=`${Q[u-1]} ${l}`:y=String(l):b==="D MMMM YYYY"?m?y=`${h} ${Z[u-1]} ${l}`:S?y=`${Z[u-1]} ${l}`:y=String(l):m?y=`${h} ${Q[u-1]} ${l}`:S?y=`${Q[u-1]} ${l}`:y=String(l);if(n.withCertainty!==!1){let p=t.DataStatus?.[e],f=Xe(p,n.statusFormat??"abbreviations");if(f)return`${f} ${y}`}return y}function Xe(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function ue(t,e={}){if(!t)return"Unknown";let n=[],r=w(t.Prefix),s=w(t.FirstName)||w(t.RealName),o=w(t.MiddleName),a=e.noNicknames?"":w(t.Nicknames),d=w(t.LastNameAtBirth),l=w(t.LastNameCurrent),u=w(t.Suffix);return r&&n.push(r),s&&n.push(s),o&&n.push(o),a&&n.push(`"${a}"`),d&&l&&d!==l?n.push(`(${d}) ${l}`):(l||d)&&n.push(l||d),u&&n.push(u),n.join(" ").trim()||w(t.LongNamePrivate)||w(t.LongName)||w(t.ShortName)||w(t.Name)||"Unknown"}var G=class extends Error{constructor(e){super(e),this.name="ViewError"}},se=class{close(){}},j=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function re(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function W(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var ae=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,n={}){this.ctx=e,this.callbacks=n,this.mediaCache=Ne(e),this.WikiTreeAPI={Person:j,getPerson:(r,s,o,a)=>this.getPerson(r,s,o,a),getPeople:(r,s,o,a)=>this.getPeople(r,s,o,a),getAncestors:(r,s,o,a)=>this.getAncestors(r,s,o,a),getRelatives:(r,s,o,a)=>this.getRelatives(r,s,o,a),postToAPI:(r,s)=>this.postToAPI(r,s),cookie:(r,s)=>this.cookie(r,s)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:r=>this.callbacks.onStatus?.("notice",r),showWarning:r=>this.callbacks.onStatus?.("warning",r),showError:r=>this.callbacks.onStatus?.("error",r),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:r=>{this.infoPanelHtml=r,this.callbacks.onInfoPanel?.(r,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:r=>{let s=this.resolveToOaksId(r);s&&(this.ctx.setRootPerson(s),this.callbacks.onNavigatePerson?.(s))},selectPerson:r=>{let s=this.resolveToOaksId(r);s&&(this.ctx.selectPerson(s),this.callbacks.onSelectPerson?.(s))}}}resolveToOaksId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;if(this.peopleByOaksId.has(n))return n;if(/^\d+$/.test(n)){let r=Number.parseInt(n,10),s=this.numericIdToOaksId.get(r);if(s)return s}return n}resolveToNumericId(e){if(e==null)return null;let n=String(e).trim();if(!n)return null;let r=this.oaksIdToNumericId.get(n);if(r!==void 0)return r;if(/^\d+$/.test(n)){let s=Number.parseInt(n,10);if(this.peopleByNumericId.has(s))return s}return null}getCachedPerson(e){let n=String(e).trim();if(n){if(this.peopleByOaksId.has(n))return this.peopleByOaksId.get(n);if(/^\d+$/.test(n))return this.peopleByNumericId.get(Number.parseInt(n,10))}}async getPhotoBlobUrl(e,n=128,r=128){let s=typeof e=="object"?e:this.getCachedPerson(e);if(!s)return null;let o=this.mediaIndex.get(s.Name)??(typeof s.Photo=="string"&&s.Photo?s.Photo:void 0);return o?this.mediaCache.get(o,{maxWidth:n,maxHeight:r}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let n={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:se,ViewError:G,wtDate:ce,wtCompleteName:ue},r={};for(let s of Object.keys(n))r[s]=e[s],e[s]=n[s];this.savedGlobals=r,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,n]of Object.entries(this.savedGlobals))n===void 0?delete this.installedTarget[e]:this.installedTarget[e]=n;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e){let n=this.oaksIdToNumericId.get(e);if(n!==void 0)return String(n);let r=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0});this.ingestData(r.data);let s=this.oaksIdToNumericId.get(e);return s!==void 0?String(s):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[r,s]of Object.entries(e.mediaIndex))r&&s&&this.mediaIndex.set(r,s);let n=[];for(let r of e.people??[]){let s=te(r,!0),o=this.storePerson(s);n.push(o);for(let a of[s.Parents,s.Spouses,s.Children,s.Siblings])if(a)for(let d of Object.values(a))this.storePerson(d)}return n}storePerson(e){let n=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),r=ne(n,e);return r.Id>0&&(this.peopleByNumericId.set(r.Id,r),r.Name&&(this.numericIdToOaksId.set(r.Id,r.Name),this.oaksIdToNumericId.set(r.Name,r.Id))),r.Name&&this.peopleByOaksId.set(r.Name,r),r}async getPerson(e,n,r,s){let o=this.resolveToOaksId(n);if(!o)return null;let a=await this.ctx.getPeople({ids:[o],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0});this.ingestData(a.data);let d=this.getCachedPerson(n)??this.getCachedPerson(o);return d?new j(d):null}async getPeople(e,n,r,s={}){let o=re(n);if(o.length===0)return["",{},{}];let a=o.map(i=>({rawKey:i,oaksId:this.resolveToOaksId(i)??i})),d=typeof s.ancestors=="number"&&s.ancestors>0?Math.trunc(s.ancestors):0,l=typeof s.descendants=="number"&&s.descendants>0?Math.trunc(s.descendants):0,u=typeof s.nuclear=="number"&&s.nuclear>0?Math.trunc(s.nuclear):0,h=typeof s.limit=="number"&&s.limit>0?Math.trunc(s.limit):1e3,b=new Map,S=i=>{for(let c of i){let g=c.Id>0?String(c.Id):c.Name;if(!g)continue;let k=b.get(g);b.set(g,ne(k,c))}},m=[];if(d>0)for(let{oaksId:i}of a)m.push(this.ctx.getAncestors({personId:i,generations:d}).then(c=>{S(this.ingestData(c.data))}));if(l>0)for(let{oaksId:i}of a)m.push(this.ctx.getDescendants({personId:i,generations:l}).then(c=>{S(this.ingestData(c.data))}));if(u>0||d===0&&l===0){let i=[...new Set(a.map(c=>c.oaksId))];m.push(this.ctx.getPeople({ids:i,depth:u,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0}).then(c=>{S(this.ingestData(c.data))}))}await Promise.all(m);let y={},p=0;for(let[i,c]of b){if(p>=h)break;y[i]=c,p++}let f={};for(let{rawKey:i,oaksId:c}of a){let g=this.getCachedPerson(i)??this.getCachedPerson(c);g?f[i]={Id:g.Id,Name:g.Name,status:""}:f[i]={status:"Not found"}}return["",f,y]}async getAncestors(e,n,r=5,s){let o=this.resolveToOaksId(n);if(!o)return[];let a=await this.ctx.getAncestors({personId:o,generations:Math.max(0,Math.trunc(r))});return this.ingestData(a.data)}async getRelatives(e,n,r,s={}){let o=re(n);if(o.length===0)return[];let a=o.map(h=>this.resolveToOaksId(h)??h),d=s.getParents!==void 0||s.getChildren!==void 0||s.getSiblings!==void 0||s.getSpouses!==void 0,l=await this.ctx.getPeople({ids:a,depth:0,includeParents:d?!!s.getParents:!0,includeChildren:d?!!s.getChildren:!0,includeSiblings:d?!!s.getSiblings:!0,includeSpouses:d?!!s.getSpouses:!0});this.ingestData(l.data);let u=[];for(let h=0;h<o.length;h++){let b=this.getCachedPerson(o[h])??this.getCachedPerson(a[h]);b&&u.push({key:o[h],person:b})}return u}async postToAPI(e,n){W(n);let r=e.appId??"OAKS",s=e.action;switch(s){case"getPerson":case"getProfile":{let o=e.key??re(e.keys)[0];if(o==null)return[{status:"Missing key"}];let a=await this.getPerson(r,o,e.fields);return W(n),a?[{status:"",user_name:a.getName(),person:a._data,profile:a._data}]:[{status:"Not found",user_name:String(o)}]}case"getPeople":{let[o,a,d]=await this.getPeople(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return W(n),[{status:o,resultByKey:a,people:d}]}case"getAncestors":{let o=e.key??re(e.keys)[0];if(o==null)return[{status:"Missing key",ancestors:[]}];let a=await this.getAncestors(r,o,e.depth??5,e.fields);return W(n),[{status:"",ancestors:a}]}case"getRelatives":{let o=await this.getRelatives(r,e.keys??(e.key!=null?[e.key]:[]),e.fields,{getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return W(n),[{status:"",items:o}]}default:throw new G(`WikiTree API action "${s}" is not available in offline OAKS mode.`)}}cookie(e,n){return e===void 0?Object.fromEntries(this.cookieJar.entries()):n===void 0?this.cookieJar.get(e)??null:n===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(n)),String(n))}};function me(t,e){return new ae(t,e)}function Ee(t,e,n){if(t.length===0)return[];let r=[],s=[],o=0,a=e*1.15;for(let d of t){let l=d.person?e*.62:Math.min(e,12)*.62,u=Math.max(24,d.surname.length*l+8);s.length>0&&o+a+u>n?(r.push(s),s=[d],o=u):(o+=(s.length>0?a:0)+u,s.push(d))}return s.length>0&&r.push(s),r}function Qe(t,e,n,r,s,o){let a=n==="dark",d=o??(a?"#0f172a":"#ffffff"),l=a?"#1e2948":"#eef2ff",u=a?"#3b1d2e":"#fff1f2",h=a?"#334155":"#cbd5e1",b=a?"#f1f5f9":"#0f172a",S=a?"#94a3b8":"#64748b",m=a?"#93c5fd":"#1d4ed8",y=a?"#f9a8d4":"#be185d",p=20,f=54,i=420,c=14,g=p+f+c,k=g+i+c,x=k+i+p,R=N=>Math.max(12,26-N*2.5),$=N=>e?N:N.filter(P=>P.person!==null),C=t.rows.map(N=>{let P=R(N.generation),T=Math.round(P*1.45),E=Ee($(N.paternal),P,i-24),_=Ee($(N.maternal),P,i-24),I=Math.max(E.length,_.length,1),O=Math.max(46,I*T+22);return{row:N,fs:P,lineH:T,patLines:E,matLines:_,height:O}}),A=56,q=54,U=A+q+14,H=U+26,F=H+C.reduce((N,P)=>N+P.height+10,0)+p,K=s||r.heading(t.rootName),Y=r.summary(t.uniqueSurnames.length,t.knownCount),D=[`<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="${F}" viewBox="0 0 ${x} ${F}">`,`<rect width="100%" height="100%" fill="${d}"/>`,`<text x="${p}" y="${p+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" font-weight="700" fill="${b}">${B(K)}</text>`,`<text x="${x-p}" y="${p+18}" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" fill="${S}">${B(Y)}</text>`,`<rect x="${p}" y="${A}" width="${x-p*2}" height="${q}" rx="8" fill="${a?"#1e293b":"#f8fafc"}" stroke="${h}"/>`,`<text x="${x/2}" y="${A+36}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="28" font-weight="800" fill="${b}">${B(t.rootSlot.surname)}</text>`,`<text x="${g+i/2}" y="${U+16}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${m}">${B(r.paternal.toUpperCase())}</text>`,`<text x="${k+i/2}" y="${U+16}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${y}">${B(r.maternal.toUpperCase())}</text>`],L=H;for(let{row:N,fs:P,lineH:T,patLines:E,matLines:_,height:I}of C){D.push(`<text x="${p+f/2}" y="${L+I/2+4}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="${S}">${B(r.genLabel(N.generation).toUpperCase())}</text>`,`<rect x="${g}" y="${L}" width="${i}" height="${I}" rx="6" fill="${l}" stroke="${h}" stroke-width="0.75"/>`,`<rect x="${k}" y="${L}" width="${i}" height="${I}" rx="6" fill="${u}" stroke="${h}" stroke-width="0.75"/>`);let O=(z,ge,Be)=>{if(z.length===0){D.push(`<text x="${ge+i/2}" y="${L+I/2+4}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="13" fill="${S}">\u2014</text>`);return}let Ae=z.length*T,De=L+(I-Ae)/2+P*.88;z.forEach((Te,_e)=>{let Oe=De+_e*T,Re=Te.map((J,ze)=>{let pe=ze>0?`<tspan font-size="${Math.max(11,P-2)}" font-weight="400" fill="${S}" fill-opacity="0.6">  \xB7  </tspan>`:"";if(!J.person)return`${pe}<tspan font-size="12" font-weight="400" fill="${S}" fill-opacity="0.6">[?]</tspan>`;let Ue=J.isNew?"800":"400",Fe=J.isNew?"1":"0.72";return`${pe}<tspan font-size="${P}" font-weight="${Ue}" fill="${Be}" fill-opacity="${Fe}">${B(J.surname)}</tspan>`}).join("");D.push(`<text x="${ge+i/2}" y="${Oe}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif">${Re}</text>`)})};O(E,g,m),O(_,k,y),L+=I+10}return D.push("</svg>"),D.join("")}async function $e(t,e,n){let r=e==="print-html"?"light":t.theme,s=typeof n?.backgroundColor=="string"?n.backgroundColor:e==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#ffffff",o=Qe(t.model,t.showUnknowns,r,t.messages,typeof n?.title=="string"?n.title:void 0,s),a=(t.rootOaksId||"surnames").replace(/[^a-zA-Z0-9_-]+/g,"_");if(e==="svg")return{mimeType:"image/svg+xml",data:o,filename:`${a}-surnames.svg`};if(e==="png"){let d=new DOMParser().parseFromString(o,"image/svg+xml").documentElement,l=typeof n?.scale=="number"&&Number.isFinite(n.scale)&&n.scale>0?n.scale:2;return{mimeType:"image/png",data:await Ie(d,{scale:l,backgroundColor:s,inlineBlobImages:!1}),filename:`${a}-surnames.png`}}if(e==="print-html")return{mimeType:"text/html",data:`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${ke(t.messages.heading(t.model.rootName))}</title>
  <style>
    @page { margin: 12mm; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  </style>
</head>
<body>${o}</body>
</html>`,filename:`${a}-surnames.html`};throw new Error(`Unsupported export format: ${e}`)}function Me(t,e,n,r){if(t===1)return e;let s=t%10,o=t%100;return s>=2&&s<=4&&(o<12||o>14)?n:r}var Ze={title:"Ancestor Surnames",paternal:"Paternal",maternal:"Maternal",loading:"Gathering ancestor surnames\u2026",emptyNoRoot:"Select a person to display their ancestor surnames.",emptyError:t=>`Unable to load ancestors for profile ${t}.`,summary:(t,e)=>`${t} unique ${t===1?"surname":"surnames"} \xB7 ${e} known ${e===1?"profile":"profiles"}`,genLabel:t=>t===0?"Root":`Gen ${t}`,uniqueSurnamesLabel:"Unique surnames:",heading:t=>`Ancestor Surnames for ${t}`,focusHint:"Click to select \xB7 double-click to set as root"},et={title:"Nazwiska przodk\xF3w",paternal:"Ze strony ojca",maternal:"Ze strony matki",loading:"Zbieranie nazwisk przodk\xF3w\u2026",emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 nazwiska jej przodk\xF3w.",emptyError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 przodk\xF3w dla profilu ${t}.`,summary:(t,e)=>`${t} ${Me(t,"unikalne nazwisko","unikalne nazwiska","unikalnych nazwisk")} \xB7 ${e} ${Me(e,"znany profil","znane profile","znanych profili")}`,genLabel:t=>t===0?"Korze\u0144":`Pok. ${t}`,uniqueSurnamesLabel:"Unikalne nazwiska:",heading:t=>`Nazwiska przodk\xF3w: ${t}`,focusHint:"Kliknij, aby zaznaczy\u0107 \xB7 kliknij dwukrotnie, aby ustawi\u0107 jako korze\u0144"};function fe(t){return(t??"en").toLowerCase().startsWith("pl")?et:Ze}function oe(t){let e=t.toLowerCase().startsWith("pl");return{sections:[{id:"surnames",title:e?"Nazwiska przodk\xF3w":"Ancestor Surnames",fields:[{key:"generations",type:"select",label:e?"Pokolenia przodk\xF3w":"Ancestor Generations",default:String(6),options:Array.from({length:7},(n,r)=>{let s=String(2+r);return{value:s,label:s}})},{key:"showUnknowns",type:"boolean",label:e?"Poka\u017C nieznane [?]":"Show unknown [?] placeholders",default:!0}]}]}}function he(t){let e=Number(t?.generations??6);return{generations:Number.isInteger(e)&&e>=2&&e<=8?e:6,showUnknowns:t?.showUnknowns!==!1}}var Ce=`/* WikiTree Surnames List \u2014 OAKS v1 Plugin Styles */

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
  --sn-selected-ring: #2563eb;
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
  --sn-selected-ring: #60a5fa;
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
`;function nt(t){return t?(t.LastNameAtBirth||t.LastNameCurrent||"").trim()||t.ShortName||t.Name:""}function Le(t,e,n){let r=t.get(e)??null,s=new Map,o=(m,y)=>{if(!m)return{person:null,surname:"[?]",normalizedKey:"",oaksId:null,displayName:"",isNew:!1,generation:y};let p=nt(m),f=p.toLocaleLowerCase(),i=s.get(f),c=!i&&!!f;return f&&(i?i.count+=1:s.set(f,{surname:p,count:1,firstGen:y})),{person:m,surname:p,normalizedKey:f,oaksId:m.Name||String(m.Id),displayName:m.ShortName||m.LongNamePrivate||m.Name,isNew:c,generation:y}},a=r?1:0,d=o(r,0),l=(m,y)=>{if(!m)return null;let p=m[y];return p>0?t.get(p)??null:null},u=[],h=[l(r,"Father")],b=[l(r,"Mother")];for(let m=1;m<=n;m++){let y=h.some(Boolean)||b.some(Boolean);if(!y)break;let p=[],f=[];for(let g of h)g&&a++,p.push(o(g,m)),f.push(l(g,"Father"),l(g,"Mother"));let i=[],c=[];for(let g of b)g&&a++,i.push(o(g,m)),c.push(l(g,"Father"),l(g,"Mother"));u.push({generation:m,paternal:p,maternal:i,hasAnyKnown:y}),h=f,b=c}let S=[...s.entries()].map(([m,y])=>({normalizedKey:m,...y})).sort((m,y)=>m.firstGen-y.firstGen||m.surname.localeCompare(y.surname));return{rootName:r?.ShortName||r?.LongNamePrivate||r?.Name||String(e),rootSlot:d,rows:u,uniqueSurnames:S,knownCount:a}}var rt="SurnamesList",st=["Id","Name","FirstName","RealName","LastNameAtBirth","LastNameCurrent","Gender","Father","Mother"],ie=class{ctx;bridge;renderCtrl=Pe();bodyEl;emptyEl;settings;theme;messages;currentRootOaksId;selectedOaksId;people=new Map;rootNumericId=null;model=null;destroyed=!1;constructor(e,n){this.ctx=n,this.settings=he(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=fe(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=me(n)}async mount(){xe(Ce,"surnames-list-oaks-styles"),document.documentElement.dataset.theme=this.theme,this.buildShell(),await this.loadData()}async setRoot(e){this.currentRootOaksId=e,await this.loadData()}setSelected(e){this.selectedOaksId=e,this.syncSelected()}async updateSettings(e){let n=this.settings.generations;this.settings=he(e),n!==this.settings.generations?await this.loadData():this.model&&this.renderModel()}setTheme(e){this.theme=e==="dark"?"dark":"light",document.documentElement.dataset.theme=this.theme}setLocale(e){this.messages=fe(e),this.ctx.setSettingsSchema(oe(e)),this.model?this.renderModel():this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,n){if(!this.model)throw new Error("No surname data available to export.");return $e({model:this.model,rootOaksId:this.currentRootOaksId,showUnknowns:this.settings.showUnknowns,theme:this.theme,messages:this.messages},e,n)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy()}buildShell(){let e=document.getElementById("app")??document.body,n=document.createElement("section");n.className="sn-root",n.setAttribute("aria-label",this.messages.title),this.bodyEl=document.createElement("div"),this.bodyEl.className="sn-body",this.emptyEl=document.createElement("div"),this.emptyEl.className="sn-empty",this.emptyEl.hidden=!0,n.append(this.bodyEl,this.emptyEl),e.replaceChildren(n)}showEmpty(e){this.bodyEl.replaceChildren(),this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}async loadData(){let{isCurrent:e}=this.renderCtrl.begin();if(!this.currentRootOaksId){this.people.clear(),this.model=null,this.rootNumericId=null,this.showEmpty(this.messages.emptyNoRoot);return}this.showEmpty(this.messages.loading);try{let n=await this.bridge.resolveNumericRootId(this.currentRootOaksId);if(!e()||this.destroyed)return;let[,,r]=await this.bridge.WikiTreeAPI.getPeople(rt,[n],st,{ancestors:this.settings.generations,limit:1e3});if(!e()||this.destroyed)return;let s=new Map;for(let a of Object.values(r))a.Id>0&&s.set(a.Id,a);if(s.size===0)throw new Error("No profiles returned");let o=Number(n);this.rootNumericId=s.has(o)?o:s.values().next().value.Id,this.people=s,this.model=Le(this.people,this.rootNumericId,this.settings.generations),this.hideEmpty(),this.renderModel()}catch(n){if(X(n)||!e()||this.destroyed)return;this.model=null,this.showEmpty(this.messages.emptyError(this.currentRootOaksId))}}highlightSurname(e){let n=this.bodyEl.querySelectorAll("[data-surname-key]");for(let r of n)r.classList.toggle("is-surname-match",!!(e&&r.dataset.surnameKey===e))}createSlotButton(e){if(!e.person){let o=document.createElement("span");return o.className="sn-item is-unknown",o.textContent="[?]",o}let n=document.createElement("button");n.type="button";let r=`gen-${Math.min(6,e.generation)}`,s=!!(this.selectedOaksId&&e.oaksId===this.selectedOaksId);return n.className=`sn-item ${r} ${e.isNew?"is-new":"is-repeat"}${s?" is-selected":""}`,n.textContent=e.surname,n.title=`${e.displayName} (${this.messages.genLabel(e.generation)})`,n.dataset.surnameKey=e.normalizedKey,e.oaksId&&(n.dataset.oaksId=e.oaksId),n.addEventListener("mouseenter",()=>this.highlightSurname(e.normalizedKey)),n.addEventListener("mouseleave",()=>this.highlightSurname(null)),n.addEventListener("click",()=>{e.oaksId&&(this.selectedOaksId=e.oaksId,this.syncSelected(),this.ctx.selectPerson(e.oaksId))}),n.addEventListener("dblclick",()=>{e.oaksId&&e.oaksId!==this.currentRootOaksId&&(this.currentRootOaksId=e.oaksId,this.ctx.setRootPerson(e.oaksId),this.loadData())}),n}renderModel(){if(!this.model)return;let e=this.model;this.bodyEl.replaceChildren();let n=document.createElement("div");n.className="sn-root-banner";let r=document.createElement("span");r.className="sn-root-name",r.textContent=this.messages.heading(e.rootName);let s=document.createElement("p");if(s.className="sn-summary",s.setAttribute("role","status"),s.textContent=this.messages.summary(e.uniqueSurnames.length,e.knownCount),n.append(r,this.createSlotButton(e.rootSlot),s),this.bodyEl.append(n),e.rows.length>0){let a=document.createElement("div");a.className="sn-col-headers";let d=document.createElement("div"),l=document.createElement("div");l.className="sn-col-title is-pat",l.textContent=this.messages.paternal;let u=document.createElement("div");u.className="sn-col-title is-mat",u.textContent=this.messages.maternal,a.append(d,l,u),this.bodyEl.append(a)}for(let a of e.rows){let d=document.createElement("div");d.className="sn-gen-row";let l=document.createElement("div");l.className="sn-gen-badge",l.textContent=this.messages.genLabel(a.generation);let u=document.createElement("div");u.className="sn-col is-pat";for(let b of a.paternal)!this.settings.showUnknowns&&!b.person||u.append(this.createSlotButton(b));let h=document.createElement("div");h.className="sn-col is-mat";for(let b of a.maternal)!this.settings.showUnknowns&&!b.person||h.append(this.createSlotButton(b));d.append(l,u,h),this.bodyEl.append(d)}if(e.uniqueSurnames.length>0){let a=document.createElement("div");a.className="sn-ribbon";let d=document.createElement("span");d.className="sn-ribbon-label",d.textContent=this.messages.uniqueSurnamesLabel,a.append(d);for(let l of e.uniqueSurnames){let u=document.createElement("button");u.type="button",u.className="sn-chip",u.dataset.surnameKey=l.normalizedKey,u.textContent=l.count>1?`${l.surname} \xD7${l.count}`:l.surname,u.addEventListener("mouseenter",()=>this.highlightSurname(l.normalizedKey)),u.addEventListener("mouseleave",()=>this.highlightSurname(null)),a.append(u)}this.bodyEl.append(a)}let o=document.createElement("p");o.className="sn-hint",o.textContent=this.messages.focusHint,this.bodyEl.append(o)}syncSelected(){for(let e of this.bodyEl.querySelectorAll(".sn-item[data-oaks-id]"))e.classList.toggle("is-selected",!!(this.selectedOaksId&&e.dataset.oaksId===this.selectedOaksId))}};var v=null;ye({async onInit(t,e){return v=new ie(t,e),await v.mount(),{settingsSchema:oe(t.locale),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(t){await v?.setRoot(t)},onSelectedPersonChange(t){v?.setSelected(t)},async onSettingsChange(t){await v?.updateSettings(t)},onThemeChange(t){v?.setTheme(t)},onLocaleChange(t){v?.setLocale(t)},async onExport(t,e){if(!v)throw new Error("Plugin not initialized");return v.handleExport(t,e)},onDestroy(){v?.destroy(),v=null}});})();
/*!
 * surnames-list-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/surnames/surnames.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
