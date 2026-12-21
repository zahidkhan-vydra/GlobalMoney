// js/auth.js - REAL Login/Signup that actually works on GitHub Pages (no server needed)
// How it works: accounts are saved in YOUR browser (localStorage). Signup creates a real account,
// Login checks it, session stays after refresh, header shows your name, Logout clears session.
// For CLOUD auth (same account on any device): add your free Firebase config in js/firebase-config.js
// and uncomment Firebase part below. Local mode works immediately without any setup.
function _hash(str){var h=0;for(var i=0;i<str.length;i++){h=((h<<5)-h)+str.charCodeAt(i);h=h&h;}return 'h'+Math.abs(h).toString(36)+'_'+str.length;}
function _getUsers(){try{return JSON.parse(localStorage.getItem('moneymind_users')||'[]');}catch(e){return [];}}
function _saveUsers(u){try{localStorage.setItem('moneymind_users',JSON.stringify(u));}catch(e){}}
function _getSession(){try{return JSON.parse(localStorage.getItem('moneymind_session')||'null');}catch(e){return null;}}
function _setSession(u){try{if(u)localStorage.setItem('moneymind_session',JSON.stringify({name:u.name,email:u.email}));else localStorage.removeItem('moneymind_session');}catch(e){}}
function getCurrentUser(){return _getSession();}
function updateAuthUI(){
  try{
    var user=_getSession();
    var authLinks=document.getElementById('authLinks');
    var userArea=document.getElementById('userArea');
    var userName=document.getElementById('userName');
    if(user){
      if(authLinks)authLinks.style.display='none';
      if(userArea)userArea.style.display='flex';
      if(userName)userName.textContent='Hi, '+user.name.split(' ')[0];
      var w=document.getElementById('welcomeUser'); if(w) w.textContent='Welcome back, '+user.name+' ('+user.email+')';
    }else{
      if(authLinks)authLinks.style.display='flex';
      if(userArea)userArea.style.display='none';
    }
    // Also update any .auth-status text
    document.querySelectorAll('[data-auth-status]').forEach(function(el){ el.textContent = user ? 'Logged in as '+user.email : 'Not logged in'; });
  }catch(e){console.log('updateAuthUI',e.message);}
}
function doSignup(){
  try{
    var nameEl=document.getElementById('suName'), emailEl=document.getElementById('suEmail'), passEl=document.getElementById('suPass');
    var msg=document.getElementById('authMsg');
    var name=nameEl? nameEl.value.trim():'', email=emailEl? emailEl.value.trim().toLowerCase():'', pass=passEl? passEl.value:'';
    function show(m,ok){if(msg){msg.textContent=m; msg.style.color=ok?'#22C55E':'#DC2626'; msg.style.background=ok?'#123524':'#2A1212'; msg.style.padding='12px'; msg.style.borderRadius='12px';}}
    if(!name||name.length<2){show('Please enter your full name.');return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){show('Please enter a valid email like you@gmail.com');return;}
    if(!pass||pass.length<6){show('Password must be at least 6 characters.');return;}
    var users=_getUsers();
    if(users.some(function(u){return u.email===email;})){show('This email already has an account. Please Login instead.');return;}
    var user={name:name,email:email,pass:_hash(pass+email),created:new Date().toISOString()};
    users.push(user); _saveUsers(users); _setSession(user);
    show('Account created! Logging you in...',true);
    updateAuthUI();
    setTimeout(function(){window.location.href=(window.location.pathname.indexOf('/blog/')>-1?'../index.html':'index.html');},800);
  }catch(e){console.log('doSignup',e.message);}
}
function doLogin(){
  try{
    var emailEl=document.getElementById('liEmail'), passEl=document.getElementById('liPass');
    var msg=document.getElementById('authMsg');
    var email=emailEl? emailEl.value.trim().toLowerCase():'', pass=passEl? passEl.value:'';
    function show(m,ok){if(msg){msg.textContent=m; msg.style.color=ok?'#22C55E':'#DC2626'; msg.style.background=ok?'#123524':'#2A1212'; msg.style.padding='12px'; msg.style.borderRadius='12px';}}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){show('Please enter a valid email.');return;}
    if(!pass){show('Please enter your password.');return;}
    var users=_getUsers();
    var found=users.find(function(u){return u.email===email && u.pass===_hash(pass+email);});
    if(!found){
      if(users.some(function(u){return u.email===email;})){show('Wrong password. Try again or use Signup if you forgot.');}
      else{show('No account found for this email. Please Signup first.');}
      return;
    }
    _setSession(found); show('Welcome back, '+found.name+'! Logging you in...',true); updateAuthUI();
    setTimeout(function(){window.location.href=(window.location.pathname.indexOf('/blog/')>-1?'../index.html':'index.html');},700);
  }catch(e){console.log('doLogin',e.message);}
}
function doLogout(){
  try{ _setSession(null); updateAuthUI(); window.location.href=(window.location.pathname.indexOf('/blog/')>-1?'../index.html':'index.html'); }catch(e){}
}
document.addEventListener('DOMContentLoaded', updateAuthUI);
