const $ = (s)=>document.querySelector(s);
const backdrop=$("#modalBackdrop"), title=$("#windowTitle"), content=$("#windowContent");
const defaultState={notes:"things to do ♡\n- find my angel necklace\n- ask nat about training\n- movie night\n- annoy bucky", wallpaper:"pink", chats:[
{who:"peter",text:"hey cassie!! movie night later?"},
{who:"you",text:"obviously. choosing the film is my job."},
{who:"peter",text:"i was hoping you'd say that :)"}
]};
let state={...defaultState,...JSON.parse(localStorage.getItem("starkPhoneState")||"{}")};
function save(){localStorage.setItem("starkPhoneState",JSON.stringify(state))}
function openApp(name){backdrop.classList.remove("hidden");const names={messages:"Messages",photos:"Photos",instagram:"Instagram",notes:"Notes",calendar:"Calendar",jarvis:"J.A.R.V.I.S.",stark:"Stark Industries",settings:"Settings",phone:"Phone",music:"Music",browser:"Browser"};title.textContent=names[name]||name;
const views={
messages:`<div class="panel-card"><h3>Peter Parker</h3><p class="muted">your most recent conversation</p></div><div id="chatList">${state.chats.map(m=>`<div class="chat ${m.who==="you"?"mine":""}">${escapeHTML(m.text)}</div>`).join("")}</div><input class="field" id="messageInput" placeholder="Message Peter…"><button class="action" id="sendMessage">Send</button><p class="small-note">Demo conversation — add your own fictional messages.</p>`,
photos:`<div class="panel-card"><h3>Your photo library</h3><p class="muted">Choose images from your device. This starter keeps a preview in this session; full photo-library management will be added in a later build.</p><input class="field" type="file" id="photoInput" accept="image/*" multiple></div><div id="photoPreview"></div>`,
instagram:`<div class="panel-card"><h3>cassie.stark ♡</h3><p class="muted">a little photo diary from the compound</p></div><div class="panel-card"><h3>movie night!!</h3><p class="muted">peter picked the snacks. questionable decision.</p><button class="action secondary" id="likePost">♡ Like</button> <span id="likeCount">12 likes</span></div>`,
notes:`<h3>Notes</h3><textarea class="field" id="notesArea" rows="9">${escapeHTML(state.notes)}</textarea><button class="action" id="saveNote">Save note</button><p class="small-note">Your note is saved on this device.</p>`,
calendar:`<div class="panel-card"><h3>Coming up</h3><p>♡ Movie night</p><p class="muted">Add your own plans in a future update.</p></div>`,
jarvis:`<div class="panel-card"><h3>Good evening, Miss Stark.</h3><p>All compound systems are operational.</p><p class="muted">J.A.R.V.I.S. interface preview</p></div>`,
stark:`<div class="panel-card"><h3>STARK INDUSTRIES</h3><p>Innovation for a better tomorrow.</p><p class="muted">Personal dashboard prototype.</p></div>`,
settings:`<h3>Personalise your phone</h3><p class="muted">Choose a colour theme.</p><button class="action" data-theme="pink">Dusty pink</button><button class="action secondary" data-theme="cream">Cream</button><button class="action secondary" data-theme="dark">Midnight</button><div class="panel-card"><h3>Backup</h3><p class="muted">Export your current settings and notes as a JSON backup file.</p><button class="action" id="exportData">Export backup</button><label class="small-note">Restore backup<input class="field" type="file" id="importData" accept=".json,application/json"></label></div>`,
phone:`<div class="panel-card"><h3>Favourites</h3><p>Peter Parker</p><p>Natasha Romanoff</p><p>Bucky Barnes</p><p class="muted">Fictional contacts only.</p></div>`,
music:`<div class="panel-card"><h3>Now playing</h3><p>Space Song — Beach House</p><p class="muted">Music player interface preview. This prototype does not stream or play tracks.</p></div>`,
browser:`<div class="panel-card"><h3>Stark Search</h3><p class="muted">A fictional browser app. External links can be added in a later version.</p></div>`
};
content.innerHTML=views[name]||"<p>Coming soon ♡</p>";
wire(name);
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function wire(name){
if(name==="messages"){$("#sendMessage").onclick=()=>{let v=$("#messageInput").value.trim();if(!v)return;state.chats.push({who:"you",text:v});save();openApp("messages")}}
if(name==="notes"){$("#saveNote").onclick=()=>{state.notes=$("#notesArea").value;save();$("#saveNote").textContent="Saved ✓"}}
if(name==="settings"){
document.querySelectorAll("[data-theme]").forEach(b=>b.onclick=()=>{document.documentElement.dataset.theme=b.dataset.theme;state.theme=b.dataset.theme;save()});
$("#exportData").onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="stark-phone-backup.json";a.click();URL.revokeObjectURL(a.href)};
$("#importData").onchange=async(e)=>{const f=e.target.files[0];if(!f)return;try{state={...defaultState,...JSON.parse(await f.text())};save();alert("Backup restored. ♡")}catch{alert("That backup file could not be read.")}}
}
if(name==="instagram"){$("#likePost").onclick=()=>{$("#likeCount").textContent="13 likes";$("#likePost").textContent="♥ Liked"}}
if(name==="photos"){$("#photoInput").onchange=(e)=>{const wrap=$("#photoPreview");wrap.innerHTML="";[...e.target.files].slice(0,12).forEach(f=>{const img=document.createElement("img");img.src=URL.createObjectURL(f);img.style.cssText="width:76px;height:76px;object-fit:cover;border-radius:12px;margin:4px";wrap.append(img)})}}
}
document.querySelectorAll("[data-app]").forEach(b=>b.addEventListener("click",()=>openApp(b.dataset.app)));
$("#settingsBtn").onclick=()=>openApp("settings");$("#closeBtn").onclick=()=>backdrop.classList.add("hidden");$("#backBtn").onclick=()=>backdrop.classList.add("hidden");
const now=new Date();$("#dateText").textContent=now.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"});$("#clock").textContent=now.toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});
if(state.theme)document.documentElement.dataset.theme=state.theme;
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
