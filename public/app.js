const $ = id => document.getElementById(id);
const STORAGE_KEY = "goon-ai-v1";
let chats = [];
let activeId = null;
let attachment = null;
let busy = false;

function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function load(){try{const s=JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}");chats=Array.isArray(s.chats)?s.chats:[];if(s.theme==="light")document.body.classList.add("light");$("saveHistory").checked=s.save!==false;$("themeSelect").value=s.theme||"dark";}catch{chats=[]}}
function save(){if(!$("saveHistory").checked)return;localStorage.setItem(STORAGE_KEY,JSON.stringify({chats,theme:$("themeSelect").value,save:true}));}
function current(){return chats.find(c=>c.id===activeId)}
function newChat(){const c={id:id(),title:"New chat",messages:[],updated:Date.now()};chats.unshift(c);activeId=c.id;save();renderHistory();renderMessages();$("prompt").focus();$("sidebar").classList.remove("open")}
function renderHistory(){const root=$("history");root.innerHTML="";chats.slice().sort((a,b)=>b.updated-a.updated).forEach(c=>{const b=document.createElement("button");b.className="history-item"+(c.id===activeId?" active":"");b.textContent=c.title||"New chat";b.title=c.title;b.onclick=()=>{activeId=c.id;renderHistory();renderMessages();$("sidebar").classList.remove("open")};root.appendChild(b)})}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderMessages(){const root=$("messages"),welcome=$("welcome"),c=current();root.innerHTML="";const msgs=c?.messages||[];welcome.style.display=msgs.length?"none":"flex";msgs.forEach((m,i)=>{const row=document.createElement("div");row.className="message "+m.role;const avatar=document.createElement("div");avatar.className="msg-avatar";avatar.textContent=m.role==="user"?"Y":"G";const wrap=document.createElement("div");wrap.className="bubble-wrap";const name=document.createElement("div");name.className="msg-name";name.textContent=m.role==="user"?"You":"GOON AI";const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=m.text||"";if(m.image){const img=document.createElement("img");img.src=m.image;img.alt="Attached image";bubble.appendChild(img)}wrap.append(name,bubble);if(m.role==="assistant"){const tools=document.createElement("div");tools.className="msg-tools";const copy=document.createElement("button");copy.textContent="Copy response";copy.onclick=()=>navigator.clipboard?.writeText(m.text||"").then(()=>toast("Copied to clipboard")).catch(()=>toast("Could not copy"));tools.append(copy);wrap.append(tools)}row.append(avatar,wrap);root.append(row)});root.scrollTop=root.scrollHeight}
function toast(s){const t=$("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function setBusy(v){busy=v;$("sendBtn").disabled=v;$("sendBtn").innerHTML=v?"…":"<span>↑</span>";}
function addTyping(){const r=document.createElement("div");r.className="message";r.id="typing";r.innerHTML='<div class="msg-avatar">G</div><div class="bubble-wrap"><div class="msg-name">GOON AI is thinking</div><div class="typing"><i></i><i></i><i></i></div></div>';$("messages").append(r);r.scrollIntoView({block:"end",behavior:"smooth"})}
function updateTitle(c){if(c.title==="New chat"){const first=c.messages.find(m=>m.role==="user");if(first)c.title=(first.text||"Image conversation").slice(0,34)}c.updated=Date.now();chats.sort((a,b)=>b.updated-a.updated)}
async function send(text){if(busy)return;if(!text.trim()&&!attachment)return;if(!activeId)newChat();const c=current();const image=attachment?.data||null;const userMsg={role:"user",text:text.trim()||"What is in this image?",image};c.messages.push(userMsg);updateTitle(c);renderHistory();renderMessages();$("prompt").value="";resizeInput();attachment=null;renderAttachment();setBusy(true);addTyping();
try{
 const history=c.messages.slice(-20).map(m=>{let content=m.text||"";if(m.role==="user"&&m.image){content=[{type:"text",text:content},{type:"image_url",image_url:{url:m.image}}]}return {role:m.role,content}});
 const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history})});
 const data=await res.json();if(!res.ok)throw new Error(data.error||"Could not contact AI provider.");
 c.messages.push({role:"assistant",text:data.answer});updateTitle(c);
}catch(e){c.messages.push({role:"assistant",text:"I couldn't connect just now: "+e.message+"\n\nCheck that the server has an AI_API_KEY configured, then restart it."});}
finally{$("typing")?.remove();setBusy(false);save();renderHistory();renderMessages();}
}
function resizeInput(){const p=$("prompt");p.style.height="auto";p.style.height=Math.min(p.scrollHeight,160)+"px"}
function renderAttachment(){$("attachmentPreview").innerHTML=attachment?'<div class="attachment-chip">▧ '+escapeHTML(attachment.name)+' <button id="removeAttachment">×</button></div>':"";$("removeAttachment")?.addEventListener("click",()=>{attachment=null;renderAttachment()})}
async function checkStatus(){try{const r=await fetch("/api/status");const s=await r.json();$("statusDot").parentElement.classList.toggle("online",s.configured);$("statusText").textContent=s.configured?"AI provider connected":"API key not configured";}catch{$("statusText").textContent="Server unavailable"}}
$("newChat").onclick=newChat;$("menuBtn").onclick=()=>$("sidebar").classList.toggle("open");
$("settingsBtn").onclick=$("topSettings").onclick=()=>$("settingsModal").hidden=false;
$("closeSettings").onclick=$("doneSettings").onclick=()=>$("settingsModal").hidden=true;
$("settingsModal").onclick=e=>{if(e.target===$("settingsModal"))$("settingsModal").hidden=true};
$("clearBtn").onclick=()=>{if(confirm("Delete all chats saved in this browser?")){chats=[];activeId=null;save();renderHistory();renderMessages();toast("Chat history cleared")}};
$("saveHistory").onchange=()=>{if(!$("saveHistory").checked){localStorage.removeItem(STORAGE_KEY);toast("Chat saving turned off")}else{save();toast("Chat saving turned on")}};
$("themeSelect").onchange=e=>{document.body.classList.toggle("light",e.target.value==="light");save()};
$("chatForm").onsubmit=e=>{e.preventDefault();send($("prompt").value)};
$("prompt").addEventListener("input",resizeInput);$("prompt").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("chatForm").requestSubmit()}});
$("attachBtn").onclick=()=>$("fileInput").click();
$("fileInput").onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>5*1024*1024){toast("Image must be smaller than 5 MB");return}const reader=new FileReader();reader.onload=()=>{attachment={name:f.name,data:reader.result};renderAttachment()};reader.readAsDataURL(f);e.target.value=""};
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>{ $("prompt").value=b.dataset.prompt;resizeInput();$("prompt").focus()});
load();if(chats.length){activeId=chats[0].id}else{const c={id:id(),title:"New chat",messages:[],updated:Date.now()};chats.push(c);activeId=c.id}renderHistory();renderMessages();checkStatus();
