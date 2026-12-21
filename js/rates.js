// js/rates.js - LIVE rates + fallback so rates ALWAYS show
// Fallback (edit these 3 numbers if offline): used when API fails or no internet.
var RATES = { goldPerTola: "Rs 285,000", dollarPKR: "Rs 278.50", petrolPerLitre: "Rs 262.30", updated: "Today" };
// 1 tola = 11.664g, 1 troy ounce = 31.1035g
function _fmtPKR(n){ try{ return "Rs " + Math.round(n).toLocaleString('en-PK'); }catch(e){ return "Rs "+Math.round(n); } }
function _setRate(key, val){
  document.querySelectorAll('[data-rate="'+key+'"]').forEach(function(el){ el.textContent = val; });
  // Also IDs used in new index
  var map = { goldPerTola:'goldRate', dollarPKR:'dollarRate', petrolPerLitre:'petrolRate' };
  var idEl = document.getElementById(map[key]||'');
  if(idEl) idEl.textContent = val;
}
function _setStatus(txt, live){
  var s=document.getElementById('ratesStatus'); if(s){ s.textContent=txt; s.style.background = live ? '#123524' : '#2A2110'; s.style.color = live ? '#4ADE80' : '#F1D27A'; }
  var u=document.getElementById('ratesUpdated'); if(u) u.textContent = txt;
  document.querySelectorAll('[data-rates-updated]').forEach(function(el){ el.textContent = txt; });
}
function renderRates(){
  try{
    _setRate('goldPerTola', RATES.goldPerTola);
    _setRate('dollarPKR', RATES.dollarPKR);
    _setRate('petrolPerLitre', RATES.petrolPerLitre);
    _setStatus('Showing saved rates • Tap Refresh for live', false);
  }catch(e){ console.log('renderRates', e.message); }
}
async function refreshSavedRates(){
  // Always show fallback FIRST so rates never look empty
  renderRates();
  _setStatus('Loading live rates...', false);
  try{
    var usdPKR = null, goldUSDPerOz = null;
    // 1) USD -> PKR live (free, no key)
    try{
      var r1 = await fetch('https://open.er-api.com/v6/latest/USD');
      var j1 = await r1.json();
      if(j1 && j1.rates && j1.rates.PKR) usdPKR = j1.rates.PKR;
    }catch(e){  }
    // 2) Gold live per ounce USD (free, no key)
    try{
      var r2 = await fetch('https://data-asg.goldprice.org/dbXRates/USD');
      var j2 = await r2.json();
      if(j2 && j2.items && j2.items[0] && j2.items[0].curr==='USD') goldUSDPerOz = j2.items[0].price;
    }catch(e){  }
    if(usdPKR){
      var dollarText = "Rs " + usdPKR.toFixed(2);
      _setRate('dollarPKR', dollarText);
      RATES.dollarPKR = dollarText;
    }
    if(goldUSDPerOz && usdPKR){
      var perTola = goldUSDPerOz * usdPKR * (11.664/31.1035);
      var goldText = _fmtPKR(perTola);
      _setRate('goldPerTola', goldText);
      RATES.goldPerTola = goldText;
    }
    // Petrol has NO free live API - keep manual value from RATES, show note
    _setRate('petrolPerLitre', RATES.petrolPerLitre);
    if(usdPKR || goldUSDPerOz){
      var now = new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
      _setStatus('LIVE • Updated '+now+' • Petrol is manual (no free live API)', true);
      try{ localStorage.setItem('moneymind_rates_cache', JSON.stringify({rates:RATES, at:Date.now()})); }catch(e){}
    } else {
      _setStatus('Offline • Showing saved rates. Check internet and tap Refresh.', false);
    }
  }catch(e){
    /* offline, saved rates shown */
    _setStatus('Offline • Showing saved rates.', false);
  }
}
document.addEventListener('DOMContentLoaded', function(){ if(document.querySelector('[data-rate]')) renderRates(); });
