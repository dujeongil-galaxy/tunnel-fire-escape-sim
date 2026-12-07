/* =====================================================================
   Tunnel Fire Escape Sim — engine
   ===================================================================== */
(function(){
"use strict";

var I18N = window.I18N || {};
var CONFIG = window.CONFIG || {};
var LANGS = ["zh","en","ko","ja"];

/* ---------------- 语言 ---------------- */
function detectLang(){
  var q = null;
  try{ q = new URLSearchParams(location.search).get("lang"); }catch(e){}
  if(q && I18N[q]) return q;
  /* 只看 URL：不带参数就一律中文，不按浏览器语言猜，也不记忆上次的选择 */
  return "zh";
}
var LANG = detectLang();
var P = I18N[LANG];
var UI = P.ui;
function fmt(s, o){ return s.replace(/\{(\w+)\}/g, function(m,k){ return o[k] !== undefined ? o[k] : m; }); }

/* ---------------- 载体 ---------------- */
var $ = function(id){ return document.getElementById(id); };
var sceneEl, choicesEl, cardsEl;

/* ---------------- 状态 ---------------- */
var TIME_CAP = 90;                 // 硬上限：超过 90 秒就是没出去
/* 动作耗时的统一换算系数：图里写的是"动作的原始代价"，这里折算成真正扣的秒数。
   调它 = 整体松紧，90 秒硬线不动。 */
var TIME_SCALE = 0.7;
var S = { smoke:0, t:0, step:0, log:[] };
var RUN = null, DIFF = null;
var seed = (Math.random()*1e9) >>> 0;
function mulberry32(a){
  return function(){
    a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
var R = mulberry32(seed);
function pick(a){ return a[Math.floor(R()*a.length)]; }

/* ---------------- 剧本图（逻辑，不含文字） ---------------- */
var G = {
  start:{w:30, setup:1, ch:[{k:0,n:"sleep",cost:70},{k:1,n:"look",cost:6},{k:2,n:"shout",cost:15}]},
  sleep:{w:30, sm:22, ch:[{k:0,n:"at_door",cost:20,sm:20},{k:1,n:"d_phone",cost:15,sm:15},{k:2,n:"d_wait_crowd",cost:20,sm:20}]},
  shout:{w:26, v:function(){ return RUN.driver; },
    ch:[{k:0,n:"d_wait_driver",cost:18,sm:12},{k:1,n:"alarm",cost:8,sm:8},{k:2,n:"at_door",cost:8,sm:8}]},
  look:{w:28, ch:[{k:0,n:"alarm",cost:8},{k:1,n:"bag",cost:25},{k:2,n:"at_door",cost:8}]},
  bag:{w:20, ch:[{k:0,n:"at_door",cost:12,sm:18},{k:1,n:"d_bag",cost:10,sm:12}]},
  alarm:{w:24, v:function(){ return RUN.helper ? "helper" : "alone"; },
    ch:function(){
      var a = [{k:0,n:"d_wait_driver",cost:15,sm:10},{k:1,n:"valve",cost:10,sm:8}];
      if(RUN.helper) a.push({k:2,n:"door_help",cost:9,sm:6});
      a.push({k:RUN.helper?3:2, n:"hammer", cost:12, sm:10});
      a.push({k:RUN.helper?4:3, n:"hatch", cost:14, sm:14});
      return a;
    }},
  door_help:{w:18, ch:[{k:0,n:"valve",cost:9,sm:6},{k:1,n:"hammer",cost:11,sm:8}]},
  at_door:{w:22, sm:10, ch:[{k:0,n:"valve",cost:8},{k:1,n:"d_wait_driver",cost:14,sm:12},{k:2,n:"hammer",cost:10,sm:8}]},
  valve:{w:22, v:function(){ return (!RUN.valveOk || RUN.doorState === "dead") ? "broken" : "ok"; },
    ch:function(){
      // 注意：这里必须和上面的变体判定同源，否则会出现"文案说旋钮断子，选项却还是能拧"的空按钮
      if(!RUN.valveOk || RUN.doorState === "dead") return [{k:0,n:"hammer",cost:14,sm:10},{k:1,n:"d_pull",cost:12,sm:12}];
      return [{k:0,n:"door_open",cost:10},{k:1,n:"pull_retry",cost:12,sm:10},{k:2,n:"hammer",cost:12,sm:8}];
    }},
  pull_retry:{w:18, sm:14, ch:[{k:0,n:"door_open",cost:8,sm:6},{k:1,n:"d_pull",cost:12,sm:14}]},
  door_open:{w:20, ch:[{k:0,n:"tunnel",cost:10},{k:1,n:"wait_aid",cost:18,sm:12}]},
  wait_aid:{w:16, sm:14, ch:[{k:0,n:"cross",cost:14,sm:12},{k:1,n:"tunnel",cost:16,sm:14}]},
  hammer:{w:22, sm:8, v:function(){ return RUN.hammer; },
    ch:function(){
      if(RUN.hammer === "ok") return [{k:0,n:"got_hammer",cost:4}];
      if(RUN.hammer === "tied") return [{k:0,n:"got_hammer",cost:10},{k:1,n:"hammer_help",cost:18,sm:8},{k:2,n:"d_weak",cost:12,sm:10}];
      return [{k:0,n:"no_hammer",cost:16},{k:1,n:"headrest",cost:10,sm:6},{k:2,n:"push_window",cost:RUN.window?12:16,sm:RUN.window?0:8}];
    }},
  no_hammer:{w:20, sm:8, ch:[{k:0,n:"out_window",cost:14},{k:1,n:"d_center",cost:16}]},
  /* 头枕金属杆：没有锤、也没有灭火器时的兜底破窗手段 */
  headrest:{w:16, sm:6, ch:[{k:0,n:"out_window",cost:6,sm:2},{k:1,n:"out_window",cost:5,sm:3}]},
  hammer_help:{w:16, sm:10, v:function(){ return RUN.helper ? "helper" : "alone"; },
    ch:function(){
      if(!RUN.helper) return [{k:0,n:"got_hammer",cost:16,sm:10}];
      return [{k:0,n:"got_hammer",cost:8,sm:6},{k:1,n:"got_hammer",cost:12,sm:10}];
    }},
  got_hammer:{w:20, sm:8,
    ch:function(){
      if(!RUN.carried) return [{k:0,n:"d_center",cost:15},{k:1,n:"d_weak",cost:10,sm:8}];
      var a = [{k:0,n:"d_center",cost:15},{k:1,n:"out_window",cost:10}];
      a.push(RUN.window ? {k:2,n:"push_window",cost:12} : {k:2,n:"push_fail",cost:10});
      return a;
    }},
  push_fail:{w:16, sm:10, ch:[{k:0,n:"out_window",cost:10},{k:1,n:"d_center",cost:14}]},
  push_window:{w:18, sm:10, v:function(){ return (RUN.window && tooled()) ? "win" : "nowin"; },
    ch:function(){
      if(!RUN.window || !tooled()) return [{k:0,n:"no_hammer",cost:14,sm:10},{k:1,n:"headrest",cost:8,sm:6}];
      return [{k:0,n:"out_clean",cost:8},{k:1,n:"let_others",cost:16,sm:12}];
    }},
  let_others:{w:14, sm:14, ch:[{k:0,n:"out_clean",cost:12,sm:10},{k:1,n:"d_back",cost:25,sm:20}]},
  out_window:{w:20, sm:6, ch:[{k:0,n:"out_cut",cost:8},{k:1,n:"out_cut",cost:6,sm:4}]},
  out_cut:{w:16, sm:8, ch:[{k:0,n:"tunnel",cost:8},{k:1,n:"look_back",cost:14,sm:10}]},
  out_clean:{w:16, ch:[{k:0,n:"tunnel",cost:6},{k:1,n:"d_back",cost:22,sm:14}]},
  look_back:{w:14, sm:12, ch:[{k:0,n:"d_back",cost:24,sm:18},{k:1,n:"tunnel",cost:10,sm:12}]},
  hatch:{w:20, sm:12, ch:[{k:0,n:"d_hatch",cost:12,sm:14},{k:1,n:"hammer",cost:14,sm:12}]},
  tunnel:{w:26, sm:10, v:function(){ return (RUN.lit && RUN.glow) ? "glow" : "dark"; },
    /* 绿门在哪一侧是随机的：选错侧就是往深处跑 */
    ch:function(){
      var c = RUN.crossSide;
      return [
        {k:0, n: c === "left"  ? "cross"  : "d_dark",  cost: c === "left"  ? 8  : 12, sm: c === "left"  ? 8  : 14},
        {k:1, n: c === "right" ? "cross"  : "d_dark",  cost: c === "right" ? 8  : 12, sm: c === "right" ? 8  : 14},
        {k:2, n: c === "behind"? "cross"  : "d_back",  cost: c === "behind"? 9  : 20, sm: c === "behind"? 9  : 14},
        {k:3, n: "d_fire", cost:10, sm:14}
      ];
    }},
  cross:{w:20, sm:8, ch:[{k:0,n:"safe",cost:6},{k:1,n:"d_knock",cost:10,sm:12},{k:2,n:"d_back",cost:20,sm:14}]},
  safe:{end:1},
  d_back:{dead:1}, d_phone:{dead:1}, d_wait_crowd:{dead:1}, d_wait_driver:{dead:1},
  d_bag:{dead:1}, d_pull:{dead:1}, d_weak:{dead:1}, d_center:{dead:1}, d_hatch:{dead:1},
  d_fire:{dead:1}, d_dark:{dead:1}, d_breath:{dead:1}, d_knock:{dead:1},
  d_smoke_generic:{dead:1}, d_frozen:{dead:1}, d_timeout:{dead:1, timeout:1}, d_jam:{dead:1},
  driver_helps:{w:18, sm:6, ch:[{k:0,n:"door_open",cost:12,sm:6},{k:1,n:"door_open",cost:6,sm:4}]}
};
G.d_wait_driver.v = function(){ return RUN.driver; };
G.d_wait_driver.redirect = function(){ return RUN.driver === "helping" ? "driver_helps" : null; };
/* 门被撞变形：泄了压也得有人一起顶，一个人推不开 */
G.door_open.redirect = function(){ return (RUN.doorState === "jam" && !RUN.helper) ? "d_jam" : null; };
/* 没有锤子（或灭火器罐底）就别谈砸窗：手肘和手机都砸不开钢化玻璃 */
/* 手里有没有能破窗的家伙：锤子、灭火器罐底、或者头枕金属杆 */
function tooled(){ return !!(RUN && (RUN.carried || RUN.flags.tool === "ext" || RUN.flags.tool === "bar")); }
G.out_window.redirect = function(){ return tooled() ? null : "d_weak"; };

/* ---------------- 难度 ---------------- */
var DIFFS = {
  easy:{key:"easy", mult:1.45, buffer:3000, type:14, event:0.18, grace:22},
  normal:{key:"normal", mult:1.0, buffer:1500, type:12, event:0.30, grace:16},
  hard:{key:"hard", mult:0.72, buffer:0, type:0, event:0.42, grace:11}
};

/* ---------------- 成就定义 ---------------- */
var ACH = [
  {id:"first_step"},{id:"survive"},{id:"survive_easy"},{id:"survive_hard"},
  {id:"fast60"},{id:"steady"},{id:"no_event"},{id:"cursed"},
  {id:"valve_master"},{id:"window_master"},{id:"ext_master"},{id:"last_out"},{id:"good_driver"},
  {id:"die_wait"},{id:"die_door"},{id:"die_glass"},{id:"die_smoke"},{id:"die_wrong_way"},
  {id:"no_hammer",hidden:1},{id:"high_smoke",hidden:1},{id:"die_look_back",hidden:1},
  {id:"veteran",hidden:1},{id:"completionist",hidden:1}
];
var ACH_IDX = {};
ACH.forEach(function(a,i){ ACH_IDX[a.id] = i; a.name = P.ach[i][0]; a.desc = P.ach[i][1]; });

var END_MAP = {
  d_wait_crowd:"die_wait", d_wait_driver:"die_wait", d_frozen:"die_wait",
  d_pull:"die_door", d_knock:"die_door",
  d_weak:"die_glass", d_center:"die_glass",
  d_smoke_generic:"die_smoke", d_breath:"die_smoke", d_phone:"die_smoke",
  d_bag:"die_smoke", d_hatch:"die_smoke", d_timeout:"die_wait", d_jam:"die_door",
  d_fire:"die_wrong_way", d_dark:"die_wrong_way",
  d_back:"die_look_back"
};

/* ---------------- 存储 ---------------- */
var K_ACH = "tfe_ach_v1", K_END = "tfe_end_v1", K_STAR = "tfe_star_v1";
function lsGet(k, dft){
  try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : dft; }catch(e){ return dft; }
}
function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function achData(){ var o = lsGet(K_ACH, {}); return (o && typeof o === "object") ? o : {}; }
function endData(){ var a = lsGet(K_END, []); return Array.isArray(a) ? a : []; }
/* 结局编号用固定顺序，不随收集顺序变化 */
var END_ORDER = ["safe","d_back","d_phone","d_wait_crowd","d_wait_driver","d_bag","d_pull",
  "d_weak","d_center","d_hatch","d_fire","d_dark","d_breath","d_knock","d_smoke_generic","d_frozen","d_timeout","d_jam"];
function endIndex(id){
  var i = END_ORDER.indexOf(id);
  return i >= 0 ? i + 1 : END_ORDER.length + 1;
}
function endTotal(){ return END_ORDER.length; }

/* ---------------- 随机车况 ---------------- */
function rollRun(){
  var p = R();
  RUN = {
    seat: Math.floor(R()*4),
    hammer: (function(){ var q = R(); return q < 0.30 ? "ok" : (q < 0.75 ? "tied" : "gone"); })(),
    /* 本局主线：起火在车头还是车尾、门是什么状态、有几扇窗能开、绿门在哪边多远 */
    fire: R() < 0.5 ? "front" : "rear",
    doorState: (function(){ var q = R(); return q < 0.42 ? "ok" : (q < 0.78 ? "jam" : "dead"); })(),
    winOpen: (function(){ var q = R(); return q < 0.35 ? 0 : (q < 0.80 ? 1 : 2); })(),
    crossSide: (function(){ var q = R(); return q < 0.40 ? "left" : (q < 0.75 ? "right" : "behind"); })(),
    crossDist: 15 + Math.floor(R()*9) * 5,
    window: p < 0.55,
    driver: (function(){ var q = R(); return q < 0.30 ? "fled" : (q < 0.78 ? "calling" : "helping"); })(),
    helper: R() < 0.60,
    smokeRate: pick([0.82,0.90,1.0,1.08,1.25]),
    valveOk: true, lit: true, carried:false, path:[], region:"car", pendingNode:null, pendingCost:0,
    glow: R() < 0.55,
    eventsFired: 0, eventCap: 2,
    flags:{valve:false, ext:false, window:false, hatch:false, aid:false,
           driverHelped:false, nervous:false, sawEmptyRack:false, tool:null, stolen:false}
  };
  RUN.window = RUN.winOpen > 0;
}

/* ---------------- 突发：每一次都改状态，能直接废掉你原来的路线 ---------------- */
var EVENTS = [
  { /* 0 锤子被撞掉：必须手里正拿着东西，且不在隧道里（隧道里没东西可掉） */
    ok:function(){ return RUN.carried && RUN.hammer !== "gone" && RUN.region !== "tunnel"; },
    apply:function(){ RUN.hammer = "gone"; RUN.flags.stolen = true; RUN.flags.tool = null; }
  },
  { /* 1 二次爆燃：烟更浓，还烧坏一扇能开的逃生窗——实打实地改掉后续可用的路线 */
    ok:function(){ return true; },
    apply:function(){
      RUN.smokeRate = Math.min(2.4, RUN.smokeRate * 1.6);
      S.smoke += 6 * RUN.smokeRate;
      if(RUN.winOpen > 0){ RUN.winOpen--; RUN.window = RUN.winOpen > 0; }
    }
  },
  { /* 2 应急阀旋钮被拧断：随时可能发生——文案是"听见前面有人喊"，不再假定你正站在门边 */
    ok:function(){ return RUN.valveOk && !RUN.flags.valve; },
    apply:function(){ RUN.valveOk = false; }
  },
  { /* 3 逃生窗被压死 */
    ok:function(){ return RUN.window; },
    apply:function(){ RUN.window = false; }
  },
  { /* 4 帮手被拽走：得先有帮手 */
    ok:function(){ return RUN.helper; },
    apply:function(){ RUN.helper = false; }
  },
  { /* 5 顶灯全灭：隧道段外面本来就没灯，不用再演一次 */
    ok:function(){ return RUN.lit && RUN.region !== "tunnel"; },
    apply:function(){ RUN.lit = false; }
  },
  { /* 6 过道被行李堵死：只在车厢内。绕行把你推回车厢深处，主线接回时目标节点不变，
       但可用工具/位置已经变了；耗时算在分支选项里，不再偷偷扣时间 */
    ok:function(){ return RUN.region === "car"; },
    apply:function(){ S.smoke += 6 * RUN.smokeRate; RUN.region = "car"; }
  }
];
function pickEvent(){
  if(!DIFF || !RUN || RUN.eventsFired >= RUN.eventCap) return null;
  if(R() > DIFF.event) return null;
  var pool = [];
  for(var i=0;i<EVENTS.length;i++){ if(EVENTS[i].ok()) pool.push(i); }
  if(!pool.length) return null;
  RUN.eventsFired++;
  return pick(pool);
}

/* ---------------- 突发分支 ----------------
   突发不是"加个提示"：它会插进一段独立场景，你的选择改状态、也改你在车里的位置。
   过去这里会把你丢回 resume 一组通用选项——那等于把已经答过的问题再问一遍、再卡一次时间。
   现在事件结束后直接接回"你原本要去的那个节点"：状态已被事件改写，同一个节点会给出不同的分支，
   主线照样被改写，但你不会再被重复提问。 */
G.e0 = {ev:1, w:18, ch:[
  /* 锤子已经飞了：摸回去也只在地上摸到别人的鞋。事件后果不还原，只决定你改用哪条路。 */
  {k:0, n:"resume", cost:0, sm:8,  do:function(){ RUN.carried = false; RUN.flags.tool = null; RUN.region = "car"; }},
  {k:1, n:"resume", cost:0,  sm:6,  do:function(){ RUN.carried = false; RUN.flags.tool = "ext"; RUN.region = "car"; }}
]};
G.e1 = {ev:1, w:18, ch:[
  {k:0, n:"resume", cost:0, sm:16, do:function(){ RUN.region = "car"; }},
  {k:1, n:"resume", cost:0,  sm:26, do:function(){ RUN.region = "car"; }},
  {k:2, n:"resume", cost:0, sm:10, do:function(){ RUN.region = "car"; }}
]};
G.e2 = {ev:1, w:18, ch:[
  {k:0, n:"resume", cost:0, sm:12, do:function(){ RUN.doorState = "jam"; RUN.region = "door"; }},
  {k:1, n:"resume", cost:0,  sm:8,  do:function(){ RUN.region = "win"; }}
]};
G.e3 = {ev:1, w:18, ch:[
  /* 逃生窗把手被拽变形：抢回窗口也开不了，事件后果不还原。 */
  {k:0, n:"resume", cost:0, sm:12, do:function(){ RUN.region = "win"; }},
  {k:1, n:"resume", cost:0,  sm:6,  do:function(){ RUN.region = "door"; }}
]};
G.e4 = {ev:1, w:18, ch:[
  /* 帮手已经被拖走：伸手去抓只会多耗几秒，救不回来。事件后果不还原。 */
  {k:0, n:"resume", cost:0, sm:14, do:function(){ RUN.region = "car"; }},
  {k:1, n:"resume", cost:0,  sm:4,  do:function(){ RUN.region = "car"; }}
]};
G.e5 = {ev:1, w:18, ch:[
  {k:0, n:"resume", cost:0, sm:8,  do:function(){ RUN.lit = false; }},
  {k:1, n:"resume", cost:0,  sm:14, do:function(){ RUN.lit = false; }},
  {k:2, n:"resume", cost:0, sm:4,  do:function(){ RUN.lit = false; }}
]};
G.e6 = {ev:1, w:18, ch:[
  {k:0, n:"resume", cost:0,  sm:10, do:function(){}},
  {k:1, n:"resume", cost:0, sm:4,  do:function(){}},
  {k:2, n:"resume", cost:0, sm:12, do:function(){}}
]};

/* 突发之后接回"原本要去的节点"，不重新摆一组通用选项。
   事件已经把状态改写了，同一个节点在这次会给出不同分支——主线照样被改写，
   但玩家不会被重复问一遍"要不要去拿锤子/要不要去车门"。 */
G.resume = {redirect:function(){
  var n = RUN && RUN.pendingNode;
  if(RUN){
    /* 事件是零成本插叙：接回时把"原本那一步的动作成本"原样还给目标节点。
       graph-dump 沙箱里没有 lastCost，typeof 保护住。 */
    if(typeof lastCost !== "undefined") lastCost = RUN.pendingCost || 0;
    RUN.pendingNode = null; RUN.pendingCost = 0;
  }
  return n || "alarm";
}};

/* ---------------- HUD ---------------- */
function mind(){ return Math.max(0, Math.round(100 - S.smoke*1.05)); }
function clockStr(){
  var m = 17 + Math.floor(S.t/60), s = S.t % 60;
  return "02:" + (m<10?"0":"") + m + ":" + (s<10?"0":"") + s;
}
function paint(){
  var sm = Math.min(100, Math.round(S.smoke));
  $("smokeVal").textContent = sm + "%";
  $("smokeBar").firstChild.style.width = sm + "%";
  var md = mind();
  $("mindVal").textContent = md + "%";
  $("mindBar").firstChild.style.width = md + "%";
  $("clock").textContent = clockStr();
  $("clock").className = md < 35 ? "clock dead" : "clock";
  $("step").textContent = fmt(UI.stepTpl, {n:S.step});
  var bd = $("budget");
  if(bd){
    var left = Math.max(0, TIME_CAP - S.t);
    bd.textContent = fmt(UI.budgetTpl, {u:S.t, l:left});
    bd.className = left <= 20 ? "budget low" : "budget";
  }
}

/* ---------------- 关键词高亮 ----------------
   两级，只两色，不再绿红混着来：
   · KW  红色 = 会要命的东西/动作（钢化玻璃、砸正中、身体撞、天窗……）
   · KW2 琥珀 = 位置与生机（左侧、右侧、绿门、横通道……）
   绿色只留给时间条，正文里不出现第三种颜色。 */
var KW = {
  zh:["可开启逃生窗","钢化玻璃","固定玻璃","安全锤","应急阀","应急出口","横通道","天窗","灭火器","头枕","旋钮","车门","90 秒",
      "正中间","中央","身体撞","贴地","弯腰","站起来","往上爬","硬顶"],
  en:["safety hammer","emergency valve","tempered glass","fixed glass","escape window","cross-passage","roof hatch","extinguisher","headrest","90 seconds","knob",
      "dead centre","the centre","body-slam","stay low","stand up","climb up","force it"],
  ko:["비상 밸브","강화유리","고정 유리","안전망치","비상창","횡단 통로","천장 해치","소화기","머리받침","손잡이","90초",
      "정중앙","가운데","몸으로","낮게","일어서","기어올라","억지로"],
  ja:["安全ハンマー","非常バルブ","強化ガラス","固定ガラス","非常窓","横通道","天井ハッチ","消火器","ヘッドレスト","ノブ","90秒",
      "中央","体当たり","低く","立ち上が","よじ登","無理に"]
};
var KW2 = {
  zh:["绿色的门","绿门","左侧","右侧","左边","右边","身后","前方"],
  en:["green door","left side","right side","behind you","ahead","exit"],
  ko:["초록 문","왼쪽","오른쪽","뒤쪽","앞쪽","출구"],
  ja:["緑のドア","左側","右側","左の","右の","後ろ","前方","出口"]
};
function escHtml(s){
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function hl(s){
  var out = escHtml(s);
  var list = [];
  (KW[LANG] || []).forEach(function(k){ list.push([k, "kw"]); });
  (KW2[LANG] || []).forEach(function(k){ list.push([k, "kw2"]); });
  /* 长的先换，避免"绿门"吃掉"绿色的门" */
  list.sort(function(a, b){ return b[0].length - a[0].length; });
  list.forEach(function(it){
    var t = escHtml(it[0]);
    out = out.split(t).join('\u0001' + it[1] + '\u0003' + t + '\u0002');
  });
  /* 用占位符包一层，最后统一换成标签，避免嵌套或二次匹配 */
  return out
    .replace(/\u0001/g, '<b class="')
    .replace(/\u0003/g, '">')
    .replace(/\u0002/g, "</b>");
}

/* ---------------- 打字机 ---------------- */
var typeId = null, pendingCb = null, fullText = "", revealIdx = 0, revealing = false;
/* 突发事件必须有醒目的标识：样式 .event 一直存在，但过去从未挂到场景上，
   事件看起来和普通场景一模一样，玩家根本不知道自己撞上了随机事件。 */
var curIsEvent = false;
function decorate(text){
  var h = hl(text);
  return curIsEvent ? '<div class="event"><b>' + (UI.eventTag || "突 发") + '</b>' + h + '</div>' : h;
}
function stopTyping(){ if(typeId){ clearInterval(typeId); typeId = null; } revealing = false; }
function typeOut(text, cb){
  stopTyping();
  fullText = text; revealIdx = 0;
  if(!DIFF || DIFF.type === 0){ sceneEl.innerHTML = decorate(text); cb(); return; }
  revealing = true; sceneEl.textContent = ""; pendingCb = cb;
  typeId = setInterval(function(){
    revealIdx += 1;
    sceneEl.textContent = text.slice(0, revealIdx);
    if(revealIdx >= text.length){
      sceneEl.innerHTML = decorate(text);   // 打完字再上色/挂突发标识，避免把标签切碎
      stopTyping();
      var f = pendingCb; pendingCb = null; if(f) f();
    }
  }, DIFF.type);
}
function skipTyping(){
  if(!revealing) return;
  stopTyping(); sceneEl.innerHTML = decorate(fullText);
  var f = pendingCb; pendingCb = null; if(f) f();
}

/* ---------------- 计时 ---------------- */
var timerId = null, remain = 0, curWait = 0, pendingArm = null;
/* 上一步的「缓冲后开始计时」必须随这一步一起作废，否则会在下一步重新亮条时抢跑 */
function cancelPendingArm(){ if(pendingArm){ clearTimeout(pendingArm); pendingArm = null; } }
function setLeft(txt){ var el = $("timerLeft"); if(el) el.textContent = txt; }
function stopTimer(){
  if(timerId){ clearInterval(timerId); timerId = null; }
  var w = $("timerWrap");
  w.classList.remove("on","mid","warn");
  w.firstChild.style.width = "0%";
  setLeft("—");
}
/* 常显态：本步还没开始倒计时，先亮一条满格的绿条，让玩家知道"这一步的计时就在这儿" */
function idleTimer(){
  var w = $("timerWrap");
  if(!w) return;
  if(timerId){ clearInterval(timerId); timerId = null; }
  w.classList.add("on"); w.classList.remove("mid"); w.classList.remove("warn");
  w.firstChild.style.width = "100%";
  setLeft("—");
}
function startTimer(sec, onEnd){
  stopTimer(); if(!sec) return;
  var w = $("timerWrap"), bar = w.firstChild;
  curWait = sec; remain = sec;
  w.classList.add("on"); bar.style.width = "100%";
  setLeft(Math.ceil(sec) + "s");
  timerId = setInterval(function(){
    remain -= 0.1;
    var p = Math.max(0, remain/curWait) * 100;
    bar.style.width = p + "%";
    setLeft(Math.max(0, Math.ceil(remain)) + "s");
    /* 三档颜色：充足=绿，过半=黄，见底=红（红档同时标记"慌张"，会影响结局判定用语） */
    if(p < 33){
      w.classList.add("warn"); w.classList.remove("mid");
      if(RUN) RUN.flags.nervous = true;
    }else if(p < 60){
      w.classList.add("mid"); w.classList.remove("warn");
    }else{
      w.classList.remove("warn"); w.classList.remove("mid");
    }
    if(remain <= 0){ clearInterval(timerId); timerId = null; onEnd(); }
  }, 100);
}

/* ---------------- 取值 ---------------- */
var vk = null;
/* 本局布置 → 文案里的变量。主线不是固定的：起火位置、门的状态、能开的窗、绿门在哪边多远，每局都不一样 */
function tok(s){
  if(!RUN) return s;
  var sideWord = RUN.crossSide === "left" ? UI.sideLeft
               : RUN.crossSide === "right" ? UI.sideRight : UI.sideBehind;
  var fireWord = RUN.fire === "front" ? UI.fireFront : UI.fireRear;
  var toolWord = !RUN.carried ? (RUN.flags.tool === "ext" ? UI.toolExt : UI.toolNone)
               : (RUN.flags.tool === "ext" ? UI.toolExt : UI.toolHammer);
  var regionWord = RUN.region === "door" ? UI.regionDoor
                 : RUN.region === "win" ? UI.regionWin
                 : RUN.region === "tunnel" ? UI.regionTunnel : UI.regionCar;
  return String(s || "")
    .replace(/\{seat\}/g, P.seats[RUN.seat])
    .replace(/\{side\}/g, sideWord)
    .replace(/\{dist\}/g, String(RUN.crossDist))
    .replace(/\{fire\}/g, fireWord)
    .replace(/\{wins\}/g, String(RUN.winOpen))
    .replace(/\{tool\}/g, toolWord)
    .replace(/\{region\}/g, regionWord);
}

/* 手绘场景图：每个节点/变体一张，跟着文字一起出现。
   映射表在 assets/sketches.js（window.SKETCHES），找不到就安静跳过，不影响游戏。 */
function showSketch(id, vk){
  var box = $("sketch");
  if(!box) return;
  var map = window.SKETCHES || {};
  var src = map[id + ":" + vk] || map[id];
  if(!src){ box.style.display = "none"; box.innerHTML = ""; return; }
  box.innerHTML = '<img src="' + src + '" alt="">';
  box.style.display = "block";
}
function hideSketch(){
  var box = $("sketch");
  if(box){ box.style.display = "none"; box.innerHTML = ""; }
}
function nodeText(id){
  var pk = P.nodes[id];
  if(!pk) return "";
  var t = pk.t;
  if(pk.v){
    var entry = pk.v[vk];
    if(!entry){
      var keys = Object.keys(pk.v);
      entry = pk.v[keys[0]];
    }
    t = entry ? entry.t : "";
  }
  return tok(t);
}
function nodeChoices(id){
  var g = G[id], pk = P.nodes[id];
  var logic = (typeof g.ch === "function") ? g.ch() : g.ch;
  var labels;
  if(pk.v){
    var entry = pk.v[vk] || pk.v[Object.keys(pk.v)[0]];
    labels = (entry && entry.c) || [];
  }else{
    labels = pk.c || [];
  }
  return logic.map(function(x,i){
    return {t: tok(labels[i] || ""), n:x.n, cost:x.cost||0, smoke:x.smoke||0, do:x.do};
  });
}

/* ---------------- 标记 ---------------- */
/* 现在你在车厢的哪一块——突发会把你推回/推到另一块，主线随之改道 */
var REGION_OF = {
  start:"car", sleep:"car", shout:"car", look:"car", bag:"car", alarm:"car",
  door_help:"car", hammer:"car", no_hammer:"car", headrest:"car", hammer_help:"car", got_hammer:"car",
  push_fail:"car", push_window:"car", let_others:"car", hatch:"car", look_back:"car",
  at_door:"door", valve:"door", pull_retry:"door", door_open:"door", wait_aid:"door", driver_helps:"door",
  out_window:"win", out_cut:"tunnel", out_clean:"tunnel", tunnel:"tunnel", cross:"tunnel"
};
function markFlags(id){
  if(!RUN) return;
  var f = RUN.flags;
  if(REGION_OF[id]) RUN.region = REGION_OF[id];
  if(id === "valve") f.valve = true;
  if(id === "got_hammer"){ f.tool = f.tool || "hammer"; RUN.carried = true; }
  if(id === "headrest"){ f.bar = true; f.tool = f.tool || "bar"; }
  if(id === "no_hammer"){ f.ext = true; f.tool = f.tool || "ext"; }
  if(id === "push_window" && RUN.window) f.window = true;
  if(id === "out_clean" && RUN.window) f.window = true;
  if(id === "hatch") f.hatch = true;
  if(id === "wait_aid" || id === "let_others") f.aid = true;
  if(id === "driver_helps") f.driverHelped = true;
  if(id === "hammer" && RUN.hammer === "gone") f.sawEmptyRack = true;
}

/* ---------------- 渲染 ---------------- */
var locked = true, newlyThisRun = [], lastCost = 0, hesitate = 0;
function render(id){
  var g = G[id];
  if(!g) return;
  cancelPendingArm();
  if(g.redirect){ var r = g.redirect(); if(r) return render(r); }
  /* 突发是零成本插叙：在"目标节点刚要点亮、还没真正进入"之前插入。
     记下原本要进入的节点和那一步的动作成本，事件处理完就接回它——
     已答过的选项不会被重新摆出来，动作秒数也不会重复计。 */
  if(S.step >= 1 && !g.end && !g.dead && !g.ev && !g.setup){
    var evIdx = pickEvent();
    if(evIdx !== null){
      RUN.pendingNode = id;
      RUN.pendingCost = lastCost;   // 原目标节点的动作成本，事件结束后原样接回
      lastCost = 0;
      return render("e" + evIdx);
    }
  }
  if(RUN){
    markFlags(id);
    RUN.path.push(id + ":" + (g.ev ? 0 : lastCost));  // 事件进入恒为 0，不吞掉动作成本
    if(!g.ev) lastCost = 0;
  }

  locked = false;
  hesitate = 0;
  S.step++;
  vk = g.v ? g.v() : null;
  showSketch(id, vk);

  if(g.sm) S.smoke += g.sm * (RUN ? RUN.smokeRate : 1);
  if(!g.end && !g.dead && mind() <= 0){ paint(); stopTyping(); stopTimer(); return render("d_smoke_generic"); }

  var body = nodeText(id);

  cardsEl.innerHTML = "";
  if(i18n_cards && g.setup && RUN){
    var sideWord = RUN.crossSide === "left" ? UI.sideLeft
                 : RUN.crossSide === "right" ? UI.sideRight : UI.sideBehind;
    var vals = [
      P.seats[RUN.seat],
      RUN.fire === "front" ? UI.fireFront : UI.fireRear,
      RUN.doorState === "ok" ? UI.doorOk : (RUN.doorState === "jam" ? UI.doorJam : UI.doorDead),
      RUN.window ? UI.winYes : UI.winNo,
      RUN.smokeRate >= 1.15 ? P.ui.smokeFast : (RUN.smokeRate <= 0.9 ? P.ui.smokeSlow : P.ui.smokeNormal),
      RUN.helper ? P.ui.helperYes : P.ui.helperNo,
      sideWord + " " + RUN.crossDist + "m",
      RUN.valveOk ? P.ui.valveOk : P.ui.valveDead
    ];
    for(var ci=0; ci<vals.length; ci++){
      var d = document.createElement("div");
      d.className = "card";
      var b = document.createElement("b");
      b.textContent = P.cardLabels[ci] || "";
      d.appendChild(b); d.appendChild(document.createTextNode(vals[ci]));
      cardsEl.appendChild(d);
    }
  }

  curIsEvent = !!g.ev;
  paint();
  sceneEl.style.display = "block";
  choicesEl.innerHTML = "";
  choicesEl.classList.remove("fade");
  $("timerWrap").classList.remove("on");

  if(g.end || g.dead){
    stopTimer(); stopTyping();
    sceneEl.innerHTML = hl(body);
    renderEnd(g, id);
    return;
  }

  /* 进度条常显：进入这一步就亮起来（满格绿），读完文字开始流出黄、红 */
  idleTimer();

  typeOut(body, function(){
    buildChoices(id);
    var left = TIME_CAP - S.t;
    if(left <= 0){ locked = true; stopTyping(); return render("d_timeout"); }
    /* 思考时间 = 每分钟字数友好的下限 + 节点自带的宽限，按难度缩放；
       第一次超时不判死，只涨烟并缩短下一次窗口，第二次才算"愣住"。 */
    var wait = Math.round((DIFF.grace || 12) + (g.w || 20) * DIFF.mult);
    /* 决策窗口是真实秒数，但绝不能越过 90 秒预算的剩余额度；剩余多少就给多少 */
    wait = Math.max(1, Math.min(wait, 60, left));
    pendingArm = setTimeout(function(){
      pendingArm = null;
      if(locked) return;
      armThink(wait);
    }, DIFF.buffer);
  });
}
function armThink(wait){
  startTimer(wait, function(){
    if(locked) return;
    hesitate++;
    if(hesitate < 2){
      /* 第一次犹豫：只涨烟、缩短下一次决策窗口。
         绝不偷偷改 S.t —— 用时必须逐项等于轨迹上的行动成本，否则成绩被服务端判废。 */
      S.smoke += 6 * RUN.smokeRate;
      paint();
      sceneEl.innerHTML = hl(fullText) + '<p class="nudge">' + (P.ui.hesitate || "") + "</p>";
      if(mind() <= 0){
        locked = true;
        setTimeout(function(){ render("d_smoke_generic"); }, 600);
        return;
      }
      armThink(Math.max(5, Math.round(wait * 0.6)));
      return;
    }
    locked = true;
    sceneEl.textContent += "\n\n" + P.ui.frozen;
    setTimeout(function(){ render("d_frozen"); }, 700);
  });
}
var i18n_cards = true;

function buildChoices(id){
  var list = nodeChoices(id);
  /* 选项顺序每局随机：没有"第 2 个永远是正确选项"这回事，只能读当前局面 */
  var noShuffle = (typeof window !== "undefined" && window.__TFE_NO_SHUFFLE__);
  if(!noShuffle){
    for(var s = list.length - 1; s > 0; s--){
      var j = Math.floor(R() * (s + 1));
      var tmp = list[s]; list[s] = list[j]; list[j] = tmp;
    }
  }
  choicesEl.innerHTML = "";
  list.forEach(function(c, i){
    var b = document.createElement("button");
    b.className = "opt";
    b.innerHTML = '<span class="idx">' + String(i+1).padStart(2,"0") + '</span>' + c.t;
    b.onclick = function(){
      if(locked) return;
      locked = true;
      if(S.step === 1) unlock("first_step");
      stopTimer(); stopTyping(); cancelPendingArm();
      /* 轨迹、账本、S.t 只认同一口径：动作原始代价 × TIME_SCALE 之后的秒数 */
      var stepCost = Math.round((c.cost || 0) * TIME_SCALE);
      var left = TIME_CAP - S.t;
      lastCost = Math.min(stepCost, Math.max(0, left));
      if(c.do) c.do();
      if(stepCost > left){
        /* 触到 90 秒硬线：只扣掉剩下的额度，轨迹末项也记这个数，保证三项相加一致 */
        S.t = TIME_CAP; S.log.push(lastCost); paint();
        return render("d_timeout");
      }
      S.t += stepCost;
      S.log.push(lastCost);
      if(c.smoke) S.smoke += c.smoke * RUN.smokeRate;
      paint();
      render(c.n);
    };
    choicesEl.appendChild(b);
  });
  choicesEl.classList.add("fade");
}

/* ---------------- 结算 ---------------- */
/* 评级只看两件事：活着出来的用时，和吸了多少烟 */
function gradeOf(isGood){
  if(!isGood) return "N";
  var sm = Math.min(100, S.smoke);
  if(S.t <= 60 && sm < 25) return "SSR";
  if(S.t <= 75 && sm < 50) return "SR";
  return "R";
}
function gradeDesc(g){
  return g === "SSR" ? UI.gradeSSR : g === "SR" ? UI.gradeSR : g === "R" ? UI.gradeR : UI.gradeN;
}

function renderEnd(g, id){
  var isGood = !!g.end;
  if(endData().indexOf(id) < 0){ var e2 = endData(); e2.push(id); lsSet(K_END, e2); }
  var got = evaluateEnd(g, id);
  paintCollect(); renderAch();

  var box = document.createElement("div");
  box.className = "verdict " + (isGood ? "good" : "bad");
  var html = "";
  var gd = gradeOf(isGood);
  S.grade = gd;
  if(isGood){
    html += "<h2>" + UI.verdictTitle + "</h2>";
    html += '<div class="grade g-' + gd + '">' + gd + "</div>";
    html += '<div class="gdesc">' + gradeDesc(gd) + "</div>";
    html += '<div class="tag">' + UI.survived + "</div>";
    html += '<div class="tag">' + fmt(UI.statLine, {t:S.t, s:Math.min(100, Math.round(S.smoke))}) + "</div>";
  }else{
    html += "<h2>" + UI.verdictTitle + "</h2>";
    html += '<div class="grade g-N">N</div>';
    html += '<div class="gdesc">' + gradeDesc("N") + "</div>";
    html += '<div class="tag">' + (P.nodes[id].d || UI.died) + "</div>";
    html += '<div class="tag">' + fmt(UI.statLine, {t:S.t, s:Math.min(100, Math.round(S.smoke))}) + "</div>";
  }
  if(S.log && S.log.length){
    html += '<div class="tag ledger">' + fmt(UI.ledgerTpl, {list:S.log.join(" + "), t:S.t}) + "</div>";
  }
  var l = P.nodes[id].l;
  if(l && l.length){
    html += '<h2 style="margin-top:16px">' + UI.review + "</h2>";
    l.forEach(function(x){ html += "<p>· " + x + "</p>"; });
  }
  if(!isGood && P.advice && P.advice[id]){
    html += '<h2 style="margin-top:16px">' + UI.advice + "</h2>";
    html += '<p class="advice">→ ' + P.advice[id] + "</p>";
  }
  html += '<div class="meta">' + fmt(UI.meta, {
    d: P.diff[DIFF.key].name, seed: seed,
    a: endIndex(id), b: endTotal()
  }) + "</div>";
  box.innerHTML = html;
  choicesEl.innerHTML = "";
  choicesEl.appendChild(box);

  if(got.length){
    var st = document.createElement("div");
    st.className = "steam";
    var h = "<b>" + fmt(UI.steamNew, {n:got.length}) + "</b><ul>";
    got.forEach(function(aid){
      h += "<li>" + ACH[ACH_IDX[aid]].name + "</li>";
    });
    h += "</ul>";
    st.innerHTML = h;
    var link = document.createElement("a");
    link.textContent = UI.steamOpen;
    link.onclick = function(){ openAch(); };
    st.appendChild(link);
    choicesEl.appendChild(st);
  }

  var wrap = document.createElement("div");
  wrap.style.marginTop = "18px";
  var btn = document.createElement("button");
  btn.id = "restart"; btn.textContent = UI.restart;
  btn.onclick = function(){ start(); };
  wrap.appendChild(btn);

  if(CONFIG.statsUrl){
    var sbtn = document.createElement("button");
    sbtn.id = "scoreBtn";
    sbtn.className = "ghost";
    sbtn.textContent = UI.scoreBtn;
    sbtn.onclick = function(){ window.open(scoreIssueUrl(), "_blank"); };
    wrap.appendChild(sbtn);
    var tip = document.createElement("div");
    tip.className = "scoretip";
    tip.textContent = UI.scoreHint;
    wrap.appendChild(tip);
  }
  choicesEl.appendChild(wrap);
}

/* ---------------- 成就 ---------------- */
function unlock(id){
  var d = achData();
  if(d[id]) return false;
  d[id] = Date.now();
  lsSet(K_ACH, d);
  newlyThisRun.push(id);
  toastQueue.push(id);
  if(!toastBusy) nextToast();
  return true;
}
var toastQueue = [], toastBusy = false;
function nextToast(){
  if(!toastQueue.length){ toastBusy = false; return; }
  toastBusy = true;
  var a = ACH[ACH_IDX[toastQueue.shift()]];
  var el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = '<div class="t">' + UI.achUnlocked + '</div><div class="n">' + a.name + "</div>";
  document.body.appendChild(el);
  setTimeout(function(){
    el.style.animation = "toastOut .4s ease both";
    setTimeout(function(){ el.remove(); nextToast(); }, 400);
  }, 2500);
}
function evaluateEnd(g, id){
  var before = Object.keys(achData()).length;
  var f = RUN.flags;
  if(g.end){
    unlock("survive");
    if(DIFF.key === "easy") unlock("survive_easy");
    if(DIFF.key === "hard") unlock("survive_hard");
    if(S.t <= 60) unlock("fast60");
    if(!f.nervous) unlock("steady");
    if(RUN.eventsFired === 0) unlock("no_event");
    if(RUN.eventsFired >= 2) unlock("cursed");
    if(f.valve) unlock("valve_master");
    if(f.window) unlock("window_master");
    if(f.ext) unlock("ext_master");
    if(f.aid) unlock("last_out");
    if(f.driverHelped) unlock("good_driver");
    if(S.smoke > 75) unlock("high_smoke");
  }else if(END_MAP[id]){
    unlock(END_MAP[id]);
  }
  if(RUN.hammer === "gone" && f.sawEmptyRack) unlock("no_hammer");
  var c = endData().length;
  if(c >= 8) unlock("veteran");
  if(c >= 16) unlock("completionist");
  return newlyThisRun.slice();
}

function renderAch(){
  var d = achData();
  var got = 0;
  ACH.forEach(function(a){ if(d[a.id]) got++; });
  $("achCount").textContent = got + " / " + ACH.length;
  $("achBar").style.width = (got / ACH.length * 100) + "%";
  if($("achTip")){
    $("achTip").textContent = UI.achTip + (GLOBAL && GLOBAL.players
      ? "　·　" + fmt(UI.pctPlayers, {n:GLOBAL.players})
      : "　·　" + UI.statsEmpty);
  }

  var order = ACH.slice().sort(function(a,b){
    var ua = d[a.id] ? 1 : 0, ub = d[b.id] ? 1 : 0;
    return ub - ua;
  });
  var html = "";
  order.forEach(function(a){
    var on = !!d[a.id];
    var hid = a.hidden && !on;
    var cls = "arow" + (on ? " on" : "") + (hid ? " hid" : "");
    var nm = hid ? "???" : a.name;
    var ds = hid ? UI.achHidden : a.desc;
    var pct = "";
    if(GLOBAL && GLOBAL.players > 0 && GLOBAL.ach && GLOBAL.ach[a.id] !== undefined){
      pct = '<span class="pct">' + (GLOBAL.ach[a.id] / GLOBAL.players * 100).toFixed(1) + "%</span>";
    }
    var when = "";
    if(on){
      var dt = new Date(d[a.id]);
      when = (dt.getMonth()+1) + "-" + (dt.getDate()<10?"0":"") + dt.getDate();
    }
    html += '<div class="' + cls + '"><i>' + (on ? "★" : "○") + '</i><div><h4>' + nm + pct
      + "</h4><p>" + ds + "</p></div>" + (when ? '<span class="when">' + when + "</span>" : "") + "</div>";
  });
  $("achList").innerHTML = html;
}

/* ---------------- 全球统计（GitHub Issue + Actions 聚合，无需任何服务器） ---------------- */
var GLOBAL = null, STARS = null;
var K_SUBMIT = "tfe_submit_v1";
function statsSrc(){
  var u = CONFIG.statsUrl || "";
  if(!u) return "";
  return u + (u.indexOf("?") < 0 ? "?" : "&") + "v=" + Math.floor(Date.now() / 300000);
}
function loadGlobal(cb){
  if(!statsSrc()){ if(cb) cb(null); return; }
  fetch(statsSrc()).then(function(r){ return r.json(); }).then(function(d){
    GLOBAL = (d && d.players) ? d : null; if(cb) cb(GLOBAL);
  }).catch(function(){ GLOBAL = null; if(cb) cb(null); });
}
function scoreIssueUrl(){
  /* 成绩单只有一个来源：这局的轨迹。整条 issue 正文就是一行受校验的载荷，
     多一个字、事后编辑过，服务端都会判作废。 */
  var payload = "<!-- TFE2 d=" + DIFF.key
    + " s=" + seed
    + " t=" + S.t
    + " sm=" + Math.min(100, Math.round(S.smoke))
    + " r=" + (S.grade || "R")
    + " path=" + RUN.path.join(",") + " -->";
  var title = "[成绩] " + (S.grade || "R") + " · " + S.t + "s · "
    + new Date().toISOString().slice(0, 10);
  return "https://github.com/" + CONFIG.repo + "/issues/new?labels=score"
    + "&title=" + encodeURIComponent(title)
    + "&body=" + encodeURIComponent(payload);
}
function loadStars(){
  fetch("https://api.github.com/repos/" + CONFIG.repo)
    .then(function(r){ return r.json(); })
    .then(function(d){ if(d && d.stargazers_count !== undefined){ STARS = d.stargazers_count; paintStarNote(); } })
    .catch(function(){});
}
function paintStarNote(){
  var el = $("starNote");
  if(!el) return;
  var bits = [];
  if(STARS !== null) bits.push(fmt(UI.starCount, {n:STARS}));
  bits.push(UI.starGate);
  el.textContent = bits.join("　·　");
}

/* ---------------- 友链 ---------------- */
function paintLinks(){
  var box = $("links");
  if(!box || !P.links || !P.links.length) return;
  var html = '<h3 class="lhead">' + UI.linksTitle + "</h3><div class=\"lgrid\">";
  P.links.forEach(function(l){
    html += '<a class="lcard" href="' + l.u + '" target="_blank" rel="noopener">'
      + "<b>" + l.n + "</b><span>" + l.d + "</span></a>";
  });
  html += "</div>";
  box.innerHTML = html;
}

/* ---------------- 开场 ---------------- */
function paintIntro(){
  document.documentElement.lang = P.meta.html;
  document.title = UI.pageTitle;
  $("title").innerHTML = UI.titleHtml;
  $("subtitle").textContent = UI.subtitle;
  $("intro1").textContent = UI.intro1;
  $("introRule").textContent = UI.introRule;
  if($("timeHow")) $("timeHow").textContent = UI.timeHow || "";
  $("achTitle").textContent = UI.achWall;
  $("achTip").textContent = UI.achTip;
  $("foot").innerHTML = UI.foot;
  $("starNote").className = "starnote";
  paintStarNote();

  var lw = $("langs");
  lw.innerHTML = "";
  LANGS.forEach(function(k, i){
    if(!I18N[k]) return;
    if(i) lw.appendChild(document.createTextNode(" / "));
    var a = document.createElement("a");
    a.textContent = I18N[k].meta.label;
    a.href = "?lang=" + k;
    a.setAttribute("hreflang", k === "zh" ? "zh-Hans" : k);
    if(k === LANG){ a.className = "on"; a.setAttribute("aria-current", "page"); }
    lw.appendChild(a);
  });

  var box = $("diffs");
  box.innerHTML = "";
  ["easy","normal","hard"].forEach(function(k){
    var d = DIFFS[k], t = P.diff[k];
    var b = document.createElement("button");
    b.className = "diff";
    b.innerHTML = '<div class="top"><span class="nm">' + t.name + '</span><span class="sb">' + t.sub + "</span></div>"
      + '<div class="note">' + t.note + "</div>";
    b.onclick = function(){
      DIFF = d;
      Array.prototype.forEach.call(box.children, function(c){ c.classList.remove("sel"); });
      b.classList.add("sel");
      var beg = $("begin");
      beg.classList.remove("off");
      beg.textContent = fmt(UI.beginWith, {d:t.name});
    };
    box.appendChild(b);
  });

  $("begin").textContent = UI.begin;
  $("achBtn").textContent = UI.achWall;
  document.querySelectorAll("[data-i18n]").forEach(function(el){
    var key = el.getAttribute("data-i18n");
    if(UI[key]) el.textContent = UI[key];
  });
  paintCollect();
}

function paintCollect(){
  $("collect").textContent = fmt(UI.collectTpl, {
    a: endData().length, b: endTotal(),
    c: Object.keys(achData()).length, d: ACH.length
  });
}

function openAch(){
  renderAch();
  $("achModal").classList.add("on");
  loadGlobal(function(){ renderAch(); });
}

/* ---------------- 启动 ---------------- */
/* ---------------- 更新公告（每次刷新都会弹，关掉只对本页有效） ---------------- */
function paintNews(){
  var n = P.news, list = $("newsList");
  if(!n || !list) return;
  $("newsTitle").textContent = n.title;
  $("newsKicker").textContent = n.kicker || "";
  var ul = list;
  ul.innerHTML = "";
  (n.items || []).forEach(function(x){
    var li = document.createElement("li");
    li.textContent = x;
    ul.appendChild(li);
  });
  $("newsCta").textContent = n.cta || "OK";
}
function openNews(){
  var m = $("newsModal");
  if(!m) return;
  paintNews();
  m.classList.add("on");
}
function closeNews(){ $("newsModal").classList.remove("on"); }

function start(){
  stopTimer(); stopTyping(); cancelPendingArm(); hesitate = 0;
  seed = (Math.random()*1e9) >>> 0;
  R = mulberry32(seed);
  S = {smoke:0, t:0, step:0, log:[]};
  lastCost = 0;
  newlyThisRun = [];
  rollRun();
  $("intro").style.display = "none";
  $("hud").style.display = "block";
  $("foot").style.display = "block";
  $("foot").innerHTML = UI.foot;
  $("difTag").textContent = P.diff[DIFF.key].name;
  cardsEl.innerHTML = "";
  choicesEl.innerHTML = "";
  render("start");
  window.scrollTo({top:0, behavior:"instant"});
}

document.addEventListener("DOMContentLoaded", function(){
  sceneEl = $("scene"); choicesEl = $("choices"); cardsEl = $("cards");
  sceneEl.addEventListener("click", skipTyping);
  $("begin").onclick = function(){ if(DIFF) start(); };
  $("achBtn").onclick = openAch;
  $("achClose").onclick = function(){ $("achModal").classList.remove("on"); };
  $("achModal").addEventListener("click", function(e){ if(e.target === this) this.classList.remove("on"); });
  document.addEventListener("keydown", function(e){ if(e.key === "Escape") $("achModal").classList.remove("on"); });

  var nClose = $("newsClose"), nCta = $("newsCta"), nModal = $("newsModal");
  if(nClose) nClose.onclick = closeNews;
  if(nCta) nCta.onclick = closeNews;
  if(nModal) nModal.addEventListener("click", function(e){ if(e.target === this) closeNews(); });
  document.addEventListener("keydown", function(e){ if(e.key === "Escape" && nModal && nModal.classList.contains("on")) closeNews(); });

  var sb = $("starBtn");
  sb.href = "https://github.com/" + CONFIG.repo;
  sb.addEventListener("click", function(){ setTimeout(loadStars, 1200); });

  paintIntro();
  openNews();
  paintLinks();
  renderAch();
  loadGlobal(function(){ renderAch(); });
  loadStars();
});
})();
