import { sync } from './core/storage.js';
import { hash } from './core/auth.js';

/* ================= LOGIN ================= */

async function login() {
  const d = await sync.get("password");
  const input = document.getElementById("pwd").value;

  if (await hash(input) !== d.password) {
    msg.innerText = "Senha incorreta";
    return;
  }

  document.getElementById("auth").style.display = "none";
  document.getElementById("panel").style.display = "block";

  load();
}

/* ================= LOAD ================= */

async function load() {
  const d = await sync.get(null);

  document.getElementById("time").value = d.unlockDuration || 5;
  document.getElementById("delay").value = d.delay || 0;

  renderSitesTable();
}

/* ================= SITES ================= */

async function addSite() {
  const val = document.getElementById("site").value.trim();
  if (!val) return;

  const d = await sync.get("blockedSites");
  let list = d.blockedSites || [];

  if (!list.includes(val)) {
    list.push(val);
    await sync.set({ blockedSites: list });
  }

  renderSitesTable();
}

async function renderSitesTable() {
  const tbody = document.getElementById('listTable');
  if (!tbody) return;

  const data = await sync.get("blockedSites");
  const list = data.blockedSites || [];

  tbody.innerHTML = "";

  list.forEach(site => {
    const tr = document.createElement('tr');

    const tdSite = document.createElement('td');
    tdSite.textContent = site;

    const tdAction = document.createElement('td');
    tdAction.style.textAlign = "right";

    const btn = document.createElement('button');
    btn.textContent = "🗑️";
    btn.style.cursor = "pointer";

    btn.addEventListener('click', async () => {
      let updated = list.filter(s => s !== site);
      await sync.set({ blockedSites: updated });
      renderSitesTable();
    });

    tdAction.appendChild(btn);
    tr.appendChild(tdSite);
    tr.appendChild(tdAction);

    tbody.appendChild(tr);
  });
}

/* ================= CONFIG ================= */

function bindConfig() {
  const time = document.getElementById("time");
  const delay = document.getElementById("delay");

  if (time) {
    time.onchange = () => sync.set({ unlockDuration: +time.value });
  }

  if (delay) {
    delay.onchange = () => sync.set({ delay: +delay.value });
  }
}

/* ================= PASSWORD ================= */

function bindChangePassword() {
  const btn = document.getElementById('changePwdBtn');
  const pwd = document.getElementById('newPwd');
  const confirm = document.getElementById('confirmPwd');
  const msg = document.getElementById('pwdMsg');

  if (!btn || !pwd || !confirm || !msg) return;

  btn.addEventListener('click', async () => {
    const p1 = pwd.value.trim();
    const p2 = confirm.value.trim();

    if (!p1 || !p2) {
      msg.textContent = "Preencha os dois campos.";
      return;
    }

    if (p1 !== p2) {
      msg.textContent = "As senhas não coincidem.";
      return;
    }

    const hashed = await hash(p1);
    await sync.set({ password: hashed });

    msg.textContent = "Senha alterada com sucesso.";
    pwd.value = "";
    confirm.value = "";
  });
}

/* ================= BLOCK MESSAGE ================= */

function bindBlockMessage() {
  const input = document.getElementById('blockMessageInput');
  if (!input) return;

  sync.get("blockMessage").then(data => {
    input.value = data.blockMessage || "";
  });

  input.addEventListener('change', async () => {
    await sync.set({ blockMessage: input.value });
  });
}

/* ================= INIT ================= */

function init() {
  const loginBtn = document.getElementById("login");
  const pwdInput = document.getElementById("pwd");

  if (loginBtn) loginBtn.onclick = login;
  if (pwdInput) {
    pwdInput.addEventListener("keydown", e => {
      if (e.key === "Enter") login();
    });
  }

  const addBtn = document.getElementById("add");
  if (addBtn) addBtn.onclick = addSite;

  bindConfig();
  bindChangePassword();
  bindBlockMessage();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
