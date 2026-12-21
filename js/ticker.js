// js/ticker.js - moving famous market products in header, no pause button
(function(){
  var items=[
    ['Gold / Tola','Rs 285,000','up'],['Dollar','Rs 278.5','up'],['Petrol / L','Rs 262.3','down'],
    ['Bitcoin','BTC','up'],['Ethereum','ETH','up'],['S&P 500','','up'],['Nasdaq','','up'],
    ['Dow Jones','','down'],['KSE-100','','up'],['Euro','EUR/PKR','up'],['Pound','GBP/PKR','down'],
    ['Dirham','AED/PKR','up'],['Riyal','SAR/PKR','up'],['Silver','','up'],['Crude Oil','','down'],
    ['FTSE 100','','up'],['Nikkei 225','','up']
  ];
  function build(){
    try{
      var el=document.getElementById('marketTicker'); if(!el) return;
      var inBlog=window.location.pathname.indexOf('/blog/')>-1;
      var href=inBlog?'../market.html':'market.html';
      var html=items.map(function(i){
        var arrow=i[2]==='up'?'▲':'▼';
        return '<a href="'+href+'">'+i[0]+(i[1]?' '+i[1]:'')+' <span class="'+i[2]+'">'+arrow+'</span></a>';
      }).join('');
      el.innerHTML='<div class="ticker-track">'+html+html+'</div>';
    }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',build); else build();
})();
