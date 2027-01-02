"""V27 offline expedition interface. Native HUD and gameplay remain independent."""
from re import search

CSS = """
:root{--ice:#f5f3e8;--amber:#ffc886;--mist:#bdd0c7;--soft:#e2fff126;--night:#061913}
body{font:500 14px/1.43 "Avenir Next",Avenir,"Helvetica Neue",sans-serif;color:var(--ice)}
body :is(h1,h2,h3){font-family:inherit;letter-spacing:-.04em;font-weight:600}
body svg text{font-family:"Avenir Next",Avenir,system-ui}
button,select,summary{touch-action:manipulation;cursor:pointer}
:is(button,select,summary):focus-visible{outline:2px solid #ffdbab;outline-offset:2px}
body :is(button,select){border-radius:6px;border-color:var(--soft);color:var(--ice);font-family:inherit}
button{transition:background .14s,color .14s}
#start,#pause,#result{padding:0 5vw;justify-content:space-between;gap:4vw;background:linear-gradient(90deg,#04171114 15%,transparent 45%,#031510ae),linear-gradient(0deg,#02120fbb,transparent 32%,transparent 75%,#0318126b)}
#result{justify-content:flex-end}
#start .panel,#pause .panel,#result .panel{border:0;border-radius:15px;box-shadow:0 18px 55px #04130b45;background:linear-gradient(135deg,#152e2af7,#091d1af7);padding:clamp(17px,3.2vh,30px);width:clamp(386px,32vw,464px);max-height:92vh;scrollbar-width:thin;scrollbar-color:#83a19a55 transparent}
#start .pack21{padding:2px 5px 4px;scrollbar-width:thin;scrollbar-color:#83a19a55 transparent}
#start .cta21{padding:0 5px;box-shadow:none;background:none}
#start h2,#pause h2,#result h2{font-size:clamp(25px,3.8vh,34px);margin:0 0 14px}
#start .sub,#pause .sub{font-size:12px;line-height:1.48;color:var(--mist)}
#start :is(#description,#rules){margin-top:6px}
#start #rules{margin-bottom:13px}
#start .modes{margin:8px 0 0;gap:3px;background:#03120f66;padding:3px;border-radius:7px}
#start .modes button{font-size:13px;border:0;font-weight:600;padding:7px 2px}
#start .modes [aria-pressed=true]{background:#fee3b822;color:var(--amber);box-shadow:inset 0 0 0 1px #ffcd8444}
#start #playtype{margin-top:0}
#playtype button svg{height:23px;width:31px;display:block;margin:2px auto}
#start #party{margin:0 0 8px}
#start .stat{margin:11px 0 7px}
#start select,#start #teamkit select{background:#233c37;padding:7px;border:0;font-size:13px}
#start select:disabled{opacity:.65}
#start :is(#weight,#forecast,#fabric26,#moveHint){font-size:12px;color:var(--mist)}
#start #forecast{color:#eac594}
#start .item small{font-size:11px}
#start .item{gap:8px}
#start .item>div:first-of-type{flex:1}
#start .item svg{width:20px;color:var(--amber)}
#start .main,#pause #resume,#result .main{background:var(--amber);color:#112922;font-weight:700;padding:13px 8px;font-size:15px;margin-top:10px}
#start .main:hover,#pause #resume:hover,#result .main:hover{background:#ffe1ae}
#start #continue23,#pause #save23{padding:11px;font-size:14px;color:#c8f3dc;background:#95dbb710}
#saveHint23{margin-top:10px}
#pause .repack{border:0;font-size:13px;color:var(--mist)}
#pause #resume{margin:0 0 5px}
#pause #saved23{font-size:12px;margin-bottom:12px}
#pause .stat{font-size:13px}
#pause .stat span{color:var(--amber)}
#start .screen18,#pause .screen18{margin:0}
#pause .screen18 button{width:auto;margin:0}
#pause .sub{margin:11px 0}
#pause #partyHint{white-space:pre-line}
.aside27{display:flex;flex-direction:column;justify-content:space-between;width:min(41vw,475px);height:88vh;min-height:0;overflow:auto;text-shadow:0 2px 14px #02150fa6;scrollbar-width:none;padding:3px}
.aside27 .eyebrow,#load .eyebrow{display:flex;align-items:center;color:var(--ice);font-size:14px;letter-spacing:5px;font-weight:700}
.aside27 .eyebrow svg,#load .eyebrow svg{width:48px;height:35px;color:var(--amber)}
.aside27 h1,#start .aside27 h1{font-size:clamp(31px,4vw,77px);font-weight:500;line-height:1.04;margin:7px 0 14px;letter-spacing:-.06em}
.aside27 .title44{display:flex;align-items:center;gap:14px}
.title44 svg{width:42px;color:var(--amber)}
.aside27 .trail44{display:flex;align-items:baseline;justify-content:space-between;gap:6px 16px;flex-wrap:wrap}
.aside27 .current44{font-size:clamp(18px,2vw,26px);font-weight:600;letter-spacing:-.035em;margin:4px 0 16px}
.current44 span{color:var(--amber);font-size:16px;letter-spacing:0}
.aside27 .future44{margin:18px 0 0;padding:14px 16px;background:#061913d9;border-radius:10px}
.future44 .status44{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.future44 ul{list-style:none;margin:7px 0 0;padding:0}
.future44 li{padding:5px 0;font-size:15px}
.future44 li+li{border-top:1px solid var(--soft)}
.future44 span{font-size:13px;color:var(--mist)}
.aside27 .range27{color:var(--amber);font-size:12px;font-weight:600;letter-spacing:2.8px;text-transform:uppercase}
.aside27 .base27{margin-top:24px}
#packRoute,#pauseRoute{font-size:14px}
:is(#packRoute,#pauseRoute) details{margin:0!important;min-width:260px}
:is(#packRoute,#pauseRoute) details[open]{padding:12px;border-radius:8px;background:#061913ec}
:is(#packRoute,#pauseRoute) summary{color:var(--ice)!important;font-size:13px;list-style:none}
:is(#packRoute,#pauseRoute) summary span{color:var(--amber)}
.aside27:has(details[open]) h1{font-size:40px}
.rail27{height:4px;margin-bottom:6px;border-radius:8px;background:linear-gradient(to right,transparent 41%,#fff 41%,#fff 41.45%,transparent 41.45%,transparent 58.7%,#fff 58.7%,#fff 59.15%,transparent 59.15%),#fff4}
.rail27 i{display:block;height:100%;border-radius:8px;background:var(--amber);min-width:4px}
.gear27{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:10px 0}
.gear27 button{display:grid;grid-template-columns:46px 1fr;align-items:center;gap:4px;border-radius:7px;background:#e6f3dd0e;border:1px solid #ecfff01a;padding:4px 6px;cursor:pointer;position:relative}
.gear27 button:hover,.gear27 button:focus-within{background:#ffe6bf15;outline:1px solid var(--amber)}
.gear27 select{position:absolute;pointer-events:none;inset:0;width:100%;height:100%;opacity:0}
.gear27 svg{width:46px}
.gear27 small{display:block;font-size:10px;letter-spacing:.4px;color:var(--mist)}
.gear27 span{font-size:12px;color:var(--ice)}
.fold27{border-top:1px solid var(--soft);padding:0}
.fold27>summary{display:flex;align-items:center;font-weight:600;gap:9px;cursor:pointer;list-style:none;padding:10px 0}
.fold27>summary:after{content:'+';font-size:16px;line-height:1;color:var(--amber);margin-left:auto}
.fold27[open]>summary:after{content:'−'}
.fold27[open]{padding-bottom:9px}
.fold27 summary::-webkit-details-marker{display:none}
.fold27>summary svg{width:20px;height:20px;color:var(--amber)}
.fold27 .hint{text-align:left;line-height:1.7}
#locker27{width:min(650px,96vw);max-height:90vh;background:#102923;color:var(--ice);padding:26px;border:1px solid var(--soft);border-radius:14px;box-shadow:0 16px 64px #03120d80}
#locker27::backdrop{background:#031412af}
#locker27 .line{margin-bottom:17px}
#locker27 h2{margin:0}
#close27{padding:1px 10px;font-size:22px}
#choices27{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
#choices27 button{display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px}
#choices27 button[aria-pressed=true]{border-color:var(--amber);background:#fdb35212;color:var(--amber)}
#choices27 strong{font-size:16px}
#choices27 svg{width:80%;max-width:116px;height:auto;filter:drop-shadow(0 6px 5px #03151061)}
#choices27 small{display:block}
@media(max-width:590px){
 #choices27{grid-template-columns:1fr}
 #choices27 button{display:grid;grid-template-columns:68px auto;gap:2px;text-align:left}
 #choices27 svg{grid-row:span 2}
}
#load{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:25px;letter-spacing:2px;color:#b3c6bb;font-size:11px;background:#091b19}
#load:after{content:'';width:175px;height:2px;background:linear-gradient(90deg,#28423f 25%,var(--amber),#28423f 75%) 0% 50% / 200% 100%;animation:load27 1.2s ease-in-out infinite alternate}
@keyframes load27{to{background-position:100% 50%}}
#ui{background:linear-gradient(#00120f7d,transparent 18%,transparent 77%,#02120db0)}
#ui h2{font-size:21px;letter-spacing:-.02em;font-weight:500}
#ui #modeLabel{color:var(--amber);font-size:10px}
#ui #weather{font-size:12px;text-align:right}
#ui footer{bottom:4%;gap:14px}
#ui #pin,#ui #msg,#ui #msg.risk,#ui #help,#ui .footing,#ui [id^=who]{position:absolute;overflow:hidden;width:1px;height:1px;clip-path:inset(50%);white-space:nowrap;padding:0}
#ui :is(#meters,#other){width:min(205px,32vw);position:relative;display:grid;grid-template-columns:1fr;gap:1px}
#ui :is(#meters,#other) .line{height:21px;gap:4px}
#ui :is(#meters,#other) .track{height:4px;margin:-13px 58px 0 26px;border-radius:3px;overflow:hidden;background:#fffc}
#ui :is(#meters,#other) .track{background:#ffffff45}
#ui .line svg{height:17px;width:17px;display:block}
#ui .line small{font-size:11px;color:var(--ice)}
#ui .reserve26{margin:0;font-size:11px}
#ui .reserve26 em{margin:0 2px}
#ui [id^=pack] svg{height:15px;width:15px;vertical-align:middle}
#ui [id^=pack]{display:flex;align-items:center;gap:5px;font-size:11px;color:#d5e6de;margin-top:2px}
#ui .name27{font-size:11px;text-transform:uppercase;letter-spacing:2px;color:var(--amber);font-weight:600}
#ui #other .name27{color:#a9deff}
#ui .flash27{position:absolute;inset:0;opacity:0;transition:opacity .55s;background:radial-gradient(ellipse 74% 82% at center,transparent 49%,#a52b16ba)}
#ui .flash27.hit27{opacity:.84;transition:opacity .11s}
#ui .duo27:first-of-type{mask-image:linear-gradient(90deg,#000 15%,transparent 61%)}
#ui .duo27:last-of-type{mask-image:linear-gradient(270deg,#000 15%,transparent 61%)}
#ui .cold27{background:radial-gradient(ellipse 75% 82% at center,transparent 44%,#bfdde186);opacity:.66}
#ui .stance28{position:absolute;right:0;top:-20px;display:flex;align-items:center;gap:9px;height:18px;color:#ffdfaa}
#ui .stance28 svg{width:18px;height:18px}
#ui .weight28{display:block;width:66px;height:2px;background:#fff7;border-radius:2px;position:relative}
#ui .weight28:before{content:'';position:absolute;left:50%;top:-3px;height:8px;border-left:1px solid white}
#ui .weight28 i{position:absolute;left:50%;top:-3px;margin-left:-4px;border-radius:50%;width:8px;height:8px;background:var(--point);box-shadow:0 1px 4px #07130f}
#listen34{display:flex;align-items:center;gap:6px;margin:9px 0;flex-wrap:wrap}
#listen34 button,#listen34 a{width:auto;flex:1 1 auto;white-space:nowrap;padding:9px 8px;border:1px solid #dee8cd42;border-radius:8px;font-weight:600;font-family:inherit;font-size:13px;color:#e5ecdf;background:#132e28;text-align:center;text-decoration:none;margin:0}
#listen34 [aria-pressed=true]{color:#ffd492;border-color:#ffd49288}
#listen34 a:hover,#listen34 button:hover{background:#295146}
#hudRail27{height:2px;position:absolute;inset:0 0 auto;background:#f9ebdd29}
#hudRail27 i{display:block;background:var(--amber);height:100%;transform-origin:left;transform:scaleX(0)}
#vitals27{display:grid;grid-auto-flow:column;gap:10px;margin:0 0 16px;color:#d2e2d8;font-size:12px}
#vitals27 b{font-size:11px}
@media(max-height:780px){
 #start .panel,#pause .panel{padding:16px 19px}
 #start .modes button{padding:6px 3px}
 #start .gear27 button{padding:2px 5px}
 #start .fold27>summary{padding:8px 0}
 #start h2{margin-bottom:8px}
}
@media(max-width:820px){
 #start,#pause,#result{padding:0 2vw;gap:1vw}
 .aside27{width:43vw}
}
@media(max-width:680px){
 #start,#pause{display:block;padding:15px;overflow:auto;background:#03181380}
 #start .panel,#pause .panel,#result .panel{width:100%;max-height:none;overflow:visible;padding:16px}
 .aside27{height:auto;width:100%;margin:10px 0 17px}
 .aside27 .base27{margin-top:12px}
 .aside27 h1,#start .aside27 h1{font-size:40px}
 .aside27 .eyebrow{font-size:12px}
 .gear27 button{display:flex;flex-direction:column;gap:0;text-align:center}
 #ui :is(#meters,#other){width:40vw}
}
@media(prefers-reduced-motion:reduce){#load:after{animation:none}button,#ui .flash27{transition:none}}
"""
ICONS={
'person':'M15 7a3 3 0 1 1 -6 0a3 3 0 0 1 6 0M5 20c0-10 14-10 14 0',
'pair':'M12 7a3 3 0 1 1 -6 0a3 3 0 0 1 6 0M2 20c0-10 14-10 14 0M15 4q7 3 0 6M17 13q5 1 5 7',
'flag':'M5 21V4m0 1q4-3 8-1t7 0v9q-4 2-8 0t-7 1',
'pack':'M9 5V4q0-2 3-2t3 2v1M4 10Q4 5 9 5h6q5 0 5 5v10q0 2-2 2H6q-2 0-2-2Z M7 12h10v7H7zM7 15h10M9 8h6',
'settings':'M2 6h5m5 0h10M2 12h12m5 0h3M2 18h4m5 0h11M7 4h5v4H7zM14 10h5v4h-5zM6 16h5v4H6z',
'guide':'M2 5q5-2 10 1q5-3 10-1v15q-5-2-10 1q-5-3-10-1ZM12 6v15',
'water':'M12 2Q4 12 5 16a7 7 0 0 0 14 0Q20 12 12 2ZM8 15q0 3 3 3',
'food':'M4 5h16l-2 3v9l2 3H4l2-3V8ZM7 8h10M7 17h10M11 14l3-3',
'health':'M12 21 4 13C-3 4 8 1 12 7c4-6 15-3 8 6Z',
'energy':'M14 2 4 14h7l-1 8 10-12h-7Z',
'balance':'M3 10h18M12 5v5M7 19l5-9 5 9Z',
'blocked':'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M6 6l12 12',
'bench':'M4 5h16v6H4ZM2 15h20M5 11v8M19 11v8',
'warning':'M12 2 1 21h22ZM12 9v5M12 17v.5',
'hold':'M5 3 2 21M19 3l3 18M3 7h4M17 7h4M8 14l3 4 5-7',
'wind':'M2 8h12a3 3 0 1 0-3-3M5 12h14a2 2 0 1 0-2-2M2 16h12a3 3 0 1 1-3 3',
'fire':'M11 22C2 20 3 13 6 8l3 5Q14 7 11 2q13 10 6 18q-2 2-6 2Z',
'trail':'M3 18 9 6l5 8 3-5 5 9ZM7 11l3 1 1-2',
'grip':'M3 5l5 6 11-3 2 4-7 5-10-3ZM3 18q2-1 4 0t4 0t4 0t4 0',
'key':'M2 5h20v14H2zM5 9h1M10 9h1M15 9h1M18 9h1M6 14h12',
'shelter':'M2 19 14 2M22 19 10 2M4 18h16M9 17l3-5 3 5'
}
def icon(k):
    return f'<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true"><path d="{ICONS[k]}"/></svg>'
def fold(text,k,inner,id):
    return f'<details class="fold27" id="{id}"><summary>{icon(k)}{text}</summary>{inner}</details>'
def modify(main,save,head):
    def part(a,b):
        i=head.index(a)
        return head[i:head.index(b,i+1)]
    def select(id):
        return search(f'<select id="{id}".*?</select>',head).group().replace('<select ',f'<select aria-label="{ {"shoes25":"Footwear","layer26":"Outerwear","start25":"Starting point"}[id] }" ')
    brand=part('<div class="eyebrow">','<h1>').replace('Trailward　/　01','Trailward')
    trails = [
        ('Si You at the Top', 'Mount Si'),
        ("You've Got Mailbox", 'Mailbox Peak'),
        ('Hoh No', 'Hoh Rainforest'),
        ('What the Helens', 'Mount St. Helens'),
        ('The Disenchantments', 'the Enchantments'),
    ]
    rows = ''.join(f'<li class="trail44" aria-disabled="true">{name} <span>{place}</span><span class="status44"> unavailable</span></li>' for name, place in trails)
    future = f'<section class="future44"><div class="range27" id="next44">Coming next</div><ul role="list" aria-labelledby="next44">{rows}</ul></section>'
    mark = part('<div class="eyebrow">','</svg>').split('>',1)[1] + '</svg>'
    def aside(kind):
        return f'''<aside class="aside27">
        <div class="title44"><span aria-hidden="true">{mark}</span><h1>Trailward</h1></div>
        <div class="base27"><div class="range27">Selected trail</div>
        <div class="trail44 current44">Catch Twenty-Two <span>Lake 22</span></div>
        <div class="rail27"><i id="{kind}Fill27"></i></div><div id="{kind}Route"></div>
        {future if kind == 'pack' else ''}</div></aside>'''
    game=part('<div class="modes" id="playtype">','<div class="sub" id="description">')
    for name,art in [('Solo','person'),('Expedition','pair'),('Race','flag')]:
        game=game.replace('<button>'+name,'<button>'+icon(art)+name)
    mode=part('<div class="modes" id="modes">','<hr>')
    party=part('<div id="party">','<div class="stat">Start')
    items=part('<div id="items">','<div class="sub" id="forecast">')
    settings=part('<div class="screen18">','<button id="go"')+part('<div class="hint">','</div><div class="cta21">')
    launch=f'''<section id="start">{aside('pack')}
    <div class="panel"><div class="pack21"><h2>Trailhead</h2>
    {game}<div class="sub" id="description"></div>
    <label class="stat">Start{select('start25')}</label>
    {mode}
    {party}
    <div class="gear27">
     <button id="chooseBoot27" aria-haspopup="dialog"><svg id="boot27" viewBox="0 0 64 56" aria-hidden="true"></svg><span><small>Footwear ⌄</small><span id="shoeName27"></span></span></button>
     <button id="chooseCoat27" aria-haspopup="dialog"><svg id="coat27" viewBox="0 0 64 56" aria-hidden="true"></svg><span><small>Outerwear ⌄</small><span id="coatName27"></span></span></button>
     {select('shoes25')}{select('layer26')}
    </div>
    <dialog id="locker27" aria-labelledby="lockerTitle27"><div class="line"><h2 id="lockerTitle27"></h2><button id="close27" aria-label="Close">×</button></div>
    <div id="choices27"></div></dialog>
    <div id="fabric26" class="sub"></div>
    {fold('Supplies <span id="weight"></span>','pack',items,'supplies27')}
    <div class="sub" id="forecast"></div>
    {fold('Settings','settings',settings,'options27')}
    </div>
    <div class="cta21"><div id="saveHint23"></div><button hidden id="continue23"></button><button id="go" class="main">Start hike　→</button></div>
    </div></section>'''
    keys=part('<div class="stat">Move along trail','<div class="screen18">')
    pauseHead=head[head.index('<section id="pause"'):]
    opts=pauseHead[pauseHead.index('<div class="screen18">'):pauseHead.index('<hr>')]
    guide=pauseHead[pauseHead.index('<hr>')+4:pauseHead.index('<div id="pauseRoute">')]
    pad=part('<div class="sub">Standard gamepad','</div>')+'</div>'
    guide=guide.replace(pad,'')+'<div id="partyHint" class="sub"></div><div id="auto27" class="sub"></div>'
    pause=f'''<section id="pause" hidden>{aside('pause')}<div class="panel">
    <h2>Paused</h2><div class="sub" id="conditions28"></div><div id="vitals27"></div><button class="main" id="resume">Resume　 Esc</button>
    <div id="listen34"><button id="hud34" title="Toggle trail HUD (H)">HUD</button><button id="mix34" title="Lower trail sounds for background music">Music mix</button><a href="https://open.spotify.com/" target="_blank" rel="noopener noreferrer" aria-label="Open Spotify in a new tab">Spotify ↗</a></div>
    <button id="save23">Save hike</button><div id="saved23" role="status"></div>
    {fold('Controls','key',keys+'<div id="team27"></div>'+pad,'controls27')}
    {fold('Field guide','guide',guide,'tips27')}
    {fold('Settings','settings',opts,'pauseOptions27')}
    <button class="repack">Return to trailhead　 R</button></div></section>'''
    head=head[:head.index('<section id="start">')]+launch+pause+head[head.index('<section id="result"'):]
    head=head.replace('</style>',CSS+'</style>').replace('ENTERING THE FOREST',brand+'<span>Lake 22</span>')
    head=head.replace('<header>','''<div id="flash27"><div class="flash27"></div><div class="flash27"></div></div>
      <div id="hudRail27"><i id="hikeFill27"></i></div><header>''',1)
    main=main.replace('function updatePack(){','let field27\nfunction updatePack(){',1)
    main=main.replace(" setText('forecast',"," field27?.pack()\n setText('forecast',",1)
    main=main.replace(' document.activeElement?.blur()',' document.activeElement?.blur()\n field27?.show(next)',1)
    main=main.replace(" setText('partyHint',"," field27?.begin()\n setText('partyHint',",1)
    main=main.replace(' if(people.some(q=>q.fall>0||q.slide))return',' field27?.tick()\n if(people.some(q=>q.fall>0||q.slide))return',1)
    # Only switch preview models when the actual browser UI is mounted.
    main=main.replace("else {updateWeather(0);rigs[0](","else {updateWeather(0);const preview27=field27?chosen:0;if(field27){rigNodes[0].visible=preview27===0;rigNodes[1].visible=preview27===1;coat26(preview27,layers26[preview27])}rigs[preview27](")
    main=main.replace('reset();const checkSave23=',JS+'\nreset();const checkSave23=',1)
    if main.count("field27?.")!=4: raise ValueError("Field interface hooks need review")
    main=main.replace("One hiker. Reach the end with health to spare.","Make the full circuit at your pace.").replace("Two hikers, one keyboard. Pack for each, share supplies and finish together.","Share a keyboard and supplies. Finish together.").replace("Two timed turns on one keyboard. Pack for each racer. Falls add 5 seconds.","Two timed turns. Each fall adds five seconds.").replace("Supplies lighten your pack as you use them.","")
    return main,save,head

JS=r"""
if(document.documentElement&&document.querySelector('#packFill27')){
 field27=(()=>{
 const glyph=GLYPHS27
 const put=(id,s)=>{const n=el(id);if(n.last27!==s){n.last27=s;n.innerHTML=s}}
 const menu=el('start')
 const pausePanel=el('pause')
 el('hud34').onclick=()=>preferences34('KeyH')
 el('mix34').onclick=()=>preferences34('MusicMix')
 for(const root of [menu,pausePanel]){
  root.querySelectorAll('details.fold27').forEach(d=>{
   d.addEventListener('toggle',()=>{
    if(d.open){
     for(const other of root.querySelectorAll('details.fold27'))if(other!==d)other.open=false
     d.scrollIntoView({block:'nearest'})
    }
   })
  })
  const map=root.querySelector('.aside27')
  map.addEventListener('toggle',e=>{if(e.target.open)e.target.scrollIntoView({block:'nearest'})},true)
 }
 el('items').querySelectorAll('.item').forEach((r,i)=>r.insertAdjacentHTML('afterbegin',glyph[i?'water':'food']))
 const palette=['#d56c32','#b95529','#e89639'],blue=['#498dae','#28618a','#75b6c7']
 const top=(i,c)=>`
  <g stroke="#081a19" stroke-width="1.3" stroke-linejoin="round" fill="${c}">
  <path d="M21 13Q22 3 32 3T43 13L55 19 62 45 53 48 44 28 47 52H17L20 28 11 48 2 45 9 19Z"/>
  <path d="M43 13 32 20 21 13Q32 6 43 13" fill="#183632"/>
  <path fill="#001913" opacity=".25" d="M43 13 40 34 45 52H33V20ZM14 19 8 44 3 45 9 19Z"/>
  <path d="M32 20V51M20 41l6-6M43 41l-6-6" fill="none"/>
  ${i===1?'<path fill="none" stroke="#ebd3a3" stroke-width="3" d="M20 11 32 20 44 11"/>':''}
  <path d="M23 25H28" stroke="#ffebc1" stroke-width="2"/></g>`
 const boot=i=>`
 <g stroke="#142321" stroke-width="1.3" stroke-linejoin="round">
 <path fill="${['#b28855','#bdccb4','#394d47'][i]}" d="${['M5 13 24 16 30 27 42 34 57 36 61 43 6 43Z','M6 23 21 29 28 23 40 32 58 37 61 43 4 43Z','M4 38 31 38 47 36 59 37 61 43 4 43Z'][i]}"/>
 <path fill="#334842" d="M4 41Q28 45 61 40L60 46 48 49H30L24 47H5Z"/>
 <path stroke="#e0c590" d="M7 47h15M32 49h13M48 49l9-2"/>
 ${i===2?'<path stroke="#d1a374" fill="none" stroke-width="5" d="M8 40 5 27 28 29 21 40 M41 38 46 31 50 37"/>':'<path stroke="#463b2e" stroke-width="2" d="M21 35 31 27M27 37 36 30M32 38 41 33"/>'}
 ${i===0?'<path fill="#573927" d="M5 13 24 16 24 21 5 19Z"/><path stroke="#f7d794" stroke-width="2" d="M18 28 28 24M17 24 26 20"/>':''}
 </g>`
 const locker=el('locker27')
 el('close27').onclick=()=>locker.close()
 locker.addEventListener('keydown',e=>e.stopPropagation())
 locker.addEventListener('click',e=>{if(e.target===locker&&e.clientX>0){
  const r=locker.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)locker.close()
 }})
 for(const [id,which] of [['shoes25','chooseBoot27'],['layer26','chooseCoat27']]){
  const select=el(id),coat=id==='layer26'
  select.tabIndex=-1
  select.setAttribute('aria-hidden','true')
  el(which).onclick=()=>{
   setText('lockerTitle27',(game?names[chosen]+' · ':'')+(coat?'Outerwear':'Footwear'))
   const descriptions=coat?layerDetails26:['Steady grip on wet stone and steep climbs.','A quicker stride on firm ground. Less grip on rough slopes.','Light on level trails. Slower on rocks and slick in rain.']
   const target=el('choices27')
   target.replaceChildren()
   Array.from(select.options).forEach((opt,i)=>{
    const b=document.createElement('button')
    b.setAttribute('aria-pressed',String(opt.selected))
    b.innerHTML='<svg viewBox="0 0 64 56" aria-hidden="true">'+(coat?top(i,(chosen?blue:palette)[i]):boot(i))+'</svg><strong>'+opt.text+'</strong><small>'+descriptions[i]+'</small>'
    b.onclick=()=>{
     select.selectedIndex=i
     select.dispatchEvent(new Event('change',{bubbles:true}))
     locker.close()
    }
    target.append(b)
   })
   locker.showModal()
   target.querySelector('[aria-pressed=true]').focus()
  }
 }
 function pack(){
  const sh=shoes25[chosen],coat=layers26[chosen]
  put('boot27',boot(sh));put('coat27',top(coat,(chosen?blue:palette)[coat]))
  setText('shoeName27',el('shoes25').selectedOptions[0].textContent)
  setText('coatName27',layerNames26[coat])
  el('packFill27').style.width=(100*startStation25()/LENGTH21)+'%'
  el('shoes25').title=['Grip on wet stone','Faster on firm ground','Less grip in rain'][sh]
 }
 function show(next){
  if(locker.open)locker.close()
  if(next==='pause'){
   const distance=-Math.max(...people.map(p=>p.z))
   preferences34()
   pauseTravel33(distance)
   setText('conditions28',weather.clock26+'  ·  '+Math.round(weather.temp26)+' °C  ·  '+weather.forecast28)
   put('cameraHelp31',(game!==2&&-z>=920&&-z<=1320?'Rest　 R / View　 ·　 ':'')+(game===2?'':'Photo mode　 X　 ·　 ')+'Quick shot　 B'+(game===1?'　 ·　 Point　 5 / 0':''))
   put('vitals27',people.map(p=>`<div><b style="color:${p.id?'#92d5f3':'#ffc780'}">${game?names[p.id]:modes[mode].name}</b><br>${p.health}% health · ${Math.ceil(p.energy)}/${p.cap} energy<br>${Math.ceil(p.hydration26)}% water · ${condition26(p)}${p.health<100?'<br>'+(p.hurtSide>0?'Right':'Left')+' leg · −'+Math.round(.52*(100-p.health))+'% pace':''}</div>`).join(''))
   put('team27',game!==1?'':'<hr>'+[['Blue moves','I J K L'],['Hurry / safe walk','O / U'],['Balance left / right','Y / P'],['Eat / drink','8 / 9'],['Pass food / water','3 / 4　·　6 / 7'],['Assist','Z / N'],['Swap kit / shelter','F / G'],['Use shelter','T']].map(v=>row(...v)).join(''))
   setText('auto27',game===2?'Races start fresh.':'Pause or close to save your last steady step. Trail checkpoints every 250 m require enough supplies.')
  }
  if(next==='pack'){
   menu.querySelector('.pack21').scrollTop=0
   menu.querySelectorAll('details.fold27').forEach(d=>d.open=false)
  }
 }
 const flashes=Array.from(el('flash27').children)
 function begin(){
  for(const [i,id] of ['meters','other'].entries()){
   const root=el(id)
   root.insertAdjacentHTML('afterbegin','<div class="name27" id="name27'+i+'"></div><div class="stance28" id="stance28'+i+'"></div>')
   root.querySelectorAll('.line b').forEach((b,j)=>{
    b.setAttribute('aria-label',b.textContent)
    b.innerHTML=glyph[['health','energy','balance'][j]]
   })
   flashes[i].className='flash27'+(game===1?' duo27':'')
  }
 }
 function tick(){
  const duo=game===1
  for(let i=0;i<people.length;i++){
   const p=people[i],flash=flashes[i],hit=p.fall>0&&p.impact
   flash.classList.toggle('hit27',!!hit)
   flash.classList.toggle('cold27',!hit&&p.chill26>.59)
   setText('name27'+i,duo?names[p.id]:'')
   const shift=p.balance28||0
   const pack=el('pack'+i),aid=duo&&shared[0]===i,tent=duo&&shared[1]===i
   const inventory=p.items[0]+10*p.items[1]+100*Number(aid)+200*Number(tent)+400*Number(tent&&sheltered)
   if(pack.inventory28!==inventory){
    pack.inventory28=inventory
    pack.setAttribute('aria-label',p.items[0]+' meals, '+p.items[1]+' water'+(aid?', aid kit':'')+(tent?sheltered?', used shelter':', shelter':''))
    put('pack'+i,glyph.food+p.items[0]+glyph.water+p.items[1]+'　'+mass(p.items).toFixed(2)+' kg'+(aid?' ✚':'')+(tent?sheltered?'<span style="opacity:.5">'+glyph.shelter+'</span>':glyph.shelter:''))
   }
   let symbol=glyph[fieldCue28(p)]||''
   if(shift||p.brace28||p.slide)symbol+='<span class="weight28" style="--point:'+(p.brace28?'#99eac7':'#ffac63')+'"><i style="transform:translateX('+(shift*3)+'px)"></i></span>'
   put('stance28'+i,symbol)
  }
  const distance=-Math.max(...people.map(q=>q.z))
  const progress=Math.floor(distance*1.5)
  if(progress!==tick.pr){tick.pr=progress;el('hikeFill27').style.transform='scaleX('+(distance/LENGTH21)+')'}
 }
 return {pack,show,begin,tick}
 })()
}
""".replace('GLYPHS27',repr({k:icon(k) for k in ICONS}))
