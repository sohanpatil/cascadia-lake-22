// Tuning for Trailward's three simulated loadouts. A fresh contact always
// starts with footing13's unmodified grip. Keep course labels intact.
function shoe25(q,foot){
 const choice=q?.shoe25
 if(choice!==1&&choice!==2)return {...foot,pace25:1,cost25:1}
 const bank=Math.min(1,Math.hypot(foot.cross||0,foot.descent||0))
 const rough=Math.min(1,Math.max(0,(.93-foot.grip)*1.57+.49*bank))
 const runner=choice===1
 const grip=Math.min(1,Math.max(.22,foot.grip+(runner?.025-.117*rough:-.082-.168*rough)))
 return {...foot,grip,pace25:runner?1.084-.167*rough:.989-.236*rough,
             cost25:runner?.934+.144*rough:.89+.33*rough}
}
