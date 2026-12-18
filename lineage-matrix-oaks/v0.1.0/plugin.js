"use strict";(()=>{var W=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},Q=new Map;function xe(t){return Q.get(t)}function Ne(t,e){let r=null,n=!1,s=0,i=null,o=new Map,d=new Set,a=null,m=(b,l)=>{!r||n||(l&&l.length>0?r.postMessage(b,l):r.postMessage(b))},u=b=>m(b),f=(b,l,c)=>{if(n||!r)return Promise.reject(new W({code:"CANCELLED",message:"Plugin session is not active"}));if(c?.aborted)return Promise.reject(new W({code:"CANCELLED",message:"Request aborted"}));let y=`p_${++s}`;return new Promise((h,S)=>{let v;if(c){let E=()=>{o.get(y)&&(o.delete(y),u({kind:"notification",method:"cancelRequest",params:{requestId:y}}),S(new W({code:"CANCELLED",message:"Request cancelled"})))};c.addEventListener("abort",E,{once:!0}),v=()=>c.removeEventListener("abort",E)}o.set(y,{resolve:h,reject:S,cleanupAbort:v}),m({kind:"request",requestId:y,method:b,params:l})})},p=b=>({get init(){return i??b},getPeople:(l,c)=>f("getPeople",l,c?.signal),getAncestors:(l,c)=>f("getAncestors",l,c?.signal),getDescendants:(l,c)=>f("getDescendants",l,c?.signal),getAll:l=>f("getAll",{},l?.signal),getMedia:(l,c)=>f("getMedia",l,c?.signal),async getMediaObjectUrl(l,c){let y=await f("getMedia",{mediaId:l,maxWidth:c?.maxWidth,maxHeight:c?.maxHeight},c?.signal),h=new Blob([y.data],{type:y.mimeType||"application/octet-stream"}),S=URL.createObjectURL(h);return d.add(S),Q.set(S,h),S},revokeMediaObjectUrl(l){if(d.delete(l)){Q.delete(l);try{URL.revokeObjectURL(l)}catch{}}},openPersonLink:(l,c)=>f("openPersonLink",{personId:l,url:c}),selectPerson:l=>u({kind:"notification",method:"selectPerson",params:{personId:l}}),setRootPerson:l=>u({kind:"notification",method:"requestRootPerson",params:{personId:l}}),setPluginState:l=>u({kind:"notification",method:"updatePluginState",params:{pluginState:l}}),setSettingsSchema:l=>u({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:l}}),reportFatalError:(l,c)=>u({kind:"notification",method:"fatalError",params:{message:l,stack:c}})}),g=null,w=async b=>{if(n)return;let l=b.data;if(!(!l||typeof l!="object")){if(l.kind==="response"){let c=o.get(l.requestId);if(!c)return;o.delete(l.requestId),c.cleanupAbort?.();let y=l.payload;y.ok?c.resolve(y.result):c.reject(new W(y.error));return}if(l.kind==="request"&&l.method==="export"){if(!g||!t.onExport){m({kind:"response",requestId:l.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${l.params.format}" is not implemented`}}});return}try{let c=await t.onExport(l.params.format,l.params.options,g),y=c.data instanceof ArrayBuffer?[c.data]:[];m({kind:"response",requestId:l.requestId,payload:{ok:!0,result:c}},y)}catch(c){let y=c instanceof Error?c.message:String(c);m({kind:"response",requestId:l.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:y}}})}return}if(l.kind==="notification")try{switch(l.method){case"init":{i=l.params,g=p(l.params);let c=await t.onInit(l.params,g);u({kind:"notification",method:"ready",params:c});break}case"setRootPerson":{i&&(i={...i,rootPersonId:l.params.personId}),g&&t.onRootPersonChange&&await t.onRootPersonChange(l.params.personId,g);break}case"setSelectedPerson":{i&&(i={...i,selectedPersonId:l.params.personId}),g&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(l.params.personId,g);break}case"setSettings":{i&&(i={...i,settings:l.params.settings}),g&&t.onSettingsChange&&await t.onSettingsChange(l.params.settings,g);break}case"setLocale":{i&&(i={...i,locale:l.params.locale}),g&&t.onLocaleChange&&await t.onLocaleChange(l.params.locale,g);break}case"setTheme":{i&&(i={...i,theme:l.params.theme}),g&&t.onThemeChange&&await t.onThemeChange(l.params.theme,g);break}case"cancelRequest":break}}catch(c){let y=c instanceof Error?c.message:String(c),h=c instanceof Error?c.stack:void 0;u({kind:"notification",method:"fatalError",params:{message:y,stack:h}})}}},k=b=>{r||n||(r=b,r.onmessage=l=>{w(l)},r.start(),u({kind:"notification",method:"booted"}))};if(e?.port)k(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)k(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(k),a=b=>{if(b.source!==window.parent)return;let l=b.data;!l||l.type!=="oaks:bootstrap"||l.protocolVersion!=="1"||!b.ports?.[0]||(a&&(window.removeEventListener("message",a),a=null),k(b.ports[0]))},window.addEventListener("message",a);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!n){n=!0,a&&typeof window<"u"&&(window.removeEventListener("message",a),a=null);for(let[,b]of o)b.cleanupAbort?.(),b.reject(new W({code:"CANCELLED",message:"Plugin destroyed"}));o.clear();for(let b of d){Q.delete(b);try{URL.revokeObjectURL(b)}catch{}}if(d.clear(),r){try{r.close()}catch{}r=null}t.onDestroy?.()}}}}var je={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Ue={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},Ge=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function Ie(t){return t.replace(/[&<>"']/g,e=>je[e]??e)}function H(t){return t.replace(Ge,"").replace(/[&<>"']/g,e=>Ue[e]??e)}function Pe(t,e){if(e){let n=document.getElementById(e);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=t,n}let r=document.createElement("style");return e&&(r.id=e),r.textContent=t,(document.head??document.documentElement).appendChild(r),r}function Me(t,e={}){let r=new Map,n=new Map,s=0,i=(o,d)=>{let a=d?.maxWidth??e.maxWidth??"",m=d?.maxHeight??e.maxHeight??"";return`${o}@${a}x${m}`};return{peek(o,d){return r.get(i(o,d))},async get(o,d){let a=i(o,d);if(r.has(a))return r.get(a)??null;let m=n.get(a);if(m)return m;let u=s,f=t.getMediaObjectUrl(o,{maxWidth:d?.maxWidth??e.maxWidth,maxHeight:d?.maxHeight??e.maxHeight,signal:d?.signal}).then(p=>u!==s?(t.revokeMediaObjectUrl(p),null):(r.set(a,p),p)).catch(p=>(u===s&&!Y(p)&&r.set(a,null),null)).finally(()=>{n.get(a)===f&&n.delete(a)});return n.set(a,f),f},clear(){s+=1;for(let o of r.values())o&&t.revokeMediaObjectUrl(o);r.clear(),n.clear()}}}function Y(t){return!!(t instanceof W&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function Le(){let t=0,e=null,r=()=>{t+=1,e?.abort(),e=null},n=()=>{e?.abort();let s=++t,i=new AbortController;return e=i,{seq:s,signal:i.signal,isCurrent:()=>s===t&&!i.signal.aborted}};return{begin:n,cancel:r,async run(s){let i=n();try{let o=await s(i);return i.isCurrent()?o:void 0}catch(o){if(!i.isCurrent()||Y(o))return;throw o}}}}function Ee(t){return new Promise((e,r)=>{let n=new FileReader;n.onload=()=>{typeof n.result=="string"?e(n.result):r(new Error("Failed to encode blob as data URL"))},n.onerror=()=>r(n.error??new Error("FileReader error")),n.readAsDataURL(t)})}function He(t){return new Promise((e,r)=>{let n=new Image;n.onload=()=>{let s=n.naturalWidth||n.width,i=n.naturalHeight||n.height;if(s<=0||i<=0){r(new Error("Image has zero dimensions"));return}let o=document.createElement("canvas");o.width=s,o.height=i;let d=o.getContext("2d");if(!d){r(new Error("Could not obtain 2D canvas context"));return}d.drawImage(n,0,0);try{e(o.toDataURL("image/png"))}catch(a){r(a instanceof Error?a:new Error(String(a)))}},n.onerror=()=>r(new Error("Failed to load blob image")),n.src=t})}async function Ye(t){if(!t.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let e=xe(t);if(e)return Ee(e);if(typeof Image<"u"&&typeof document<"u")return He(t);let r=await fetch(t);if(!r.ok)throw new Error(`Failed to read blob URL (${r.status})`);return Ee(await r.blob())}async function qe(t){let e=t.cloneNode(!0),r=new Map,n=o=>{let d=r.get(o);return d||(d=Ye(o),r.set(o,d)),d},s=Array.from(e.querySelectorAll("image")),i=Array.from(e.querySelectorAll("foreignObject img, img"));return await Promise.all([...s.map(async o=>{let d=o.getAttribute("href")??o.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(d.startsWith("blob:"))try{let a=await n(d);o.setAttribute("href",a),o.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&o.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a)}catch{}}),...i.map(async o=>{let d=o.getAttribute("src")??"";if(d.startsWith("blob:"))try{let a=await n(d);o.setAttribute("src",a)}catch{}})]),e}async function Je(t,e={}){let n=e.inlineBlobImages??!0?await qe(t):t.cloneNode(!0);for(let s of e.stripSelectors??[])n.querySelectorAll(s).forEach(i=>i.remove());if(e.css){let s=document.createElementNS("http://www.w3.org/2000/svg","style");s.textContent=e.css,n.insertBefore(s,n.firstChild)}return e.width!==void 0&&Number.isFinite(e.width)&&e.width>0&&n.setAttribute("width",String(Math.round(e.width))),e.height!==void 0&&Number.isFinite(e.height)&&e.height>0&&n.setAttribute("height",String(Math.round(e.height))),n.getAttribute("xmlns")||n.setAttribute("xmlns","http://www.w3.org/2000/svg"),n.getAttribute("xmlns:xlink")||n.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(n)}function ve(t){if(!t)return;let e=t.trim();if(!e||e.endsWith("%"))return;let r=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(e);if(!r)return;let n=Number(r[1]);return Number.isFinite(n)&&n>0?n:void 0}function Ve(t){let e=t.viewBox?.baseVal;if(e&&e.width>0&&e.height>0)return{width:e.width,height:e.height};let r=ve(t.getAttribute("width")),n=ve(t.getAttribute("height"));if(r!==void 0&&n!==void 0)return{width:r,height:n};let s=t.getBoundingClientRect();return{width:Math.max(1,Math.round(s.width||800)),height:Math.max(1,Math.round(s.height||600))}}async function Ce(t,e={}){let r=Ve(t),n=e.width??r.width,s=e.height??r.height,i=e.scale??2;if(!Number.isFinite(n)||!Number.isFinite(s)||n<=0||s<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(i)||i<=0)throw new Error("PNG export scale must be a positive finite number");let o=Math.max(1,Math.round(n)),d=Math.max(1,Math.round(s)),a=Math.max(.25,i),m=e.maxCanvasPixels??64e6;o*a*(d*a)>m&&(a=Math.sqrt(m/(o*d)));let f=await Je(t,{inlineBlobImages:e.inlineBlobImages??!0,css:e.css,stripSelectors:e.stripSelectors,width:o,height:d}),p=new Blob([f],{type:"image/svg+xml;charset=utf-8"}),g=URL.createObjectURL(p);try{let w=await new Promise((c,y)=>{let h=new Image;h.onload=()=>c(h),h.onerror=()=>y(new Error("Failed to load serialized SVG into Image")),h.src=g}),k=document.createElement("canvas");k.width=Math.max(1,Math.round(o*a)),k.height=Math.max(1,Math.round(d*a));let b=k.getContext("2d");if(!b)throw new Error("Could not obtain 2D canvas context");return e.backgroundColor&&(b.fillStyle=e.backgroundColor,b.fillRect(0,0,k.width,k.height)),b.scale(a,a),b.drawImage(w,0,0,o,d),await(await new Promise((c,y)=>{k.toBlob(h=>h?c(h):y(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}finally{URL.revokeObjectURL(g)}}var ee=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],te=["January","February","March","April","May","June","July","August","September","October","November","December"];function N(t){return typeof t=="string"?t.trim():""}function ue(t){if(typeof t=="number"&&Number.isFinite(t)&&t>0)return Math.trunc(t);if(typeof t=="string"&&/^\d+$/.test(t.trim())){let e=Number.parseInt(t.trim(),10);return Number.isFinite(e)&&e>0?e:0}return 0}function he(t){let e=N(t);if(!e||e.startsWith("0000"))return"unknown";let r=/^(\d{3,4})/.exec(e);if(!r)return"unknown";let n=Number.parseInt(r[1],10);return!Number.isFinite(n)||n<=0?"unknown":`${Math.floor(n/10)*10}s`}function $e(t){let e=N(t);return e||"0000-00-00"}function re(t){if(!t)return;let e=Array.isArray(t)?t.map(n=>[String(n.Id??n.Name??""),n]):Object.entries(t);if(e.length===0)return;let r={};for(let[n,s]of e){if(!s||typeof s!="object")continue;let i=ne(s,!1),o=i.Id>0?String(i.Id):n;o&&(r[o]=i)}return Object.keys(r).length>0?r:void 0}function ne(t,e=!0){let r=ue(t.Id),n=N(t.Name)||(r>0?String(r):""),s=N(t.FirstName),i=N(t.MiddleName),o=N(t.RealName)||s,d=N(t.LastNameAtBirth),a=N(t.LastNameCurrent)||d,m=N(t.LongName),u=N(t.LongNamePrivate),f=N(t.ShortName),p=N(t.BirthName),g=N(t.BirthNamePrivate),k=[o||s,a||d].filter(Boolean).join(" ").trim(),b=[N(t.Prefix),s||o,i,d&&a&&d!==a?`(${d}) ${a}`:a||d,N(t.Suffix)].filter(Boolean).join(" ").trim(),l=[s||o,i,d].filter(Boolean).join(" ").trim(),c=m||b||u||k||n||"Unknown",y=u||c,h=f||k||y||c||n||"Unknown",S=p||l||h,v=g||S,E=$e(t.BirthDate),I=$e(t.DeathDate),$=t.DataStatus&&typeof t.DataStatus=="object"?t.DataStatus:{},R={BirthDate:$.BirthDate??(E!=="0000-00-00"?"certain":""),DeathDate:$.DeathDate??(I!=="0000-00-00"?"certain":""),...$},_=typeof t.Privacy=="number"&&Number.isFinite(t.Privacy)?t.Privacy:60,U=typeof t.IsLiving=="number"?t.IsLiving:I!=="0000-00-00"?0:1,F=N(t.marriage_date)||void 0,A=N(t.marriage_location)||void 0,M=N(t.marriage_end_date)||void 0,{Parents:C,Spouses:P,Children:x,Siblings:B,...L}=t,z={...L,Id:r,Name:n,ShortName:h,BirthName:S,BirthNamePrivate:v,LongName:c,LongNamePrivate:y,RealName:o,FirstName:s,MiddleName:i,LastNameAtBirth:d,LastNameCurrent:a,Gender:N(t.Gender),BirthDate:E,DeathDate:I,BirthDateDecade:N(t.BirthDateDecade)||he(E),DeathDateDecade:N(t.DeathDateDecade)||he(I),BirthLocation:N(t.BirthLocation),DeathLocation:N(t.DeathLocation),Father:ue(t.Father),Mother:ue(t.Mother),IsLiving:U,Privacy:_,DataStatus:R,...F?{marriage_date:F}:{},...A?{marriage_location:A}:{},...M?{marriage_end_date:M}:{}};if(e){let T=re(C),X=re(P),G=re(x),j=re(B);T&&(z.Parents=T),X&&(z.Spouses=X),G&&(z.Children=G),j&&(z.Siblings=j)}return z}function se(t,e){return t?{...t,...e,Id:e.Id||t.Id,Name:e.Name||t.Name,ShortName:e.ShortName||t.ShortName,BirthName:e.BirthName||t.BirthName,BirthNamePrivate:e.BirthNamePrivate||t.BirthNamePrivate,LongName:e.LongName||t.LongName,LongNamePrivate:e.LongNamePrivate||t.LongNamePrivate,FirstName:e.FirstName||t.FirstName,MiddleName:e.MiddleName||t.MiddleName,RealName:e.RealName||t.RealName,LastNameAtBirth:e.LastNameAtBirth||t.LastNameAtBirth,LastNameCurrent:e.LastNameCurrent||t.LastNameCurrent,Gender:e.Gender||t.Gender,BirthDate:e.BirthDate&&e.BirthDate!=="0000-00-00"?e.BirthDate:t.BirthDate,DeathDate:e.DeathDate&&e.DeathDate!=="0000-00-00"?e.DeathDate:t.DeathDate,BirthDateDecade:e.BirthDateDecade!=="unknown"?e.BirthDateDecade:t.BirthDateDecade,DeathDateDecade:e.DeathDateDecade!=="unknown"?e.DeathDateDecade:t.DeathDateDecade,BirthLocation:e.BirthLocation||t.BirthLocation,DeathLocation:e.DeathLocation||t.DeathLocation,Father:e.Father||t.Father,Mother:e.Mother||t.Mother,Photo:e.Photo??t.Photo,PhotoData:e.PhotoData??t.PhotoData,Parents:e.Parents?{...t.Parents,...e.Parents}:t.Parents,Spouses:e.Spouses?{...t.Spouses,...e.Spouses}:t.Spouses,Children:e.Children?{...t.Children,...e.Children}:t.Children,Siblings:e.Siblings?{...t.Siblings,...e.Siblings}:t.Siblings}:e}function ge(t,e,r={}){if(!t)return r.returnUnknown??"[unknown]";let n=N(t[e]),s=`${e}Decade`,i=N(t[s]),o=r.returnUnknown??"[unknown]";if(!n||n==="0000-00-00")return i&&i!=="unknown"?i:o;let d=n.split("-"),a=Number.parseInt(d[0]??"0",10),m=Number.parseInt(d[1]??"0",10),u=Number.parseInt(d[2]??"0",10);if(!Number.isFinite(a)||a<=0)return i&&i!=="unknown"?i:o;let f=r.formatString??"D MMM YYYY",p=Number.isFinite(m)&&m>=1&&m<=12,g=p&&Number.isFinite(u)&&u>=1&&u<=31,w;if(f==="YYYY")w=String(a);else if(f==="YYYY-MM-DD"){let k=p?String(m).padStart(2,"0"):"00",b=g?String(u).padStart(2,"0"):"00";w=`${String(a).padStart(4,"0")}-${k}-${b}`}else f==="MMMM D, YYYY"?g?w=`${te[m-1]} ${u}, ${a}`:p?w=`${te[m-1]} ${a}`:w=String(a):f==="MMM D, YYYY"?g?w=`${ee[m-1]} ${u}, ${a}`:p?w=`${ee[m-1]} ${a}`:w=String(a):f==="D MMMM YYYY"?g?w=`${u} ${te[m-1]} ${a}`:p?w=`${te[m-1]} ${a}`:w=String(a):g?w=`${u} ${ee[m-1]} ${a}`:p?w=`${ee[m-1]} ${a}`:w=String(a);if(r.withCertainty!==!1){let k=t.DataStatus?.[e],b=Ze(k,r.statusFormat??"abbreviations");if(b)return`${b} ${w}`}return w}function Ze(t,e){switch(t){case"before":return e==="symbols"?"<":e==="words"?"before":"bef.";case"after":return e==="symbols"?">":e==="words"?"after":"aft.";case"guess":return e==="symbols"?"~":e==="words"?"about":"abt.";default:return""}}function fe(t,e={}){if(!t)return"Unknown";let r=[],n=N(t.Prefix),s=N(t.FirstName)||N(t.RealName),i=N(t.MiddleName),o=e.noNicknames?"":N(t.Nicknames),d=N(t.LastNameAtBirth),a=N(t.LastNameCurrent),m=N(t.Suffix);return n&&r.push(n),s&&r.push(s),i&&r.push(i),o&&r.push(`"${o}"`),d&&a&&d!==a?r.push(`(${d}) ${a}`):(a||d)&&r.push(a||d),m&&r.push(m),r.join(" ").trim()||N(t.LongNamePrivate)||N(t.LongName)||N(t.ShortName)||N(t.Name)||"Unknown"}var J=class extends Error{constructor(e){super(e),this.name="ViewError"}},ie=class{close(){}},V=class{_data;constructor(e){this._data=e}getId(){return this._data.Id}getName(){return this._data.Name}getGender(){return this._data.Gender}getBirthDate(){return this._data.BirthDate}getBirthLocation(){return this._data.BirthLocation}getDeathDate(){return this._data.DeathDate}getDeathLocation(){return this._data.DeathLocation}getFatherId(){return this._data.Father}getMotherId(){return this._data.Mother}getDisplayName(){return this._data.ShortName||this._data.LongNamePrivate||this._data.Name}getPhotoUrl(){return this._data.PhotoData?.url??this._data.Photo}getParents(){return this._data.Parents}getSpouses(){return this._data.Spouses}getChildren(){return this._data.Children}getSiblings(){return this._data.Siblings}hasChildren(){return!!(this._data.Children&&Object.keys(this._data.Children).length>0)}};function oe(t){return t==null?[]:Array.isArray(t)?t.flatMap(e=>String(e).split(",")).map(e=>e.trim()).filter(Boolean):String(t).split(",").map(e=>e.trim()).filter(Boolean)}function q(t){if(t?.aborted)throw new DOMException("Aborted","AbortError")}var ae=class{ctx;callbacks;peopleByNumericId=new Map;peopleByOaksId=new Map;numericIdToOaksId=new Map;oaksIdToNumericId=new Map;mediaIndex=new Map;cookieJar=new Map;mediaCache;infoPanelHtml="";savedGlobals=null;installedTarget=null;WikiTreeAPI;wtViewRegistry;constructor(e,r={}){this.ctx=e,this.callbacks=r,this.mediaCache=Me(e),this.WikiTreeAPI={Person:V,getPerson:(n,s,i,o)=>this.getPerson(n,s,i,o),getPeople:(n,s,i,o)=>this.getPeople(n,s,i,o),getAncestors:(n,s,i,o)=>this.getAncestors(n,s,i,o),getRelatives:(n,s,i,o)=>this.getRelatives(n,s,i,o),postToAPI:(n,s)=>this.postToAPI(n,s),cookie:(n,s)=>this.cookie(n,s)},this.wtViewRegistry={session:{lm:{user:{isLoggedIn:()=>!1,id:null,name:null}}},showNotice:n=>this.callbacks.onStatus?.("notice",n),showWarning:n=>this.callbacks.onStatus?.("warning",n),showError:n=>this.callbacks.onStatus?.("error",n),clearStatus:()=>this.callbacks.onClearStatus?.(),setInfoPanel:n=>{this.infoPanelHtml=n,this.callbacks.onInfoPanel?.(n,!1)},showInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!0)},hideInfoPanel:()=>{this.callbacks.onInfoPanel?.(this.infoPanelHtml,!1)},updatePerson:n=>{let s=this.resolveToOaksId(n);s&&(this.ctx.setRootPerson(s),this.callbacks.onNavigatePerson?.(s))},selectPerson:n=>{let s=this.resolveToOaksId(n);s&&(this.ctx.selectPerson(s),this.callbacks.onSelectPerson?.(s))}}}resolveToOaksId(e){if(e==null)return null;let r=String(e).trim();if(!r)return null;if(this.peopleByOaksId.has(r))return r;if(/^\d+$/.test(r)){let n=Number.parseInt(r,10),s=this.numericIdToOaksId.get(n);if(s)return s}return r}resolveToNumericId(e){if(e==null)return null;let r=String(e).trim();if(!r)return null;let n=this.oaksIdToNumericId.get(r);if(n!==void 0)return n;if(/^\d+$/.test(r)){let s=Number.parseInt(r,10);if(this.peopleByNumericId.has(s))return s}return null}getCachedPerson(e){let r=String(e).trim();if(r){if(this.peopleByOaksId.has(r))return this.peopleByOaksId.get(r);if(/^\d+$/.test(r))return this.peopleByNumericId.get(Number.parseInt(r,10))}}async getPhotoBlobUrl(e,r=128,n=128){let s=typeof e=="object"?e:this.getCachedPerson(e);if(!s)return null;let i=this.mediaIndex.get(s.Name)??(typeof s.Photo=="string"&&s.Photo?s.Photo:void 0);return i?this.mediaCache.get(i,{maxWidth:r,maxHeight:n}):null}clearCache(){this.peopleByNumericId.clear(),this.peopleByOaksId.clear(),this.numericIdToOaksId.clear(),this.oaksIdToNumericId.clear(),this.mediaIndex.clear(),this.mediaCache.clear()}destroy(){this.uninstallGlobals(),this.clearCache(),this.cookieJar.clear()}installGlobals(e=globalThis){this.installedTarget&&this.uninstallGlobals();let r={WikiTreeAPI:this.WikiTreeAPI,wtViewRegistry:this.wtViewRegistry,View:ie,ViewError:J,wtDate:ge,wtCompleteName:fe},n={};for(let s of Object.keys(r))n[s]=e[s],e[s]=r[s];this.savedGlobals=n,this.installedTarget=e}uninstallGlobals(){if(!(!this.installedTarget||!this.savedGlobals)){for(let[e,r]of Object.entries(this.savedGlobals))r===void 0?delete this.installedTarget[e]:this.installedTarget[e]=r;this.installedTarget=null,this.savedGlobals=null}}async resolveNumericRootId(e){let r=this.oaksIdToNumericId.get(e);if(r!==void 0)return String(r);let n=await this.ctx.getPeople({ids:[e],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0});this.ingestData(n.data);let s=this.oaksIdToNumericId.get(e);return s!==void 0?String(s):e}ingestData(e){if(!e)return[];if(e.mediaIndex)for(let[n,s]of Object.entries(e.mediaIndex))n&&s&&this.mediaIndex.set(n,s);let r=[];for(let n of e.people??[]){let s=ne(n,!0),i=this.storePerson(s);r.push(i);for(let o of[s.Parents,s.Spouses,s.Children,s.Siblings])if(o)for(let d of Object.values(o))this.storePerson(d)}return r}storePerson(e){let r=(e.Id>0?this.peopleByNumericId.get(e.Id):void 0)??(e.Name?this.peopleByOaksId.get(e.Name):void 0),n=se(r,e);return n.Id>0&&(this.peopleByNumericId.set(n.Id,n),n.Name&&(this.numericIdToOaksId.set(n.Id,n.Name),this.oaksIdToNumericId.set(n.Name,n.Id))),n.Name&&this.peopleByOaksId.set(n.Name,n),n}async getPerson(e,r,n,s){let i=this.resolveToOaksId(r);if(!i)return null;let o=await this.ctx.getPeople({ids:[i],depth:0,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0});this.ingestData(o.data);let d=this.getCachedPerson(r)??this.getCachedPerson(i);return d?new V(d):null}async getPeople(e,r,n,s={}){let i=oe(r);if(i.length===0)return["",{},{}];let o=i.map(l=>({rawKey:l,oaksId:this.resolveToOaksId(l)??l})),d=typeof s.ancestors=="number"&&s.ancestors>0?Math.trunc(s.ancestors):0,a=typeof s.descendants=="number"&&s.descendants>0?Math.trunc(s.descendants):0,m=typeof s.nuclear=="number"&&s.nuclear>0?Math.trunc(s.nuclear):0,u=typeof s.limit=="number"&&s.limit>0?Math.trunc(s.limit):1e3,f=new Map,p=l=>{for(let c of l){let y=c.Id>0?String(c.Id):c.Name;if(!y)continue;let h=f.get(y);f.set(y,se(h,c))}},g=[];if(d>0)for(let{oaksId:l}of o)g.push(this.ctx.getAncestors({personId:l,generations:d}).then(c=>{p(this.ingestData(c.data))}));if(a>0)for(let{oaksId:l}of o)g.push(this.ctx.getDescendants({personId:l,generations:a}).then(c=>{p(this.ingestData(c.data))}));if(m>0||d===0&&a===0){let l=[...new Set(o.map(c=>c.oaksId))];g.push(this.ctx.getPeople({ids:l,depth:m,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0}).then(c=>{p(this.ingestData(c.data))}))}await Promise.all(g);let w={},k=0;for(let[l,c]of f){if(k>=u)break;w[l]=c,k++}let b={};for(let{rawKey:l,oaksId:c}of o){let y=this.getCachedPerson(l)??this.getCachedPerson(c);y?b[l]={Id:y.Id,Name:y.Name,status:""}:b[l]={status:"Not found"}}return["",b,w]}async getAncestors(e,r,n=5,s){let i=this.resolveToOaksId(r);if(!i)return[];let o=await this.ctx.getAncestors({personId:i,generations:Math.max(0,Math.trunc(n))});return this.ingestData(o.data)}async getRelatives(e,r,n,s={}){let i=oe(r);if(i.length===0)return[];let o=i.map(u=>this.resolveToOaksId(u)??u),d=s.getParents!==void 0||s.getChildren!==void 0||s.getSiblings!==void 0||s.getSpouses!==void 0,a=await this.ctx.getPeople({ids:o,depth:0,includeParents:d?!!s.getParents:!0,includeChildren:d?!!s.getChildren:!0,includeSiblings:d?!!s.getSiblings:!0,includeSpouses:d?!!s.getSpouses:!0});this.ingestData(a.data);let m=[];for(let u=0;u<i.length;u++){let f=this.getCachedPerson(i[u])??this.getCachedPerson(o[u]);f&&m.push({key:i[u],person:f})}return m}async postToAPI(e,r){q(r);let n=e.appId??"OAKS",s=e.action;switch(s){case"getPerson":case"getProfile":{let i=e.key??oe(e.keys)[0];if(i==null)return[{status:"Missing key"}];let o=await this.getPerson(n,i,e.fields);return q(r),o?[{status:"",user_name:o.getName(),person:o._data,profile:o._data}]:[{status:"Not found",user_name:String(i)}]}case"getPeople":{let[i,o,d]=await this.getPeople(n,e.keys??(e.key!=null?[e.key]:[]),e.fields,{ancestors:e.ancestors,descendants:e.descendants,nuclear:e.nuclear,limit:e.limit,start:e.start});return q(r),[{status:i,resultByKey:o,people:d}]}case"getAncestors":{let i=e.key??oe(e.keys)[0];if(i==null)return[{status:"Missing key",ancestors:[]}];let o=await this.getAncestors(n,i,e.depth??5,e.fields);return q(r),[{status:"",ancestors:o}]}case"getRelatives":{let i=await this.getRelatives(n,e.keys??(e.key!=null?[e.key]:[]),e.fields,{getParents:!!e.getParents,getChildren:!!e.getChildren,getSiblings:!!e.getSiblings,getSpouses:!!e.getSpouses});return q(r),[{status:"",items:i}]}default:throw new J(`WikiTree API action "${s}" is not available in offline OAKS mode.`)}}cookie(e,r){return e===void 0?Object.fromEntries(this.cookieJar.entries()):r===void 0?this.cookieJar.get(e)??null:r===null?(this.cookieJar.delete(e),null):(this.cookieJar.set(e,String(r)),String(r))}};function pe(t,e){return new ae(t,e)}function Z(t){let e=t?.BirthDate;if(!e||e.startsWith("0000"))return Number.MAX_SAFE_INTEGER;let r=Number.parseInt(e,10);return Number.isFinite(r)&&r>0?r:Number.MAX_SAFE_INTEGER}function K(t){let e=Z(t),r=e!==Number.MAX_SAFE_INTEGER?String(e):"",n=t?.DeathDate,s=n&&!n.startsWith("0000")?Number.parseInt(n,10):NaN,i=Number.isFinite(s)&&s>0?String(s):"";return r&&i?`${r}\u2013${i}`:r?`${r}\u2013`:i?`\u2013${i}`:""}function D(t,e){let r=t.get(String(e));return r?.ShortName||r?.LongNamePrivate||r?.Name||`Profile ${e}`}function Te(t){let e=t?.marriage_date;return e&&e!=="0000-00-00"?e:"9999"}function le(t){if(!t?.Spouses)return[];let e=[];for(let[r,n]of Object.entries(t.Spouses)){let s=n?.Id!=null&&n.Id>0?n.Id:r;s==null||String(s)===String(t.Id)||e.push({id:String(s),person:typeof n=="object"?n:null})}return e.sort((r,n)=>Te(r.person).localeCompare(Te(n.person)))}function Ke(t,e){return[...t.values()].filter(r=>String(r.Id)!==e&&(String(r.Father||"")===e||String(r.Mother||"")===e)).sort((r,n)=>Z(r)-Z(n)||D(t,String(r.Id)).localeCompare(D(t,String(n.Id)),void 0,{sensitivity:"base"}))}function Xe(t,e,r){let n=new Map;for(let{id:i,person:o}of le(e)){let d=t.get(i)??o;d&&n.set(i,d)}let s=String(e.Id);for(let i of r){if(String(i.Father||"")!==s&&String(i.Mother||"")!==s)continue;let o=String(i.Father||"")===s?String(i.Mother||""):String(i.Father||"");if(o&&o!=="0"&&o!==s&&!n.has(o)){let d=t.get(o);d&&n.set(o,d)}}return[...n.values()]}function Qe(t,e,r,n){let s=String(e.Id),i=new Map(le(e).map(a=>[a.id,t.get(a.id)??a.person])),o=r.filter(a=>String(a.Father||"")===s||String(a.Mother||"")===s);for(let a of o){let m=String(a.Father||"")===s?String(a.Mother||""):String(a.Father||"");m&&m!=="0"&&!i.has(m)&&i.set(m,t.get(m)??null)}let d=o.some(a=>{let m=String(a.Father||"")===s?String(a.Mother||""):String(a.Father||"");return!m||m==="0"});return o.length&&(!i.size||i.size>1&&d)&&i.set("",null),[...i].map(([a,m])=>({spouseId:a,spouse:m,children:o.filter(u=>{if(!n.has(String(u.Id)))return!1;let f=String(u.Father||"")===s?String(u.Mother||""):String(u.Father||""),p=f&&f!=="0"?f:"";return p?a===p:!a||i.size===1})}))}function be(t,e,r,n){let s=[],i=new Set([e]),o=t.get(e),d=o?[o]:[];for(;d.length&&s.length<r&&(s.push(d),!(s.length>=r));){let h=[];for(let S of d)for(let v of Ke(t,String(S.Id))){let E=String(v.Id);i.has(E)||(i.add(E),h.push(v))}h.sort((S,v)=>Z(S)-Z(v)||D(t,String(S.Id)).localeCompare(D(t,String(v.Id)),void 0,{sensitivity:"base"})),d=h}let a=s.map((h,S)=>[S+1,h]),m=[],u=new Map,f=new Map,p=new Map,g=1;for(let[h,S]of a){m.push({type:"generation",generationNumber:h,people:S});let v=[],E=a[h]?.[1]??[];for(let I of S){let $=String(I.Id);u.set($,g),v.push({person:I,isSpouse:!1,row:g++});for(let R of Xe(t,I,E))v.push({person:R,isSpouse:!0,row:g}),p.set(`${I.Id}|${R.Id}`,g),g++}if(f.set(h,v),h<a.length){let I=new Set(E.map($=>String($.Id)));for(let $ of S)for(let R of Qe(t,$,E,I).filter(_=>_.children.length>0))m.push({type:"family",generationNumber:h,person:$,spouseId:R.spouseId,spouse:(R.spouseId?t.get(R.spouseId):null)??R.spouse,children:R.children})}}let w=new Map,k=new Map,b=new Map,l=new Map;m.forEach((h,S)=>{h.type==="generation"&&l.set(h.generationNumber,S)});let c=(h,S,...v)=>{let E=`${h},${S}`,I=w.get(E);I||(I={col:h,row:S,sides:new Set},w.set(E,I));for(let $ of v)I.sides.add($)},y=(h,S,v)=>{let E=`${h},${S}`,I=w.get(E);I||(I={col:h,row:S,sides:new Set},w.set(E,I)),I.kind=v.kind,I.personId=v.personId,I.label=v.label};return m.forEach((h,S)=>{if(h.type!=="family")return;let v=String(h.person.Id),E=u.get(v),I=l.get(h.generationNumber+1);if(E==null||I==null)return;let $=h.children.map(x=>u.get(String(x.Id))).filter(x=>x!=null);if($.length===0)return;let R=Math.max(...$),_=l.get(h.generationNumber)??0;for(let x=_+1;x<S;x++)c(x,E,"bottom");let U=p.get(`${h.person.Id}|${h.spouseId}`),F=f.get(h.generationNumber+1)??[],A=Math.max(R,F.length?F[F.length-1].row:R);for(let x=E;x<=A;x++)c(S,x,"right");let M=D(t,v),C=h.spouse?.ShortName||n.unknownSpouse;y(S,E,{kind:"parent",personId:v,label:`${M} & ${C}`}),U!=null&&y(S,U,{kind:"spouse",label:`${h.spouse?.ShortName||n.spouseLabel}`});let P=k.get(v);P||(P={keys:new Set,personIds:new Set},k.set(v,P));for(let x=E;x<=R;x++)P.keys.add(`${S},${x}`);for(let x=_+1;x<S;x++)P.keys.add(`${x},${E}`);for(let x=0;x<h.children.length;x++){let B=h.children[x],L=u.get(String(B.Id));if(L==null)continue;let z=new Set;for(let T=_+1;T<S;T++)z.add(`${T},${E}`);for(let T=E;T<=L;T++)z.add(`${S},${T}`);for(let T=S;T<I;T++)P.keys.add(`${T},${L}`),z.add(`${T},${L}`),c(T,L,"bottom");P.personIds.add(String(B.Id)),b.set(String(B.Id),{parentId:v,keys:z}),y(S,L,{kind:"child",label:`${D(t,String(B.Id))}`})}}),{rootId:e,generations:a,columns:m,rowCount:Math.max(0,g-1),rowsByGeneration:f,connectors:w,highlights:k,parentLinks:b,generationColumnIndex:l}}function et(t,e,r){let n=r.theme==="dark",s=r.backgroundColor??(n?"#0f172a":"#ffffff"),i=n?"#1e293b":"#f8fafc",o=n?"#1e293b":"#f1f5f9",d=n?"#475569":"#334155",a=n?"#334155":"#cbd5e1",m=n?"#e2e8f0":"#0f172a",u=n?"#f1f5f9":"#0f172a",f=n?"#94a3b8":"#64748b",p=n?"#60a5fa":"#2563eb",g=n?"#f472b6":"#db2777",w=r.compact?22:26,k=28,b=36,l=16,c=24,y=t.columns.map(M=>{if(M.type==="family")return c;let C=t.rowsByGeneration.get(M.generationNumber)??[],P=12;for(let x of C){let B=D(e,String(x.person.Id)),L=r.showYears?K(x.person):"",z=B.length+(L?L.length+3:0)+(x.isSpouse?3:0);z>P&&(P=z)}return Math.min(380,Math.max(145,Math.round(P*7.2+36)))}),h=[],S=l;for(let M of y)h.push(S),S+=M;let v=Math.max(400,S+l),E=l+b,I=E+k,$=Math.max(160,I+t.rowCount*w+l),R=D(e,t.rootId),_=r.title||`${r.messages.title} \u2014 ${R}`,U=r.messages.statusSummary(t.generations.length,e.size),F=[];t.columns.forEach((M,C)=>{if(M.type!=="generation")return;let P=h[C],x=y[C];F.push(`<clipPath id="lm-col-${C}"><rect x="${P+2}" y="${E}" width="${Math.max(10,x-6)}" height="${$-E}"/></clipPath>`)});let A=[`<svg xmlns="http://www.w3.org/2000/svg" width="${v}" height="${$}" viewBox="0 0 ${v} ${$}">`,`<defs>${F.join("")}</defs>`,`<rect width="100%" height="100%" fill="${s}"/>`,`<text x="${l}" y="${l+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="14" font-weight="700" fill="${u}">${H(_)}</text>`,`<text x="${v-l}" y="${l+18}" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" fill="${f}">${H(U)}</text>`];t.columns.forEach((M,C)=>{let P=h[C],x=y[C];A.push(`<rect x="${P}" y="${E}" width="${x}" height="${k}" fill="${o}" stroke="${a}" stroke-width="1"/>`),M.type==="generation"&&A.push(`<text x="${P+8}" y="${E+18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="600" fill="${f}">${H(r.messages.generationHeader(M.generationNumber))}</text>`)}),t.columns.forEach((M,C)=>{if(M.type!=="generation")return;let P=h[C],x=y[C],B=t.rowsByGeneration.get(M.generationNumber)??[];for(let L of B){let z=I+(L.row-1)*w,T=String(L.person.Id)===t.rootId&&!L.isSpouse,X=T?n?"#1e3a5f":"#eff6ff":i;A.push(`<rect x="${P}" y="${z}" width="${x}" height="${w}" fill="${X}" stroke="${d}" stroke-width="1"/>`);let G=L.isSpouse?16:6,j=L.person.Gender,Oe=j==="Male"?p:j==="Female"?g:f,_e=j==="Male"?"\u2642":j==="Female"?"\u2640":"?",ke=D(e,String(L.person.Id)),Se=r.showYears?K(L.person):"",Fe=Se?`${ke} (${Se})`:ke;A.push(`<g clip-path="url(#lm-col-${C})"><text x="${P+G}" y="${z+w/2+4}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${Oe}">${_e}</text><text x="${P+G+15}" y="${z+w/2+4}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="${T?"700":"400"}" fill="${u}">${H(Fe)}</text></g>`)}});for(let M of t.connectors.values()){let C=h[M.col],P=y[M.col];if(C==null||P==null)continue;let x=I+(M.row-1)*w;A.push(`<rect x="${C}" y="${x}" width="${P}" height="${w}" fill="none" stroke="${a}" stroke-width="0.75"/>`),M.sides.has("right")&&A.push(`<line x1="${C+P}" y1="${x}" x2="${C+P}" y2="${x+w}" stroke="${m}" stroke-width="1.5"/>`),M.sides.has("bottom")&&A.push(`<line x1="${C}" y1="${x+w}" x2="${C+P}" y2="${x+w}" stroke="${m}" stroke-width="1.5"/>`);let B=C+P/2,L=x+w/2;M.kind==="parent"?A.push(`<polygon points="${B},${L-4.5} ${B+4.5},${L} ${B},${L+4.5} ${B-4.5},${L}" fill="${m}"/>`):M.kind==="spouse"?A.push(`<circle cx="${B}" cy="${L}" r="4.2" fill="${m}"/>`):M.kind==="child"&&A.push(`<text x="${B}" y="${L+4}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="11" fill="${m}">\u2605</text>`)}return A.push("</svg>"),A.join("")}async function ze(t,e,r){let n=e==="print-html"?"light":t.theme,s=typeof r?.backgroundColor=="string"?r.backgroundColor:e==="print-html"?"#ffffff":n==="dark"?"#0f172a":"#ffffff",i=et(t.layout,t.people,{theme:n,showYears:t.showYears,compact:t.compact,messages:t.messages,title:typeof r?.title=="string"?r.title:void 0,backgroundColor:s}),o=(t.rootOaksId||"lineage-matrix").replace(/[^a-zA-Z0-9_-]+/g,"_");if(e==="svg")return{mimeType:"image/svg+xml",data:i,filename:`${o}-lineage-matrix.svg`};if(e==="png"){let a=new DOMParser().parseFromString(i,"image/svg+xml").documentElement,m=typeof r?.scale=="number"&&Number.isFinite(r.scale)&&r.scale>0?r.scale:2;return{mimeType:"image/png",data:await Ce(a,{scale:m,backgroundColor:s,inlineBlobImages:!1}),filename:`${o}-lineage-matrix.png`}}if(e==="print-html"){let d=t.rootNumericId?D(t.people,t.rootNumericId):t.messages.title;return{mimeType:"text/html",data:`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${Ie(`${t.messages.title} \u2014 ${d}`)}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; }
  </style>
</head>
<body>
  ${i}
</body>
</html>`,filename:`${o}-lineage-matrix.html`}}throw new Error(`Unsupported export format: ${e}`)}function Ae(t,e,r,n){if(t===1)return e;let s=t%10,i=t%100;return s>=2&&s<=4&&(i<12||i>14)?r:n}var tt={title:"Lineage Matrix",loading:"Loading family matrix\u2026",loadingGenerations:t=>`Loading ${t} generations\u2026`,statusSummary:(t,e)=>`${t} ${t===1?"generation":"generations"} \xB7 ${e} ${e===1?"person":"people"}`,emptyNoRoot:"Select a person to display their Lineage Matrix.",emptyLoadError:t=>`Unable to load family data for profile ${t}.`,warningSpouses:"Some spouse profiles could not be loaded.",noDescendantsHint:"No descendants recorded for this person.",jumpToFather:t=>`\u2191 Father: ${t}`,jumpToMother:t=>`\u2191 Mother: ${t}`,makeRootTitle:"Make this person the starting point",focusPersonTitle:"Set as root person",unknownSpouse:"an unknown spouse",spouseLabel:"Spouse",genderMale:"Male",genderFemale:"Female",genderUnknown:"Gender not specified",legendParent:"Parent",legendSpouse:"Spouse",legendChild:"Child",zoomIn:"Zoom in",zoomOut:"Zoom out",zoomReset:"Reset zoom",generationHeader:t=>`Gen ${t}`},rt={title:"Macierz potomk\xF3w",loading:"Wczytywanie macierzy rodziny\u2026",loadingGenerations:t=>`Wczytywanie ${t} pokole\u0144\u2026`,statusSummary:(t,e)=>`${t} ${Ae(t,"pokolenie","pokolenia","pokole\u0144")} \xB7 ${e} ${Ae(e,"osoba","osoby","os\xF3b")}`,emptyNoRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 macierz potomk\xF3w.",emptyLoadError:t=>`Nie uda\u0142o si\u0119 wczyta\u0107 danych rodziny dla profilu ${t}.`,warningSpouses:"Nie uda\u0142o si\u0119 wczyta\u0107 cz\u0119\u015Bci profili ma\u0142\u017Conk\xF3w.",noDescendantsHint:"Brak zapisanych potomk\xF3w dla tej osoby.",jumpToFather:t=>`\u2191 Ojciec: ${t}`,jumpToMother:t=>`\u2191 Matka: ${t}`,makeRootTitle:"Ustaw t\u0119 osob\u0119 jako punkt pocz\u0105tkowy",focusPersonTitle:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",unknownSpouse:"nieznany ma\u0142\u017Conek",spouseLabel:"Ma\u0142\u017Conek",genderMale:"M\u0119\u017Cczyzna",genderFemale:"Kobieta",genderUnknown:"Nieznana p\u0142e\u0107",legendParent:"Rodzic",legendSpouse:"Ma\u0142\u017Conek",legendChild:"Dziecko",zoomIn:"Powi\u0119ksz",zoomOut:"Pomniejsz",zoomReset:"Resetuj powi\u0119kszenie",generationHeader:t=>`Pok. ${t}`};function ye(t){return(t??"en").toLowerCase().startsWith("pl")?rt:tt}function de(t){let e=t.toLowerCase().startsWith("pl");return{sections:[{id:"matrix",title:e?"Macierz potomk\xF3w":"Lineage Matrix",fields:[{key:"generations",type:"select",label:e?"Liczba pokole\u0144":"Generations",description:e?"Liczba pokole\u0144 potomk\xF3w w macierzy (2\u201310).":"Number of descendant generations to include in the matrix (2\u201310).",default:String(5),options:Array.from({length:9},(r,n)=>{let s=String(2+n);return{value:s,label:s}})},{key:"showYears",type:"boolean",label:e?"Poka\u017C lata \u017Cycia":"Show life years",description:e?"Wy\u015Bwietla lata urodzenia i \u015Bmierci obok nazwiska.":"Display compact birth\u2013death years next to each person.",default:!0},{key:"compact",type:"boolean",label:e?"Tryb kompaktowy":"Compact rows",description:e?"Mniejsza wysoko\u015B\u0107 wierszy dla rozbudowanych drzew.":"Use denser row height for large multi-generation trees.",default:!1}]}]}}function we(t){let e=Number(t?.generations??5);return{generations:Number.isInteger(e)&&e>=2&&e<=10?e:5,showYears:t?.showYears!==!1,compact:t?.compact===!0}}var Be=`/* WikiTree Lineage Matrix \u2014 OAKS v1 Plugin Styles */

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
  --lm-selected-bg: #dbeafe;
  --lm-selected-ring: #2563eb;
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
  --lm-selected-bg: #1d4ed8;
  --lm-selected-ring: #60a5fa;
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
`;var Re="LineageMatrix",De=["Id","Name","Derived.ShortName","FirstName","LastNameAtBirth","Gender","BirthDate","DeathDate","Father","Mother","Parents","Spouses"],st=.5,ot=2,ce=.15;function it(t,e){let r=document.createElement("span");if(t==="Male"){r.className="lm-gender is-male",r.setAttribute("role","img"),r.setAttribute("aria-label",e.genderMale),r.title=e.genderMale;let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("width","13"),n.setAttribute("height","13"),n.setAttribute("viewBox","0 0 16 16"),n.setAttribute("fill","none"),n.setAttribute("stroke","currentColor"),n.setAttribute("stroke-width","1.8"),n.setAttribute("stroke-linecap","round"),n.setAttribute("stroke-linejoin","round");let s=document.createElementNS("http://www.w3.org/2000/svg","circle");s.setAttribute("cx","6.5"),s.setAttribute("cy","9.5"),s.setAttribute("r","4");let i=document.createElementNS("http://www.w3.org/2000/svg","path");return i.setAttribute("d","M9.5 6.5L14 2M10.5 2H14V5.5"),n.append(s,i),r.append(n),r}if(t==="Female"){r.className="lm-gender is-female",r.setAttribute("role","img"),r.setAttribute("aria-label",e.genderFemale),r.title=e.genderFemale;let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("width","13"),n.setAttribute("height","13"),n.setAttribute("viewBox","0 0 16 16"),n.setAttribute("fill","none"),n.setAttribute("stroke","currentColor"),n.setAttribute("stroke-width","1.8"),n.setAttribute("stroke-linecap","round"),n.setAttribute("stroke-linejoin","round");let s=document.createElementNS("http://www.w3.org/2000/svg","circle");s.setAttribute("cx","8"),s.setAttribute("cy","6"),s.setAttribute("r","4");let i=document.createElementNS("http://www.w3.org/2000/svg","path");return i.setAttribute("d","M8 10V15M5.5 12.5H10.5"),n.append(s,i),r.append(n),r}return r.className="lm-gender is-unknown",r.setAttribute("role","img"),r.setAttribute("aria-label",e.genderUnknown),r.title=e.genderUnknown,r.textContent="?",r}var me=class{ctx;bridge;renderCtrl=Le();rootEl;statusEl;legendEl;bannerEl;parentBarEl;scrollerEl;zoomSizerEl;zoomStageEl;emptyEl;zoomLabelEl;userAdjustedZoom=!1;settings;theme;messages;currentRootOaksId;currentRootNumericId=null;selectedOaksId;people=new Map;layout=null;zoom=1;destroyed=!1;isDragging=!1;didDrag=!1;dragStartX=0;dragStartY=0;dragScrollLeft=0;dragScrollTop=0;constructor(e,r){this.ctx=r,this.settings=we(e.settings),this.theme=e.theme==="dark"?"dark":"light",this.messages=ye(e.locale),this.currentRootOaksId=e.rootPersonId??null,this.selectedOaksId=e.selectedPersonId??null,this.bridge=pe(r,{onStatus:(n,s)=>this.showBanner(n,s),onClearStatus:()=>this.clearBanner()})}async mount(){Pe(Be,"lineage-matrix-oaks-styles"),document.documentElement.dataset.theme=this.theme,this.buildShell(),this.bindInteractions(),this.applySettingsToDom(),await this.loadRoot(this.currentRootOaksId)}async setRoot(e){this.currentRootOaksId=e,await this.loadRoot(e)}setSelected(e){this.selectedOaksId=e,this.syncSelectedClasses()}async updateSettings(e){let r=this.settings.generations;this.settings=we(e),this.applySettingsToDom(),this.settings.generations!==r?await this.loadRoot(this.currentRootOaksId):this.layout&&this.renderMatrix()}setTheme(e){this.theme=e==="dark"?"dark":"light",document.documentElement.dataset.theme=this.theme}setLocale(e){this.messages=ye(e),this.ctx.setSettingsSchema(de(e)),this.refreshLocalizedChrome(),this.layout&&this.currentRootNumericId?(this.layout=be(this.people,this.currentRootNumericId,this.settings.generations,this.messages),this.renderMatrix(),this.renderParentJumpBar(this.people.get(this.currentRootNumericId))):this.currentRootOaksId||this.showEmpty(this.messages.emptyNoRoot)}async handleExport(e,r){if(!this.layout||this.people.size===0)throw new Error("No Lineage Matrix data available to export.");return ze({layout:this.layout,people:this.people,rootOaksId:this.currentRootOaksId,rootNumericId:this.currentRootNumericId,theme:this.theme,showYears:this.settings.showYears,compact:this.settings.compact,messages:this.messages},e,r)}destroy(){this.destroyed=!0,this.renderCtrl.cancel(),this.bridge.destroy(),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),window.removeEventListener("pointercancel",this.onPointerUp)}buildShell(){let e=document.getElementById("app")??document.body;this.rootEl=document.createElement("section"),this.rootEl.className="lm-root",this.rootEl.setAttribute("aria-label",this.messages.title);let r=document.createElement("header");r.className="lm-header",this.statusEl=document.createElement("p"),this.statusEl.className="lm-status",this.statusEl.setAttribute("role","status"),this.legendEl=document.createElement("div"),this.legendEl.className="lm-legend",this.renderLegend(),r.append(this.statusEl,this.legendEl),this.bannerEl=document.createElement("div"),this.bannerEl.className="lm-banner",this.bannerEl.hidden=!0,this.parentBarEl=document.createElement("div"),this.parentBarEl.className="lm-parent-bar",this.parentBarEl.hidden=!0,this.scrollerEl=document.createElement("div"),this.scrollerEl.className="lm-scroller",this.zoomSizerEl=document.createElement("div"),this.zoomSizerEl.className="lm-zoom-sizer",this.zoomStageEl=document.createElement("div"),this.zoomStageEl.className="lm-zoom-stage",this.zoomSizerEl.append(this.zoomStageEl),this.scrollerEl.append(this.zoomSizerEl),this.emptyEl=document.createElement("div"),this.emptyEl.className="lm-empty",this.emptyEl.hidden=!0;let n=document.createElement("div");n.className="lm-toolbar";let s=document.createElement("button");s.type="button",s.className="lm-toolbar-btn",s.textContent="\u2212",s.title=this.messages.zoomOut,s.setAttribute("aria-label",this.messages.zoomOut),s.addEventListener("click",()=>this.setZoom(this.zoom-ce,!0)),this.zoomLabelEl=document.createElement("button"),this.zoomLabelEl.type="button",this.zoomLabelEl.className="lm-toolbar-btn lm-zoom-label",this.zoomLabelEl.textContent="100%",this.zoomLabelEl.title=this.messages.zoomReset,this.zoomLabelEl.addEventListener("click",()=>this.setZoom(1,!0));let i=document.createElement("button");i.type="button",i.className="lm-toolbar-btn",i.textContent="+",i.title=this.messages.zoomIn,i.setAttribute("aria-label",this.messages.zoomIn),i.addEventListener("click",()=>this.setZoom(this.zoom+ce,!0));let o=document.createElement("button");o.type="button",o.className="lm-toolbar-btn",o.textContent="\u2922",o.title=this.messages.zoomReset,o.setAttribute("aria-label",this.messages.zoomReset),o.addEventListener("click",()=>{this.userAdjustedZoom=!1,this.fitZoomToViewport()}),n.append(s,this.zoomLabelEl,i,o),this.rootEl.append(r,this.bannerEl,this.parentBarEl,this.scrollerEl,this.emptyEl,n),e.replaceChildren(this.rootEl)}renderLegend(){this.legendEl.replaceChildren();let e=[{markerClass:"lm-marker-diamond",label:this.messages.legendParent},{markerClass:"lm-marker-circle",label:this.messages.legendSpouse},{markerClass:"lm-marker-star",text:"\u2605",label:this.messages.legendChild}];for(let r of e){let n=document.createElement("span");n.className="lm-legend-item";let s=document.createElement("span");s.className=r.markerClass,s.setAttribute("aria-hidden","true"),r.text&&(s.textContent=r.text);let i=document.createElement("span");i.textContent=r.label,n.append(s,i),this.legendEl.append(n)}}refreshLocalizedChrome(){this.rootEl.setAttribute("aria-label",this.messages.title),this.renderLegend()}applySettingsToDom(){this.rootEl.classList.toggle("is-compact",this.settings.compact)}setZoom(e,r=!1){r&&(this.userAdjustedZoom=!0);let n=Math.round(Math.min(ot,Math.max(st,e))*100)/100;this.zoom=n,this.zoomStageEl.style.transform=n===1?"":`scale(${n})`,this.zoomLabelEl.textContent=`${Math.round(n*100)}%`,this.syncZoomSizer()}syncZoomSizer(){let e=this.zoomStageEl.firstElementChild;if(!e){this.zoomSizerEl.style.width="",this.zoomSizerEl.style.height="";return}let r=e.scrollWidth||e.offsetWidth,n=e.scrollHeight||e.offsetHeight;this.zoom===1?(this.zoomSizerEl.style.width="",this.zoomSizerEl.style.height=""):(this.zoomSizerEl.style.width=`${Math.ceil(r*this.zoom)}px`,this.zoomSizerEl.style.height=`${Math.ceil(n*this.zoom)}px`)}fitZoomToViewport(){let e=this.zoomStageEl.firstElementChild;if(!e)return;let r=Math.max(200,this.scrollerEl.clientWidth-28),n=e.scrollWidth||e.offsetWidth;if(n>r){let s=Math.max(.55,Math.min(1,r/n));this.setZoom(s,!1)}else this.setZoom(1,!1)}showEmpty(e){this.emptyEl.textContent=e,this.emptyEl.hidden=!1}hideEmpty(){this.emptyEl.hidden=!0}showBanner(e,r){if(e==="notice"){this.statusEl.textContent=r;return}this.bannerEl.className=`lm-banner ${e==="error"?"is-error":"is-warning"}`,this.bannerEl.textContent=r,this.bannerEl.hidden=!1}clearBanner(){this.bannerEl.hidden=!0,this.bannerEl.textContent=""}bindInteractions(){this.scrollerEl.addEventListener("click",e=>{if(this.didDrag){this.didDrag=!1;return}let r=e.target;if(!r)return;let n=r.closest(".lm-focus-btn[data-oaks-id]");if(n?.dataset.oaksId){e.stopPropagation(),this.navigateToRoot(n.dataset.oaksId);return}let s=r.closest(".lm-family-cell[data-person-id]");if(s?.dataset.personId){let o=s.dataset.personId;if(o!==this.currentRootNumericId){let d=this.bridge.resolveToOaksId(o);d&&this.navigateToRoot(d)}return}let i=r.closest(".lm-person-cell[data-oaks-id]");if(i?.dataset.oaksId){let o=i.dataset.oaksId;this.selectedOaksId=o,this.syncSelectedClasses(),this.ctx.selectPerson(o)}}),this.scrollerEl.addEventListener("dblclick",e=>{let n=e.target?.closest(".lm-person-cell[data-oaks-id]");n?.dataset.oaksId&&n.dataset.oaksId!==this.currentRootOaksId&&this.navigateToRoot(n.dataset.oaksId)}),this.scrollerEl.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();let r=e.deltaY<0?ce:-ce;this.setZoom(this.zoom+r,!0)},{passive:!1}),this.scrollerEl.addEventListener("pointerdown",e=>{e.button!==0||e.target?.closest("button, select, input, a")||(this.isDragging=!0,this.didDrag=!1,this.dragStartX=e.clientX,this.dragStartY=e.clientY,this.dragScrollLeft=this.scrollerEl.scrollLeft,this.dragScrollTop=this.scrollerEl.scrollTop)}),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),window.addEventListener("pointercancel",this.onPointerUp)}onPointerMove=e=>{if(!this.isDragging)return;let r=e.clientX-this.dragStartX,n=e.clientY-this.dragStartY;!this.didDrag&&Math.hypot(r,n)>4&&(this.didDrag=!0,this.scrollerEl.classList.add("is-panning")),this.didDrag&&(this.scrollerEl.scrollLeft=this.dragScrollLeft-r,this.scrollerEl.scrollTop=this.dragScrollTop-n)};onPointerUp=()=>{this.isDragging&&(this.isDragging=!1,this.scrollerEl.classList.remove("is-panning"))};navigateToRoot(e){this.currentRootOaksId=e,this.ctx.setRootPerson(e),this.loadRoot(e)}addPeople(e){for(let r of Object.values(e))if(r?.Id!=null&&r.Id>0){let n=String(r.Id),s=this.people.get(n);this.people.set(n,s?{...s,...r}:r)}}async loadSpouses(e,r){let n=e.flatMap(i=>le(i).map(({id:o})=>o)),s=[...new Set(n.filter(i=>!this.people.has(i)))];if(s.length!==0)try{let[i,,o]=await this.bridge.WikiTreeAPI.getPeople(Re,s,De,{limit:1e3});if(!r()||this.destroyed)return;if(i)throw new Error(i);this.addPeople(o)}catch(i){if(Y(i)||!r()||this.destroyed)return;this.showBanner("warning",this.messages.warningSpouses)}}async loadRoot(e){let{isCurrent:r}=this.renderCtrl.begin();if(this.clearBanner(),this.parentBarEl.hidden=!0,!e){this.people.clear(),this.layout=null,this.currentRootNumericId=null,this.zoomStageEl.replaceChildren(),this.statusEl.textContent="",this.showEmpty(this.messages.emptyNoRoot);return}let n=this.settings.generations;this.statusEl.textContent=this.messages.loadingGenerations(n),this.layout||this.showEmpty(this.messages.loading);try{let s=await this.bridge.resolveNumericRootId(e);if(!r()||this.destroyed)return;let[i,,o]=await this.bridge.WikiTreeAPI.getPeople(Re,[s],De,{descendants:n-1,limit:1e3});if(!r()||this.destroyed)return;if(i)throw new Error(i);let d=Object.values(o);if(d.length===0)throw new Error(`No family data returned for ${e}`);if(this.people=new Map,this.addPeople(o),await this.loadSpouses(d,r),!r()||this.destroyed)return;let a=this.people.has(s)?s:String(d[0].Id);this.currentRootNumericId=a,this.layout=be(this.people,a,n,this.messages),this.hideEmpty(),this.renderMatrix(),this.renderParentJumpBar(this.people.get(a))}catch(s){if(Y(s)||!r()||this.destroyed)return;this.people.clear(),this.layout=null,this.zoomStageEl.replaceChildren();let i=this.messages.emptyLoadError(e);this.statusEl.textContent=i,this.showBanner("error",i),this.showEmpty(i)}}renderParentJumpBar(e){if(this.parentBarEl.replaceChildren(),!this.layout||this.layout.generations.length>1||!e){this.parentBarEl.hidden=!0;return}let r=e.Parents??{},n=(e.Father?r[String(e.Father)]??this.bridge.getCachedPerson(e.Father):void 0)??Object.values(r).find(o=>o.Gender==="Male"),s=(e.Mother?r[String(e.Mother)]??this.bridge.getCachedPerson(e.Mother):void 0)??Object.values(r).find(o=>o.Gender==="Female"),i=document.createElement("span");if(i.textContent=this.messages.noDescendantsHint,this.parentBarEl.append(i),n?.Name){let o=document.createElement("button");o.type="button",o.className="lm-parent-btn",o.textContent=this.messages.jumpToFather(n.ShortName||n.Name),o.addEventListener("click",()=>this.navigateToRoot(n.Name)),this.parentBarEl.append(o)}if(s?.Name){let o=document.createElement("button");o.type="button",o.className="lm-parent-btn",o.textContent=this.messages.jumpToMother(s.ShortName||s.Name),o.addEventListener("click",()=>this.navigateToRoot(s.Name)),this.parentBarEl.append(o)}this.parentBarEl.hidden=!1}renderMatrix(){if(!this.layout||this.destroyed)return;let e=this.layout,r=document.createElement("div");r.className="lm-grid",r.setAttribute("role","table"),r.setAttribute("aria-label",this.messages.title),r.style.setProperty("--column-count",String(e.columns.length)),r.style.setProperty("--person-count",String(e.rowCount)),e.columns.forEach((o,d)=>{let a=document.createElement("div");a.className=`lm-col-header${o.type==="family"?" is-family":""}`,a.setAttribute("role","columnheader"),a.style.gridColumn=String(d+1),a.style.gridRow="1",o.type==="generation"&&(a.textContent=this.messages.generationHeader(o.generationNumber)),r.append(a)});let n=new Map,s=new Map;e.columns.forEach((o,d)=>{if(o.type!=="generation")return;let a=e.rowsByGeneration.get(o.generationNumber)??[];for(let m of a){let u=m.person,f=String(u.Id),p=u.Name||this.bridge.resolveToOaksId(f)||f,g=f===e.rootId&&!m.isSpouse,w=!!(this.selectedOaksId&&p===this.selectedOaksId),k=document.createElement("div");k.className=`lm-person-cell${m.isSpouse?" is-spouse":""}${g?" is-focus":""}${w?" is-selected":""}`,k.setAttribute("role","rowheader"),k.dataset.personId=f,k.dataset.oaksId=p,k.style.gridColumn=String(d+1),k.style.gridRow=String(m.row+1);let b=it(u.Gender,this.messages),l=document.createElement("span");if(l.className="lm-person-name",l.textContent=D(this.people,f),l.title=u.LongNamePrivate||l.textContent,k.append(b,l),this.settings.showYears){let c=K(u);if(c){let y=document.createElement("span");y.className="lm-person-years",y.textContent=`(${c})`,k.append(y)}}if(!g){let c=document.createElement("button");c.type="button",c.className="lm-focus-btn",c.dataset.oaksId=p,c.title=this.messages.focusPersonTitle,c.setAttribute("aria-label",this.messages.focusPersonTitle),c.textContent="\u25CE",k.append(c)}m.isSpouse||n.set(f,k),r.append(k)}});for(let o of e.connectors.values()){let d=[...o.sides].map(m=>` b-${m}`).join(""),a=document.createElement("div");if(a.className=`lm-family-cell${o.label?" has-marker":""}${d}`,a.setAttribute("role","cell"),a.style.gridColumn=String(o.col+1),a.style.gridRow=String(o.row+1),o.label){a.setAttribute("aria-label",o.label),o.kind==="parent"&&o.personId&&(a.dataset.personId=o.personId,a.title=this.messages.makeRootTitle);let m=document.createElement("span");m.className=o.kind==="child"?"lm-marker-star":o.kind==="spouse"?"lm-marker-circle":"lm-marker-diamond",m.setAttribute("aria-hidden","true"),o.kind==="child"&&(m.textContent="\u2605"),a.append(m)}s.set(`${o.col},${o.row}`,a),r.append(a)}for(let[o,d]of n){let a=new Set([d]),m=e.highlights.get(o);if(m){for(let p of m.keys){let g=s.get(p);g&&a.add(g)}for(let p of m.personIds){let g=n.get(p);g&&a.add(g)}}let u=new Set([o]);for(let p=e.parentLinks.get(o);p&&!u.has(p.parentId);p=e.parentLinks.get(p.parentId)){u.add(p.parentId);let g=n.get(p.parentId);g&&a.add(g);for(let w of p.keys){let k=s.get(w);k&&a.add(k)}}let f=p=>{for(let g of a)g.classList.toggle("is-highlighted",p)};d.addEventListener("mouseenter",()=>f(!0)),d.addEventListener("mouseleave",()=>f(!1))}this.zoomStageEl.replaceChildren(r);let i=getComputedStyle(r).gridTemplateColumns.split(" ").map(o=>Number.parseFloat(o));i.length===e.columns.length&&i.every(Number.isFinite)&&(r.style.gridTemplateColumns=i.map(o=>`${Math.ceil(o)}px`).join(" ")),this.userAdjustedZoom?this.syncZoomSizer():this.fitZoomToViewport(),this.statusEl.textContent=this.messages.statusSummary(e.generations.length,this.people.size)}syncSelectedClasses(){let e=this.zoomStageEl.querySelectorAll(".lm-person-cell[data-oaks-id]");for(let r of e)r.classList.toggle("is-selected",!!(this.selectedOaksId&&r.dataset.oaksId===this.selectedOaksId))}};var O=null;Ne({async onInit(t,e){return O=new me(t,e),await O.mount(),{settingsSchema:de(t.locale),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(t){await O?.setRoot(t)},onSelectedPersonChange(t){O?.setSelected(t)},async onSettingsChange(t){await O?.updateSettings(t)},onThemeChange(t){O?.setTheme(t)},onLocaleChange(t){O?.setLocale(t)},async onExport(t,e){if(!O)throw new Error("Plugin not initialized");return O.handleExport(t,e)},onDestroy(){O?.destroy(),O=null}});})();
/*!
 * lineage-matrix-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/lineageMatrix/LineageMatrixView.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
