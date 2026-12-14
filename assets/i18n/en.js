window.I18N = window.I18N || {};
I18N.en = {
meta:{label:"English", html:"en"},
ui:{
  pageTitle:"Tunnel Fire Escape Sim · 90 Seconds | Survival Decision Game",
  titleHtml:'TUNNEL · <span>90 SECONDS</span>',
  subtitle:"SURVIVAL　DECISION　SIM",
  intro1:"02:17 a.m. A long-distance sleeper coach, deep inside a mountain expressway tunnel. Thirty meters ahead, a truck is on fire.",
  introRule:"Every run has a different bus: is the hammer in its bracket, can the window open, what will the driver do, is there anyone in this coach worth relying on. One wrong move and the rest of the road is gone.",
  begin:"PICK A DIFFICULTY",
  beginWith:"Start on “{d}”",
  collectTpl:"Endings {a} / {b}　·　Achievements {c} / {d}",
  timeHow:"How the clock works: every choice is one real action, and the run total is the sum of those action costs — walking, breaking a window, crossing a passage each carry their own seconds. Reading and clicking speed add nothing. The DECIDE bar is a separate real-seconds window per step: freeze once and the smoke rises and the next window shrinks; freeze twice and you are frozen. It never touches the 90-second action budget, which is identical on all three difficulties.",
  achWall:"ACHIEVEMENTS",
  achTip:"Hidden achievements show as question marks until earned. Percentages come from player submissions; only accounts that starred this repo are counted, verified by GitHub itself — not by a local flag.",
  achHidden:"Condition unknown. It reveals itself once earned.",
  achUnlocked:"ACHIEVEMENT UNLOCKED",
  eventTag:"SUDDEN",
  hudSmoke:"SMOKE", hudMind:"MIND", hudClock:"TIME", hudTimer:"DECIDE",
  budgetTpl:"actions {u}s · {l}s left",
  hesitate:"You have not moved — the smoke is rising and your next decision window is shorter. Freeze once more and your legs will not move.",
  ledgerTpl:"Time ledger: {list} = {t}s",
  stepTpl:"Step {n}",
  smokeFast:"very fast", smokeSlow:"slow", smokeNormal:"normal",
  helperYes:"at least one person who can help", helperNo:"everyone for themselves",
  frozen:"……you froze.",
  verdictTitle:"RUN RESULT",
  survived:"SURVIVED", died:"DIED",
  statLine:"{t}s elapsed · final smoke density {s}%",
  advice:"Next run, try this",
  review:"Debrief · what went wrong",
  meta:"Difficulty {d}　·　seed #{seed}　·　endings {a} / {b}",
  steamNew:"{n} achievement(s) unlocked this run",
  steamOpen:"Open the achievement wall →",
  restart:"ROLL A NEW BUS",
  starCount:"{n} stars worldwide",
  starDone:"Submitted, awaiting GitHub verification",
  starGate:"Only submissions from accounts that starred the repo are counted",
  linksTitle:"FRIENDS",
  scoreBtn:"SUBMIT TO GLOBAL BOARD",
  scoreHint:"You do not type a score — the run produces it. The button opens a ready-made GitHub submission; change a single character and the server throws it out. Edited bodies and impossible routes are rejected.",
  pctLocked:"Counted after you submit",
  statsEmpty:"No scores submitted yet — you can be the first: hit SUBMIT TO GLOBAL BOARD on the result screen",
  pctPlayers:"{n} players worldwide",
  gradeSSR:"Clean escape: fast, and almost nothing breathed in",
  gradeSR:"Solid escape: right route, acceptable cost",
  gradeR:"You got out, but you left far too much time in the smoke",
  gradeN:"You did not get out. This run is rated N.",
  timeoutTag:"90 seconds up",
  sideLeft:"left", sideRight:"right", sideBehind:"back the way you came",
  fireFront:"the front of the bus", fireRear:"the rear of the bus",
  doorOk:"opens", doorJam:"buckled, jammed", doorDead:"release valve destroyed",
  valveOk:"knob intact", valveDead:"knob already snapped off",
  winCount:"{n}", winYes:"red handle · opens outward", winNo:"tempered glass · strike the corners",
  toolNone:"your hands are empty", toolHammer:"you have a safety hammer", toolExt:"you are carrying a fire extinguisher",
  regionCar:"in the aisle", regionDoor:"at the door", regionWin:"at a window", regionTunnel:"outside the coach",
  foot:"A tunnel coach fire escape training simulation. The scenario is fictional and does not depict any real accident or person.<br>Escape points follow general coach and tunnel fire-safety practice."
},
seats:["lower berth, aisle side","lower berth, window side","upper berth, middle","upper berth, aisle side"],
cardLabels:["SEAT","SMOKE FROM","DOOR","OPEN WINDOWS","SMOKE","PEOPLE","GREEN DOOR","RELEASE VALVE"],
  links:[
  {n:"ShuangxiuGo",d:"Company ratings for real days off",u:"https://dujeongil-galaxy.github.io/shuangxiugou/"},
  {n:"Dating Data Fact-Check",d:"Fact-checking and scam-prevention guide",u:"https://dujeongil-galaxy.github.io/dating-data-factcheck/"},
  {n:"Why I Like Korea",d:"On cats, kindness and clear-eyed affection",u:"https://dujeongil-galaxy.github.io/why-i-like-korea/"},
  {n:"Putian Hospital List",d:"Public-data list to check before a visit",u:"https://dujeongil-galaxy.github.io/putian-hospital-list/"},
  {n:"ETC Fees, Compared",d:"What automakers charge for ETC and driver assist",u:"https://dujeongil-galaxy.github.io/etc-fee-comparison/"},
  {n:"Chengdu Metro: 16 Years",d:"One line to 758 km, the network visualised",u:"https://dujeongil-galaxy.github.io/chengdu-metro-16-years/"},
  {n:"Do Crabs Feel Pain?",d:"Notes on pain in crustaceans",u:"https://dujeongil-galaxy.github.io/crab-pain/"},
  {n:"Japan Incident Records",d:"Public record of two incidents and their timelines",u:"https://dujeongil-galaxy.github.io/jp-attacks/"},
  {n:"Tunnel Fire Escape Guide",d:"Three-second decisions, one-minute checklist",u:"https://dujeongil-galaxy.github.io/tunnel-fire-escape/"},
  {n:"After the Camps",d:"The 2016 Zhaodong case, documented",u:"https://dujeongil-galaxy.github.io/internet-addiction-camps/"},
  {n:"Parenting: The Switch Refund Debate",d:"parenting and gaming views after a saved-up console was refunded",u:"https://dujeongil-galaxy.github.io/parenting-switch-refund-debate/"}
  ],
diff:{
  easy:{name:"LEISURELY",sub:"read at your pace",note:"Text types out, then a 3-second buffer before the timer starts. The 90-second budget is the same for everyone."},
  normal:{name:"DEFAULT",sub:"read, then move",note:"Timer starts 1.5s after the text finishes. Standard thinking time per step."},
  hard:{name:"HARDCORE",sub:"no time to blink",note:"Text appears instantly and the clock runs at once. Thinking time per step is cut by 28%, and events hit more often."}
},
ev:[
  "Someone slams into you from the side and whatever you were holding flies out of your hand, bounces twice in the dark and is gone. You have nothing now.",
  "Another thud behind you. Fire rolls over from the front and heat drags along the floor onto your legs. The smoke thickens much faster now.",
  "You reach for the knob and it goes soft under your fingers — the shaft snaps off in your hand. That door will never respond again.",
  "Someone shoves past you and pins the escape window with their body, shouting to go first. The handle is jammed. It will not open.",
  "The person who was helping you is dragged away by the arm and vanishes mid-shout. You are on your own now.",
  "Every ceiling light pops out at once, emergency lamps included. Whatever your hand reaches for, there is nothing to see.",
  "The aisle ahead is blocked by a suitcase thrown loose from a rack. You have to go around it, or climb over. That costs you a dozen seconds."
],
ach:[
  ["First Step","Make your first decision on this bus."],
  ["Still Standing","Walk out of this fire alive."],
  ["Unhurried","Survive on Leisurely difficulty."],
  ["Hardcore Survivor","Survive on Hardcore difficulty."],
  ["Sixty Seconds","Reach the cross passage in 60 seconds or less."],
  ["No Hesitation","Finish a run without the timer ever dropping below one third."],
  ["Tailwind","Survive a run in which no random event occurred at all."],
  ["When It Rains","Survive after being hit by both random events."],
  ["The Red Knob","Escape by opening the door with the emergency release valve."],
  ["The Window That Opens","Climb out through an openable emergency window."],
  ["Second Use of an Extinguisher","With no hammer left on the bus, break the window with an extinguisher base."],
  ["Last One Off","Send the others out first and leave the coach last."],
  ["This Time the Driver Was Right","Meet a driver who really does come back for the release valve, and get off with him."],
  ["Wait","Die because you handed your first move to someone else."],
  ["Door","Die at a door that would not open."],
  ["Glass","Die against tempered glass that would not break."],
  ["Smoke","Die of smoke inhalation."],
  ["Direction","Die running the wrong way inside the tunnel."],
  ["All Six Empty","Hidden achievement."],
  ["Razor's Edge","Hidden achievement."],
  ["Looking Back","Hidden achievement."],
  ["Veteran Passenger","Hidden achievement."],
  ["Last One Alive","Hidden achievement."]
],
advice:{
  d_hatch:"The roof hatch opens into the tunnel crown — the hottest, thickest smoke. In a tunnel fire, never go up; go sideways to a cross-passage.",
  d_wait_driver:"The driver may already be gone. Do not stake your life on someone you cannot see — open it yourself.",
  d_dark:"Dark is not an exit. Move along the wall, test doors with the back of your hand, count them.",
  d_frozen:"Freezing is the most expensive choice. Make an imperfect decision within three seconds.",
  d_bag:"A bag is not worth this. Empty hands, head low, go.",
  d_pull:"Pulling the handle only fights the latch, not the air pressure. Release the pressure with the red knob above the frame, then push.",
  d_timeout:"90 seconds is a hard line. Fewer turns, fewer second thoughts, keep it to three moves.",
  d_wait_crowd:"Everyone piling at one door is a queue for smoke. On entering, count the openings: any openable window, any second door.",
  d_smoke_generic:"Smoke kills, not flames. Every step, ask: will this make me breathe more of it?",
  d_back:"Turning back means walking into the smoke. Exits in a tunnel are side cross-passages — find the green door first.",
  d_knock:"Knocking and shouting buys no air. Find a window or door you can open yourself.",
  d_weak:"Tempered glass needs a hard point and a corner. No hammer? Grab the extinguisher and strike with the base — not your elbow, phone or heel.",
  d_fire:"The bright end is the front of the coach, and the fire is there. Follow markings, not brightness — green door, cross-passage.",
  d_breath:"One lungful of hot smoke puts you down. Stay 30 cm off the floor, cover your mouth, take it one step at a time.",
  d_center:"The centre is the strongest part. Pick one corner (the lower one), keep hitting it until the whole pane goes.",
  d_phone:"A phone light in thick smoke mostly reflects back into your eyes. Bend low, follow the wall, feel your way with your feet.",
},
news:{title:"What's new", kicker:"v36 · 2026-12-07", cta:"Start / continue",
  items:['Sketches are larger now: full-width pictures with bigger text - no more squinting.','The hand-drawn sketches now appear in-game: each scene shows its sketch while you decide — you can follow what is happening without reading every line.','README is now four separate pages (中文 / English / 한국어 / 日本語) with hyperlinks at the top — no more one page mixing four languages.','New: 68 hand-drawn scene sketches, one per story beat — the picture tells you what happened without reading. Open the gallery to follow the plot in order; each has a stage tag (escape / door / tools / glass / tunnel / death / sudden / resume).','Random events fixed: they now carry a clear "SUDDEN" tag, do not hit every run, and always change your main line when they do — hammer knocked away, valve snapped, escape window jammed, fire destroying a window. The damage is never quietly undone.','No more repeated questions: after an event you return to the node you were heading for, instead of being asked the same decisions again to burn your clock.','Glass is readable: the briefing card now says outright whether the window is "red handle · opens outward" or "tempered glass · strike the corners".','Timing is now one single ledger: the elapsed time equals the sum of the action seconds in your submitted path, so scores no longer get rejected as "time mismatch". Events and hesitation no longer deduct hidden seconds.','Fixed the blank option: after the emergency valve snaps, you no longer get a button numbered 02 with no text on it.','Breaking glass is no longer all-or-nothing: hammer, extinguisher base, or a headrest post all count. Only truly bare hands fail.','New seat-headrest branch: pull the whole headrest out, take the steel post, lever the window corner. One extra step, but it gets you out without a hammer.','Every death screen now ends with a Next run, try this line: one concrete tip for each of the 17 ways to die.','Ending counter fixed: 18 endings now (including the 90-second timeout and the jammed door), no more 17/16.']},
nodes:{
start:{t:"02:17. A long-distance sleeper coach. You are in the {seat}.\n\nA steady shuddering wakes you. Somewhere in the coach a voice mumbles: “Driver — did we blow a tyre?”\n\nYou turn over and look out through the gap in the curtain. Orange light is sweeping across the tunnel wall, patch after patch.\n\nThat is not a lamp.\n\nThirty meters ahead a truck is stopped across the lane, and a stack of woven sacks on its bed is giving off white smoke. The smoke spreads flat along the tunnel ceiling like a grey tongue, and it is crawling toward you from {fire}.",
  c:["Roll over and shut your eyes — the driver hasn't said anything, not my problem","Sit up and open the curtain to see exactly what is ahead","Shout forward: “Driver, what's going on?”"]},

sleep:{t:"You roll over and pull the blanket up. There's a driver, after all.\n\nHow long passes — three minutes, maybe five — you can't say. Then a sweet, burnt-plastic stench reaches your nose.\n\nSomeone is screaming.\n\nYou jerk upright. The coach is full of grey-white smoke, visibility under two meters; the figures in the upper berths float like shadows. You are coughing, your throat burning.",
  c:["Cover your mouth and nose, climb down at once, feel your way to the door","Reach for your phone and turn on the torch","Shout “nobody panic” and wait for others to move"]},

shout:{v:{
  fled:{t:"The driver glances back: “Sit down! Nobody move, I'll go and take a look.”\n\nHe pulls the door open and jumps down; it sighs shut behind him and the latch clicks. Through the glass you watch him walk briskly toward the tunnel mouth.\n\nThe coach goes quiet for two seconds. Some people lie back down. Someone rolls over and asks “what's up?”\n\nAnd you can see the smoke has already reached the top edge of the windows.",
    c:["Do as he says, sit back and wait — the driver must know what he's doing","Push into the aisle, wake everyone, and head for the door","Don't warn anyone; climb down and get to the door yourself"]},
  calling:{t:"The driver glances back: “Sit down! Nobody move, I'll go and take a look — probably nothing.”\n\nHe jumps down, the door sighs shut and latches, and he puts a phone to his ear.\n\nThe coach goes quiet for two seconds. Some people lie back down. Someone rolls over and asks “what's up?”\n\nAnd you can see the smoke has already reached the top edge of the windows.",
    c:["Do as he says, sit back and wait — the driver must know what he's doing","Push into the aisle, wake everyone, and head for the door","Don't warn anyone; climb down and get to the door yourself"]},
  helping:{t:"The driver glances back: “Nobody move! I'm getting the extinguisher!”\n\nHe drops out of the coach; you see him round the front and stoop to open the luggage bay.\n\nThe coach goes quiet for two seconds. Some people lie back down. Someone rolls over and asks “what's up?”\n\nAnd you can see the smoke has already reached the top edge of the windows.",
    c:["Do as he says, sit back and wait — the driver must know what he's doing","Push into the aisle, wake everyone, and head for the door","Don't warn anyone; climb down and get to the door yourself"]}
}},

look:{t:"You press your face to the glass.\n\nThe truck driver has just jumped down and is running back. The fire on the sacks has merged into one sheet of orange, and black smoke is packed thick against the tunnel ceiling, pushing toward the coach with the draught.\n\nYou count: about twenty meters ahead of the bus, there is a green door in the tunnel wall, with a lit sign above it.\n\nAnd your driver has just set the handbrake, stood up, and is walking toward the door.",
  c:["Push into the aisle, wake everyone, and squeeze toward the door","Deal with your bag and phone first","Don't warn anyone; climb down and get to the door yourself"]},

bag:{t:"You crouch to find your bag. The zip jams; you bend over it, fingers trembling. Your phone is under the pillow, so you reach for that too.\n\nWhen you straighten up, the smoke has already sunk to berth height — a grey-white band across your eyes.\n\nYou hear someone shouting “The door! It won't open!” — the voice has changed pitch.",
  c:["Drop the bag and crawl to the door empty-handed","I need the phone — just one more reach"]},

alarm:{v:{
  helper:{t:"Shouting “Fire! Everybody up!” you push toward the door.\n\nA man in his forties from the lower berths shouts with you, slapping the bed frames: “Up, up, get off!” One by one people sit up.\n\nYou reach the front. The door is shut. You press it. Nothing.",
    c:["Keep hammering the door and shout for the driver","Ignore the driver — feel above the door for the emergency valve","Call that big guy over to push the door with you","Turn and take the safety hammer off its bracket","Climb onto a seat and force the roof hatch"]},
  alone:{t:"Shouting “Fire! Everybody up!” you push toward the door.\n\nA few people sit up. Some are still asking “what? what?” Someone sits hugging a blanket, blank.\n\nNobody moves with you.\n\nYou reach the front. The door is shut. You press it. Nothing.",
    c:["Keep hammering the door and shout for the driver","Ignore the driver — feel above the door for the emergency valve","Turn and take the safety hammer off its bracket","Climb onto a seat and force the roof hatch"]}
}},

door_help:{t:"You shout over your shoulder. The big guy squeezes in beside you and you both get your fingers into the door seam.\n\n“It won't budge! Air-locked!” he yells.\n\n“There's a valve up there!” You look up. The red knob is above the door frame, out of reach for both of you.",
  c:["Put your foot in his hands and reach for the knob","Forget it — break a window"]},

at_door:{t:"You reach the front. The coach is black; the firelight outside paints everyone's profile orange.\n\nThe door is shut fast. Above it there is a small, blurry patch of red.",
  c:["Reach up and find out what that is","Hammer the door and shout for the driver","Give up on the door and turn back for the safety hammer"]},

valve:{v:{
  ok:{t:"You find it: a red knob with a worn little diagram beside it — turn clockwise and the door can be pushed open by hand.\n\nThis is the emergency release valve of a pneumatic door. Once power and air are gone the door will not open itself, but this dumps the pressure.",
    c:["Turn it all the way as the diagram shows, then shove the door","Skip the diagram and haul on the handle with both hands","Forget it — breaking a window is faster"]},
  broken:{t:"You find the red knob — only half of it. The break is fresh.\n\nSomeone tried before you and snapped the shaft. The air in that door will never be released now.\n\nYou need another way out.",
    c:["Back off and go for the safety hammer instead","Refuse to believe it — shove the door with brute force"]}
}},

pull_retry:{t:"You grab the handle with both hands and pull. The door does not move — the air is still locking it. You are pulling the latch, not the pressure.\n\nFifteen seconds go by. Your palms are soaked and the smoke is already at chest height.\n\nThe red knob is right in front of you.",
  c:["Let go and turn the knob","One more pull — maybe it's nearly there"]},

door_open:{t:"The door hisses as the air escapes, and you and the people pressed up behind you shove it open.\n\nCold air pours in.\n\nBut the tunnel holds no less smoke than the coach. It lies overhead in a thick shell, and the firelight jumps thirty meters away.",
  c:["Keep close to the bodywork and work toward the tunnel wall","Wait a moment — see if anyone needs a hand"]},

wait_aid:{t:"You turn back and help two elderly passengers with shaking legs down from the door. The third is a child; you lift and pass them out.\n\nBy the time the last person is down, the smoke has dropped to your waist. You bend, cough twice, and look up at the green door — reduced by the smoke to a blurry green dot.",
  c:["Stay low and run at that green dot","Work along the bodywork first, get clear of the bus"]},

hammer:{v:{
  ok:{t:"You feel along the pillar at the middle of the coach and reach in — the hammer is in its bracket.\n\nRed handle, a spike at the front, no cable tie. It comes straight out.",
    c:["Take it and break the nearest window"]},
  tied:{t:"You feel along the pillar at the middle of the coach. The bracket has an empty recess — the hammer is gone.\n\nThe next pillar along has one. The bracket is jammed tight, and the handle is wrapped in a plastic cable tie to stop people taking it.",
    c:["Force the bracket open with both hands and rip the hammer out","Shout for someone beside you to help","Use your phone — stop wasting time"]},
  gone:{t:"You feel along the pillar at the middle of the coach. The bracket is empty.\n\nThe next one is empty too.\n\nYou work your way down the pillars: six brackets, not one hammer. Somebody has taken them all.",
    c:["Pull the extinguisher from its bracket and smash the window with the base","Use your elbow — quickly","Feel along the window frames for an openable emergency window"]}
}},

no_hammer:{t:"You haul the dry-powder extinguisher out of its bracket. It is heavy, the base a thick steel dish.\n\nSomething from fire training comes back: when you need to break in, the base of an extinguisher works as a hammer.\n\nYou hold the cylinder in both arms and line the base up with a corner of the glass.",
  c:["Strike the four corners with the sharp edge of the base","One big hit straight at the middle"]},

headrest:{t:"You turn, grip the clips at both sides of the headrest, press down and pull the whole thing out with its steel post.\n\nOne end is the square tang that sat in the seat-back; the other is a hollow steel tube, heavy as a pry bar.\n\nThe side window is right in front of you, its glass held by a black rubber seal.",
  c:["Jam the tube end into the corner seal and lever down hard","Grip the middle and strike the lower corner of the glass"]},
hammer_help:{v:{
  helper:{t:"A big guy comes over and together you snap the cable tie; the hammer clatters to the floor.\n\nHe picks it up, hands it to you, and goes to check the other pillars.\n\nYou both crowd the same window, getting in each other's way.",
    c:["Let him swing first — I'll check another window","Forget it, I'll do it myself"]},
  alone:{t:"You shout back for help.\n\nThe coach answers with coughing. Somebody is breaking their own window; somebody else is shrinking further in.\n\nYou are on your own.",
    c:["Force it yourself until it breaks"]}
}},

got_hammer:{t:"You have the hammer (or an extinguisher and half a luggage-rack bar).\n\nIn front of you is a full panel of fixed side glass. Beyond it the tunnel wall, and twenty meters away the green door.\n\nThe smoke is coming down.",
  c:["Aim at the dead centre of the glass and swing with everything","Strike the corners of the glass, especially the lower ones","First check the frame for a red-handled openable window"]},

push_fail:{t:"You push, knock and haul. The window does not move. It is a fixed pane — there is no opening mechanism.\n\nAnother fifteen seconds gone.",
  c:["Stop looking — hit the corners","Hit the centre, hit it hard"]},

push_window:{v:{
  win:{t:"Your hand finds a small red handle at the bottom of the frame, with “EMERGENCY EXIT” printed beside it.\n\nThis is an openable escape window. You hook the handle and pull — the whole pane swings outward and locks against the outside of the frame.\n\nNo broken glass. A clean opening.",
    c:["Step up onto the frame first, then drop","Pull the people behind you forward and send them out first"]},
  nowin:{t:"You work your way along: seven windows, all tempered glass, not one red handle.\n\nA tempered glass pane won't give at the centre — only the four corners break.\n\nThis coach has no openable escape window.\n\nYou look back. The smoke has already filled the aisle.",
    c:["Go back for the extinguisher and smash a window","No choice — throw your body at the glass"]}
}},

let_others:{t:"You step aside and push the people behind you toward the opening. One, two, three.\n\nThe fourth is stuck in the frame, hands shaking, legs shaking.\n\nThe smoke behind you is starting to burn your throat.",
  c:["Shove him through and climb out after him","Go back and shout again — there are still people in the upper berths"]},

out_window:{t:"The first blow, one corner: the glass stars with a web of cracks.\n\nSecond and third blows on the same corner — the whole pane collapses with a crash, fragments spilling into the aisle, only a rim left in the frame.\n\nYou sweep the frame clear with your sleeve.",
  c:["Brace on the frame, feet first","Just jump — faster"]},

out_cut:{t:"You climb out of the window from a meter up, land on the shoulder and drive your knee into the ground.\n\nThe frame opens the back of your hand and blood spreads across it.\n\nBut you are standing, and you can still run.",
  c:["Turn and read the tunnel, work out which way to go","First check whether the others are coming out"]},

out_clean:{t:"You step onto the frame, push off, and land on the shoulder.\n\nClean hands, sound knees. You are the first person from this coach actually standing outside it.",
  c:["Read the tunnel at once and get clear of the smoke","Go back to the window and get the others out"]},

look_back:{t:"You look back. Two hands come out of the window; a face presses against the glass, mouth moving, no sound.\n\nThe smoke has already breathed that window white.",
  c:["Run back and pull those two out","Nothing more to be done. Turn, and run"]},

hatch:{t:"You climb onto a seat armrest and find the square roof hatch.\n\nYou lift it half open and a wave of heat pours down through the gap — it is all smoke up there, thick enough to see it rolling.",
  c:["Force it fully open and climb up","Close it and drop back down to break a window"]},

tunnel:{v:{
  dark:{t:"You stand on the right side of the coach.\n\n“Air” has stopped being a meaningful word in this tunnel. The smoke is pressing down from the ceiling, less than a meter off the floor; thirty meters away the firelight jumps and turns the whole bore orange.\n\nOn your {side}, a green door in the tunnel wall, its sign still lit. About {dist} meters away.\n\nIn the other direction, the way you came: total darkness. You have no idea how far the portal is.\n\nAhead: the truck, still burning.",
    c:["Feel your way along the left tunnel wall","Feel your way along the right tunnel wall","Turn around and go back the way you came","Run toward the firelight — light means an exit"]},
  glow:{t:"You stand on the right side of the coach.\n\n“Air” has stopped being a meaningful word in this tunnel. The smoke is pressing down from the ceiling, less than a meter off the floor; thirty meters away the firelight jumps and turns the whole bore orange.\n\nOn your {side}, a green door in the tunnel wall, its sign still lit. About {dist} meters away.\n\nThe other direction shows a faint grey glimmer — the portal might be a hundred meters off, or three hundred.\n\nAhead: the truck, still burning.",
    c:["Feel your way along the left tunnel wall","Feel your way along the right tunnel wall","Turn around and go back the way you came","Run toward the firelight — light means an exit"]}
}},

cross:{t:"You move forward bent almost double. Smoke rolls overhead; the closer you get to the door the better you can see.\n\nIt is a double metal door, shut tight. Beside it a red lever, and above it a green sign reading: CROSS PASSAGE.\n\nThe door will not push open.",
  c:["Pull the red lever and put your shoulder into the door","Beat on the door with your fists and wait for someone on the other side","Turn back and get the others out through the windows"]},

driver_helps:{t:"You hammer the door, then smash the glass.\n\nThe driver hears it. He drops the extinguisher, comes round to the door and hauls the emergency release from outside — it hisses, and he wrenches the door open a hand's width.\n\n“Get down! Go for the green door!”\n\nHe stands in the doorway, shoving people out one after another.",
  c:["Jump down and pull the next person off behind you","Just get out first — don't worry about the others"]},

safe:{t:"You pull the red lever and the lock snaps back.\n\nYou shoulder the door open a hand's width, slip through sideways, and pull it shut behind you.\n\nSound, smoke, heat — all of it stops.\n\nFour or five people are already in the passage, crouched on the floor, breathing like bellows. Someone's hands are shaking. Someone keeps dry-retching.\n\nAt the far end there is another door, into the parallel bore.\n\nTwenty-odd minutes later, torchlight sweeps in from the passage mouth.\n\nYou made it. You are alive.",
  l:["Cross passages in road tunnels are generally no more than 250 m apart, marked by green signs — the one certainty in a tunnel fire.","A normally-closed fire door opens by pulling the red lever or lifting the latch. Beating on it and waiting for someone does nothing.","In heavy smoke you navigate by signs, not by light. Light usually means the fire."]},

d_back:{t:"You turn and run back to the coach, and pull one, two, three people out of the window.\n\nBy the time you set off for the green door with the last of them, the smoke is down to your waist.\n\nThe door is barely ten meters away. You can even make out the red lever.\n\nYour legs stop obeying you. You try to raise a hand; the hand will not lift. You can hear yourself panting, but the air will not go in.\n\n“I told you not to come back……” someone says, and then everything is far away.",
  d:"You chose to go back.",
  l:["Carbon monoxide binds to haemoglobin more than 200 times faster than oxygen, and releases very slowly. What you inhale stays inhaled; willpower is not a factor.","Rescue only while you still have margin. Once you are coughing badly, dizzy or weak, do not re-enter the smoke — you are only adding one more casualty.","Better: get into the cross passage and prop the door open from inside so the people behind can see the way."]},

d_phone:{t:"You find the phone, swipe, and the torch comes on.\n\nThe beam has no penetration in thick smoke; it lights a churning white wall in front of you and wrecks what night vision you had.\n\nYou hold it up and sweep for what feels like ages, seeing nothing, eyes beginning to sting.\n\nWhen you lower the phone and look up, the smoke is at your chin.",
  d:"You died over a phone.",
  l:["A torch scatters in smoke, reaches almost nowhere, and destroys dark adaptation. What works is low posture, a hand on the wall, and reading green signs.","The value of a phone here is calling the emergency number and stating your location — not lighting your way."]},

d_wait_crowd:{t:"You shout “nobody panic” and then stand still.\n\nPeople start crying. Someone in an upper berth shouts “will somebody open the door”. Someone climbs halfway down and goes back for their things.\n\nNobody actually moves.\n\nThe smoke is no longer a layer; it has filled the coach. You cough and bend over, and bending over makes no difference — there is no clean layer left in here.",
  d:"You waited for someone else to move first.",
  l:["Groups in a sudden emergency fall into pluralistic ignorance: everyone watches everyone else, waiting for a first mover, and so nobody moves. The first person to act usually decides whether a coach full of people lives.","The single most useless action in this scenario is waiting to be organised."]},

d_wait_driver:{v:{
  fled:{t:"You hammer, shout and kick.\n\nThrough the glass you can see the driver already a dozen meters away, not looking back.\n\nThe door is still shut. In the thirty seconds you spent on it, the only two useful things — pulling the release valve and getting the hammer — you did neither."},
  calling:{t:"You hammer, shout and kick.\n\nThe driver glances back at you, looks down at his phone, walks a few steps toward the tunnel mouth, stoops as if to tie a lace.\n\nHe straightens up, and he goes.\n\nThe door is still shut. In those thirty seconds the only two useful things — pulling the release valve and getting the hammer — you did neither."},
  helping:{t:"You hammer, shout and kick.\n\nThe driver glances back at you, looks down at his phone, walks a few steps toward the tunnel mouth.\n\nHe straightens up, and he goes.\n\nThe door is still shut. In those thirty seconds the only two useful things — pulling the release valve and getting the hammer — you did neither."}
}, d:"You handed your life to a man who had already left the bus.",
  l:["In an emergency, handing your survival to someone who has already left the scene and does not know what is happening inside is the most expensive choice available.","A coach driver has a duty to organise evacuation — but in a flash fire, never make someone else's judgement your first move."]},

d_bag:{t:"You reach twice more and the phone slides out from the seam of the pillow; the screen lights: 2:19.\n\nYou look up.\n\nThe smoke is flat against the berths now and you cannot tell which side the aisle is on. You crawl one way, hit a bed frame, turn the other way, hit someone's legs.\n\nAnd then you realise you can no longer remember which direction the door was.",
  d:"You stayed behind for a phone.",
  l:["In a fire escape, every trip back for belongings halves your odds. Things can be replaced; once smoke takes your sight, your sense of direction goes within about fifteen seconds."]},

d_pull:{t:"You pull again.\n\nSomething snaps in the handle, and it comes away in your hand together with a scrap of the door panel.\n\nThe door is still shut.\n\nYou stand holding the plastic for two seconds before you remember the red knob above your head.",
  d:"You were pulling on the latch, not the pressure.",
  l:["A pneumatic swing door after power and air failure is opened by dumping line pressure through the emergency release valve. Hauling on the handle only breaks plastic; it does not unlock anything.","Emergency valves sit above the door or on the door-side pillar — a red knob or ring, with an operating diagram nearby. Worth one glance when you board."]},

d_weak:{t:"You hit it seven or eight times with your elbow, your phone, the heel of your shoe.\n\nNot a single white mark on the glass.\n\nSmoke is coming down from above; your swings get slower, and the last one misses the glass and lands on the frame.",
  d:"Tempered glass does not care.",
  l:["Coach side windows are usually tempered glass with very high whole-pane impact strength. It needs a concentrated conical strike at the corner to shed the whole pane. Phones, cups, heels and elbows are effectively useless.","That is exactly what the spike on a safety hammer is for: concentrate force at a point, then place the points at the corners. With no hammer, an extinguisher base is the next best thing."]},

d_center:{t:"First blow, dead centre. A radial crack appears, but the glass does not fall.\n\nSecond, third: the crack grows, the hammer bounces back, the pane is still one piece.\n\nYou move along and keep hitting — still the centre.\n\nBy the time you remember the corners, the smoke is on your face and you have to gather yourself even to lift the hammer.",
  d:"You hit the middle of the glass.",
  l:["Tempered glass is strongest at the centre and weakest at the corners and edges. Correct method: pick one corner (the lower one is easiest to reach) and strike it repeatedly so the pane loses stress balance and sheds as a whole.","Wrap your hand in cloth, and sweep the frame clear of fragments before climbing through."]},

d_hatch:{t:"You force the hatch up and put your upper body through.\n\nAbove is the ceiling void of the whole tunnel — the thickest smoke, hot enough to sting, and nothing visible at all.\n\nYou take a breath and that breath burns you from the inside. You drop back down. Too late.\n\nThe hatch stays open above, and a coach full of people watches you slide off the seat.",
  d:"You climbed into the chimney.",
  l:["Hot smoke collects at the top of any space, and a tunnel is a textbook chimney. Escaping upward means entering the hottest, most concentrated layer.","A roof hatch is an exit only in specific cases — rollover, water. In a tunnel fire it is the worst option on the board."]},

d_fire:{t:"The firelight does give you a sense of direction.\n\nYou run a dozen meters and your chest feels as if someone poured boiling water into it; your eyes clamp shut; your knees fold.\n\nThat light was not the exit. It was the truck.",
  d:"You ran toward the fire.",
  l:["In a tunnel fire the firelight is the fire, not the exit. Direction comes from green signs and cross-passage markers, not from brightness.","If you must head for the portal, only do it having confirmed the distance and being on the upstream side of the smoke."]},

d_dark:{t:"You plunge into the dark. The portal might be fifty meters away. It might be eight hundred.\n\nThirty meters in, your head starts swimming and your steps drift. You reach for the wall and grab air.\n\nBehind you, glass bursts. Ahead, nothing to see.\n\nYou stop to catch your breath and discover you can no longer tell which way you came from.",
  d:"You gambled on a distance.",
  l:["Never gamble on unknown distance. Cross passages occur at most ~250 m apart and are signed in green: that is the certain route. The portal might be anywhere.","When moving along a tunnel wall, keep one hand on it. The wall will take you to a door; open-floor orientation in smoke lasts only seconds."]},

d_breath:{t:"You take one big breath and hold it.\n\nWhat you took in was smoke.\n\nThree seconds later your throat closes as if gripped from inside, and the coughing wrecks whatever breath you were holding. You are forced to take another, and then a third.\n\nYou stand there with one hand on the bodywork, waiting for the dizziness to pass.\n\nIt does not pass.",
  d:"You took a deep breath.",
  l:["Never take a deep breath in heavy smoke. Carbon monoxide is colourless and odourless and binds haemoglobin over 200 times faster than oxygen; a few breaths can mean confusion and collapse.","Breathe through a wet cloth or folded mask — that briefly cuts particulates but not CO — and move immediately. Do not stand in the smoke getting ready."]},

d_knock:{t:"You hammer the door with your fist, seven or eight times, until your palm burns.\n\nThere is no sound behind it. A door like this is not necessarily held open from the other side; a closer holds it shut.\n\nYou stop — and only then notice the red lever thirty centimetres from your right hand.",
  d:"You beat on a door that would not open for beating.",
  l:["Cross-passage doors are normally-closed fire doors with a lever or latch: pull and it opens, release and it closes. Beating on it achieves nothing.","Tunnel vision in a panic means you see only straight ahead and miss what is right beside your hand."]},

d_smoke_generic:{t:"You are still walking, but your body has already stopped.\n\nOne hand on the wall, knees going down a little at a time. You know which way the door is. You know it is just ahead. The air simply will not go into your lungs any more.\n\nThe cruellest thing about heavy smoke is that it does not give you pain. It gives you drowsiness.",
  d:"The smoke put you down.",
  l:["Early CO poisoning shows as dizziness, weakness and poor judgement — not agony. By the time you think “I'll just rest a moment”, you can no longer move.","The only real defence is less time in the smoke — not endurance, speed."]},

d_frozen:{t:"You just stand there.\n\nYour mind races: which is more correct? Has somebody called the fire service? Does the driver actually know? Should I wait and see?\n\nThe smoke does not care about any of it.\n\nIt simply comes down, quietly, one layer at a time. By the time you come back to yourself, you no longer need to decide.",
  d:"You stood there too long.",
  l:["Decision paralysis is one of the most common causes of death in fires. The rule is brutal: move first, correct later. Any action beats a perfect hesitation.","Give yourself a hard threshold: smell of burning plastic, smoke descending, or someone shouting fire — any one of the three, and you get up and move toward an exit."]},

d_timeout:{t:"The clock hits 90 seconds and you are still inside the bore.\n\nFrom ignition to smoke filling the whole cross-section, this kind of space gives you about a minute and a half. That is not a game rule; it is how the physics works.\n\nYou did not fail at one step. You were a little slow at every step.\n\nAt second 91 there is nothing left to choose.",
  d:"90 seconds up. You were still inside.",
  l:["In a tunnel fire the lethal variable is time, not distance. The same route walked 20 seconds slower can mean three times the carbon monoxide taken in.","That is why there is no 95 or 100 seconds here: real smoke does not grant five extra seconds because you were almost there.","Train the gap between judging and moving. Read the sign, drop low, walk. Do not stop to debate."]},

d_jam:{t:"The door hisses its pressure away, swings out ten centimeters, and stops.\n\nSomething hit the front of this coach: the frame is bent, and the door is riding outside its own track.\n\nYou shoulder it, you kick it. The gap does not grow. It would take someone pushing from the other side, and nobody can stand on that side now.",
  d:"The pressure went, but one person cannot shift it.",
  l:["Releasing the air only solves the lock, not the frame. After an impact the door rides out of alignment, and one-sided force does nothing.","That is why real coach drills run breaking a window and opening the door in parallel — never bet your life on a single exit still working.","If the door will not move, go to glass. Do not keep testing the same door."]},

e0:{t:"Someone slams into you from the side. Whatever you were holding flies out of your hand, bounces twice in the dark and is gone.\n\nYou crouch and feel around; your fingers find other people's shoes and a wet floor. The smoke keeps coming down.\n\nYou have nothing in your hands now.",
  c:["Forget it — drop down and feel your way back along the aisle","Get up and go for the extinguisher under the pillar"]},
e1:{t:"Another thud behind you. Fire rolls over from the front and heat drags along the floor onto your legs.\n\nThe smoke is thick enough now that you can watch it churn.",
  c:["Get low, almost crawling, and move","Hold one breath and sprint through","Fall back into the coach and pick another exit"]},
e2:{t:"A curse from up front, then the crisp snap of metal shearing off.\n\nSomeone reached the door and went for the red emergency valve; the knob came away with half its shaft still in it.\n\nThat door will never release its pressure now.",
  c:["Put your shoulder and heel into that door","Stop wasting time — turn around and break a window"]},
e3:{t:"Someone up front is pounding the window, shouting: “The handle is jammed, it will not budge!”\n\nYou can see the outward-opening escape window, its handle wrenched out of shape, the pane not moving at all.",
  c:["Pull him off and take the window back","Let go and switch to the door"]},
e4:{t:"The person helping you is grabbed by the arm and hauled away. One shout, then gone.\n\nYou are on your own.",
  c:["Grab their wrist and pull them back","Let go and move while you still can"]},
e5:{t:"Every ceiling light pops out at once, emergency lamps with them.\n\nAll that is left is coughing, and someone calling for their mother.",
  c:["Move step by step, hands on wall and seats","Phone out, torch on, light the way","Crouch and let your eyes adjust"]},
e6:{t:"The aisle ahead is blocked by a suitcase thrown clear of a rack, corner up, handle wedged under a seat leg.\n\nClimb it or go around.",
  c:["Both hands on the case, vault over it","Squeeze past against the seat legs","Drag the case out of the way first"]},

resume:{v:{
  car:{t:"You are back in the aisle, your back against a seat. {tool}. Smoke is at chest height; the door up front is jammed with people, dozens of hands hammering on it.",
    c:["Reach the pillar and feel for the safety hammer on its rack","Push toward the door","Wake the people still lying down","Stand on a seat back and force the roof hatch"]},
  door:{t:"You are at the door, face against the gap. {tool}. The red knob above the frame is still there — nobody has turned it, everyone is just beating on the door.",
    c:["Turn the red knob above the door","Turn back into the coach for the safety hammer","Keep beating on the door and shouting for the driver"]},
  win:{t:"You are against a window; the tunnel wall is so close you can see the grime on it. {tool}. There is a row of latches along the top of the frame — this one has a red handle and swings open: an escape window, not tempered glass.",
    c:["Feel along the top of the frame for an escape window that opens","Raise the safety hammer and strike the four corners","Give up on the window and go back to the door"]},
  tunnel:{t:"You are outside, boots on the kerb, smoke rolling along the floor. {tool}. You remember where the green door is: {side}, about {dist} m away. The bright end is the front of the coach, and that is where the fire is.",
    c:["Feel your way along the left tunnel wall","Feel your way along the right tunnel wall","Turn around and go back the way you came","Run toward the firelight — light must mean an exit"]}
}},
}
};