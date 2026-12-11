"use strict";
const $=id=>document.getElementById(id),out=$("out"),inp=$("in");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const rip=()=>[1,2,3,4].map(()=>Math.floor(Math.random()*254)+1).join(".");
const hex=n=>[...Array(n)].map(()=>Math.floor(Math.random()*16).toString(16)).join("");
let busy=false,snd=false,voice=false,ci=0,hist=[],hi=0,ac=null,t0=Date.now();
const colors=["#00ff66","#00d8ff","#c77dff","#ffd000","#ff7a00"];

/* ---------- Sound ---------- */
function beep(f=700,d=.05,v=.04){
  if(!snd)return;
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();
  const o=ac.createOscillator(),g=ac.createGain();
  o.type="square";o.frequency.value=f;g.gain.value=v;
  o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d);
}
function alarm(){for(let i=0;i<6;i++)setTimeout(()=>beep(i%2?500:900,.15,.06),i*180)}

/* ---------- Voice (robot style) ---------- */
function say(text){
  if(!voice||!("speechSynthesis" in window))return;
  const u=new SpeechSynthesisUtterance(text);
  const vs=speechSynthesis.getVoices().filter(v=>v.lang.startsWith("en"));
  if(vs.length)u.voice=vs.find(v=>/male|david|daniel|google uk english male/i.test(v.name))||vs[0];
  u.rate=.9;u.pitch=.5;u.volume=1;
  speechSynthesis.speak(u);
}

/* ---------- Matrix rain ---------- */
const cv=$("rain"),cx=cv.getContext("2d");let drops=[];
function size(){cv.width=innerWidth;cv.height=innerHeight;drops=Array(Math.floor(cv.width/16)).fill(1)}
size();addEventListener("resize",size);
setInterval(()=>{
  cx.fillStyle="rgba(0,0,0,.08)";cx.fillRect(0,0,cv.width,cv.height);
  cx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--c");cx.font="14px monospace";
  drops.forEach((y,i)=>{
    cx.fillText(String.fromCharCode(0x30A0+Math.random()*60),i*16,y*16);
    drops[i]=y*16>cv.height&&Math.random()>.97?0:y+1;
  });
},50);

/* ---------- Radar ---------- */
const rx=$("radar").getContext("2d");let ang=0,blips=[];
setInterval(()=>{
  const c=getComputedStyle(document.documentElement).getPropertyValue("--c"),m=150;
  rx.fillStyle="rgba(0,0,0,.15)";rx.fillRect(0,0,300,300);
  rx.strokeStyle=c;rx.globalAlpha=.5;
  [50,100,145].forEach(r=>{rx.beginPath();rx.arc(m,m,r,0,7);rx.stroke()});
  rx.globalAlpha=1;rx.beginPath();rx.moveTo(m,m);rx.lineTo(m+145*Math.cos(ang),m+145*Math.sin(ang));rx.stroke();
  if(Math.random()<.07)blips.push({x:m+(Math.random()-.5)*260,y:m+(Math.random()-.5)*260,l:45});
  blips=blips.filter(b=>b.l-->0);
  blips.forEach(b=>{rx.fillStyle=c;rx.fillRect(b.x,b.y,4,4)});
  ang+=.07;
},50);

/* ---------- Meters, clock, mission timer, memory dump ---------- */
setInterval(()=>{
  $("clock").textContent=new Date().toLocaleTimeString();
  const s=Math.floor((Date.now()-t0)/1000);
  $("mt").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
  ["m1","m2","m3"].forEach(m=>$(m).style.width=(15+Math.random()*80)+"%");
},900);
setInterval(()=>{
  const h=$("hex"),d=document.createElement("div");
  d.textContent=hex(4).toUpperCase()+"  "+hex(8)+" "+hex(8)+" "+hex(8);
  h.append(d);while(h.children.length>9)h.firstChild.remove();
},250);

/* ---------- Printing helpers ---------- */
function print(s,c=""){const d=document.createElement("div");if(c)d.className=c;d.textContent=s;out.append(d);out.scrollTop=out.scrollHeight}
async function type(s,c="",sp=12){
  const d=document.createElement("div");if(c)d.className=c;out.append(d);
  for(const ch of s){d.textContent+=ch;out.scrollTop=out.scrollHeight;if(sp>6&&Math.random()<.5)beep(900+Math.random()*300,.01,.02);await sleep(sp)}
}
async function bar(l,ms=1300){
  const d=document.createElement("div");out.append(d);
  for(let i=0;i<=20;i++){
    d.textContent=`${l} [${"#".repeat(i)}${".".repeat(20-i)}] ${i*5}%`;
    out.scrollTop=out.scrollHeight;beep(300+i*30,.02,.03);await sleep(ms/20);
  }
}
async function overlay(txt,col,sub){
  $("ovt").textContent=txt;$("ovt").style.color=col;$("ovs").textContent=sub;
  $("ov").style.display="grid";document.body.classList.add("glitch");
  beep(col==="#ff3355"?160:1200,.5,.07);say(txt);
  await sleep(2400);$("ov").style.display="none";document.body.classList.remove("glitch");
}
function setStatus(s,c){$("st").textContent=s;$("st").className=c}

/* ---------- Cinematic sequences ---------- */
async function hack(name,deny=false){
  if(busy)return;busy=true;
  name=name||$("tsel").value;setStatus("RUNNING","amber");$("ip").textContent=rip();
  say("Initializing breach on "+name);
  await type("> GHOST-OS v3 kernel loaded");
  await type(`> Target acquired: ${name}  [${$("ip").textContent}]`);
  await bar("Reconnaissance      ");
  print("  22/tcp  open  ssh\n  80/tcp  open  http\n 443/tcp  open  https\n3306/tcp  open  mysql");
  await bar("Bypassing firewall  ");
  await type(`> Injecting payload 0x${hex(16)}`,"amber");
  await bar("Escalating privilege");
  say("Warning. Trace detected.");
  $("alert").classList.add("on");alarm();
  await type("!!! TRACE DETECTED - rerouting through proxy chain ...","err",18);
  await bar("Rerouting traffic   ",1500);
  $("alert").classList.remove("on");
  await type("> Trace evaded. Connection secure.");
  await bar("Cracking encryption ");print("  hash: "+hex(32));
  await bar("Exfiltrating data   ",1700);
  const ok=!deny;
  await overlay(ok?"ACCESS GRANTED":"ACCESS DENIED",ok?"#00ff66":"#ff3355",name.toUpperCase());
  print(ok?">>> ACCESS GRANTED <<<":">>> ACCESS DENIED <<<",ok?"":"err");
  setStatus(ok?"COMPLETE":"BLOCKED","amber");busy=false;
}

/* Any text the user types that is not a built-in command runs this (no error lines, ever) */
async function execute(cmd){
  if(busy)return;busy=true;
  const lines=["Handshake established","Packets decoded","Firewall rule bypassed","Session token captured","Root shell opened","Backdoor installed","Logs wiped"];
  say("Executing "+cmd);
  await type(`> executing ${cmd} ...`);
  await bar("Processing          ",900+Math.random()*600);
  for(let i=0;i<3;i++){print("  [+] "+rnd(lines)+"  0x"+hex(6));await sleep(180)}
  await type(`> ${cmd}: operation complete`,"amber");
  busy=false;
}

const C={
  help:()=>print("Commands: hack <name>, scan, crack, decrypt, download, trace, whoami, ip, date, tree, color, sound, voice, clear, about\nTip: type anything else and the system will execute it."),
  about:()=>print("GHOST-OS v3 - cinematic hacker terminal simulation."),
  whoami:()=>print("root"),
  ip:()=>print("Public IP: "+rip()),
  date:()=>print(new Date().toString()),
  tree:()=>print("ghost-os/\n|-- index.html\n|-- css/\n|   `-- style.css\n`-- js/\n    `-- app.js"),
  clear:()=>{out.innerHTML=""},
  color:()=>{ci=(ci+1)%colors.length;document.documentElement.style.setProperty("--c",colors[ci])},
  sound:()=>{snd=!snd;$("bso").textContent="sound: "+(snd?"on":"off");$("bso").classList.toggle("on",snd);beep()},
  voice:()=>{voice=!voice;$("bvo").textContent="voice: "+(voice?"on":"off");$("bvo").classList.toggle("on",voice);say("Voice module online")},
  scan:async()=>{
    if(busy)return;busy=true;await bar("Scanning network     ");
    for(let i=0;i<6;i++)print(`  192.168.0.${10+i*9}   ${hex(2)}:${hex(2)}:${hex(2)}:${hex(2)}   online`);
    busy=false;
  },
  crack:async()=>{
    if(busy)return;busy=true;
    for(const w of["admin123","qwerty","letmein","P@ssw0rd","dragon","sunshine"]){await type(`trying ${w} ... failed`,"dim",5);await sleep(140)}
    await type("trying ********** ... SUCCESS","amber",15);say("Password cracked");busy=false;
  },
  decrypt:async()=>{
    if(busy)return;busy=true;await bar("Decrypting AES-256  ",1600);
    print("  key: "+hex(48));await type("> Decryption complete","amber");busy=false;
  },
  trace:async()=>{
    if(busy)return;busy=true;
    for(const c of["Frankfurt","Singapore","Reykjavik","Sao Paulo","Tokyo"])await type(`hop -> ${c}  ${rip()}  ${Math.floor(Math.random()*90)+10}ms`,"",6);
    await type("> Route masked","amber");busy=false;
  },
  download:async()=>{
    if(busy)return;busy=true;
    for(const f of["passwords.db","blueprints.pdf","emails.zip","vault.key"])await bar("Downloading "+f.padEnd(14),700);
    busy=false;
  }
};

async function run(line){
  line=line.trim();if(!line)return;
  print("root@ghost:~$ "+line);hist.push(line);hi=hist.length;
  const [c,...a]=line.split(/\s+/);
  if(c==="hack")return hack(a.join(" "));
  if(C[c])return C[c]();
  return execute(line);
}

/* ---------- Events ---------- */
inp.addEventListener("keydown",e=>{
  if(e.key==="Enter"){const v=inp.value;inp.value="";run(v)}
  if(e.key==="ArrowUp"&&hi>0)inp.value=hist[--hi];
  if(e.key==="ArrowDown"){hi=Math.min(hi+1,hist.length);inp.value=hist[hi]||""}
});
$("bgo").onclick=()=>hack();
$("bdn").onclick=()=>hack("",true);
$("bcl").onclick=C.clear;$("bco").onclick=C.color;$("bso").onclick=C.sound;$("bvo").onclick=C.voice;
$("bfs").onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.addEventListener("click",e=>{if(!e.target.closest("button,select"))inp.focus()});

/* ---------- Boot ---------- */
async function boot(){
  $("boot").onclick=null;
  const steps=["BIOS check ... OK","Loading kernel ... OK","Mounting encrypted drives ... OK","Starting ghost.service ... OK","Establishing secure tunnel ... OK","Welcome, operator"];
  for(const s of steps){$("bp").textContent=s;beep(500+Math.random()*400,.05);await sleep(420)}
  $("boot").style.display="none";inp.focus();
  print("GHOST-OS v3 ready. Type 'help' or press HACK.");
}
$("boot").onclick=boot;
if("speechSynthesis" in window)speechSynthesis.getVoices();