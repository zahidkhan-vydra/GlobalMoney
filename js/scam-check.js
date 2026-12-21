// js/scam-check.js - HARDENED, no regex slash issues
function checkScamText(){
  try{
    var inp = document.getElementById('scamInput');
    var text = inp ? (inp.value || '').toLowerCase() : '';
    var flags = []; var score = 0;
    function add(points, label, test){ if(test){ score += points; flags.push(label); } }
    add(25, 'Guaranteed / double profit', text.indexOf('guaranteed')>=0 || text.indexOf('double your')>=0 || text.indexOf('100% profit')>=0 || text.indexOf('risk-free')>=0);
    add(20, 'Asks for OTP / password / seed', text.indexOf('otp')>=0 || text.indexOf('password')>=0 || text.indexOf('seed phrase')>=0 || text.indexOf('secret key')>=0 || text.indexOf('private key')>=0);
    add(20, 'Pay to withdraw / pay to join', text.indexOf('pay to withdraw')>=0 || text.indexOf('pay to join')>=0 || text.indexOf('activation fee')>=0 || (text.indexOf('open')>=0 && text.indexOf('fee')>=0));
    add(12, 'Urgency / pressure', text.indexOf('hurry')>=0 || text.indexOf('last chance')>=0 || text.indexOf('act now')>=0 || text.indexOf('pay in')>=0);
    add(12, 'Giveaway / prize', text.indexOf('giveaway')>=0 || text.indexOf('you won')>=0 || text.indexOf('free crypto')>=0);
    add(12, 'Recruit to earn', text.indexOf('recruit')>=0 || text.indexOf('referral')>=0 || text.indexOf('bring friends')>=0);
    add(10, 'Telegram / WhatsApp only', (text.indexOf('telegram')>=0 || text.indexOf('whatsapp')>=0) && text.indexOf('.com')<0);
    add(8, 'Suspicious link', text.indexOf('bit.ly')>=0 || text.indexOf('tinyurl')>=0 || text.indexOf('.xyz')>=0 || text.indexOf('.top')>=0);
    add(5, 'Too-good task', text.indexOf('like video')>=0 || text.indexOf('watch earn')>=0 || text.indexOf('task earn')>=0);
    if(score>100) score=100;
    var el=document.getElementById('scamResult');
    var color = score>=70 ? 'Red - HIGH RISK' : score>=40 ? 'Yellow - CAUTION' : 'Green - LOW RISK';
    var cls = score>=70 ? 'result-red' : score>=40 ? 'result-yellow' : 'result-green';
    if(el){ el.className='result '+cls; el.innerHTML='Risk Score: <span>'+score+' / 100</span> - <strong>'+color+'</strong><br>'+(flags.length ? 'Flags found: '+flags.join(', ') : 'No common red flags found. Still verify: search name + scam + review before paying.'); }
    var bar=document.getElementById('scamBar');
    if(bar){ bar.style.width=score+'%'; bar.style.background = score>=70 ? '#DC2626' : score>=40 ? '#D97706' : '#22C55E'; }
  }catch(e){ console.log('checkScamText', e.message); }
}
function checkScamList(){
  try{
    var n=document.querySelectorAll('.scam:checked').length;
    var el=document.getElementById('scamListResult');
    var score=n*10;
    var color = score>=70 ? 'Red - VERY DANGEROUS. Do NOT pay.' : score>=40 ? 'Yellow - HIGH RISK. Do not pay.' : score>0 ? 'Yellow - CAUTION. Pause and research.' : 'Green - Looks clean on this list.';
    if(el) el.innerHTML='Checklist Score: <span>'+score+' / 100</span> - '+color;
  }catch(e){ console.log('checkScamList', e.message); }
}
function resetScam(){
  try{ document.querySelectorAll('.scam').forEach(function(c){c.checked=false;}); var el=document.getElementById('scamListResult'); if(el) el.innerHTML='Tick the boxes, then tap Check Checklist Score.'; }catch(e){ console.log('resetScam', e.message); }
}
