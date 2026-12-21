// js/google-rates.js - SYSTEM TO TAKE ALL RATES FROM GOOGLE DIRECTLY
// HONEST NOTE: Google has NO official free Rates API. So this system does:
// 1st try: Google Finance page directly via free CORS proxy (api.allorigins.win)
//    Example: https://www.google.com/finance/quote/USD-PKR -> price in YMlKec div
// 2nd try: Backup live API (open.er-api / goldprice) if Google blocks (Google often blocks bots)
// 3rd: Saved rates in js/rates.js - so rates NEVER show blank.
// You get live rates either way. Source badge shows where each rate came from: Google / Backup / Saved.
var GOOGLE_TICKERS = {
  dollarPKR:  { google: "USD-PKR", label: "Dollar (USD to PKR)", unit: "Rs", decimals: 2 },
  euroPKR:    { google: "EUR-PKR", label: "Euro (EUR to PKR)", unit: "Rs", decimals: 2 },
  poundPKR:   { google: "GBP-PKR", label: "Pound (GBP to PKR)", unit: "Rs", decimals: 2 },
  dirhamPKR:  { google: "AED-PKR", label: "Dirham (AED to PKR)", unit: "Rs", decimals: 2 },
  riyalPKR:   { google: "SAR-PKR", label: "Riyal (SAR to PKR)", unit: "Rs", decimals: 2 },
  goldUSD:    { google: "XAU-USD", label: "Gold per Ounce (USD)", unit: "$", decimals: 2 },
  silverUSD:  { google: "XAG-USD", label: "Silver per Ounce (USD)", unit: "$", decimals: 2 },
  bitcoinUSD: { google: "BTC-USD", label: "Bitcoin (USD)", unit: "$", decimals: 0 },
  ethereumUSD:{ google: "ETH-USD", label: "Ethereum (USD)", unit: "$", decimals: 0 }
};
function _parseGooglePrice(html){
  try{
    if(!html) return null;
    // Google Finance: <div class="YMlKec fxKbKc">278.45</div>
    var m = html.match(/YMlKec[^>]*>\s*([\d,]+\.?\d*)/);
    if(m) return parseFloat(m[1].replace(/,/g,''));
    var m2 = html.match(/"lastPrice"\s*:\s*([\d.]+)/);
    if(m2) return parseFloat(m2[1]);
    return null;
  }catch(e){ return null; }
}
async function _fetchViaProxy(googleUrl){
  // Try 2 free proxies, 8s timeout each
  var proxies = [
    'https://api.allorigins.win/raw?url=' + encodeURIComponent(googleUrl),
    'https://corsproxy.io/?url=' + encodeURIComponent(googleUrl)
  ];
  for(var i=0;i<proxies.length;i++){
    try{
      var ctrl = new AbortController();
      var t = setTimeout(function(){ try{ctrl.abort();}catch(e){} }, 8000);
      var r = await fetch(proxies[i], { signal: ctrl.signal });
      clearTimeout(t);
      if(!r.ok) continue;
      var txt = await r.text();
      var price = _parseGooglePrice(txt);
      if(price && price>0) return price;
    }catch(e){  }
  }
  return null;
}
function _fmt(n, dec){
  try{ return n.toLocaleString('en-US',{minimumFractionDigits:dec, maximumFractionDigits:dec}); }catch(e){ return ''+n; }
}
function _setGoogleUI(key, valueText, source){
  try{
    document.querySelectorAll('[data-google-rate="'+key+'"]').forEach(function(el){ el.textContent = valueText; });
    var srcEl = document.getElementById('src-'+key);
    if(srcEl){ srcEl.textContent = source; srcEl.style.background = source==='Google' ? '#123524' : source==='Backup API' ? '#DBEAFE' : '#2A2110'; srcEl.style.color = source==='Google' ? '#4ADE80' : source==='Backup API' ? '#1E40AF' : '#F1D27A'; }
    // Also update old data-rate elements for Dollar / Gold
    if(key==='dollarPKR'){ document.querySelectorAll('[data-rate="dollarPKR"]').forEach(function(el){ el.textContent = valueText; }); var d=document.getElementById('dollarRate'); if(d) d.textContent=valueText; }
    if(key==='goldPerTola'){ document.querySelectorAll('[data-rate="goldPerTola"]').forEach(function(el){ el.textContent = valueText; }); var g=document.getElementById('goldRate'); if(g) g.textContent=valueText; }
  }catch(e){ console.log('_setGoogleUI', e.message); }
}
function _setGoogleStatus(txt, live){
  var s=document.getElementById('googleStatus'); if(s){ s.textContent=txt; s.style.background=live?'#123524':'#2A2110'; s.style.color=live?'#4ADE80':'#F1D27A'; }
  var s2=document.getElementById('ratesStatus'); if(s2){ s2.textContent=txt; s2.style.background=live?'#123524':'#2A2110'; s2.style.color=live?'#4ADE80':'#F1D27A'; }
  var u=document.getElementById('googleUpdated'); if(u) u.textContent=txt;
  var u2=document.getElementById('ratesUpdated'); if(u2) u2.textContent=txt;
}
async function fetchAllGoogleRates(){ if(!document.querySelector('[data-google-rate]')) return null;
  // Show saved FIRST so never blank
  try{
    if(typeof renderRates==='function') renderRates();
  }catch(e){}
  _setGoogleStatus('Fetching all rates from Google...', false);
  var results = {};
  var googleCount = 0, backupCount = 0;
  // Fetch all tickers in parallel from Google
  var keys = Object.keys(GOOGLE_TICKERS);
  await Promise.all(keys.map(async function(key){
    var cfg = GOOGLE_TICKERS[key];
    var url = 'https://www.google.com/finance/quote/' + cfg.google;
    var price = await _fetchViaProxy(url);
    if(price){ results[key]=price; googleCount++; _setGoogleUI(key, cfg.unit+' '+_fmt(price, cfg.decimals), 'Google'); }
  }));
  // Backup for Dollar + Gold if Google blocked
  if(!results.dollarPKR || !results.goldUSD){
    try{
      var r1 = await fetch('https://open.er-api.com/v6/latest/USD'); var j1 = await r1.json();
      if(j1 && j1.rates && j1.rates.PKR && !results.dollarPKR){
        results.dollarPKR = j1.rates.PKR; backupCount++;
        _setGoogleUI('dollarPKR', 'Rs '+_fmt(j1.rates.PKR,2), 'Backup API');
        // Euro / Pound / Dirham / Riyal from same backup
        if(j1.rates.EUR && !results.euroPKR){ var v=j1.rates.PKR/j1.rates.EUR; _setGoogleUI('euroPKR','Rs '+_fmt(v,2),'Backup API'); }
        if(j1.rates.GBP && !results.poundPKR){ var v2=j1.rates.PKR/j1.rates.GBP; _setGoogleUI('poundPKR','Rs '+_fmt(v2,2),'Backup API'); }
        if(j1.rates.AED && !results.dirhamPKR){ var v3=j1.rates.PKR/j1.rates.AED; _setGoogleUI('dirhamPKR','Rs '+_fmt(v3,2),'Backup API'); }
        if(j1.rates.SAR && !results.riyalPKR){ var v4=j1.rates.PKR/j1.rates.SAR; _setGoogleUI('riyalPKR','Rs '+_fmt(v4,2),'Backup API'); }
      }
      if(!results.goldUSD){
        var r2 = await fetch('https://data-asg.goldprice.org/dbXRates/USD'); var j2 = await r2.json();
        if(j2 && j2.items && j2.items[0]){ results.goldUSD = j2.items[0].price; backupCount++; _setGoogleUI('goldUSD','$ '+_fmt(j2.items[0].price,2),'Backup API'); }
      }
    }catch(e){  }
  }
  // Gold per Tola = Gold USD/oz * USD-PKR * 11.664/31.1035
  try{
    if(results.goldUSD && results.dollarPKR){
      var tola = results.goldUSD * results.dollarPKR * (11.664/31.1035);
      var src = googleCount>0 ? 'Google' : 'Backup API';
      _setGoogleUI('goldPerTola', 'Rs '+_fmt(tola,0), src);
      results.goldPerTola = tola;
    }
    if(results.silverUSD && results.dollarPKR){
      var sTola = results.silverUSD * results.dollarPKR * (11.664/31.1035);
      _setGoogleUI('silverPerTola', 'Rs '+_fmt(sTola,0), googleCount>0?'Google':'Backup API');
    }
  }catch(e){}
  // Petrol - Google has NO ticker for Pakistan petrol. Try Google Search via proxy, else manual.
  try{
    var petrolPrice = null;
    try{
      var pUrl = 'https://api.allorigins.win/raw?url=' + encodeURIComponent('https://www.google.com/search?q=petrol+price+in+Pakistan+today+per+litre');
      var pr = await fetch(pUrl); var pTxt = await pr.text();
      var pm = pTxt.match(/Rs\.?\s*(\d{2,3}\.\d{1,2})/);
      if(pm) petrolPrice = parseFloat(pm[1]);
    }catch(e){}
    if(petrolPrice){
      _setGoogleUI('petrolPerLitre', 'Rs '+_fmt(petrolPrice,2), 'Google');
    } else {
      // Keep manual value from RATES
      try{ if(typeof RATES!=='undefined'){ _setGoogleUI('petrolPerLitre', RATES.petrolPerLitre, 'Saved'); } }catch(e){}
    }
  }catch(e){}
  var now = new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  if(googleCount>0) _setGoogleStatus('LIVE FROM GOOGLE - '+googleCount+' rates from Google, Updated '+now+' - Petrol manual (Google has no petrol ticker)', true);
  else if(backupCount>0) _setGoogleStatus('Google blocked this time - showing LIVE Backup API - Updated '+now+' - Tap again to retry Google', true);
  else _setGoogleStatus('Offline - Showing saved rates - Tap Fetch from Google again', false);
  try{ localStorage.setItem('moneymind_google_rates', JSON.stringify({results:results, at:Date.now()})); }catch(e){}
  return results;
}
// Keep old name working: Refresh button + old rates.js call this
function refreshRates(){ return fetchAllGoogleRates(); }
function fetchGoogleRates(){ return fetchAllGoogleRates(); }
document.addEventListener('DOMContentLoaded', function(){
  if(!document.querySelector('[data-google-rate]')) return;
  try{ fetchAllGoogleRates(); }catch(e){ console.log('google rates init', e.message); }
  // Auto-refresh every 30 minutes
  try{ setInterval(function(){ fetchAllGoogleRates(); }, 30*60*1000); }catch(e){}
});
