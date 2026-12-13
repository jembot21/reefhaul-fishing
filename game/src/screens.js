import { button, money } from './hud.js';
import { quotaFor } from './contracts.js';
export function startScreen() {
  return '<section class="modal panel start"><span class="eyebrow">A SUN-SOAKED FISHING EXPEDITION</span><h1>REEFHAUL</h1><p class="intro">Small pier. Ridiculously big possibilities.</p><p class="gold-text">6 islands / 48 fish / 7 tiers / 9 rods</p><div class="steps"><p><b>01 · CAST</b> Hold, then release in the gold band.<br>A / D aims at coral, wreck or weeds.</p><p><b>02 · READ</b> Ignore tiny nibbles. Hook the big splash.<br>Reel when tired. Ease during a surge.</p><p><b>03 · GROW</b> Sell your creel, upgrade, sail farther.<br>Fill the register. Find all four secret fish.</p></div>'+button('start','LET’S GO FISHING →','gold')+'<p class="tiny muted" style="margin-top:12px">Mouse / Space · S shop · B index · Esc pause<br>6-minute days. Progress saves on this device.</p></section>';
}
export function pauseScreen() {
  return '<section class="modal panel summary"><span class="eyebrow">A MOMENT IN THE SHADE</span><h2>Lines at rest.</h2><p>Your day and your fish are paused.</p>'+button('close','BACK TO THE REEF','gold')+'<br>'+button('restart','FINISH DAY & START NEXT')+'</section>';
}
export function endScreen(s) {
  return '<section class="modal panel summary"><span class="eyebrow">DAY '+s.p.day+' / THE DOCK RECEIPT</span><h2>What a haul.</h2><div class="total">'+money(s.p.earned)+' coins</div><h3>CONTRACT '+(s.p.quotaPaid?'COMPLETE · +'+s.p.contractReward+' coins':'MISSED')+'</h3><p>'+money(s.p.dayValue||0)+' / '+quotaFor(s.p.day)+' fish value<br>'+s.p.caught+' fish landed · '+s.p.casts+' casts<br>'+Object.keys(s.p.book).length+' / 48 species discovered<br>Creel sold automatically. Your coins and gear are safe.</p>'+button('restart','SAIL INTO DAY '+(s.p.day+1)+' →','gold')+'</section>';
}
