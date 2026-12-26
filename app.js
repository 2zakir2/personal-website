(function(){
  "use strict";

  const $ = id => document.getElementById(id);
  const canvas = $("stage");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const GRID = 30;
  const STORE = "puppetStudio.v2";

  const templates = {
    head:   { label:"মাথা",    shape:"ellipse",  w:120, h:110, color:"#ffd3a6" },
    body:   { label:"শরীর",    shape:"roundRect",w:140, h:160, color:"#4aa3df" },
    eye:    { label:"চোখ",     shape:"ellipse",  w:34,  h:40,  color:"#ffffff" },
    pupil:  { label:"মনি",     shape:"ellipse",  w:14,  h:16,  color:"#222831" },
    mouth:  { label:"মুখ",     shape:"arc",      w:54,  h:9,   color:"#b23a48" },
    arm:    { label:"হাত",     shape:"line",     w:95,  h:16,  color:"#4aa3df" },
    leg:    { label:"পা",      shape:"line",     w:95,  h:18,  color:"#333b47" },
    hat:    { label:"টুপি",    shape:"triangle", w:110, h:60,  color:"#e74c6f" },
    hair:   { label:"চুল",     shape:"ellipse",  w:130, h:36,  color:"#3b2a24" },
    ear:    { label:"কান",     shape:"triangle", w:52,  h:62,  color:"#ffb3a7" },
    tail:   { label:"লেজ",     shape:"line",     w:120, h:18,  color:"#e08a3c" },
    antenna:{ label:"অ্যান্টেনা",shape:"line",   w:70,  h:10,  color:"#9aa7b8" },
    oval:   { label:"ডিম",     shape:"ellipse",  w:80,  h:80,  color:"#9b6bd6" },
    box:    { label:"বক্স",    shape:"rect",     w:90,  h:90,  color:"#3ecf8e" }
  };

  let uid = 1;
  let recorder = null, chunks = [], recording = false;
  let saveTimer = null, editSnapshot = null, dragKf = null;
  let dragging = null, draggingProp = null, draggingRig = null, easyMode = false;
  let audioEl = null, audioCtx = null, audioDest = null, renderScale = 1;

  const state = {
    version:2,
    name:"Untitled Puppet",
    fps:12,
    duration:3,
    time:0,
    playing:false,
    loop:true,
    autoKey:false,
    selectedId:null,
    parts:[],
    zoom:1,
    seed:"#4cc2ff",
    tool:"select",
    scene:{
      bg:"studio", props:[], fx:"none", fxIntensity:.6, vignette:false, grade:"none",
      camera:{ x:0, y:0, zoom:1 },
      cameraKeys:[], fxKeys:[], bgKeys:[],
      audioName:"", audioCues:[]
    },
    showGrid:true,
    onion:false,
    snap:false,
    exporting:false,
    history:[],
    future:[]
  };

  /* ---------------- helpers ---------------- */

  const clone = o => JSON.parse(JSON.stringify(o));
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  function makePart(type, over){
    const t = templates[type] || templates.oval;
    const p = {
      id:uid++, name:t.label, type, shape:t.shape, color:t.color,
      outline:"#0d1117", outlineWidth:0, opacity:1,
      w:t.w, h:t.h, z:state.parts.length, visible:true, locked:false,
      flipX:false, flipY:false,
      base:{ x:360, y:270, rot:0, scale:1 },
      current:{ x:360, y:270, rot:0, scale:1 },
      keys:[]
    };
    return Object.assign(p, over||{});
  }

  function getPart(id){ return state.parts.find(p=>p.id===id); }
  function selected(){ return getPart(state.selectedId); }

  function setKeys(p, arr){
    p.keys = arr.map(a=>({ t:a[0], x:a[1], y:a[2], rot:a[3], scale:a[4], ease:a[5]||"linear" }));
  }

  function ease(u,type){
    if(type==="in") return u*u;
    if(type==="out") return 1-(1-u)*(1-u);
    if(type==="inout") return u<.5 ? 2*u*u : 1-Math.pow(-2*u+2,2)/2;
    return u;
  }

  function poseAt(p,t){
    if(!p.keys.length) return { ...p.base };
    const ks = [...p.keys].sort((a,b)=>a.t-b.t);
    if(t<=ks[0].t) return { x:ks[0].x, y:ks[0].y, rot:ks[0].rot, scale:ks[0].scale };
    if(t>=ks[ks.length-1].t){ const k=ks[ks.length-1]; return { x:k.x,y:k.y,rot:k.rot,scale:k.scale }; }
    for(let i=0;i<ks.length-1;i++){
      const a=ks[i], b=ks[i+1];
      if(t>=a.t && t<=b.t){
        const u = ease(b.t===a.t?0:(t-a.t)/(b.t-a.t), a.ease||"linear");
        return {
          x:a.x+(b.x-a.x)*u,
          y:a.y+(b.y-a.y)*u,
          rot:a.rot+(b.rot-a.rot)*u,
          scale:a.scale+(b.scale-a.scale)*u
        };
      }
    }
    const k=ks[ks.length-1];
    return { x:k.x,y:k.y,rot:k.rot,scale:k.scale };
  }

  function syncPose(){ state.parts.forEach(p=>{ p.current = poseAt(p,state.time); }); }

  /* ---------------- history / persistence ---------------- */

  function projectData(){
    return {
      version:2, name:state.name, fps:state.fps, duration:state.duration,
      settings:{ zoom:state.zoom, seed:state.seed, tool:state.tool, showGrid:state.showGrid, onion:state.onion, snap:state.snap, loop:state.loop, autoKey:state.autoKey },
      scene:{
        bg:state.scene.bg,
        props:state.scene.props.map(p=>({...p})),
        fx:state.scene.fx, fxIntensity:state.scene.fxIntensity,
        vignette:state.scene.vignette, grade:state.scene.grade,
        camera:{...state.scene.camera},
        cameraKeys:state.scene.cameraKeys.map(k=>({...k})),
        fxKeys:state.scene.fxKeys.map(k=>({...k})),
        bgKeys:state.scene.bgKeys.map(k=>({...k})),
        audioName:state.scene.audioName, audioCues:state.scene.audioCues.map(k=>({...k}))
      },
      parts:state.parts.map(p=>({
        id:p.id,name:p.name,type:p.type,shape:p.shape,color:p.color,outline:p.outline,
        outlineWidth:p.outlineWidth,opacity:p.opacity,w:p.w,h:p.h,z:p.z,visible:p.visible,
        locked:p.locked,flipX:p.flipX,flipY:p.flipY,
        base:{...p.base}, keys:p.keys.map(k=>({...k}))
      }))
    };
  }

  function snapshot(){ return JSON.stringify(projectData()); }

  function pushHistory(){
    state.history.push(snapshot());
    if(state.history.length>80) state.history.shift();
    state.future=[];
    markDirty();
    updateHistoryButtons();
  }

  function beginEdit(){ if(editSnapshot===null) editSnapshot=snapshot(); }

  function endEdit(){
    if(editSnapshot===null) return;
    state.history.push(editSnapshot);
    if(state.history.length>80) state.history.shift();
    editSnapshot=null;
    state.future=[];
    markDirty();
    updateHistoryButtons();
  }

  function undo(){
    if(editSnapshot!==null) endEdit();
    if(!state.history.length) return;
    state.future.push(snapshot());
    loadData(JSON.parse(state.history.pop()));
    markDirty(); updateHistoryButtons();
  }

  function redo(){
    if(!state.future.length) return;
    state.history.push(snapshot());
    loadData(JSON.parse(state.future.pop()));
    markDirty(); updateHistoryButtons();
  }

  function updateHistoryButtons(){
    $("btnUndo").disabled = !state.history.length;
    $("btnRedo").disabled = !state.future.length;
  }

  function markDirty(){
    $("saveState").className="save-state dirty";
    $("saveState").textContent="● Unsaved";
    $("statusDot").classList.add("dirty");
    setStatus("Changes pending…");
    clearTimeout(saveTimer);
    saveTimer=setTimeout(saveNow,800);
  }

  function saveNow(){
    try{
      localStorage.setItem(STORE,JSON.stringify(projectData()));
      setSaved();
    }catch(e){ setStatus("Auto-save failed: "+e.message); }
  }

  function setSaved(){
    $("saveState").className="save-state saved";
    $("saveState").textContent="● Saved";
    $("statusDot").classList.remove("dirty");
    setStatus("Saved locally");
  }

  function setStatus(msg){ $("statusText").textContent=msg; }

  function loadData(d){
    if(!d || !Array.isArray(d.parts)) throw new Error("Invalid project file");
    state.name=d.name||"Untitled Puppet";
    state.fps=clamp(parseInt(d.fps)||12,1,60);
    state.duration=clamp(parseFloat(d.duration)||3,.5,30);
    state.time=0; state.playing=false;
    const s=d.settings||{};
    state.zoom=clamp(parseFloat(s.zoom)||1,.4,2.5);
    state.seed=s.seed||"#4cc2ff";
    $("seedColor").value=state.seed;
    document.documentElement.style.setProperty("--seed",state.seed);
    state.showGrid=s.showGrid!==false;
    state.onion=!!s.onion;
    state.snap=!!s.snap;
    state.loop=s.loop!==false;
    state.autoKey=!!s.autoKey;
    state.tool=s.tool||"select";

    const sc=d.scene||{};
    state.scene.bg=sc.bg||"studio";
    state.scene.props=(sc.props||[]).map(p=>({...p}));
    state.scene.fx=sc.fx||"none";
    state.scene.fxIntensity=sc.fxIntensity==null?.6:clamp(parseFloat(sc.fxIntensity),0,1);
    state.scene.vignette=!!sc.vignette;
    state.scene.grade=sc.grade||"none";
    state.scene.camera={
      x:sc.camera&&sc.camera.x!=null?sc.camera.x:0,
      y:sc.camera&&sc.camera.y!=null?sc.camera.y:0,
      zoom:sc.camera&&sc.camera.zoom!=null?sc.camera.zoom:1
    };
    state.scene.cameraKeys=(sc.cameraKeys||[]).map(k=>({...k}));
    state.scene.fxKeys=(sc.fxKeys||[]).map(k=>({...k}));
    state.scene.bgKeys=(sc.bgKeys||[]).map(k=>({...k}));
    state.scene.audioName=sc.audioName||"";
    state.scene.audioCues=(sc.audioCues||[]).map(k=>({...k}));

    state.parts=d.parts.map((p,i)=>({
      id:p.id||(uid++),
      name:p.name||"অংশ", type:p.type||"custom", shape:p.shape||"ellipse",
      color:p.color||"#cccccc", outline:p.outline||"#0d1117",
      outlineWidth:p.outlineWidth||0, opacity:p.opacity==null?1:p.opacity,
      w:p.w||60, h:p.h||60, z:p.z==null?i:p.z,
      visible:p.visible!==false, locked:!!p.locked,
      flipX:!!p.flipX, flipY:!!p.flipY,
      base:{
        x:p.base&&p.base.x!=null?p.base.x:360,
        y:p.base&&p.base.y!=null?p.base.y:270,
        rot:p.base&&p.base.rot!=null?p.base.rot:0,
        scale:p.base&&p.base.scale!=null?p.base.scale:1
      },
      current:{x:0,y:0,rot:0,scale:1},
      keys:(p.keys||[]).map(k=>({
        t:k.t||0, x:k.x||0, y:k.y||0,
        rot:k.rot||0, scale:k.scale||1, ease:k.ease||"linear"
      }))
    }));
    uid=1+Math.max(0,...state.parts.map(p=>p.id));
    state.selectedId=state.parts.length?state.parts[state.parts.length-1].id:null;
    $("projectName").value=state.name;
    $("fps").value=state.fps;
    $("duration").value=state.duration;
    $("scrub").max=state.duration;
    $("btnPlay").textContent="▶ প্লে";
    applyToggleUI();
    setZoom(state.zoom,false);
    syncPose(); renderAll(); syncSceneUI();
  }

  /* ---------------- presets ---------------- */

  function presetKid(){
    const parts=[];
    const body=makePart("body",{name:"শরীর",base:{x:360,y:335,rot:0,scale:1}});
    const head=makePart("head",{name:"মাথা",base:{x:360,y:165,rot:0,scale:1}});
    const hair=makePart("hair",{name:"চুল",base:{x:360,y:112,rot:0,scale:1}});
    const e1=makePart("eye",{name:"বাঁ চোখ",base:{x:330,y:150,rot:0,scale:1}});
    const e2=makePart("eye",{name:"ডান চোখ",base:{x:390,y:150,rot:0,scale:1}});
    const p1=makePart("pupil",{name:"বাঁ মনি",base:{x:330,y:152,rot:0,scale:1}});
    const p2=makePart("pupil",{name:"ডান মনি",base:{x:390,y:152,rot:0,scale:1}});
    const mouth=makePart("mouth",{name:"মুখ",base:{x:360,y:190,rot:0,scale:1}});
    const armL=makePart("arm",{name:"বাঁ হাত",base:{x:275,y:320,rot:35,scale:1}});
    const armR=makePart("arm",{name:"ডান হাত",base:{x:445,y:320,rot:-35,scale:1}});
    const legL=makePart("leg",{name:"বাঁ পা",base:{x:325,y:450,rot:80,scale:1}});
    const legR=makePart("leg",{name:"ডান পা",base:{x:395,y:450,rot:100,scale:1}});
    parts.push(body,head,hair,e1,e2,p1,p2,mouth,armL,armR,legL,legR);
    setKeys(p1,[[0,330,152,0,1],[.45,330,152,0,.1],[.55,330,152,0,1],[2.5,330,152,0,1]]);
    setKeys(p2,[[0,390,152,0,1],[.45,390,152,0,.1],[.55,390,152,0,1],[2.5,390,152,0,1]]);
    setKeys(armR,[[0,445,320,-35,1],[.5,455,290,-95,1],[1,445,320,-35,1],[1.5,455,290,-95,1],[2,445,320,-35,1]]);
    return {name:"Kids Character", duration:3, parts};
  }

  function presetCat(){
    const parts=[];
    const body=makePart("body",{name:"শরীর",shape:"ellipse",w:130,h:160,color:"#e08a3c",base:{x:360,y:350,rot:0,scale:1}});
    const head=makePart("head",{name:"মাথা",shape:"ellipse",w:130,h:110,color:"#f0a24b",base:{x:360,y:190,rot:0,scale:1}});
    const earL=makePart("ear",{name:"বাঁ কান",color:"#f0a24b",base:{x:315,y:120,rot:-25,scale:1}});
    const earR=makePart("ear",{name:"ডান কান",color:"#f0a24b",base:{x:405,y:120,rot:25,scale:1}});
    const e1=makePart("eye",{name:"বাঁ চোখ",w:28,h:32,base:{x:335,y:180,rot:0,scale:1}});
    const e2=makePart("eye",{name:"ডান চোখ",w:28,h:32,base:{x:385,y:180,rot:0,scale:1}});
    const p1=makePart("pupil",{name:"বাঁ মনি",w:9,h:16,base:{x:335,y:182,rot:0,scale:1}});
    const p2=makePart("pupil",{name:"ডান মনি",w:9,h:16,base:{x:385,y:182,rot:0,scale:1}});
    const mouth=makePart("mouth",{name:"মুখ",w:36,h:7,color:"#5a2c22",base:{x:360,y:215,rot:180,scale:1}});
    const tail=makePart("tail",{name:"লেজ",base:{x:455,y:370,rot:-55,scale:1}});
    const l1=makePart("leg",{name:"সামনের পা",w:70,h:16,base:{x:325,y:450,rot:90,scale:1}});
    const l2=makePart("leg",{name:"পেছনের পা",w:70,h:16,base:{x:395,y:450,rot:90,scale:1}});
    parts.push(body,head,earL,earR,e1,e2,p1,p2,mouth,tail,l1,l2);
    setKeys(tail,[[0,455,370,-55,1],[.6,470,340,-20,1],[1.2,455,370,-55,1],[1.8,470,340,-20,1],[2.4,455,370,-55,1]]);
    setKeys(e1,[[0,335,180,0,1],[1,335,180,0,.15],[1.15,335,180,0,1],[2.5,335,180,0,1]]);
    setKeys(e2,[[0,385,180,0,1],[1,385,180,0,.15],[1.15,385,180,0,1],[2.5,385,180,0,1]]);
    return {name:"Cat Character", duration:3, parts};
  }

  function presetRobot(){
    const parts=[];
    const body=makePart("body",{name:"শরীর",shape:"rect",w:150,h:160,color:"#7d8da6",outlineWidth:3,outline:"#313b49",base:{x:360,y:340,rot:0,scale:1}});
    const head=makePart("head",{name:"মাথা",shape:"roundRect",w:130,h:105,color:"#9fb0c6",outlineWidth:3,base:{x:360,y:175,rot:0,scale:1}});
    const ant=makePart("antenna",{name:"অ্যান্টেনা",w:60,h:9,base:{x:360,y:105,rot:90,scale:1}});
    const bulb=makePart("oval",{name:"বাল্ব",w:26,h:26,color:"#ffc857",base:{x:360,y:72,rot:0,scale:1}});
    const e1=makePart("eye",{name:"বাঁ চোখ",shape:"rect",w:34,h:22,color:"#4cc2ff",base:{x:330,y:170,rot:0,scale:1}});
    const e2=makePart("eye",{name:"ডান চোখ",shape:"rect",w:34,h:22,color:"#4cc2ff",base:{x:390,y:170,rot:0,scale:1}});
    const mouth=makePart("mouth",{name:"মুখ",shape:"line",w:56,h:8,color:"#222831",base:{x:360,y:205,rot:0,scale:1}});
    const armL=makePart("arm",{name:"বাঁ হাত",w:90,h:14,color:"#7d8da6",base:{x:255,y:330,rot:25,scale:1}});
    const armR=makePart("arm",{name:"ডান হাত",w:90,h:14,color:"#7d8da6",base:{x:465,y:330,rot:-25,scale:1}});
    const legL=makePart("leg",{name:"বাঁ পা",w:80,h:18,color:"#5a667a",base:{x:320,y:450,rot:90,scale:1}});
    const legR=makePart("leg",{name:"ডান পা",w:80,h:18,color:"#5a667a",base:{x:400,y:450,rot:90,scale:1}});
    parts.push(body,head,ant,bulb,e1,e2,mouth,armL,armR,legL,legR);
    setKeys(bulb,[[0,360,72,0,1],[.5,360,72,0,.4],[1,360,72,0,1],[1.5,360,72,0,.4],[2,360,72,0,1]]);
    setKeys(e1,[[0,330,170,0,1],[.7,330,170,0,.2],[.9,330,170,0,1],[2.5,330,170,0,1]]);
    setKeys(e2,[[0,390,170,0,1],[.7,390,170,0,.2],[.9,390,170,0,1],[2.5,390,170,0,1]]);
    setKeys(armR,[[0,465,330,-25,1],[.6,480,300,-80,1],[1.2,465,330,-25,1],[1.8,480,300,-80,1],[2.4,465,330,-25,1]]);
    return {name:"Robot Character", duration:3, parts};
  }

  const presets = { kid:presetKid, cat:presetCat, robot:presetRobot };

  const backgrounds = {
    studio:{label:"🎬 স্টুডিও",top:"#151b24",bottom:"#0d1117"},
    sunset:{label:"🌇 সানসেট",top:"#3a1c4a",bottom:"#d2643c"},
    night:{label:"🌙 রাত",top:"#0b1533",bottom:"#1d2b52"},
    park:{label:"🌳 পার্ক",top:"#7fc8f8",bottom:"#5aa469"}
  };
  const fxTypes = {
    none:{label:"🚫 None"}, rain:{label:"🌧 Rain"}, snow:{label:"❄ Snow"},
    fire:{label:"🔥 Fire"}, fog:{label:"🌫 Fog"}, speed:{label:"⚡ Speed lines"}
  };
  const propTypes = {
    sun:{label:"☀ সূর্য",color:"#ffc857"}, cloud:{label:"☁ মেঘ",color:"#e8eef6"},
    ball:{label:"⚽ বল",color:"#42d392"}, tree:{label:"🌳 গাছ",color:"#3f9c62"},
    house:{label:"🏠 বাড়ি",color:"#d97757"}
  };

  function interpKeys(keys,t,fallback,fields){
    if(!keys||!keys.length) return {...fallback};
    const ks=[...keys].sort((a,b)=>a.t-b.t);
    if(t<=ks[0].t) return pick(ks[0],fields);
    if(t>=ks[ks.length-1].t) return pick(ks[ks.length-1],fields);
    for(let i=0;i<ks.length-1;i++){
      const a=ks[i], b=ks[i+1];
      if(t>=a.t&&t<=b.t){
        const u=ease(b.t===a.t?0:(t-a.t)/(b.t-a.t),a.ease||"inout");
        const out={}; fields.forEach(f=>out[f]=a[f]+(b[f]-a[f])*u);
        return out;
      }
    }
    return pick(ks[ks.length-1],fields);
  }
  function pick(k,fields){ const o={}; fields.forEach(f=>o[f]=k[f]); return o; }

  function sceneAt(t){
    const camera=interpKeys(state.scene.cameraKeys,t,state.scene.camera,["x","y","zoom"]);
    const fx=interpKeys(state.scene.fxKeys,t,{intensity:state.scene.fxIntensity},["intensity"]);
    const bgs=[...state.scene.bgKeys].sort((a,b)=>a.t-b.t);
    let bg=state.scene.bg;
    bgs.forEach(k=>{ if(k.t<=t) bg=k.bg; });
    return {camera, fxIntensity:clamp(fx.intensity,0,1), bg};
  }

  /* ---------------- drawing ---------------- */

  function drawGrid(c){
    c.save();
    c.strokeStyle="#ffffff0c"; c.lineWidth=1;
    for(let x=0;x<=W;x+=GRID){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,H); c.stroke(); }
    for(let y=0;y<=H;y+=GRID){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); }
    c.strokeStyle="#ffffff1c";
    c.beginPath(); c.moveTo(W/2,0); c.lineTo(W/2,H); c.moveTo(0,H/2); c.lineTo(W,H/2); c.stroke();
    c.restore();
  }

  function shapePath(c,p){
    const w=p.w, h=p.h;
    if(p.shape==="ellipse"){ c.beginPath(); c.ellipse(0,0,w/2,h/2,0,0,Math.PI*2); }
    else if(p.shape==="rect"){ c.beginPath(); c.rect(-w/2,-h/2,w,h); }
    else if(p.shape==="roundRect"){
      c.beginPath();
      const r=Math.min(20,h/2,w/2);
      if(c.roundRect) c.roundRect(-w/2,-h/2,w,h,r); else c.rect(-w/2,-h/2,w,h);
    }
    else if(p.shape==="triangle"){ c.beginPath(); c.moveTo(0,-h/2); c.lineTo(w/2,h/2); c.lineTo(-w/2,h/2); c.closePath(); }
    else if(p.shape==="line"){ c.beginPath(); c.moveTo(-w/2,0); c.lineTo(w/2,0); }
    else if(p.shape==="arc"){ c.beginPath(); c.arc(0,-h/2,w/2,.15*Math.PI,.85*Math.PI); }
    else { c.beginPath(); c.ellipse(0,0,w/2,h/2,0,0,Math.PI*2); }
  }

  function drawPart(c,p,pose,opt){
    opt=opt||{};
    c.save();
    c.globalAlpha = opt.ghost ? .16 : (p.opacity==null?1:p.opacity);
    c.translate(pose.x,pose.y);
    c.rotate(pose.rot*Math.PI/180);
    c.scale((p.flipX?-1:1)*pose.scale,(p.flipY?-1:1)*pose.scale);
    c.lineCap="round"; c.lineJoin="round";

    const stroked = p.shape==="line" || p.shape==="arc";
    shapePath(c,p);
    if(stroked){
      c.strokeStyle=p.color;
      c.lineWidth=p.shape==="arc" ? Math.max(3,p.h) : p.h;
      c.stroke();
    } else {
      c.fillStyle=p.color; c.fill();
      if(p.outlineWidth>0 && p.outline){ c.strokeStyle=p.outline; c.lineWidth=p.outlineWidth; c.stroke(); }
    }

    if(opt.selected && !opt.ghost && !opt.export){
      c.setLineDash([5,4]); c.strokeStyle="#4cc2ff"; c.lineWidth=2;
      c.strokeRect(-p.w/2-6,-p.h/2-6,p.w+12,p.h+12);
      c.setLineDash([]);
      c.fillStyle="#4cc2ff"; c.fillRect(-3,-3,6,6);
    }
    c.restore();
  }

  function drawOnion(c,t){
    const times=[...new Set(state.parts.flatMap(p=>p.keys.map(k=>k.t)))].sort((a,b)=>a-b);
    const prev=[...times].reverse().find(x=>x<t);
    const next=times.find(x=>x>t);
    [prev,next].forEach(ot=>{
      if(ot==null) return;
      state.parts.filter(p=>p.visible).sort((a,b)=>a.z-b.z).forEach(p=>drawPart(c,p,poseAt(p,ot),{ghost:true}));
    });
  }

  function drawBackground(c,t,bg){
    const def=backgrounds[bg]||backgrounds.studio;
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,def.top); g.addColorStop(1,def.bottom);
    c.fillStyle=g; c.fillRect(0,0,W,H);
    if(bg==="night"){
      c.fillStyle="#ffffffcc";
      for(let i=0;i<34;i++){
        const x=(i*137)%W, y=(i*71)%(H*.75);
        const r=(i%3===0)?1.6:1;
        c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
      }
      c.fillStyle="#f4f1d0"; c.beginPath(); c.arc(620,90,34,0,Math.PI*2); c.fill();
      c.fillStyle=def.top; c.beginPath(); c.arc(606,80,32,0,Math.PI*2); c.fill();
    } else if(bg==="sunset"){
      c.fillStyle="#ffd27a"; c.beginPath(); c.arc(560,150,58,0,Math.PI*2); c.fill();
      c.fillStyle="#ffffff18";
      for(let i=0;i<4;i++) c.fillRect(0,300+i*38,W,10);
    } else if(bg==="park"){
      c.fillStyle="#3f8f57"; c.fillRect(0,H-70,W,70);
      c.fillStyle="#ffffff12";
      for(let i=0;i<12;i++){
        const x=(i*97)%W;
        c.beginPath(); c.ellipse(x,H-70,48,14,0,0,Math.PI*2); c.fill();
      }
    }
  }

  function drawProps(c,t){
    state.scene.props.forEach(p=>{
      c.save(); c.translate(p.x,p.y); c.scale(p.s,p.s);
      if(p.type==="sun"){
        c.fillStyle="#ffc857"; c.beginPath(); c.arc(0,0,32,0,Math.PI*2); c.fill();
        c.strokeStyle="#ffc857"; c.lineWidth=4;
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4+t*.08;
          c.beginPath(); c.moveTo(Math.cos(a)*42,Math.sin(a)*42);
          c.lineTo(Math.cos(a)*58,Math.sin(a)*58); c.stroke();
        }
      } else if(p.type==="cloud"){
        c.fillStyle=p.color;
        [[-30,5,26],[0,-10,34],[32,4,24],[0,12,38]].forEach(v=>{
          c.beginPath(); c.arc(v[0],v[1],v[2],0,Math.PI*2); c.fill();
        });
      } else if(p.type==="ball"){
        c.fillStyle=p.color; c.beginPath(); c.arc(0,0,26,0,Math.PI*2); c.fill();
        c.strokeStyle="#0d1117aa"; c.lineWidth=2;
        c.beginPath(); c.moveTo(-24,-10); c.lineTo(24,10); c.moveTo(-10,-24); c.lineTo(10,24); c.stroke();
      } else if(p.type==="tree"){
        c.fillStyle="#6b4a2f"; c.fillRect(-8,0,16,52);
        c.fillStyle=p.color;
        c.beginPath(); c.arc(0,-24,38,0,Math.PI*2); c.fill();
      } else if(p.type==="house"){
        c.fillStyle=p.color; c.fillRect(-34,-10,68,60);
        c.fillStyle="#8a3d3d";
        c.beginPath(); c.moveTo(-42,-10); c.lineTo(0,-48); c.lineTo(42,-10); c.closePath(); c.fill();
        c.fillStyle="#2c3e50"; c.fillRect(-9,16,18,34);
      }
      c.restore();
    });
  }

  function drawFX(c,t,intensity){
    const type=state.scene.fx;
    if(type==="none"||intensity<=0) return;
    c.save();
    if(type==="rain"){
      c.strokeStyle="#bfe6ff"; c.lineWidth=1.6; c.globalAlpha=clamp(intensity,0,1);
      for(let i=0;i<Math.round(90*intensity);i++){
        const x=(i*83+t*260*(.6+intensity))%W;
        const y=(i*47+t*520)%(H+80)-40;
        c.beginPath(); c.moveTo(x,y); c.lineTo(x-9,y+22); c.stroke();
      }
    } else if(type==="snow"){
      c.fillStyle="#ffffff"; c.globalAlpha=clamp(intensity,0,1);
      for(let i=0;i<Math.round(70*intensity);i++){
        const x=(i*111+Math.sin(t+i)*30)%W;
        const y=(i*53+t*60)%(H+20)-10;
        c.beginPath(); c.arc(x,y,1.5+(i%3),0,Math.PI*2); c.fill();
      }
    } else if(type==="fire"){
      for(let i=0;i<Math.round(26*intensity);i++){
        const x=(i*67)%W;
        const h=30+((i*17)%(50))*intensity+Math.sin(t*6+i)*8;
        const g=c.createLinearGradient(0,H,0,H-h);
        g.addColorStop(0,"#ff6b35aa"); g.addColorStop(1,"#ffd16600");
        c.fillStyle=g; c.beginPath(); c.moveTo(x-8,H); c.quadraticCurveTo(x,H-h,x+8,H); c.fill();
      }
    } else if(type==="fog"){
      c.fillStyle="#dfe8f0"; c.globalAlpha=.12*intensity;
      for(let i=0;i<5;i++){
        const x=((i*180+t*18)%(W+240))-120;
        c.beginPath(); c.ellipse(x,H*.55+i*22,150,34,0,0,Math.PI*2); c.fill();
      }
    } else if(type==="speed"){
      c.strokeStyle="#ffffff"; c.globalAlpha=.28*intensity; c.lineWidth=3;
      for(let i=0;i<18;i++){
        const y=(i*31)%(H);
        const x=((t*600+i*97)%(W+300))-150;
        c.beginPath(); c.moveTo(x,y); c.lineTo(x+110,y); c.stroke();
      }
    }
    c.restore();
  }

  function drawPost(c){
    if(state.scene.grade!=="none"){
      c.save();
      if(state.scene.grade==="warm"){ c.globalCompositeOperation="soft-light"; c.fillStyle="#ff9d4d"; }
      else if(state.scene.grade==="cool"){ c.globalCompositeOperation="soft-light"; c.fillStyle="#4cc2ff"; }
      else { c.globalCompositeOperation="saturation"; c.fillStyle="#808080"; }
      c.globalAlpha=.35; c.fillRect(0,0,W,H); c.restore();
    }
    if(state.scene.vignette){
      const g=c.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.78);
      g.addColorStop(0,"#00000000"); g.addColorStop(1,"#000000aa");
      c.fillStyle=g; c.fillRect(0,0,W,H);
    }
  }

  function rigPoints(p,q){
    const limb=p.type==="arm"||p.type==="leg"||p.type==="tail"||p.type==="antenna";
    const rightSide = p._rigSide == null ? (p.base.x>=W/2) : p._rigSide;
    const px = limb ? (rightSide?-p.w/2:p.w/2) : 0;
    const py = limb ? 0 : -p.h/2;
    const hx = limb ? -px : 0;
    const hy = limb ? 0 : p.h/2;
    const world=(lx,ly)=>{
      const a=q.rot*Math.PI/180, sx=(p.flipX?-1:1)*q.scale, sy=(p.flipY?-1:1)*q.scale;
      return { x:q.x+(lx*sx)*Math.cos(a)-(ly*sy)*Math.sin(a),
               y:q.y+(lx*sx)*Math.sin(a)+(ly*sy)*Math.cos(a) };
    };
    return {pivot:world(px,py), handle:world(hx,hy)};
  }

  function drawRig(c,p,q){
    const r=rigPoints(p,q);
    c.save();
    c.strokeStyle="#4cc2ff"; c.lineWidth=2; c.setLineDash([4,4]);
    c.beginPath(); c.moveTo(r.pivot.x,r.pivot.y); c.lineTo(r.handle.x,r.handle.y); c.stroke();
    c.setLineDash([]);
    c.fillStyle="#4cc2ff"; c.beginPath(); c.arc(r.pivot.x,r.pivot.y,5,0,Math.PI*2); c.fill();
    c.fillStyle="#ffc857"; c.strokeStyle="#0d1117"; c.lineWidth=2;
    c.beginPath(); c.arc(r.handle.x,r.handle.y,9,0,Math.PI*2); c.fill(); c.stroke();
    c.restore();
  }

  function drawScene(c,t,opt){
    opt=opt||{};
    const scale=opt.scale||1;
    const scene=sceneAt(t);
    c.save();
    c.scale(scale,scale);
    c.clearRect(0,0,W,H);
    if(opt.bg===false) c.fillStyle="#0d1117";
    else drawBackground(c,t,scene.bg);
    c.save();
    c.translate(W/2-scene.camera.x,H/2-scene.camera.y);
    c.scale(scene.camera.zoom,scene.camera.zoom);
    c.translate(-W/2,-H/2);
    if(opt.grid!==false && state.showGrid && !state.exporting) drawGrid(c);
    if(opt.onion!==false && state.onion && !state.exporting) drawOnion(c,t);
    drawProps(c,t);
    state.parts.filter(p=>p.visible).sort((a,b)=>a.z-b.z).forEach(p=>{
      drawPart(c,p,poseAt(p,t),{
        selected: opt.selection!==false && p.id===state.selectedId,
        export: !!opt.export
      });
    });
    if(state.tool==="rig" && !opt.export && !easyMode){
      const p=selected(); if(p) drawRig(c,p,p.current);
    }
    c.restore();
    drawFX(c,t,scene.fxIntensity);
    drawPost(c);
    c.restore();
  }

  /* ---------------- canvas interaction ---------------- */

  function toCanvas(e){
    const r=canvas.getBoundingClientRect();
    return { x:(e.clientX-r.left)*W/r.width, y:(e.clientY-r.top)*H/r.height };
  }

  function toWorld(m){
    const cam=sceneAt(state.time).camera;
    return {
      x:(m.x-(W/2-cam.x))/cam.zoom+W/2,
      y:(m.y-(H/2-cam.y))/cam.zoom+H/2
    };
  }

  function hit(m){
    const w=toWorld(m);
    const sorted=[...state.parts].filter(p=>p.visible&&!p.locked).sort((a,b)=>b.z-a.z);
    for(const p of sorted){
      const q=p.current, a=-q.rot*Math.PI/180;
      const dx=w.x-q.x, dy=w.y-q.y;
      const lx=dx*Math.cos(a)-dy*Math.sin(a);
      const ly=dx*Math.sin(a)+dy*Math.cos(a);
      if(Math.abs(lx)<=p.w*q.scale/2+6 && Math.abs(ly)<=p.h*q.scale/2+6) return p;
    }
    return null;
  }

  function hitProp(m){
    const w=toWorld(m);
    const list=[...state.scene.props].reverse();
    return list.find(p=>Math.abs(w.x-p.x)<=34*p.s && Math.abs(w.y-p.y)<=34*p.s)||null;
  }

  function setKeyAtTime(p,t){
    const k={ t:+t.toFixed(3), x:p.base.x, y:p.base.y, rot:p.base.rot, scale:p.base.scale, ease:$("newEase").value||"linear" };
    const i=p.keys.findIndex(x=>Math.abs(x.t-k.t)<0.02);
    if(i>=0) p.keys[i]=k; else p.keys.push(k);
    p.keys.sort((a,b)=>a.t-b.t);
  }

  function bindCanvas(){
    canvas.addEventListener("pointerdown",e=>{
      const raw=toCanvas(e), w=toWorld(raw);
      beginEdit();
      if(state.tool==="props"){
        const prop=hitProp(raw);
        if(prop){
          draggingProp={ id:prop.id, dx:w.x-prop.x, dy:w.y-prop.y };
          canvas.setPointerCapture(e.pointerId);
        }
        renderPropList(); setStatus(prop?"Dragging prop":"Props tool");
        return;
      }
      const p=hit(raw);
      if(state.tool==="rig" && p){
        const r=rigPoints(p,p.current);
        if(Math.hypot(w.x-r.handle.x,w.y-r.handle.y)<18){
          draggingRig={ id:p.id, cx:r.pivot.x, cy:r.pivot.y,
            start:Math.atan2(w.y-r.pivot.y,w.x-r.pivot.x)*180/Math.PI,
            rot:p.base.rot };
        }
      }
      if(p){
        state.selectedId=p.id;
        dragging={ id:p.id, dx:w.x-p.current.x, dy:w.y-p.current.y };
        canvas.setPointerCapture(e.pointerId);
      } else {
        state.selectedId=null;
      }
      renderPartList(); syncInspector(); renderTracks(); updateStatus();
    });
    canvas.addEventListener("pointermove",e=>{
      const w=toWorld(toCanvas(e));
      if(draggingProp){
        const prop=state.scene.props.find(p=>p.id===draggingProp.id);
        if(prop){ prop.x=+(w.x-draggingProp.dx).toFixed(1); prop.y=+(w.y-draggingProp.dy).toFixed(1); markDirty(); }
        return;
      }
      if(draggingRig){
        const p=getPart(draggingRig.id); if(!p) return;
        const a=Math.atan2(w.y-draggingRig.cy,w.x-draggingRig.cx)*180/Math.PI;
        let rot=draggingRig.rot+(a-draggingRig.start);
        if(rot>180) rot-=360; if(rot<-180) rot+=360;
        p.base.rot=+rot.toFixed(1); p.current.rot=p.base.rot;
        if(state.autoKey) setKeyAtTime(p,state.time);
        else {
          const i=p.keys.findIndex(k=>Math.abs(k.t-state.time)<.02);
          if(i>=0) p.keys[i].rot=p.base.rot;
        }
        syncInspector(); renderTracks(); markDirty();
        return;
      }
      if(!dragging) return;
      const p=getPart(dragging.id); if(!p) return;
      let x=w.x-dragging.dx, y=w.y-dragging.dy;
      if(state.snap){ x=Math.round(x/(GRID/2))*(GRID/2); y=Math.round(y/(GRID/2))*(GRID/2); }
      p.base.x=+x.toFixed(1); p.base.y=+y.toFixed(1);
      p.current.x=p.base.x; p.current.y=p.base.y;
      if(state.autoKey) setKeyAtTime(p,state.time);
      else {
        const i=p.keys.findIndex(k=>Math.abs(k.t-state.time)<0.02);
        if(i>=0){ p.keys[i].x=p.base.x; p.keys[i].y=p.base.y; }
      }
      syncInspector(); markDirty();
    });
    const end=()=>{
      if(draggingProp){ draggingProp=null; endEdit(); renderPropList(); }
      else if(draggingRig){ draggingRig=null; endEdit(); }
      else if(dragging){ dragging=null; endEdit(); renderTracks(); }
      else editSnapshot=null;
    };
    canvas.addEventListener("pointerup",end);
    canvas.addEventListener("pointercancel",end);
  }

  /* ---------------- UI ---------------- */

  function loadPresetDef(def){
    pushHistory();
    state.name=def.name; state.fps=12; state.duration=def.duration; state.time=0;
    state.parts=def.parts; state.selectedId=state.parts[0]?state.parts[0].id:null;
    $("projectName").value=state.name;
    $("fps").value=state.fps; $("duration").value=state.duration; $("scrub").max=state.duration;
    syncPose(); renderAll(); refreshEasy(); setStatus("Loaded preset: "+def.name);
  }

  function buildLibrary(){
    const tg=$("templateGrid"); tg.innerHTML="";
    Object.keys(templates).forEach(type=>{
      const b=document.createElement("button");
      b.textContent="＋ "+templates[type].label;
      b.onclick=()=>{
        pushHistory();
        const p=makePart(type,{base:{x:360,y:270,rot:0,scale:1}});
        state.parts.push(p); state.selectedId=p.id;
        syncPose(); renderAll(); setStatus("Added: "+p.name);
      };
      tg.appendChild(b);
    });
    const pg=$("presetGrid"); pg.innerHTML="";
    Object.keys(presets).forEach(key=>{
      const def=presets[key]();
      const card=document.createElement("div"); card.className="preset-card";
      card.innerHTML="<b>"+esc(def.name)+"</b><span>"+def.parts.length+" parts · "+def.duration+"s · blink/wave</span>";
      card.onclick=()=>loadPresetDef(def);
      pg.appendChild(card);
    });
  }

  function renderPartList(){
    const box=$("partList"); box.innerHTML="";
    $("partCount").textContent=state.parts.length;
    if(!state.parts.length){ box.innerHTML='<div class="empty">এখনো কোনো অংশ নেই।</div>'; return; }
    [...state.parts].sort((a,b)=>b.z-a.z).forEach(p=>{
      const d=document.createElement("div");
      d.className="part-item"+(p.id===state.selectedId?" sel":"")+(p.locked?" locked":"");
      d.innerHTML='<span class="swatch" style="background:'+p.color+'"></span>'+
        '<span class="part-name">'+esc(p.name)+'</span>'+
        '<button class="mini" data-a="up" title="লক টগল">'+(p.locked?"🔒":"🔓")+'</button>'+
        '<button class="mini" data-a="del" title="মুছুন">✕</button>';
      d.onclick=e=>{
        const a=e.target.dataset.a;
        if(a==="del"){ state.selectedId=p.id; deleteSelected(); return; }
        if(a==="up"){ pushHistory(); p.locked=!p.locked; renderPartList(); syncInspector(); return; }
        state.selectedId=p.id; renderPartList(); syncInspector(); renderTracks(); updateStatus();
      };
      box.appendChild(d);
    });
  }

  function syncInspector(){
    const p=selected();
    const has=!!p;
    $("noSelection").style.display=has?"none":"block";
    $("transformBox").style.display=has?"block":"none";
    $("styleBox").style.display=has?"block":"none";
    $("styleEmpty").style.display=has?"none":"block";
    $("keysBox").style.display=has?"block":"none";
    $("keysEmpty").style.display=has?"none":"block";
    if(!has){ updateStatus(); return; }

    const q=p.current;
    $("pName").value=p.name;
    document.querySelectorAll("[data-prop]").forEach(el=>{
      const k=el.dataset.prop;
      if(document.activeElement!==el) el.value=q[k];
    });
    document.querySelectorAll("[data-num]").forEach(el=>{
      const k=el.dataset.num;
      if(document.activeElement!==el) el.value=+q[k].toFixed(2);
    });
    $("pShape").value=p.shape;
    $("pColor").value=p.color;
    $("pOutline").value=p.outline||"#0d1117";
    $("pOutlineWidth").value=p.outlineWidth||0;
    $("pW").value=p.w; $("pH").value=p.h;
    $("pOpacityRange").value=p.opacity; $("pOpacity").value=p.opacity;
    $("pVisible").checked=p.visible;
    $("pLock").checked=p.locked;
    renderKeyList();
    updateStatus();
  }

  function renderKeyList(){
    const box=$("keyList"); box.innerHTML="";
    const p=selected(); if(!p) return;
    if(!p.keys.length){ box.innerHTML='<div class="empty">কীফ্রেম নেই। “＋ কীফ্রেম” চাপুন।</div>'; return; }
    [...p.keys].sort((a,b)=>a.t-b.t).forEach((k,idx)=>{
      const d=document.createElement("div"); d.className="key-item";
      const t=document.createElement("span"); t.className="t"; t.textContent=k.t.toFixed(2)+"s";
      const sel=document.createElement("select");
      ["linear","in","out","inout"].forEach(e=>{
        const o=document.createElement("option"); o.value=e;
        o.textContent=({linear:"Linear",in:"Ease in",out:"Ease out",inout:"Ease in-out"})[e];
        if(k.ease===e) o.selected=true;
        sel.appendChild(o);
      });
      sel.onchange=()=>{ pushHistory(); k.ease=sel.value; renderKeyList(); markDirty(); };
      const del=document.createElement("button"); del.className="mini danger"; del.textContent="✕";
      del.onclick=()=>{ pushHistory(); p.keys=p.keys.filter(x=>x!==k); syncPose(); renderKeyList(); renderTracks(); markDirty(); };
      const jump=document.createElement("button"); jump.className="mini"; jump.textContent="→";
      jump.onclick=()=>{ state.time=k.t; state.playing=false; $("btnPlay").textContent="▶ প্লে"; syncPose(); updateTimeUI(); syncInspector(); };
      d.append(t,sel,jump,del); box.appendChild(d);
    });
  }

  function renderRuler(){
    const r=$("ruler"); r.innerHTML="";
    const steps=6;
    for(let i=0;i<=steps;i++){
      const s=document.createElement("span");
      s.style.left=(i/steps*100)+"%";
      s.textContent=(state.duration*i/steps).toFixed(1)+"s";
      r.appendChild(s);
    }
  }

  function renderTracks(){
    const box=$("tracks"); box.innerHTML="";
    box.style.setProperty("--p",state.duration?state.time/state.duration:0);
    if(!state.parts.length){ box.innerHTML='<div class="empty" style="margin-left:92px">অংশ যোগ করলে কীফ্রেম দেখা যাবে।</div>'; }
    [...state.parts].sort((a,b)=>b.z-a.z).forEach(p=>{
      const row=document.createElement("div"); row.className="track";
      const lab=document.createElement("div"); lab.className="track-label";
      lab.textContent=(p.locked?"🔒 ":"")+p.name; lab.title=p.name;
      lab.onclick=e=>{ e.stopPropagation(); state.selectedId=p.id; renderPartList(); syncInspector(); renderTracks(); };
      const line=document.createElement("div"); line.className="track-line";
      line.onclick=e=>{
        const r=line.getBoundingClientRect();
        state.time=clamp((e.clientX-r.left)/r.width*state.duration,0,state.duration);
        state.playing=false; $("btnPlay").textContent="▶ প্লে";
        syncPose(); updateTimeUI(); syncInspector();
      };
      [...p.keys].sort((a,b)=>a.t-b.t).forEach(k=>{
        const dot=document.createElement("div");
        dot.className="kf"; dot.style.left=(state.duration?k.t/state.duration*100:0)+"%";
        dot.style.background=p.color; dot.title=p.name+" @ "+k.t.toFixed(2)+"s";
        dot.addEventListener("pointerdown",ev=>{
          ev.stopPropagation(); ev.preventDefault();
          beginEdit(); state.selectedId=p.id;
          dragKf={ key:k, line:line, id:p.id };
          dot.setPointerCapture(ev.pointerId);
          renderPartList(); syncInspector();
        });
        dot.addEventListener("pointermove",ev=>{
          if(!dragKf||dragKf.key!==k) return;
          const r=line.getBoundingClientRect();
          k.t=+clamp((ev.clientX-r.left)/r.width*state.duration,0,state.duration).toFixed(2);
          dot.style.left=(k.t/state.duration*100)+"%";
          state.time=k.t; syncPose(); updateTimeUI(); syncInspector();
        });
        dot.addEventListener("pointerup",()=>{
          if(dragKf&&dragKf.key===k){
            p.keys.sort((a,b)=>a.t-b.t); dragKf=null; endEdit(); renderTracks();
          }
        });
        line.appendChild(dot);
      });
      row.append(lab,line); box.appendChild(row);
    });

    function systemRow(label,keys,color,cls){
      const row=document.createElement("div"); row.className="track "+(cls||"system");
      const lab=document.createElement("div"); lab.className="track-label"; lab.textContent=label;
      const line=document.createElement("div"); line.className="track-line";
      line.onclick=e=>{
        const r=line.getBoundingClientRect();
        state.time=clamp((e.clientX-r.left)/r.width*state.duration,0,state.duration);
        state.playing=false; $("btnPlay").textContent="▶ প্লে";
        syncPose(); updateTimeUI(); syncInspector();
      };
      [...keys].sort((a,b)=>a.t-b.t).forEach(k=>{
        const dot=document.createElement("div");
        dot.className=cls==="audio"?"track-cue":"kf";
        dot.style.left=(state.duration?k.t/state.duration*100:0)+"%";
        dot.style.background=color;
        dot.title=label+" @ "+k.t.toFixed(2)+"s";
        dot.addEventListener("pointerdown",ev=>{
          ev.stopPropagation(); ev.preventDefault(); beginEdit();
          dragKf={ key:k, line:line, system:true };
          dot.setPointerCapture(ev.pointerId);
        });
        dot.addEventListener("pointermove",ev=>{
          if(!dragKf||dragKf.key!==k||!dragKf.system) return;
          const r=line.getBoundingClientRect();
          k.t=+clamp((ev.clientX-r.left)/r.width*state.duration,0,state.duration).toFixed(2);
          dot.style.left=(k.t/state.duration*100)+"%";
          state.time=k.t; syncPose(); updateTimeUI();
        });
        dot.addEventListener("pointerup",()=>{
          if(dragKf&&dragKf.key===k&&dragKf.system){
            keys.sort((a,b)=>a.t-b.t); dragKf=null; endEdit(); renderTracks();
          }
        });
        line.appendChild(dot);
      });
      row.append(lab,line); box.appendChild(row);
    }
    systemRow("🎥 ক্যামেরা",state.scene.cameraKeys,"#4cc2ff","system");
    systemRow("✨ FX",state.scene.fxKeys,"#ff5c8a","system");
    systemRow("🏞 ব্যাকগ্রাউন্ড",state.scene.bgKeys,"#42d392","system");
    systemRow("🎵 অডিও",state.scene.audioCues,"#ffc857","audio");

    const ph=document.createElement("div"); ph.className="playhead"; box.appendChild(ph);
  }

  function updateTimeUI(){
    $("scrub").value=state.time;
    $("timeLabel").textContent=state.time.toFixed(2)+" / "+state.duration.toFixed(2)+"s";
    $("statusTime").textContent=state.time.toFixed(2)+"s";
    $("tracks").style.setProperty("--p",state.duration?state.time/state.duration:0);
  }

  function updateStatus(){
    const p=selected();
    $("statusSel").innerHTML=p?esc(p.name):"—";
    $("statusZoom").textContent=Math.round(state.zoom*100)+"%";
  }

  function applyToggleUI(){
    $("btnGrid").classList.toggle("active",state.showGrid);
    $("btnOnion").classList.toggle("active",state.onion);
    $("btnSnap").classList.toggle("active",state.snap);
    $("btnLoop").classList.toggle("active",state.loop);
    $("btnAutoKey").classList.toggle("active",state.autoKey);
  }

  function setZoom(z,record){
    state.zoom=clamp(z,.4,2.5);
    canvas.style.width=(W*state.zoom)+"px";
    canvas.style.height=(H*state.zoom)+"px";
    $("zoomLabel").textContent=Math.round(state.zoom*100)+"%";
    updateStatus();
    if(record!==false) markDirty();
  }

  function fitZoom(){
    const box=$("canvasScroll");
    const z=Math.min((box.clientWidth-36)/W,(box.clientHeight-36)/H,1.4);
    setZoom(clamp(z,.4,1.4));
  }

  function renderAll(){
    renderPartList(); renderKeyList(); renderTracks(); renderRuler();
    syncInspector(); updateTimeUI(); applyToggleUI(); updateHistoryButtons();
    syncSceneUI(); syncPose();
  }

  /* ---------------- actions ---------------- */

  function addKeyframe(){
    const p=selected(); if(!p) return;
    pushHistory();
    setKeyAtTime(p,state.time);
    syncPose(); renderKeyList(); renderTracks(); setStatus("Keyframe @ "+state.time.toFixed(2)+"s");
  }

  function deleteKeyframe(){
    const p=selected(); if(!p) return;
    pushHistory();
    p.keys=p.keys.filter(k=>Math.abs(k.t-state.time)>=.02);
    syncPose(); renderKeyList(); renderTracks();
  }

  function deleteSelected(){
    const p=selected(); if(!p) return;
    pushHistory();
    state.parts=state.parts.filter(x=>x.id!==p.id);
    state.selectedId=state.parts.length?state.parts[state.parts.length-1].id:null;
    syncPose(); renderAll();
  }

  function duplicateSelected(){
    const p=selected(); if(!p) return;
    pushHistory();
    const q=clone(p); q.id=uid++; q.name=p.name+" copy"; q.z=state.parts.length;
    q.base={...p.base,x:p.base.x+18,y:p.base.y+18};
    state.parts.push(q); state.selectedId=q.id;
    syncPose(); renderAll();
  }

  function moveLayer(dir){
    const p=selected(); if(!p) return;
    const i=state.parts.findIndex(x=>x.id===p.id), j=i+dir;
    if(j<0||j>=state.parts.length) return;
    pushHistory();
    const tmp=state.parts[i]; state.parts[i]=state.parts[j]; state.parts[j]=tmp;
    state.parts.forEach((x,k)=>x.z=k);
    renderPartList(); renderTracks();
  }

  function togglePlay(){
    state.playing=!state.playing;
    $("btnPlay").textContent=state.playing?"⏸ পজ":"▶ প্লে";
    if(audioEl){
      if(state.playing){
        audioEl.currentTime=Math.min(state.time,audioEl.duration||state.time);
        audioEl.play().catch(()=>{});
      } else audioEl.pause();
    }
    if(state.playing) syncSceneUI();
  }

  function applyProp(k,v){
    const p=selected(); if(!p||p.locked||!isFinite(v)) return;
    p.base[k]=v; p.current[k]=v;
    if(state.autoKey) setKeyAtTime(p,state.time);
    else {
      const i=p.keys.findIndex(x=>Math.abs(x.t-state.time)<.02);
      if(i>=0){ p.keys[i][k]=v; }
    }
    syncInspector(); renderTracks(); markDirty();
  }

  function download(blob,name){
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  }

  function exportScaleVal(){ return clamp(parseInt($("exportScale").value)||1,1,2); }

  function cleanFrame(t){
    const s=exportScaleVal();
    const off=document.createElement("canvas"); off.width=W*s; off.height=H*s;
    drawScene(off.getContext("2d"),t,{grid:false,onion:false,selection:false,export:true,scale:s});
    return off;
  }

  function exportPNG(){
    cleanFrame(state.time).toBlob(b=>{ if(b) download(b,"frame_"+state.time.toFixed(2)+".png"); });
    setStatus("PNG frame exported");
  }

  function exportSheet(){
    const n=Math.max(2,Math.round(state.duration*state.fps)+1);
    let s=exportScaleVal();
    if(n>12) s=1;
    const colCount=Math.max(1,Math.min(n,Math.floor(8192/(W*s))));
    const rows=Math.ceil(n/colCount);
    const off=document.createElement("canvas"); off.width=colCount*W*s; off.height=rows*H*s;
    const oc=off.getContext("2d");
    for(let i=0;i<n;i++){
      const t=Math.min(state.duration,i/state.fps);
      oc.save(); oc.translate((i%colCount)*W*s,Math.floor(i/colCount)*H*s);
      drawScene(oc,t,{grid:false,onion:false,selection:false,export:true,scale:s});
      oc.restore();
    }
    off.toBlob(b=>{ if(b) download(b,"spritesheet.png"); });
    setStatus("Spritesheet exported ("+n+" frames)");
  }

  function exportJSON(){ download(new Blob([JSON.stringify(projectData(),null,2)],{type:"application/json"}),state.name.replace(/\s+/g,"_")+".json"); }

  function importJSON(file){
    const r=new FileReader();
    r.onload=()=>{
      try{ pushHistory(); loadData(JSON.parse(r.result)); setStatus("Project imported"); }
      catch(e){ alert("ইম্পোর্ট ব্যর্থ: "+e.message); }
    };
    r.readAsText(file);
  }

  function saveLocal(){ saveNow(); alert("স্থানীয়ভাবে সেভ হয়েছে।"); }

  function loadLocal(){
    const s=localStorage.getItem(STORE);
    if(!s){ alert("কোনো সেভ পাওয়া যায়নি।"); return; }
    try{ pushHistory(); loadData(JSON.parse(s)); setStatus("Saved project loaded"); }
    catch(e){ alert("লোড করা যায়নি: "+e.message); }
  }

  function newProject(){
    pushHistory();
    state.parts=[]; state.selectedId=null; state.time=0; state.playing=false;
    state.name="Untitled Puppet"; state.duration=3; state.fps=12;
    state.scene={ bg:"studio", props:[], fx:"none", fxIntensity:.6, vignette:false, grade:"none",
      camera:{x:0,y:0,zoom:1}, cameraKeys:[], fxKeys:[], bgKeys:[], audioName:"", audioCues:[] };
    if(audioEl){ audioEl.pause(); audioEl.src=""; audioEl=null; audioDest=null; }
    $("projectName").value=state.name; $("fps").value=12; $("duration").value=3; $("scrub").max=3;
    syncPose(); renderAll(); setStatus("New project");
  }

  function startRecording(){
    if(!canvas.captureStream||!window.MediaRecorder){ alert("এই ব্রাউজারে MediaRecorder নেই।"); return; }
    try{
      chunks=[];
      renderScale=exportScaleVal();
      canvas.width=W*renderScale; canvas.height=H*renderScale;
      const stream=canvas.captureStream(state.fps);
      if(audioDest&&audioEl){
        stream.addTrack(audioDest.stream.getAudioTracks()[0]);
        audioEl.currentTime=0; audioEl.play().catch(()=>{});
      }
      const mime=MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")?"video/webm;codecs=vp9,opus":
                 MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":"video/webm";
      recorder=new MediaRecorder(stream,{mimeType:mime});
      recorder.ondataavailable=e=>{ if(e.data&&e.data.size) chunks.push(e.data); };
      recorder.onstop=()=>{
        download(new Blob(chunks,{type:"video/webm"}),"chromatoons_"+(renderScale>1?"1440p":"720p")+".webm");
        recording=false; state.exporting=false;
        canvas.width=W; canvas.height=H; renderScale=1;
        if(audioEl) audioEl.pause();
        $("btnRecord").textContent="● Record";
        applyToggleUI(); setStatus("WebM downloaded");
      };
      recorder.start();
      recording=true; state.exporting=true;
      state.loop=false; $("btnLoop").classList.remove("active");
      state.time=0; state.playing=true; $("btnPlay").textContent="⏸ পজ";
      $("btnRecord").textContent="■ Stop";
      setStatus("Recording "+(renderScale>1?"1440p":"720p")+"…");
    }catch(e){
      canvas.width=W; canvas.height=H; renderScale=1;
      alert("রেকর্ডিং শুরু করা যায়নি: "+e.message);
    }
  }

  function stopRecording(){
    state.playing=false; $("btnPlay").textContent="▶ প্লে";
    if(recorder&&recorder.state!=="inactive") recorder.stop();
    else {
      recording=false; state.exporting=false;
      canvas.width=W; canvas.height=H; renderScale=1;
      if(audioEl) audioEl.pause();
      $("btnRecord").textContent="● Record";
    }
  }

  /* ---------------- scene / rig / camera / fx / audio ---------------- */

  const toolTabMap={ select:"templates", rig:"templates", props:"scene", scene:"scene", fx:"fx", camera:"camera", audio:"audio" };

  function setTool(tool){
    state.tool=tool;
    document.querySelectorAll(".tool-rail .tool").forEach(b=>b.classList.toggle("active",b.dataset.tool===tool));
    const tab=toolTabMap[tool];
    if(tab){
      const btn=document.querySelector('.tabs[data-group="library"] button[data-tab="'+tab+'"]');
      if(btn) btn.click();
    }
    syncSceneUI(); setStatus("Tool: "+tool);
  }

  function addProp(type){
    pushHistory();
    const def=propTypes[type]||propTypes.ball;
    const p={ id:uid++, type, x:360+(state.scene.props.length%3-1)*90, y:250, s:1, color:def.color };
    state.scene.props.push(p);
    renderPropList(); markDirty(); setStatus("Added prop: "+def.label);
  }

  function renderPropList(){
    const box=$("propList"); if(!box) return;
    box.innerHTML=""; $("propCount").textContent=state.scene.props.length;
    if(!state.scene.props.length){ box.innerHTML='<div class="empty">এখনো প্রপ নেই।</div>'; return; }
    state.scene.props.forEach(p=>{
      const d=document.createElement("div"); d.className="prop-item";
      const s=document.createElement("span"); s.textContent=(propTypes[p.type]?propTypes[p.type].label:p.type)+" · "+p.x+","+p.y;
      const del=document.createElement("button"); del.className="mini danger"; del.textContent="✕";
      del.onclick=()=>{ pushHistory(); state.scene.props=state.scene.props.filter(x=>x.id!==p.id); renderPropList(); markDirty(); };
      d.append(s,del); box.appendChild(d);
    });
  }

  function addSceneKey(kind){
    pushHistory();
    const t=+state.time.toFixed(3);
    if(kind==="camera"){
      const c=state.scene.camera;
      const k={t,x:c.x,y:c.y,zoom:c.zoom,ease:"inout"};
      const i=state.scene.cameraKeys.findIndex(x=>Math.abs(x.t-t)<.02);
      if(i>=0) state.scene.cameraKeys[i]=k; else state.scene.cameraKeys.push(k);
    } else if(kind==="fx"){
      const k={t,intensity:state.scene.fxIntensity,ease:"inout"};
      const i=state.scene.fxKeys.findIndex(x=>Math.abs(x.t-t)<.02);
      if(i>=0) state.scene.fxKeys[i]=k; else state.scene.fxKeys.push(k);
    } else if(kind==="bg"){
      const i=state.scene.bgKeys.findIndex(x=>Math.abs(x.t-t)<.02);
      if(i>=0) state.scene.bgKeys[i]={t,bg:state.scene.bg};
      else state.scene.bgKeys.push({t,bg:state.scene.bg});
    }
    renderTracks(); markDirty(); setStatus(kind+" key @ "+t.toFixed(2)+"s");
  }

  function applyCamera(prop,v){
    if(!isFinite(v)) return;
    const limits={ x:[-240,240], y:[-180,180], zoom:[.6,2.5] };
    const [a,b]=limits[prop];
    state.scene.camera[prop]=+clamp(v,a,b).toFixed(2);
    const k=state.scene.cameraKeys.find(x=>Math.abs(x.t-state.time)<.02);
    if(k) k[prop]=state.scene.camera[prop];
    syncSceneUI(); markDirty();
    if(state.autoKey) addSceneKey("camera");
  }

  function syncSceneUI(){
    document.querySelectorAll("#bgGrid button").forEach(b=>b.classList.toggle("sel",b.dataset.bg===state.scene.bg));
    document.querySelectorAll("#fxGrid button").forEach(b=>b.classList.toggle("sel",b.dataset.fx===state.scene.fx));
    const sc=sceneAt(state.time);
    const c=sc.camera;
    [["camZoom","camZoomNum","zoom"],["camX","camXNum","x"],["camY","camYNum","y"]].forEach(trip=>{
      const r=$(trip[0]), n=$(trip[1]);
      if(r&&n&&document.activeElement!==r&&document.activeElement!==n){ r.value=c[trip[2]]; n.value=c[trip[2]]; }
    });
    if($("fxIntensity")&&document.activeElement!==$("fxIntensity")) $("fxIntensity").value=sc.fxIntensity;
    if($("fxIntensityNum")&&document.activeElement!==$("fxIntensityNum")) $("fxIntensityNum").value=sc.fxIntensity.toFixed(2);
    if($("fxVignette")) $("fxVignette").checked=state.scene.vignette;
    if($("fxGrade")) $("fxGrade").value=state.scene.grade;
    if($("audioName")) $("audioName").textContent=state.scene.audioName||"কোনো অডিও লোড করা নেই।";
    renderPropList(); renderAudioCues();
    document.querySelectorAll(".tool-rail .tool").forEach(b=>b.classList.toggle("active",b.dataset.tool===state.tool));
    if($("stageInfo")) $("stageInfo").textContent="720 × 540 · "+state.tool.toUpperCase();
  }

  function renderAudioCues(){
    const box=$("audioCues"); if(!box) return;
    box.innerHTML="";
    if(!state.scene.audioCues.length){ box.innerHTML='<div class="empty">কোনো ক্যু নেই।</div>'; return; }
    state.scene.audioCues.forEach((k,i)=>{
      const d=document.createElement("div"); d.className="key-item";
      const t=document.createElement("span"); t.className="t"; t.textContent=k.t.toFixed(2)+"s";
      const name=document.createElement("span"); name.style.flex="1"; name.textContent=k.label;
      const del=document.createElement("button"); del.className="mini danger"; del.textContent="✕";
      del.onclick=()=>{ pushHistory(); state.scene.audioCues.splice(i,1); renderAudioCues(); renderTracks(); markDirty(); };
      d.append(t,name,del); box.appendChild(d);
    });
  }

  function buildSceneUI(){
    const bg=$("bgGrid");
    Object.keys(backgrounds).forEach(key=>{
      const b=document.createElement("button"); b.dataset.bg=key; b.textContent=backgrounds[key].label;
      b.onclick=()=>{ pushHistory(); state.scene.bg=key; syncSceneUI(); markDirty(); addSceneKey("bg"); };
      bg.appendChild(b);
    });
    const pg=$("propGrid");
    Object.keys(propTypes).forEach(key=>{
      const b=document.createElement("button"); b.textContent=propTypes[key].label;
      b.onclick=()=>addProp(key);
      pg.appendChild(b);
    });
    const fg=$("fxGrid");
    Object.keys(fxTypes).forEach(key=>{
      const b=document.createElement("button"); b.dataset.fx=key; b.textContent=fxTypes[key].label;
      b.onclick=()=>{ pushHistory(); state.scene.fx=key; syncSceneUI(); markDirty(); addSceneKey("fx"); };
      fg.appendChild(b);
    });

    const bindCam=(rid,nid,prop)=>{
      $(rid).addEventListener("input",e=>{ applyCamera(prop,parseFloat(e.target.value)); });
      $(nid).addEventListener("change",e=>{ applyCamera(prop,parseFloat(e.target.value)); });
    };
    bindCam("camZoom","camZoomNum","zoom");
    bindCam("camX","camXNum","x");
    bindCam("camY","camYNum","y");
    $("btnCamKey").onclick=()=>addSceneKey("camera");
    $("btnCamReset").onclick=()=>{
      pushHistory(); state.scene.camera={x:0,y:0,zoom:1}; syncSceneUI(); markDirty();
    };
    $("btnFxKey").onclick=()=>addSceneKey("fx");
    [["fxIntensity","fxIntensityNum"]].forEach(pair=>{
      $(pair[0]).addEventListener("input",e=>{
        state.scene.fxIntensity=clamp(parseFloat(e.target.value),0,1);
        const k=state.scene.fxKeys.find(x=>Math.abs(x.t-state.time)<.02);
        if(k) k.intensity=state.scene.fxIntensity;
        $(pair[1]).value=state.scene.fxIntensity.toFixed(2); markDirty();
      });
      $(pair[1]).addEventListener("change",e=>{
        state.scene.fxIntensity=clamp(parseFloat(e.target.value)||0,0,1);
        const k=state.scene.fxKeys.find(x=>Math.abs(x.t-state.time)<.02);
        if(k) k.intensity=state.scene.fxIntensity;
        $(pair[0]).value=state.scene.fxIntensity; markDirty();
      });
    });
    $("fxVignette").onchange=e=>{ pushHistory(); state.scene.vignette=e.target.checked; markDirty(); };
    $("fxGrade").onchange=e=>{ pushHistory(); state.scene.grade=e.target.value; markDirty(); };

    document.querySelectorAll(".tool-rail .tool").forEach(b=>{ b.onclick=()=>setTool(b.dataset.tool); });

    $("btnAudio").onclick=()=>$("audioFile").click();
    $("audioFile").onchange=e=>{
      const f=e.target.files[0]; if(!f) return;
      const r=new FileReader();
      r.onload=()=>{
        try{
          audioEl=new Audio(); audioEl.src=r.result; audioEl.preload="auto";
          if(window.AudioContext||window.webkitAudioContext){
            if(audioCtx&&audioCtx.close) audioCtx.close().catch(()=>{});
            const AC=window.AudioContext||window.webkitAudioContext;
            audioCtx=new AC();
            const src=audioCtx.createMediaElementSource(audioEl);
            audioDest=audioCtx.createMediaStreamDestination();
            src.connect(audioDest); src.connect(audioCtx.destination);
          }
          pushHistory();
          state.scene.audioName=f.name;
          state.scene.audioCues=[];
          syncSceneUI(); renderTracks(); markDirty(); setStatus("Audio loaded: "+f.name);
        }catch(err){ alert("অডিও লোড ব্যর্থ: "+err.message); }
      };
      r.readAsDataURL(f); e.target.value="";
    };
    $("btnAudioCue").onclick=()=>{
      pushHistory();
      state.scene.audioCues.push({t:+state.time.toFixed(3),label:state.scene.audioName||"Cue"});
      renderAudioCues(); renderTracks(); markDirty();
    };
    syncSceneUI();
  }

  /* ---------------- easy mode / chroma tones ---------------- */

  const easyPoseItems = [
    {id:"neutral", em:"⚪", label:"Neutral"},
    {id:"wave", em:"👋", label:"Wave"},
    {id:"blink", em:"😉", label:"Blink"},
    {id:"walk", em:"🚶", label:"Walk"},
    {id:"jump", em:"🦘", label:"Jump"},
    {id:"dance", em:"💃", label:"Dance"}
  ];
  const easyMotionItems = [
    {id:"idle", em:"😌", label:"Idle"},
    {id:"wave", em:"👋", label:"Wave"},
    {id:"blink", em:"😉", label:"Blink"},
    {id:"walk", em:"🚶", label:"Walk"},
    {id:"jump", em:"🦘", label:"Jump"},
    {id:"dance", em:"💃", label:"Dance"}
  ];
  const charEmoji = { kid:"🧒", cat:"🐱", robot:"🤖" };
  let easyCharKey = "kid", easyPoseId = "", easyMotionId = "";

  function hexToRgb(hex){
    let h=String(hex||"").replace("#","");
    if(h.length===3) h=h.split("").map(c=>c+c).join("");
    return [parseInt(h.slice(0,2),16)||0,parseInt(h.slice(2,4),16)||0,parseInt(h.slice(4,6),16)||0];
  }
  function rgbToHex(rgb){
    return "#"+rgb.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,"0")).join("");
  }
  function generateTones(seed){
    const rgb=hexToRgb(seed);
    const out=[];
    for(let i=0;i<10;i++){
      let f,target;
      if(i<5){ f=(5-i)/5*.9; target=0; }
      else if(i===5){ f=0; target=255; }
      else { f=(i-5)/4*.85; target=255; }
      out.push(rgbToHex(rgb.map(v=>v+(target-v)*f)));
    }
    return out;
  }
  function toneForPart(p,tones){
    const map={ pupil:0, leg:1, hair:1, mouth:2, body:3, arm:4, antenna:4,
                head:5, ear:5, tail:6, hat:7, eye:9 };
    const i = map[p.type]!=null ? map[p.type] : (p.z%tones.length);
    return tones[clamp(i,0,tones.length-1)];
  }

  function easyBaseline(){
    state.parts.forEach(p=>{
      if(p._easyY==null){ p._easyY=p.base.y; p._easyRot=p.base.rot; p._easyScale=p.base.scale; }
      p.base.y=p._easyY; p.base.rot=p._easyRot; p.base.scale=p._easyScale;
      p.current={...p.current, y:p.base.y, rot:p.base.rot, scale:p.base.scale};
      p.keys=[];
    });
  }

  function easyParts(){
    const arms=state.parts.filter(p=>p.type==="arm");
    const legs=state.parts.filter(p=>p.type==="leg");
    const eyes=state.parts.filter(p=>p.type==="eye"||p.type==="pupil");
    const byX=(list,asc)=>list.slice().sort((a,b)=>asc?a.base.x-b.base.x:b.base.x-a.base.x)[0];
    return {
      arms, legs, eyes,
      leftArm:byX(arms,true), rightArm:byX(arms,false),
      leftLeg:byX(legs,true), rightLeg:byX(legs,false),
      body:state.parts.find(p=>p.type==="body"),
      head:state.parts.find(p=>p.type==="head")
    };
  }

  function applyPose(id){
    pushHistory(); easyBaseline();
    const P=easyParts();
    if(id==="wave"){
      if(P.rightArm){ P.rightArm.base.rot=-100; P.rightArm.base.y-=15; }
      if(P.leftArm) P.leftArm.base.rot=25;
    } else if(id==="blink"){
      P.eyes.forEach(p=>p.base.scale=.12);
    } else if(id==="walk"){
      if(P.leftLeg) P.leftLeg.base.rot=35;
      if(P.rightLeg) P.rightLeg.base.rot=-35;
      if(P.leftArm) P.leftArm.base.rot=-30;
      if(P.rightArm) P.rightArm.base.rot=30;
    } else if(id==="jump"){
      state.parts.forEach(p=>p.base.y-=45);
      if(P.leftLeg) P.leftLeg.base.rot=-25;
      if(P.rightLeg) P.rightLeg.base.rot=25;
      if(P.leftArm) P.leftArm.base.rot=-120;
      if(P.rightArm) P.rightArm.base.rot=120;
    } else if(id==="dance"){
      if(P.body) P.body.base.rot=-8;
      if(P.head) P.head.base.rot=8;
      if(P.leftArm) P.leftArm.base.rot=-110;
      if(P.rightArm) P.rightArm.base.rot=110;
    }
    state.parts.forEach(p=>{ p.current={...p.base}; });
    state.time=0;
    syncPose(); renderAll(); refreshEasy(); setStatus("Pose: "+id);
  }

  function motionKey(p,u,over){
    const b=p.base;
    p.keys.push({
      t:+(u*state.duration).toFixed(3),
      x:over.x!=null?over.x:b.x,
      y:over.y!=null?over.y:b.y,
      rot:over.rot!=null?over.rot:b.rot,
      scale:over.scale!=null?over.scale:b.scale,
      ease:over.ease||"inout"
    });
  }

  function applyMotion(id,speed){
    pushHistory();
    state.duration=clamp(3/(speed||1),.5,30);
    state.time=0;
    $("duration").value=state.duration; $("scrub").max=state.duration;
    easyBaseline();
    const P=easyParts();
    const seq=(vals,fn)=>vals.forEach(v=>fn(v[0],v[1]));

    if(id==="wave"){
      seq([[0,-35],[.25,-100],[.5,-35],[.75,-100],[1,-35]],(u,r)=>{
        if(P.rightArm) motionKey(P.rightArm,u,{rot:r});
        if(P.leftArm) motionKey(P.leftArm,u,{rot:-20});
      });
    } else if(id==="blink"){
      P.eyes.forEach(p=>seq([[0,1],[.4,1],[.48,.1],[.56,1],[1,1]],(u,s)=>motionKey(p,u,{scale:s})));
    } else if(id==="walk"){
      const leg=[[0,35],[.25,-35],[.5,35],[.75,-35],[1,35]];
      if(P.leftLeg) seq(leg,(u,r)=>motionKey(P.leftLeg,u,{rot:r,y:P.leftLeg._easyY+((u===.25||u===.75)?-8:0)}));
      if(P.rightLeg) seq(leg,(u,r)=>motionKey(P.rightLeg,u,{rot:-r,y:P.rightLeg._easyY+((u===.25||u===.75)?-8:0)}));
      if(P.leftArm) seq(leg,(u,r)=>motionKey(P.leftArm,u,{rot:-r*.8}));
      if(P.rightArm) seq(leg,(u,r)=>motionKey(P.rightArm,u,{rot:r*.8}));
      if(P.body) seq([[0,0],[.25,-8],[.5,0],[.75,-8],[1,0]],(u,dy)=>motionKey(P.body,u,{y:P.body._easyY+dy}));
    } else if(id==="jump"){
      seq([[0,0],[.25,-50],[.5,0],[.75,-14],[1,0]],(u,dy)=>{
        state.parts.forEach(p=>motionKey(p,u,{y:p._easyY+dy}));
      });
      if(P.leftLeg) seq([[0,0],[.25,-30],[.5,0],[.75,18],[1,0]],(u,r)=>motionKey(P.leftLeg,u,{rot:r,y:P.leftLeg._easyY+((u===.25)?-50:(u===.75?-14:0))}));
      if(P.rightLeg) seq([[0,0],[.25,30],[.5,0],[.75,-18],[1,0]],(u,r)=>motionKey(P.rightLeg,u,{rot:r,y:P.rightLeg._easyY+((u===.25)?-50:(u===.75?-14:0))}));
    } else if(id==="dance"){
      if(P.body) seq([[0,-8],[.25,8],[.5,-8],[.75,8],[1,-8]],(u,r)=>motionKey(P.body,u,{rot:r}));
      if(P.head) seq([[0,8],[.25,-8],[.5,8],[.75,-8],[1,8]],(u,r)=>motionKey(P.head,u,{rot:r}));
      if(P.leftArm) seq([[0,-110],[.5,40],[1,-110]],(u,r)=>motionKey(P.leftArm,u,{rot:r}));
      if(P.rightArm) seq([[0,110],[.5,-40],[1,110]],(u,r)=>motionKey(P.rightArm,u,{rot:r}));
    } else {
      if(P.body) seq([[0,0],[.5,-6],[1,0]],(u,dy)=>motionKey(P.body,u,{y:P.body._easyY+dy}));
      if(P.head) seq([[0,-2],[.5,2],[1,-2]],(u,r)=>motionKey(P.head,u,{rot:r}));
    }

    const targeted=new Set();
    state.parts.forEach(p=>{ if(p.keys.length){ p.keys.sort((a,b)=>a.t-b.t); targeted.add(p.id); } });
    state.parts.forEach(p=>{ if(!targeted.has(p.id)){ motionKey(p,0,{}); motionKey(p,1,{}); } });

    state.playing=true;
    $("btnPlay").textContent="⏸ পজ";
    syncPose(); renderAll(); refreshEasy();
    setStatus("Motion: "+id+" · "+state.duration.toFixed(2)+"s");
  }

  function renderToneSwatches(){
    const box=$("toneSwatches"); if(!box) return;
    box.innerHTML="";
    generateTones(state.seed).forEach((hex,i)=>{
      const d=document.createElement("div");
      d.className="tone"; d.style.background=hex; d.title=hex;
      d.innerHTML="<i>"+((i+1)*10)+"</i>";
      d.onclick=()=>{ $("seedColor").value=hex; $("seedColor").dispatchEvent(new Event("input")); };
      box.appendChild(d);
    });
  }

  function refreshEasy(){
    $("easyTime").textContent=state.time.toFixed(2)+"s";
    $("easyPlay").textContent=state.playing?"⏸ পজ":"▶ প্লে";
    $("easyLoop").classList.toggle("active",state.loop);
    document.querySelectorAll("#easyCharacters .easy-tile").forEach(el=>el.classList.toggle("sel",el.dataset.key===easyCharKey));
    document.querySelectorAll("#easyPoses .easy-tile").forEach(el=>el.classList.toggle("sel",el.dataset.id===easyPoseId));
    document.querySelectorAll("#easyMotions .easy-tile").forEach(el=>el.classList.toggle("sel",el.dataset.id===easyMotionId));
    $("seedColor").value=state.seed;
    document.documentElement.style.setProperty("--seed",state.seed);
  }

  function setMode(mode){
    easyMode = mode==="easy";
    const ws=document.querySelector(".workspace");
    ws.classList.toggle("easy",easyMode);
    $("easyView").classList.toggle("hidden",!easyMode);
    $("modeEasy").classList.toggle("active",easyMode);
    $("modePro").classList.toggle("active",!easyMode);
    if(easyMode){
      $("easyCanvasHost").appendChild(canvas);
      canvas.style.width="100%"; canvas.style.height="auto";
      refreshEasy(); setStatus("Easy mode");
    } else {
      $("canvasScroll").appendChild(canvas);
      canvas.style.width=(W*state.zoom)+"px";
      canvas.style.height=(H*state.zoom)+"px";
      setStatus("Studio mode");
    }
  }

  function tile(parent,item,onClick){
    const d=document.createElement("div");
    d.className="easy-tile";
    if(item.key) d.dataset.key=item.key;
    if(item.id) d.dataset.id=item.id;
    d.innerHTML='<span class="em">'+item.em+'</span><span>'+esc(item.label)+"</span>";
    d.onclick=onClick;
    parent.appendChild(d);
    return d;
  }

  function buildEasyUI(){
    const cb=$("easyCharacters"); cb.innerHTML="";
    Object.keys(presets).forEach(key=>{
      const def=presets[key]();
      const label=(def.name||key).replace(/ Character/i,"");
      tile(cb,{key,em:charEmoji[key]||"🎭",label},()=>{ easyCharKey=key; loadPresetDef(def); refreshEasy(); });
    });

    const pb=$("easyPoses"); pb.innerHTML="";
    easyPoseItems.forEach(item=>tile(pb,item,()=>{ easyPoseId=item.id; easyMotionId=""; applyPose(item.id); }));

    const mb=$("easyMotions"); mb.innerHTML="";
    easyMotionItems.forEach(item=>tile(mb,item,()=>{
      easyMotionId=item.id; easyPoseId="";
      applyMotion(item.id,parseFloat($("easySpeed").value)||1);
    }));

    document.querySelectorAll(".stepper button").forEach(b=>{
      b.onclick=()=>{
        document.querySelectorAll(".stepper button").forEach(x=>x.classList.toggle("active",x===b));
        const el=$(b.dataset.step); if(el) el.scrollIntoView({behavior:"smooth",block:"center"});
      };
    });

    $("seedColor").oninput=e=>{
      state.seed=e.target.value;
      document.documentElement.style.setProperty("--seed",state.seed);
      renderToneSwatches(); markDirty();
    };
    $("applyTones").onclick=()=>{
      pushHistory();
      const tones=generateTones(state.seed);
      state.parts.forEach(p=>{ p.color=toneForPart(p,tones); });
      renderAll(); setStatus("Chroma tones applied");
    };
    $("easySpeed").oninput=e=>{ $("easySpeedVal").textContent=e.target.value+"×"; };
    $("easySpeed").onchange=()=>{ if(easyMotionId) applyMotion(easyMotionId,parseFloat($("easySpeed").value)||1); };

    $("easyPlay").onclick=()=>{ togglePlay(); refreshEasy(); };
    $("easyLoop").onclick=()=>{ state.loop=!state.loop; applyToggleUI(); markDirty(); refreshEasy(); };
    $("easyWebm").onclick=()=>{ recording?stopRecording():startRecording(); };
    $("easySheet").onclick=exportSheet;
    $("easyPng").onclick=exportPNG;
    $("easyJson").onclick=exportJSON;
    $("easyPro").onclick=()=>setMode("pro");

    $("modeEasy").onclick=()=>setMode("easy");
    $("modePro").onclick=()=>setMode("pro");

    renderToneSwatches();
    refreshEasy();
  }

  /* ---------------- binding ---------------- */

  function bindUI(){
    document.querySelectorAll(".tabs").forEach(group=>{
      group.querySelectorAll("button").forEach(btn=>{
        btn.onclick=()=>{
          group.querySelectorAll("button").forEach(b=>b.classList.toggle("active",b===btn));
          const prefix=group.dataset.group==="library"?"tab-":"insp-";
          const parent=group.parentElement;
          parent.querySelectorAll(".tabpane").forEach(p=>p.classList.toggle("active",p.id===prefix+btn.dataset.tab));
        };
      });
    });

    $("projectName").oninput=e=>{ beginEdit(); state.name=e.target.value; markDirty(); };
    $("projectName").onchange=endEdit;

    $("btnNew").onclick=newProject;
    $("btnSave").onclick=saveLocal;
    $("btnLoad").onclick=loadLocal;
    $("btnExport").onclick=exportJSON;
    $("btnImport").onclick=()=>$("importFile").click();
    $("importFile").onchange=e=>{ const f=e.target.files[0]; if(f) importJSON(f); e.target.value=""; };
    $("btnPng").onclick=exportPNG;
    $("btnSheets").onclick=exportSheet;
    $("btnRecord").onclick=()=>recording?stopRecording():startRecording();
    $("btnUndo").onclick=undo;
    $("btnRedo").onclick=redo;

    $("btnPlay").onclick=togglePlay;
    $("btnLoop").onclick=()=>{ state.loop=!state.loop; applyToggleUI(); markDirty(); };
    $("btnAutoKey").onclick=()=>{ state.autoKey=!state.autoKey; applyToggleUI(); markDirty(); };
    $("btnKey").onclick=addKeyframe;
    $("btnDelKey").onclick=deleteKeyframe;

    $("scrub").oninput=e=>{
      state.time=parseFloat(e.target.value);
      state.playing=false; $("btnPlay").textContent="▶ প্লে";
      if(audioEl){ audioEl.pause(); audioEl.currentTime=state.time; }
      syncPose(); updateTimeUI(); syncInspector(); syncSceneUI();
    };
    $("fps").onchange=e=>{ pushHistory(); state.fps=clamp(parseInt(e.target.value)||12,1,60); e.target.value=state.fps; markDirty(); };
    $("duration").onchange=e=>{
      pushHistory();
      state.duration=clamp(parseFloat(e.target.value)||3,.5,30); e.target.value=state.duration;
      $("scrub").max=state.duration; state.time=Math.min(state.time,state.duration);
      renderRuler(); renderTracks(); markDirty();
    };

    document.querySelectorAll("[data-prop]").forEach(el=>{
      el.addEventListener("pointerdown",beginEdit);
      el.addEventListener("focus",beginEdit);
      el.addEventListener("input",()=>applyProp(el.dataset.prop,parseFloat(el.value)));
      el.addEventListener("change",endEdit);
    });
    document.querySelectorAll("[data-num]").forEach(el=>{
      el.addEventListener("focus",beginEdit);
      el.addEventListener("change",()=>{ applyProp(el.dataset.num,parseFloat(el.value)); endEdit(); });
    });

    $("pName").addEventListener("focus",beginEdit);
    $("pName").addEventListener("input",e=>{ const p=selected(); if(!p)return; p.name=e.target.value; renderPartList(); renderTracks(); updateStatus(); markDirty(); });
    $("pName").addEventListener("change",endEdit);

    const simple=(id,fn)=>{
      const el=$(id);
      el.addEventListener("focus",beginEdit);
      el.addEventListener("input",()=>{ fn(el); markDirty(); });
      el.addEventListener("change",()=>{ fn(el); endEdit(); });
    };
    simple("pShape",el=>{ const p=selected(); if(p) p.shape=el.value; });
    simple("pColor",el=>{ const p=selected(); if(p){ p.color=el.value; renderPartList(); renderTracks(); } });
    simple("pOutline",el=>{ const p=selected(); if(p) p.outline=el.value; });
    simple("pOutlineWidth",el=>{ const p=selected(); if(p) p.outlineWidth=clamp(parseFloat(el.value)||0,0,20); });
    simple("pW",el=>{ const p=selected(); if(p) p.w=clamp(parseFloat(el.value)||2,2,600); });
    simple("pH",el=>{ const p=selected(); if(p) p.h=clamp(parseFloat(el.value)||2,2,600); });
    simple("pOpacityRange",el=>{ const p=selected(); if(p){ p.opacity=clamp(parseFloat(el.value),.05,1); $("pOpacity").value=p.opacity; } });
    simple("pOpacity",el=>{ const p=selected(); if(p){ p.opacity=clamp(parseFloat(el.value)||.05,.05,1); $("pOpacityRange").value=p.opacity; } });
    $("pVisible").onchange=e=>{ const p=selected(); if(p){ pushHistory(); p.visible=e.target.checked; markDirty(); } };
    $("pLock").onchange=e=>{ const p=selected(); if(p){ pushHistory(); p.locked=e.target.checked; renderPartList(); syncInspector(); markDirty(); } };

    $("btnFlipX").onclick=()=>{ const p=selected(); if(p){ pushHistory(); p.flipX=!p.flipX; markDirty(); } };
    $("btnFlipY").onclick=()=>{ const p=selected(); if(p){ pushHistory(); p.flipY=!p.flipY; markDirty(); } };
    $("btnFront").onclick=()=>moveLayer(1);
    $("btnBack").onclick=()=>moveLayer(-1);
    $("btnDup").onclick=duplicateSelected;
    $("btnDel").onclick=deleteSelected;

    $("zoomIn").onclick=()=>setZoom(state.zoom+.15);
    $("zoomOut").onclick=()=>setZoom(state.zoom-.15);
    $("zoomFit").onclick=fitZoom;
    $("btnGrid").onclick=()=>{ state.showGrid=!state.showGrid; applyToggleUI(); markDirty(); };
    $("btnOnion").onclick=()=>{ state.onion=!state.onion; applyToggleUI(); markDirty(); };
    $("btnSnap").onclick=()=>{ state.snap=!state.snap; applyToggleUI(); markDirty(); };

    $("btnHelp").onclick=()=>$("helpModal").classList.remove("hidden");
    $("btnCloseHelp").onclick=()=>$("helpModal").classList.add("hidden");
    $("helpModal").onclick=e=>{ if(e.target===$("helpModal")) $("helpModal").classList.add("hidden"); };

    window.addEventListener("keydown",e=>{
      if(e.target.matches("input,textarea,select")) return;
      const k=e.key.toLowerCase();
      if((e.ctrlKey||e.metaKey)&&k==="z"){ e.preventDefault(); e.shiftKey?redo():undo(); return; }
      if((e.ctrlKey||e.metaKey)&&k==="y"){ e.preventDefault(); redo(); return; }
      if(k==="escape"){ $("helpModal").classList.add("hidden"); return; }
      if(k===" "){ e.preventDefault(); togglePlay(); return; }
      if(k==="k"){ addKeyframe(); return; }
      if(k==="delete"||k==="backspace"){ deleteSelected(); return; }
      if(k==="g"){ $("btnGrid").click(); return; }
      if(k==="o"){ $("btnOnion").click(); return; }
      if(k==="s"){ $("btnSnap").click(); return; }
      if(k.startsWith("arrow")){
        const p=selected(); if(!p||p.locked) return;
        e.preventDefault(); pushHistory();
        const d=e.shiftKey?10:1;
        if(k==="arrowleft") p.base.x-=d;
        if(k==="arrowright") p.base.x+=d;
        if(k==="arrowup") p.base.y-=d;
        if(k==="arrowdown") p.base.y+=d;
        if(state.autoKey) setKeyAtTime(p,state.time);
        p.current={...p.current,x:p.base.x,y:p.base.y};
        syncInspector(); markDirty();
      }
    });
  }

  /* ---------------- main loop ---------------- */

  let last=performance.now();
  function loop(now){
    const dt=Math.min(.1,(now-last)/1000); last=now;
    if(state.playing){
      state.time+=dt;
      if(state.time>=state.duration){
        if(recording){ state.time=state.duration; stopRecording(); }
        else if(state.loop){
          state.time=0;
          if(audioEl){ audioEl.currentTime=0; if(!recording) audioEl.play().catch(()=>{}); }
        }
        else { state.time=state.duration; state.playing=false; $("btnPlay").textContent="▶ প্লে"; }
      }
      syncPose(); updateTimeUI(); syncInspector();
    }
    if(easyMode){
      $("easyTime").textContent=state.time.toFixed(2)+"s";
      $("easyPlay").textContent=state.playing?"⏸ পজ":"▶ প্লে";
    }
    drawScene(ctx,state.time,{scale:renderScale});
    requestAnimationFrame(loop);
  }

  bindUI();
  buildLibrary();
  buildSceneUI();
  buildEasyUI();
  bindCanvas();
  loadData(presetKid());
  state.history=[]; state.future=[];
  fitZoom();
  setSaved();
  updateHistoryButtons();
  requestAnimationFrame(loop);
})();
