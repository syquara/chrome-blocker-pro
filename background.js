import {sync,local} from './core/storage.js';
import {matchDomain} from './core/blocker.js';

const BLOCK=chrome.runtime.getURL("blocked.html");

async function shouldBlock(url){
 const {setupComplete,blockedSites}=await sync.get(["setupComplete","blockedSites"]);
 const {unlockUntil}=await local.get("unlockUntil");
 if(!setupComplete) return false;
 if(Date.now()<unlockUntil) return false;
 if(!url) return false;
 if(url.startsWith("chrome://extensions")) return false;
 if(url.startsWith(chrome.runtime.getURL(""))) return false;

 try{
  return (blockedSites||[]).some(site=>matchDomain(url,site));
 }catch{return false;}
}

async function redirect(tabId,url){
 await local.set({lastBlockedUrl:url});
 chrome.tabs.update(tabId,{url:BLOCK+"?url="+encodeURIComponent(url)});
}

// install
chrome.runtime.onInstalled.addListener(async()=>{
 const d=await sync.get(null);
 if(!d.setupComplete){
  await sync.set({
    setupComplete:false,
    blockedSites:[],
    password:null,
    unlockDuration:5,
    delay:0,
    blockMessage:"Acesso bloqueado"
  });
  chrome.tabs.create({url:BLOCK+"?setup=true"});
 }
 await local.set({unlockUntil:0});
});

// webNavigation
chrome.webNavigation.onBeforeNavigate.addListener(async d=>{
 if(d.frameId!==0) return;
 if(await shouldBlock(d.url)) redirect(d.tabId,d.url);
});

// tabs update
chrome.tabs.onUpdated.addListener(async (tabId,info,tab)=>{
 if(info.status!=="loading") return;
 if(await shouldBlock(tab.url)) redirect(tabId,tab.url);
});

// tab activated
chrome.tabs.onActivated.addListener(async info=>{
 const tab=await chrome.tabs.get(info.tabId);
 if(await shouldBlock(tab.url)) redirect(tab.id,tab.url);
});






// ===== CLEAN FORCE BLOCK (v66) =====
async function forceBlockNow() {
  const tabs = await chrome.tabs.query({active: true, currentWindow: true});
  if (!tabs || !tabs[0]) return;

  const tab = tabs[0];

  try {
    const domain = new URL(tab.url).hostname;

    const data = await sync.get("blockedSites");
    let list = data.blockedSites || [];

    if (!list.includes(domain)) {
      list.push(domain);
      await sync.set({ blockedSites: list });
    }

    await local.set({ unlockUntil: 0 });

    redirect(tab.id, tab.url);

  } catch(e) {
    console.error("forceBlockNow error", e);
  }
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.action === 'forceBlockNow') {
    forceBlockNow();
  }
});


// ===== AUTO BLOCK LOOP (v72) =====
// verifica continuamente e bloqueia automaticamente
setInterval(async () => {
  try {
    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
      if (tab.url && await shouldBlock(tab.url)) {
        redirect(tab.id, tab.url);
      }
    }
  } catch (e) {
    console.error("auto block error", e);
  }
}, 30000); // verifica a cada 30 segundos
