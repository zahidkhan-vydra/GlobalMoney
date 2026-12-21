// js/chatbot.js - Meta AI API via SAFE backend /api/chat (key is NOT in this file) + offline fallback
// js/chatbot.js - HARDENED, no API key, works offline
var BOT_ANSWERS=[{keys:['loan','emi'],text:'For a loan, use the EMI Calculator: enter amount, interest % and months. Never take a loan to invest. Only borrow what you can repay from income, and check total interest before signing.'},{keys:['scam'],text:'Scam check: If it promises guaranteed profit, asks for OTP/password/seed, or asks you to pay to withdraw, stop. Paste it in Scam Check to get a Risk Score 0-100. Never share OTP or seed phrase.'},{keys:['saving','save'],text:'Saving system: Pay yourself first on payday, use 50/30/20 (50% needs, 30% wants, 20% save), and wait 72 hours before buying wants. Start with $10-$20/month if needed.'},{keys:['invest'],text:'Investing: Build a $100 emergency fund first, pay high-interest debt, then start small ($10-$50) in diversified funds. Education only, not financial advice. Never invest money you need soon.'},{keys:['crypto','bitcoin'],text:'Crypto is high risk and can fall 30-50% fast. Only use money you can afford to lose, max 5-10% of savings as a beginner, never share seed phrase, and avoid guaranteed-return schemes.'},{keys:['freelanc','upwork','fiverr'],text:'Freelancing: Pick ONE skill, make 3 samples, apply to 5 jobs daily on Upwork/Fiverr. First 3 jobs price low for reviews, then raise. Start with writing, design, VA, or tutoring.'},{keys:['business'],text:'Business by budget: $0 freelancing/tutoring, $100 reselling/print-on-demand, $1000 blog/YouTube, $10000 real brand. Start where you are, test small, reinvest profit.'},{keys:['passive'],text:'Passive income: Faceless YouTube, blogging + affiliate, digital products. It takes 3-6 months to earn first dollar. Pick ONE idea and publish for 90 days.'},{keys:['ai','chatgpt'],text:'ChatGPT itself does not pay you. Clients pay for finished work: writing $300-$800/mo, resumes $50-$200/client, scripts $100-$500/script. Draft with AI, edit like a human.'},{keys:['gold','dollar','petrol','rate'],text:"Rates are in Today's Update on Home. Gold, Dollar and Petrol are in rates.js - the owner updates that one file in 1 minute."},{keys:['hello','hi','hey'],text:'Hello! Ask me about loan, scam, saving, invest, freelancing, crypto, business, passive income or AI. I give quick smart answers.'}];
function botReply(msg){try{var m=(msg||'').toLowerCase();for(var i=0;i<BOT_ANSWERS.length;i++){var hit=BOT_ANSWERS[i].keys.some(function(k){return m.includes(k);});if(hit)return BOT_ANSWERS[i].text;}return 'I can help with loan, scam, saving, invest, freelancing, crypto, business, passive income or AI. Try: "Is this a scam?" or "How do I save money?"';}catch(e){return 'Ask me about loan, scam, saving, invest or freelancing.';}}
function toggleChat(){try{var b=document.getElementById('chatBox');if(b)b.classList.toggle('open');}catch(e){console.log('toggleChat',e.message);}}
async function sendChat(){
  try{
    var inp=document.getElementById('chatInput'); if(!inp) return;
    var txt=(inp.value||'').trim(); if(!txt) return;
    var msgs=document.getElementById('chatMsgs'); if(!msgs) return;
    var me=document.createElement('div'); me.className='msg me'; me.textContent=txt; msgs.appendChild(me);
    inp.value='';
    var bot=document.createElement('div'); bot.className='msg bot'; bot.textContent='Thinking...'; msgs.appendChild(bot);
    msgs.scrollTop=msgs.scrollHeight;
    try{
      if(window.location.protocol==='file:' || /\.github\.io$/.test(window.location.hostname) || sessionStorage.getItem('mm_api_off')==='1') throw new Error('offline mode');
      var ctrl=new AbortController(); var timer=setTimeout(function(){try{ctrl.abort();}catch(e){}},25000);
      var r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:txt}),signal:ctrl.signal});
      clearTimeout(timer);
      if(!r.ok) throw new Error('api '+r.status);
      var j=await r.json();
      if(!j || !j.reply) throw new Error('no reply');
      bot.textContent=j.reply;
    }catch(e){
      try{sessionStorage.setItem('mm_api_off','1');}catch(_e){}
      // GitHub Pages / offline / no backend yet: use built-in answers, never blank
      bot.textContent=botReply(txt);
    }
    msgs.scrollTop=msgs.scrollHeight;
  }catch(e){ console.log('sendChat',e.message); }
}
function quickChat(q){try{var inp=document.getElementById('chatInput');if(inp){inp.value=q;sendChat();}}catch(e){console.log('quickChat',e.message);}}
document.addEventListener('DOMContentLoaded',function(){try{var inp=document.getElementById('chatInput');if(inp)inp.addEventListener('keydown',function(e){if(e.key==='Enter')sendChat();});}catch(e){}});
