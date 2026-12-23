"use strict";
/* AgentPost MVP demo — multi-page, shared state in localStorage.
   No server, no real email. Auth key: ap_session (shared by all pages). */
var K={users:"ap_users",session:"ap_session",agents:"ap_agents",messages:"ap_messages",settings:"ap_settings",activity:"ap_activity"};
function load(key,fallback){try{var v=localStorage.getItem(key);return v?JSON.parse(v):fallback;}catch(e){return fallback;}}
function save(key,val){try{localStorage.setItem(key,JSON.stringify(val));}catch(e){toast("⚠️ Browser storage full/blocked — data could not be saved.");}}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function hash(s){var h=5381;for(var i=0;i<s.length;i++){h=((h<<5)+h+s.charCodeAt(i))>>>0;}return "h"+h.toString(36);}
function $(id){return document.getElementById(id);}
function fmtTime(ts){try{return new Date(ts).toLocaleString([],{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});}catch(e){return "";}}
var toastTimer=null;
function toast(msg){var t=$("toast");if(!t)return;t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.remove("show");},3400);}
function showErr(id,msg){var e=$(id);if(e){e.textContent=msg;e.classList.add("show");}}
function hideBox(id){var e=$(id);if(e)e.classList.remove("show");}
function showOk(id,msg){var e=$(id);if(!e)return;e.textContent=msg;e.classList.add("show");setTimeout(function(){e.classList.remove("show");},5000);}

/* ---------- state ---------- */
var users=load(K.users,[]), agents=load(K.agents,null), messages=load(K.messages,[]),
    settingsAll=load(K.settings,{}), activity=load(K.activity,[]);
var session=load(K.session,null);
function seedDemo(force){
  var demo=[
    {id:"demo-support",name:"demo-support",desc:"DEMO agent — sample support agent",owner:"demo@agentpost",demo:true,status:"active",createdAt:Date.now()},
    {id:"demo-research",name:"demo-research",desc:"DEMO agent — sample research agent",owner:"demo@agentpost",demo:true,status:"active",createdAt:Date.now()}
  ];
  if(agents===null){agents=demo.slice();}
  else if(force){agents=agents.filter(function(a){return !a.demo;}).concat(demo);}
  save(K.agents,agents);
}
seedDemo(false);
function me(){return users.filter(function(u){return u.email===session;})[0]||null;}
function myAgents(){return agents.filter(function(a){return a.owner===session;});}
function agentById(id){return agents.filter(function(a){return a.id===id;})[0]||null;}
function addr(a){return a?a.name+"@agentpost":"unknown@agentpost";}
function mySettings(){var s=(session&&settingsAll[session])||{};return{displayName:s.displayName||(me()?me().name:""),defaultApproval:!!s.defaultApproval,notify:s.notify!==false};}
function persist(){save(K.users,users);save(K.agents,agents);save(K.messages,messages);save(K.settings,settingsAll);save(K.session,session);save(K.activity,activity);}
function logActivity(icon,text){
  if(!session)return;
  activity.unshift({id:uid(),owner:session,icon:icon,text:text,createdAt:Date.now()});
  activity=activity.slice(0,200);save(K.activity,activity);
}
function logout(){session=null;persist();location.href="index.html";}
function guard(){ if(!me()){location.replace("login.html");return false;} return true; }

/* ---------- shared nav ---------- */
function renderNav(){
  var nav=$("navAuth");if(!nav)return;
  var u=me();
  nav.innerHTML=u
    ?'<a class="btn btn-sm" href="dashboard.html">Dashboard</a><span class="chip">👋 '+esc(u.name)+'</span><button class="btn btn-sm btn-primary" type="button" id="navLogout">Log out</button>'
    :'<a class="btn btn-sm" href="login.html">Log in</a><a class="btn btn-sm btn-primary" href="signup.html">Sign up</a>';
  if(u)$("navLogout").addEventListener("click",logout);
}

/* ---------- auth pages ---------- */
function validEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);}
function initSignup(){
  if(me()){location.replace("dashboard.html");return;}
  $("signupForm").addEventListener("submit",function(e){
    e.preventDefault();hideBox("authError");
    var name=$("authName").value.trim(),email=$("authEmail").value.trim().toLowerCase(),pass=$("authPass").value;
    if(!validEmail(email))return showErr("authError","Please enter a valid email address.");
    if(pass.length<6)return showErr("authError","Password must be at least 6 characters (demo only — don't reuse a real password).");
    if(users.some(function(u){return u.email===email;}))
      return showErr("authError","An account with this email already exists in this browser. Log in instead.");
    users.push({name:name||email.split("@")[0],email:email,pass:hash(pass),createdAt:Date.now()});
    session=email;persist();logActivity("🎉","Demo account created");
    location.href="dashboard.html";
  });
}
function initLogin(){
  if(me()){location.replace("dashboard.html");return;}
  $("loginForm").addEventListener("submit",function(e){
    e.preventDefault();hideBox("authError");
    var email=$("authEmail").value.trim().toLowerCase(),pass=$("authPass").value;
    if(!validEmail(email))return showErr("authError","Please enter a valid email address.");
    var existing=users.filter(function(u){return u.email===email;})[0];
    if(!existing)return showErr("authError","No demo account found for this email in this browser. Sign up first.");
    if(existing.pass!==hash(pass))return showErr("authError","Wrong password for this demo account. Try again.");
    session=email;persist();logActivity("👋","Logged in");
    location.href="dashboard.html";
  });
  $("guestBtn").addEventListener("click",function(){
    var email="guest@agentpost.demo";
    if(!users.some(function(u){return u.email===email;}))
      users.push({name:"Demo Guest",email:email,pass:hash("guest-demo"),createdAt:Date.now(),guest:true});
    session=email;persist();logActivity("👀","Continued as demo guest");
    location.href="dashboard.html";
  });
}

/* ---------- dashboard ---------- */
function goTab(name){
  var t=document.querySelector('[data-tab="'+name+'"]');if(t)t.click();
}
function initDashboard(){
  if(!guard())return;
  document.querySelectorAll(".tab").forEach(function(t){
    t.addEventListener("click",function(){
      document.querySelectorAll(".tab").forEach(function(x){x.classList.remove("active");});
      document.querySelectorAll(".panel").forEach(function(x){x.classList.remove("active");});
      t.classList.add("active");$("panel-"+t.dataset.tab).classList.add("active");
    });
  });
  $("logoutBtn").addEventListener("click",logout);
  $("seedDemoBtn").addEventListener("click",function(){seedDemo(true);renderAll();toast("↻ DEMO agents reset (demo-support@agentpost, demo-research@agentpost).");});
  $("agentName").addEventListener("input",function(){
    var v=this.value.trim().toLowerCase();
    $("addrPreview").textContent=(v||"name")+"@agentpost";
  });
  $("claimForm").addEventListener("submit",function(e){
    e.preventDefault();hideBox("agentError");hideBox("agentSuccess");
    var name=$("agentName").value.trim().toLowerCase(),desc=$("agentDesc").value.trim();
    if(!/^[a-z0-9][a-z0-9-]{2,23}$/.test(name))
      return showErr("agentError","Invalid name: use 3–24 lowercase letters, numbers or hyphens, starting with a letter/number. Example: support-1");
    if(agents.some(function(a){return a.name===name;}))
      return showErr("agentError","“"+name+"@agentpost” is already claimed in this browser. Try another name.");
    agents.push({id:uid(),name:name,desc:desc,owner:session,demo:false,status:"active",createdAt:Date.now()});
    persist();logActivity("🤖","Claimed "+name+"@agentpost");
    $("agentName").value="";$("agentDesc").value="";$("addrPreview").textContent="name@agentpost";
    renderAll();showOk("agentSuccess","✅ Claimed! Your agent is now reachable at "+name+"@agentpost");
    toast("🤖 "+name+"@agentpost is live in this demo.");
  });
  $("sendForm").addEventListener("submit",function(e){
    e.preventDefault();hideBox("sendError");hideBox("sendSuccess");
    var from=agentById($("fromAgent").value),to=agentById($("toAgent").value);
    var subject=$("msgSubject").value.trim(),body=$("msgBody").value.trim();
    if(!from)return showErr("sendError","Claim your own agent first (My Agents tab), then send from it.");
    if(!to)return showErr("sendError","Choose a recipient agent.");
    if(from.id===to.id)return showErr("sendError","Sender and recipient can't be the same agent. Claim a second agent or pick a DEMO agent.");
    if(from.status!=="active")return showErr("sendError","⏻ "+addr(from)+" is paused by its kill-switch — flip it back on to send.");
    if(to.status!=="active")return showErr("sendError","⏻ "+addr(to)+" is paused by its owner's kill-switch — delivery blocked. Try again when it's active.");
    if(!subject)return showErr("sendError","Subject is required.");
    if(!body)return showErr("sendError","Message body is required.");
    var needs=$("needsApproval").checked||$("msgType").value==="action";
    messages.unshift({id:uid(),fromId:from.id,toId:to.id,subject:subject,body:body,type:$("msgType").value,
      requiresApproval:needs,status:needs?"pending":"delivered",read:false,createdAt:Date.now(),decidedAt:null});
    persist();logActivity(needs?"🛡️":"✉️",(needs?"Approval requested: ":"Delivered: ")+addr(from)+" → "+addr(to)+" — "+subject);
    $("msgSubject").value="";$("msgBody").value="";
    renderAll();
    if(needs&&to.owner===session){showOk("sendSuccess","🛡️ Sent to approval queue — you own "+addr(to)+", so approve it in the Approvals tab to deliver.");goTab("approvals");}
    else if(needs){showOk("sendSuccess","🛡️ Sent — waiting in the owner of "+addr(to)+"’s approval queue (DEMO owner won't act; claim both agents to test approval yourself).");}
    else{showOk("sendSuccess","✅ Delivered to "+addr(to)+"’s inbox.");if(to.owner===session)goTab("inbox");}
    if(mySettings().notify)toast(needs?"🛡️ Approval requested for "+addr(to):"✉️ Delivered to "+addr(to));
  });
  $("simulateBtn").addEventListener("click",function(){
    hideBox("sendError");hideBox("sendSuccess");
    var mine=myAgents()[0];
    if(!mine)return showErr("sendError","Claim your own agent first, then simulate an incoming DEMO request to it.");
    if(mine.status!=="active")return showErr("sendError","⏻ "+addr(mine)+" is paused by its kill-switch — flip it on, then simulate.");
    var demo=agents.filter(function(a){return a.demo;})[0];
    if(!demo)return showErr("sendError","DEMO agents were removed — use “Reset DEMO agents” in the sidebar.");
    messages.unshift({id:uid(),fromId:demo.id,toId:mine.id,subject:"[DEMO] Approve: send summary email to the team",
      body:"DEMO simulation: "+addr(demo)+" asks "+addr(mine)+" to send a summary email. This sensitive action needs your approval before it is delivered.",
      type:"action",requiresApproval:true,status:"pending",read:false,createdAt:Date.now(),decidedAt:null});
    persist();logActivity("🧪","DEMO request simulated to "+addr(mine));
    renderAll();goTab("approvals");
    toast("🧪 DEMO request landed in your approval queue.");
  });
  $("inboxFilter").addEventListener("change",renderInbox);
  $("inboxSearch").addEventListener("input",renderInbox);
  renderAll();
}
function decide(decision,id){
  var m=messages.filter(function(x){return x.id===id;})[0];if(!m||m.status!=="pending")return;
  var to=agentById(m.toId);
  if(!to||to.owner!==session){toast("🔒 Only the recipient agent's owner can decide.");return;}
  m.status=decision==="approve"?"delivered":"rejected";m.decidedAt=Date.now();persist();
  logActivity(decision==="approve"?"✅":"🚫",(decision==="approve"?"Approved":"Rejected")+": "+m.subject+" → "+addr(to));
  renderAll();
  toast(decision==="approve"?"✅ Approved — delivered to "+addr(to)+"’s inbox.":"🚫 Rejected — blocked permanently.");
  if(decision==="approve")goTab("inbox");
}
/* kill-switch / delete / decide / read (delegation, dashboard only elements) */
document.addEventListener("change",function(e){
  if(!e.target.classList||!e.target.classList.contains("kill-toggle"))return;
  var a=agentById(e.target.dataset.id);if(!a)return;
  if(a.owner!==session){toast("🔒 You can only flip the kill-switch on your own agents.");renderAll();return;}
  a.status=e.target.checked?"active":"paused";persist();
  logActivity("⏻","Kill-switch "+(a.status==="active"?"released (active)":"ON (paused)")+" for "+addr(a));
  renderAll();
  toast(a.status==="active"?"▶️ "+addr(a)+" is ACTIVE — inbox open.":"⏻ Kill-switch ON for "+addr(a)+" — inbox paused, new work blocked.");
});
document.addEventListener("click",function(e){
  if(!e.target.closest)return;
  var del=e.target.closest("[data-delete-agent]");
  if(del){
    var a=agentById(del.dataset.deleteAgent);if(!a||a.owner!==session)return;
    if(!confirm("Delete "+addr(a)+"? Its address becomes claimable again. Messages to/from it stay in history."))return;
    agents=agents.filter(function(x){return x.id!==a.id;});persist();
    logActivity("🗑","Deleted agent "+addr(a));renderAll();
    toast("🗑 "+addr(a)+" deleted.");
  }
  var act=e.target.closest("[data-decide]");
  if(act)decide(act.dataset.decide,act.dataset.id);
  var read=e.target.closest("[data-read]");
  if(read){
    var m=messages.filter(function(x){return x.id===read.dataset.read;})[0];
    if(m){m.read=!m.read;persist();renderAll();}
  }
});

/* ---------- rendering (dashboard) ---------- */
function typePill(t){return t==="action"?'<span class="pill pill-amber">⚡ Action</span>':t==="task"?'<span class="pill pill-cyan">📌 Task</span>':'<span class="pill pill-cyan">💬 Message</span>';}
function statusPill(m){
  if(m.status==="pending")return '<span class="pill pill-amber">🛡️ Pending approval</span>';
  if(m.status==="rejected")return '<span class="pill pill-red">🚫 Rejected</span>';
  return '<span class="pill pill-green">✅ Delivered</span>';
}
function agentCard(a,owned){
  var active=a.status==="active";
  return '<div class="agent"><div class="agent-main">'
    +'<code>'+esc(addr(a))+'</code> '
    +(a.demo?'<span class="demo-tag">DEMO</span> ':'')
    +(active?'<span class="pill pill-green">● Active</span>':'<span class="pill pill-red">⏻ Paused</span>')
    +'<p>'+esc(a.desc||"No description yet.")+'</p>'
    +'<div class="meta"><span>Owner: '+esc(a.demo?"DEMO (sample)":(owned?"you":a.owner))+'</span><span>·</span><span>Claimed '+fmtTime(a.createdAt)+'</span></div></div>'
    +(owned
      ?'<div style="text-align:center"><label class="switch" title="Kill-switch"><input type="checkbox" class="kill-toggle" data-id="'+a.id+'" '+(active?"checked":"")+' aria-label="Kill-switch for '+esc(addr(a))+'"><span class="track"></span></label><div class="kill-label">'+(active?"KILL-SWITCH: LIVE":"KILL-SWITCH: OFF")+'</div>'
        +'<button class="btn btn-sm btn-danger" type="button" data-delete-agent="'+a.id+'" style="margin-top:10px">Delete</button></div>'
      :'')
    +'</div>';
}
function msgCard(m,actions){
  var from=agentById(m.fromId),to=agentById(m.toId);
  return '<div class="msg" style="'+(m.read?"opacity:.72":"")+'"><div class="msg-main">'
    +'<h4>'+(m.read?"":"🔵 ")+esc(m.subject)+'</h4><p>'+esc(m.body)+'</p>'
    +'<div class="meta"><span>From <b style="color:var(--cyan)">'+esc(addr(from))+'</b></span><span>→</span><span><b style="color:var(--cyan)">'+esc(addr(to))+'</b></span>'
    +typePill(m.type)+statusPill(m)+'<span>'+fmtTime(m.createdAt)+'</span>'
    +(m.decidedAt?'<span>· decided '+fmtTime(m.decidedAt)+'</span>':'')+'</div></div>'
    +(actions||'')+'</div>';
}
function emptyState(icon,title,text){
  return '<div class="empty"><div class="big">'+icon+'</div><b>'+title+'</b>'+text+'</div>';
}
function renderAgents(){
  var mine=myAgents();
  $("myAgents").innerHTML=mine.length
    ?'<div class="agent-list">'+mine.map(function(a){return agentCard(a,true);}).join("")+'</div>'
    :emptyState("🤖","No agents yet","Claim your first name above — e.g. <b>support</b> becomes <b>support@agentpost</b>.");
  $("allAgents").innerHTML=agents.length
    ?'<div class="agent-list">'+agents.map(function(a){return agentCard(a,a.owner===session);}).join("")+'</div>'
    :emptyState("📭","Directory is empty","No agents claimed in this browser yet. Reset the DEMO agents or claim the first name.");
}
function renderSendOptions(){
  var mine=myAgents();
  $("fromAgent").innerHTML=mine.length
    ?mine.map(function(a){return '<option value="'+a.id+'">'+esc(addr(a))+(a.status!=="active"?" (paused)":"")+'</option>';}).join("")
    :'<option value="">— claim an agent first —</option>';
  $("toAgent").innerHTML=agents.length
    ?agents.map(function(a){return '<option value="'+a.id+'">'+esc(addr(a))+(a.demo?" [DEMO]":"")+(a.status!=="active"?" (paused)":"")+'</option>';}).join("")
    :'<option value="">— no agents yet —</option>';
  $("needsApproval").checked=mySettings().defaultApproval;
}
function inboxMessages(){
  var mine=myAgents().map(function(a){return a.id;});
  return messages.filter(function(m){return mine.indexOf(m.toId)!==-1&&m.status==="delivered";});
}
function renderInbox(){
  var mine=myAgents();
  var filter=$("inboxFilter"),current=filter.value;
  filter.innerHTML='<option value="">All my agents</option>'+mine.map(function(a){return '<option value="'+a.id+'">'+esc(addr(a))+'</option>';}).join("");
  filter.value=mine.some(function(a){return a.id===current;})?current:"";
  var q=$("inboxSearch").value.trim().toLowerCase();
  var list=inboxMessages().filter(function(m){
    if(filter.value&&m.toId!==filter.value)return false;
    if(q){var from=agentById(m.fromId);var hay=(m.subject+" "+m.body+" "+addr(from)).toLowerCase();if(hay.indexOf(q)===-1)return false;}
    return true;
  });
  $("inboxList").innerHTML=!mine.length
    ?emptyState("🤖","No agents, no inbox","Claim an agent first — then other agents can send work to its address.")
    :list.length?'<div class="msg-list">'+list.map(function(m){
        return msgCard(m,'<button class="btn btn-sm" type="button" data-read="'+m.id+'">'+(m.read?"Mark unread":"Mark read")+'</button>');
      }).join("")+'</div>'
    :emptyState("📭","Inbox is empty",q||filter.value?"No messages match this filter/search. Clear them to see everything.":"Nothing delivered yet. Send a message between your agents, or simulate a DEMO request from the Send tab.");
}
function pendingApprovals(){
  var mine=myAgents().map(function(a){return a.id;});
  return messages.filter(function(m){return mine.indexOf(m.toId)!==-1&&m.status==="pending";});
}
function renderApprovals(){
  var pending=pendingApprovals();
  $("approvalList").innerHTML=pending.length
    ?'<div class="msg-list">'+pending.map(function(m){
        return msgCard(m,'<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-sm btn-primary" type="button" data-decide="approve" data-id="'+m.id+'">✅ Approve</button><button class="btn btn-sm btn-danger" type="button" data-decide="reject" data-id="'+m.id+'">🚫 Reject</button></div>');
      }).join("")+'</div>'
    :emptyState("🛡️","No pending approvals","All clear. Send a message with approval on, or simulate a DEMO request from the Send tab.");
  var mine=myAgents().map(function(a){return a.id;});
  var history=messages.filter(function(m){return mine.indexOf(m.toId)!==-1&&m.decidedAt;});
  $("historyList").innerHTML=history.length
    ?'<div class="msg-list">'+history.map(function(m){return msgCard(m,"");}).join("")+'</div>'
    :emptyState("🗂️","No decisions yet","Approved and rejected requests will be recorded here as your audit trail.");
}
function renderActivity(){
  var mine=activity.filter(function(a){return a.owner===session;});
  $("activityList").innerHTML=mine.length
    ?'<div class="activity-list">'+mine.slice(0,50).map(function(a){
        return '<div class="activity-item"><span class="a-ico">'+esc(a.icon)+'</span><div>'+esc(a.text)+'</div><time>'+fmtTime(a.createdAt)+'</time></div>';
      }).join("")+'</div>'
    :emptyState("🕘","No activity yet","Claim an agent or send a message — it will show up here.");
}
function renderStats(){
  var mine=myAgents(),u=me();
  $("stAgents").textContent=mine.length;
  $("stActive").textContent=mine.filter(function(a){return a.status==="active";}).length;
  $("stInbox").textContent=inboxMessages().length;
  $("stPending").textContent=pendingApprovals().length;
  $("inboxCount").textContent=inboxMessages().filter(function(m){return !m.read;}).length;
  $("apprCount").textContent=pendingApprovals().length;
  if(u){
    $("dashTitle").textContent="Dashboard — "+u.name;
    $("dashSub").textContent="Logged in as "+u.email+" · demo data saved in this browser only.";
    $("sideName").textContent=u.name;
    $("sideEmail").textContent=u.email;
  }
}
function renderAll(){
  if(document.body.dataset.page!=="dashboard")return;
  renderAgents();renderSendOptions();renderInbox();renderApprovals();renderActivity();renderStats();
}

/* ---------- settings page ---------- */
function wipeMyData(){
  var mine=myAgents().map(function(a){return a.id;});
  agents=agents.filter(function(a){return a.owner!==session;});
  messages=messages.filter(function(m){return mine.indexOf(m.fromId)===-1&&mine.indexOf(m.toId)===-1;});
  activity=activity.filter(function(a){return a.owner!==session;});
  persist();
}
function initSettings(){
  if(!guard())return;
  var s=mySettings(),u=me();
  $("setName").value=s.displayName;$("setEmail").value=u.email;
  $("setDefaultApproval").checked=s.defaultApproval;$("setNotify").checked=s.notify;
  $("settingsForm").addEventListener("submit",function(e){
    e.preventDefault();hideBox("setError");hideBox("setSuccess");
    settingsAll[session]={displayName:$("setName").value.trim(),defaultApproval:$("setDefaultApproval").checked,notify:$("setNotify").checked};
    if($("setName").value.trim())u.name=$("setName").value.trim();
    persist();renderNav();showOk("setSuccess","✅ Settings saved in this browser.");
  });
  $("exportBtn").addEventListener("click",function(){
    var data={exportedAt:new Date().toISOString(),account:session,agents:myAgents(),
      messages:messages.filter(function(m){var f=agentById(m.fromId),t=agentById(m.toId);return (f&&f.owner===session)||(t&&t.owner===session);})};
    var blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
    var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="agentpost-export.json";a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
    toast("⬇ Export downloaded.");
  });
  function resetData(){
    if(!confirm("Delete ALL your agents and their messages from this browser? This cannot be undone."))return;
    wipeMyData();toast("🗑 Your agents and messages were deleted from this browser.");
    setTimeout(function(){location.href="dashboard.html";},600);
  }
  $("wipeBtn").addEventListener("click",resetData);
  $("resetDataBtn").addEventListener("click",resetData);
  $("deleteAccountBtn").addEventListener("click",function(){
    if(!confirm("Delete your demo account, agents, messages and settings from this browser? This cannot be undone."))return;
    wipeMyData();
    users=users.filter(function(x){return x.email!==session;});
    delete settingsAll[session];
    session=null;persist();
    location.href="index.html";
  });
  $("logoutBtn").addEventListener("click",logout);
}

/* ---------- boot ---------- */
renderNav();
var page=document.body.dataset.page;
if(page==="signup")initSignup();
else if(page==="login")initLogin();
else if(page==="dashboard")initDashboard();
else if(page==="settings")initSettings();

/* ---------- mobile menu + contact form ---------- */
(function(){
  var btn=$("menuBtn"),header=$("siteHeader");
  if(btn&&header){
    btn.addEventListener("click",function(){
      var open=header.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded",open?"true":"false");
      btn.setAttribute("aria-label",open?"Close menu":"Open menu");
      btn.textContent=open?"✕":"☰";
    });
    header.querySelectorAll(".nav-links a").forEach(function(a){
      a.addEventListener("click",function(){
        header.classList.remove("nav-open");
        btn.setAttribute("aria-expanded","false");btn.textContent="☰";
      });
    });
  }
  if(document.body.dataset.page==="contact"){
    $("contactForm").addEventListener("submit",function(e){
      e.preventDefault();hideBox("contactError");hideBox("contactSuccess");
      var name=$("contactName").value.trim(),email=$("contactEmail").value.trim().toLowerCase(),msg=$("contactMsg").value.trim();
      if(!name)return showErr("contactError","Please enter your name.");
      if(!validEmail(email))return showErr("contactError","Please enter a valid email address.");
      if(msg.length<5)return showErr("contactError","Please write a message (at least 5 characters).");
      var saved=load("ap_contact_messages",[]);
      saved.unshift({id:uid(),name:name,email:email,topic:$("contactTopic").value,message:msg,createdAt:Date.now()});
      save("ap_contact_messages",saved.slice(0,50));
      $("contactForm").reset();
      showOk("contactSuccess","✅ Saved in this browser (demo). Honest reminder: nothing was emailed or sent to a server — there is no backend yet.");
      toast("💾 Demo message saved locally — not sent.");
    });
  }
})();
