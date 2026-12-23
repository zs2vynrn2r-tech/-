fetch("/api/config").then(r => r.ok ? r.json() : Promise.reject()).then(c => { document.getElementById("who").textContent = `${c.name}, ${c.email}`; })
  .catch(() => { document.getElementById("who").textContent = "연락처를 불러오지 못했다. 페이지를 새로 연다."; });
