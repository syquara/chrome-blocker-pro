import {sync,local} from './core/storage.js';
import {hash} from './core/auth.js';

function sleep(ms){return new Promise(r=>setTimeout(r,ms));}

async function unlock(){
 const d=await sync.get(["password","unlockDuration","delay"]);
 const input=document.getElementById("pwd").value;

 if(await hash(input)!==d.password){
  msg.innerText="Senha incorreta";return;
 }

 msg.innerText="Aguarde...";
 await sleep((d.delay||0)*1000);

 await local.set({unlockUntil:Date.now()+d.unlockDuration*60000});

 const {lastBlockedUrl}=await local.get("lastBlockedUrl");
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 chrome.tabs.update(tab.id,{url:lastBlockedUrl||tab.url});
 window.close();
}

document.getElementById("toggle").onclick=unlock;
document.getElementById("pwd").addEventListener("keydown",e=>{if(e.key==="Enter")unlock()});

document.getElementById("add").onclick=async()=>{
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 const host=new URL(tab.url).hostname;
 const d=await sync.get("blockedSites");
 let l=d.blockedSites||[];
 if(!l.includes(host)) l.push(host);
 await sync.set({blockedSites:l});
 chrome.tabs.reload(tab.id);
};

document.getElementById("cfg").onclick=()=>chrome.runtime.openOptionsPage();


// fluxo isolado - não interfere no existente
document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'blockNow') {
    chrome.runtime.sendMessage({ action: 'forceBlockNow' });
  }
});


// garantia de binding correto do botão
document.addEventListener('DOMContentLoaded', function () {
  const btn = document.getElementById('blockNow');
  if (btn) {
    btn.addEventListener('click', function () {
      chrome.runtime.sendMessage({ action: 'forceBlockNow' });
    });
  }
});


// binding robusto (funciona com module/defer)
function bindBlockNowButton() {
  const btn = document.getElementById('blockNow');
  if (btn) {
    btn.addEventListener('click', function () {
      chrome.runtime.sendMessage({ action: 'forceBlockNow' });
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bindBlockNowButton);
} else {
  bindBlockNowButton();
}


// feedback visual ao clicar no botão
document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'blockNow') {
    
  }
});
