import {sync} from './core/storage.js';
import {hash} from './core/auth.js';

const params=new URLSearchParams(location.search);

async function init(){
 if(params.get("setup")){
  show("setup");
 }else{
  const {blockMessage}=await sync.get("blockMessage");
  document.getElementById("msg").innerText=blockMessage||"Bloqueado";
  show("lock");
 }
}

function show(id){
 document.getElementById("setup").style.display="none";
 document.getElementById("lock").style.display="none";
 document.getElementById(id).style.display="block";
}

async function save(){
 const p=document.getElementById("pwd").value;
 const t=parseInt(document.getElementById("time").value);
 const err=document.getElementById("err");

 if(!p||p.length<4){err.innerText="Senha inválida";return;}
 if(!t||t<=0){err.innerText="Tempo inválido";return;}

 await sync.set({
  password:await hash(p),
  unlockDuration:t,
  setupComplete:true
 });

 location.href="about:blank";
}

document.getElementById("save").onclick=save;
document.getElementById("pwd").addEventListener("keydown",e=>{if(e.key==="Enter")save()});
document.getElementById("time").addEventListener("keydown",e=>{if(e.key==="Enter")save()});

init();


document.addEventListener('DOMContentLoaded', function() {
  const saveBtn = document.getElementById('save');
  const setup = document.getElementById('setup');
  const lock = document.getElementById('lock');
  const msg = document.getElementById('msg');

  if (saveBtn) {
    saveBtn.addEventListener('click', function() {
      setup.style.display = 'none';
      lock.style.display = 'block';
      msg.innerText = 'Dados salvos com sucesso';
    });
  }
});
