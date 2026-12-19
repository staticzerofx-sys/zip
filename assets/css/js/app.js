const $ = id => document.getElementById(id);
let currentInfo = null;
const API = "https://ipwho.is/";
const esc = s => String(s ?? "—").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function timedFetch(url, options={}) {
  const start=performance.now();
  const response=await fetch(url,{...options,cache:"no-store"});
  if(!response.ok) throw new Error(`HTTP ${response.status}`);
  return {response,ms:Math.round(performance.now()-start)};
}
function validIp(ip){return /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.|$)){4}$/.test(ip) || (ip.includes(":") && /^[0-9a-f:]+$/i.test(ip) && ip.length<=45);}
async function getAddress(url){const {response,ms}=await timedFetch(url);return {data:await response.json(),ms};}
function set(id,value){$(id).textContent=value || "—";}
function renderInfo(d,ms){
  if(!d.success) throw new Error(d.message||"ไม่สามารถอ่านข้อมูล IP ได้");
  currentInfo=d;
  const ip=d.ip||"—", loc=d.country?`${d.country} ${d.country_code||""}`:"—";
  set("myIp",ip);set("status","● เชื่อมต่อแล้ว");set("ipVersion",ip.includes(":")?"IPv6":"IPv4");set("ipCountry",loc);set("ipIsp",d.connection?.isp||"ไม่พบ ISP");
  set("country",loc);set("continent",d.continent);set("city",d.city);set("region",d.region);set("isp",d.connection?.isp);set("org",d.connection?.org);set("asn",d.connection?.asn);set("asnName",d.connection?.org);set("timezone",d.timezone?.id);set("utc",d.timezone?.utc);set("coords",d.latitude!=null?`${d.latitude}, ${d.longitude}`:"ไม่พบพิกัด");set("postal",d.postal);
  set("latency",`${ms} ms (API response)`);set("online",navigator.onLine?"ออนไลน์":"ออฟไลน์");set("updatedAt",`อัปเดต ${new Date().toLocaleTimeString()}`);
  if(d.latitude!=null&&d.longitude!=null){
    const lat=Number(d.latitude), lon=Number(d.longitude);
    const delta=0.08;
    const bbox=[lon-delta,lat-delta,lon+delta,lat+delta].join("%2C");
    $("mapPlaceholder").innerHTML=`<iframe title="แผนที่ตำแหน่ง IP โดยประมาณ" loading="lazy" referrerpolicy="no-referrer" src="https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${encodeURIComponent(lat)}%2C${encodeURIComponent(lon)}"></iframe>`;
    $("mapLink").href=`https://www.openstreetmap.org/?mlat=${encodeURIComponent(lat)}&mlon=${encodeURIComponent(lon)}#map=10/${lat}/${lon}`;
  } else {$("mapPlaceholder").textContent="API ไม่ส่งพิกัดกลับมา";$("mapLink").removeAttribute("href");}
}
async function refresh(){
  set("myIp","กำลังตรวจสอบ…");set("status","กำลังเชื่อมต่อ…");
  try{
    const {data,ms}=await getAddress(API);
    renderInfo(data,ms);
    set("ipv4","กำลังตรวจสอบ…");set("ipv6","กำลังตรวจสอบ…");
    const [v4,v6]=await Promise.allSettled([fetch("https://api.ipify.org?format=json").then(r=>r.json()),fetch("https://api6.ipify.org?format=json").then(r=>{if(!r.ok)throw Error();return r.json()})]);
    set("ipv4",v4.status==="fulfilled"?v4.value.ip:"ไม่พบ IPv4");
    set("ipv6",v6.status==="fulfilled"?v6.value.ip:"ไม่พบ IPv6 / เครือข่ายไม่รองรับ");
  }catch(e){set("status","● ตรวจสอบไม่สำเร็จ");set("myIp","ไม่สามารถตรวจสอบได้");console.error(e);}
  set("online",navigator.onLine?"ออนไลน์":"ออฟไลน์");
}
function addHistory(ip,d){let h=JSON.parse(localStorage.getItem("ipInsightHistory")||"[]");h=[{ip,country:d.country||"",city:d.city||"",time:new Date().toISOString()},...h.filter(x=>x.ip!==ip)].slice(0,12);localStorage.setItem("ipInsightHistory",JSON.stringify(h));drawHistory();}
function drawHistory(){let h=JSON.parse(localStorage.getItem("ipInsightHistory")||"[]");$("historyList").innerHTML=h.length?h.map(x=>`<div class="history-item"><span><strong>${esc(x.ip)}</strong><br><small>${esc([x.city,x.country].filter(Boolean).join(", "))} · ${new Date(x.time).toLocaleString()}</small></span><button data-history="${esc(x.ip)}">ค้นหาอีกครั้ง ↗</button></div>`).join(""):'<p class="muted">ยังไม่มีประวัติการค้นหา</p>';}
async function lookup(ip){
  $("lookupError").textContent="";$("lookupResult").classList.add("hidden");
  if(!validIp(ip)){ $("lookupError").textContent="กรุณากรอก IPv4 หรือ IPv6 ที่ถูกต้อง";return;}
  try{
    const {data}=await getAddress(API+encodeURIComponent(ip));
    if(!data.success)throw Error(data.message||"ไม่พบข้อมูล");
    set("resultIp",data.ip);
    const rows={"ประเทศ":data.country,"รหัสประเทศ":data.country_code,"ทวีป":data.continent,"เมือง":data.city,"ภูมิภาค":data.region,"รหัสไปรษณีย์":data.postal,"ISP":data.connection?.isp,"องค์กร":data.connection?.org,"ASN":data.connection?.asn,"โดเมน":data.connection?.domain,"Timezone":data.timezone?.id,"พิกัด":data.latitude!=null?`${data.latitude}, ${data.longitude}`:"—","สกุลเงิน":data.currency?.code};
    $("resultGrid").innerHTML=Object.entries(rows).map(([k,v])=>`<div class="detail-row"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join("");
    $("lookupResult").classList.remove("hidden");addHistory(data.ip,data);
  }catch(e){$("lookupError").textContent=`ค้นหาไม่สำเร็จ: ${e.message}. API อาจจำกัดจำนวนครั้งหรือไม่รองรับ IP นี้`;}
}
$("lookupForm").addEventListener("submit",e=>{e.preventDefault();lookup($("lookupInput").value.trim());});
$("refreshBtn").addEventListener("click",refresh);$("testBtn").addEventListener("click",refresh);
$("clearHistory").addEventListener("click",()=>{localStorage.removeItem("ipInsightHistory");drawHistory();});
$("historyList").addEventListener("click",e=>{let b=e.target.closest("[data-history]");if(b){$("lookupInput").value=b.dataset.history;lookup(b.dataset.history);}});
document.addEventListener("click",e=>{let b=e.target.closest("[data-copy]");if(b){let v=$(b.dataset.copy)?.textContent||"";navigator.clipboard?.writeText(v).then(()=>{b.textContent="คัดลอกแล้ว ✓";setTimeout(()=>b.textContent="▢ คัดลอก",1300)}).catch(()=>alert(v));}});
$("copyAllBtn").addEventListener("click",()=>{if(!currentInfo)return;let d=currentInfo;let txt=[`IP: ${d.ip}`,`Country: ${d.country}`,`City: ${d.city}`,`ISP: ${d.connection?.isp}`,`Organization: ${d.connection?.org}`,`ASN: ${d.connection?.asn}`,`Timezone: ${d.timezone?.id}`,`Coordinates: ${d.latitude}, ${d.longitude}`].join("\n");navigator.clipboard?.writeText(txt).then(()=>alert("คัดลอกข้อมูลแล้ว")).catch(()=>alert(txt));});
$("dnsForm").addEventListener("submit",async e=>{e.preventDefault();let name=$("dnsInput").value.trim(),type=$("dnsType").value;$("dnsError").textContent="";$("dnsResult").textContent="กำลังค้นหา…";if(!/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(\.([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?))*$/i.test(name)){ $("dnsError").textContent="กรุณากรอกชื่อโดเมนให้ถูกต้อง";$("dnsResult").textContent="";return;}try{let r=await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`);if(!r.ok)throw Error("HTTP "+r.status);let d=await r.json();$("dnsResult").textContent=(d.Answer||[]).map(x=>`${x.name}  ${x.type}  ${x.data}  (TTL ${x.TTL})`).join("\n")||`ไม่พบระเบียน ${type} (Status ${d.Status})`;}catch(err){$("dnsError").textContent="ค้นหา DNS ไม่สำเร็จ: "+err.message;$("dnsResult").textContent="";}});
function browserInfo(){let ua=navigator.userAgent, browser=/Edg\//.test(ua)?"Microsoft Edge":/Firefox\//.test(ua)?"Firefox":/Chrome\//.test(ua)?"Chrome":/Safari\//.test(ua)?"Safari":"ไม่ทราบ";let os=/Android/.test(ua)?"Android":/iPhone|iPad/.test(ua)?"iOS":/Windows/.test(ua)?"Windows":/Mac OS/.test(ua)?"macOS":/Linux/.test(ua)?"Linux":"ไม่ทราบ";set("browser",browser);set("os",os);set("language",navigator.language);set("screen",`${screen.width} × ${screen.height} (${devicePixelRatio}x)`);set("localTz",Intl.DateTimeFormat().resolvedOptions().timeZone);set("cookies",navigator.cookieEnabled?"เปิดใช้งาน":"ปิดใช้งาน");}
$("themeToggle").addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("ipInsightTheme",document.body.classList.contains("light")?"light":"dark");});
if(localStorage.getItem("ipInsightTheme")==="light")document.body.classList.add("light");
window.addEventListener("online",()=>set("online","ออนไลน์"));window.addEventListener("offline",()=>set("online","ออฟไลน์"));
browserInfo();drawHistory();refresh();
