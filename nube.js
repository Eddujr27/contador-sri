"use strict";
/* =========================================================== versión GitHub: cuentas con correo y contraseña (Firebase) y aprobación de usuarios */
if (window.FBX){
  const F = window.FBX, NB = {u: null, admin: false, acc: null, filas: []};
  const errF = e => ({"auth/invalid-credential": "Correo o contraseña incorrectos.", "auth/wrong-password": "Correo o contraseña incorrectos.", "auth/user-not-found": "Correo o contraseña incorrectos.", "auth/email-already-in-use": "Ese correo ya tiene cuenta. Inicie sesión.", "auth/weak-password": "La contraseña es muy débil.", "auth/invalid-email": "Revise el correo.", "auth/too-many-requests": "Demasiados intentos. Espere unos minutos.", "auth/network-request-failed": "Sin conexión a internet."})[e && e.code] || "No se pudo completar. Inténtelo otra vez.";
  const PRIV = `<details class="nota" style="margin-top:10px"><summary>Aviso de privacidad</summary><ul style="padding-left:18px"><li><b>Qué se guarda:</b> su nombre, su correo y lo que registre: contribuyentes, comprobantes, nómina, contabilidad y archivos adjuntos.</li><li><b>Dónde:</b> en Firebase, un servicio de Google.</li><li><b>Quién puede verlo:</b> los demás usuarios no. El administrador de EDM Solutions tiene acceso técnico a los datos, pero no a su contraseña.</li><li><b>Firma electrónica:</b> el archivo .p12 queda solo en este equipo y su contraseña no se guarda.</li><li><b>Cómo borrarlo:</b> en el menú, con Eliminar mi cuenta.</li></ul></details>`;
  const caja = h => { const v = $("ingreso"); if (v) v.remove(); const d = document.createElement("div"); d.id = "ingreso"; d.innerHTML = `<form class="card" style="max-width:400px;width:100%;padding:26px;margin:auto">${srvMarca()}${h}</form>`; document.body.append(d); return d; };
  function entrar(modo = "in", aviso = ""){
    return new Promise(ok => { const pinta = (m, t) => {
      const d = caja(`<p class="nota" style="margin:0 0 14px">Contador SRI · ${m === "up" ? "cree su cuenta" : m === "rs" ? "recupere su contraseña" : "ingrese con su correo"}</p>
        ${m === "up" ? `<label>Nombre o empresa<input id="nbN" maxlength="80" autocomplete="name" required></label>` : ""}<label style="margin-top:10px">Correo<input id="nbE" type="email" autocomplete="email" required></label>
        ${m === "rs" ? "" : `<label style="margin-top:10px">Contraseña<input id="nbC" type="password" ${m === "up" ? 'minlength="8" autocomplete="new-password"' : 'autocomplete="current-password"'} required></label>`}
        ${m === "up" ? `<p class="nota">Mínimo 8 caracteres.</p>${PRIV}<label class="nota" style="flex-direction:row;gap:7px;align-items:center"><input type="checkbox" required> Leí y acepto el aviso de privacidad</label>` : ""}
        <div id="nbM" class="nota" style="min-height:18px;margin-top:8px" role="status"></div><button style="width:100%;margin-top:6px">${m === "up" ? "Crear cuenta" : m === "rs" ? "Enviar enlace" : "Ingresar"}</button>
        <div class="row" style="justify-content:space-between;margin-top:12px"><button type="button" class="sec" data-m="${m === "in" ? "up" : "in"}">${m === "in" ? "Crear una cuenta" : "Ya tengo cuenta"}</button>${m === "in" ? `<button type="button" class="sec" data-m="rs">Olvidé mi contraseña</button>` : ""}</div>`);
      $("nbM").textContent = t || ""; d.querySelectorAll("[data-m]").forEach(b => b.onclick = () => pinta(b.dataset.m));
      d.querySelector("form").onsubmit = async e => { e.preventDefault(); const b = d.querySelector("form>button"), correo = $("nbE").value.trim(); b.disabled = true;
        try { if (m === "rs"){ await F.recuperar(correo); return pinta("in", "Si ese correo tiene cuenta, le llegará un enlace. Revise también el spam."); }
          const u = m === "up" ? await F.crear(correo, $("nbC").value) : await F.entrar(correo, $("nbC").value); if (m === "up") NB.nombre = $("nbN").value.trim(); d.remove(); ok(u);
        } catch(x){ $("nbM").style.color = "var(--bad)"; $("nbM").textContent = errF(x); b.disabled = false; } }; };
      pinta(modo, aviso); });
  }
  async function permiso(){ /* se queda aquí hasta que la cuenta esté aprobada */
    for (let t = "";;){
      let a = null, falla = false;
      try { NB.admin = await F.esAdmin(); a = await F.acceso(NB.u.uid); if (!a){ a = {correo: NB.u.email, nombre: NB.nombre || "", estado: "pendiente", creado: new Date().toISOString()}; await F.pedirAcceso(NB.u.uid, a); } } catch(e){ falla = true; }
      if (!falla && (NB.admin || a.estado === "activo")){ NB.acc = a; return; }
      await new Promise(ok => {
        const susp = a && a.estado === "suspendido";
        const d = caja(`<h3 style="margin:6px 0">${falla ? "No se pudo conectar" : susp ? "Acceso suspendido" : "Su cuenta está por aprobar"}</h3><p class="nota">${falla ? "Revise su conexión a internet y vuelva a intentar." : susp ? "Comuníquese con EDM Solutions para reactivarlo. Sus datos se conservan." : `EDM Solutions debe aprobar el acceso de <b>${esc(NB.u.email)}</b>. Cuando lo haga, toque Revisar otra vez.`}</p>
          <div id="nbM" class="nota" role="status"></div><button style="width:100%;margin-top:8px">Revisar otra vez</button><div class="row" style="justify-content:space-between;margin-top:12px">${falla || susp || NB.u.emailVerified ? "<span></span>" : `<button type="button" class="sec" id="nbV">Verificar mi correo</button>`}<button type="button" class="sec" id="nbS">Cerrar sesión</button></div>`);
        $("nbM").textContent = t; t = "";
        d.querySelector("form").onsubmit = async e => { e.preventDefault(); d.querySelector("form>button").disabled = true; try { NB.u = await F.refrescar(); } catch(x){} t = "Todavía no está aprobada."; ok(); };
        $("nbS").onclick = async () => { await F.salir(); location.reload(); };
        if ($("nbV")) $("nbV").onclick = async () => { try { await F.verificar(); $("nbM").textContent = "Le enviamos un correo. Abra el enlace y toque Revisar otra vez."; } catch(x){ $("nbM").textContent = errF(x); } };
      });
      const v = $("ingreso"); if (v) v.remove();
    }
  }
  ST.base = () => "c";
  ST.iniciar = async function(){ NB.u = await F.actual() || await entrar(); await permiso(); this.db = F.db(NB.u.uid); this.uid = NB.u.uid; this.modo = "nube"; SES.perfil = NB.admin ? {global: true, cuenta: {nombre: "EDM Solutions", planNombre: "Administrador"}} : null; cuenta(); };
  const est0 = estadoGuardado; estadoGuardado = t => { est0(t); if (ST.modo === "nube") $("estado").innerHTML = `Guardado en su cuenta: disponible en cualquier equipo${t ? `<br><b style="color:#cfe0ff">${esc(t)}</b>` : ""}`; };
  function cuenta(){
    const d = document.createElement("div"); d.style.marginTop = "14px"; d.innerHTML = `<div class="nota" style="color:#B9C0D4;overflow-wrap:anywhere">Cuenta: <b style="color:#fff">${esc(NB.u.email)}</b></div><button class="sec sideB" id="nbOut">Cerrar sesión de la cuenta</button>${NB.admin ? "" : `<button class="sec sideB" id="nbDel">Eliminar mi cuenta</button>`}`;
    $("btnPin").after(d); $("nbOut").onclick = async () => { await ST.guardando; await F.salir(); try { sessionStorage.removeItem("sri_ses"); } catch(e){} location.reload(); };
    if ($("nbDel")) $("nbDel").onclick = () => { $("lateral").classList.remove("abierto"); $("modalCont").classList.remove("ancha");
      $("modalCont").innerHTML = `<h3 style="margin-top:0">Eliminar mi cuenta</h3><p>Se borran su usuario y todos sus datos. <b>No se puede deshacer.</b> Antes conviene exportar un respaldo.</p><label>Escriba su contraseña para confirmar<input id="ndC" type="password" autocomplete="current-password"></label><div id="ndE" class="nota" style="color:var(--bad)"></div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="sec" id="ndX">Cancelar</button><button class="peligro" id="ndOk">Eliminar todo</button></div>`;
      $("modal").classList.remove("hide"); $("ndX").onclick = () => $("modal").classList.add("hide");
      $("ndOk").onclick = async () => { $("ndOk").disabled = true; try { await F.confirmar($("ndC").value); clearTimeout(ST.tGuardar); await ST.guardando; await F.eliminar(NB.u.uid); location.reload(); } catch(e){ $("ndE").textContent = errF(e); $("ndOk").disabled = false; } }; };
  }
  /* ---------- panel del administrador: aprobar, suspender */
  MOD_TABS.ADM = [["cuentas", "Usuarios con acceso"]];
  admVista = async function(){
    $("meta").textContent = "Apruebe o suspenda a quienes se registran en la app";
    NB.filas = (await F.accesos()).sort((a, b) => (a.estado !== "pendiente") - (b.estado !== "pendiente") || String(b.creado).localeCompare(String(a.creado)));
    const act = NB.filas.filter(x => x.estado === "activo").length, pen = NB.filas.filter(x => x.estado === "pendiente").length;
    return `<p style="margin-top:0">${act} activo(s) · ${pen} por aprobar</p>${NB.filas.map(x => { const yo = x.id === NB.u.uid; return `<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:11px 13px;margin-bottom:8px"><div style="min-width:0;overflow-wrap:anywhere"><b>${esc(x.nombre || "Sin nombre")}</b><div class="nota" style="margin:0">${esc(x.correo)} · desde ${fFecha(String(x.creado).slice(0, 10))}</div></div>
      <div class="row" style="align-items:center">${yo ? `<span class="pill g">administrador</span>` : `<span class="pill ${x.estado === "activo" ? "g" : "w"}">${esc(x.estado)}</span>${x.estado === "activo" ? `<button class="peligro" data-nbs="${esc(x.id)}">Suspender</button>` : `<button data-nba="${esc(x.id)}">${x.estado === "pendiente" ? "Aprobar" : "Reactivar"}</button>`}`}</div></div>`; }).join("")}
      <p class="nota">Cada usuario ve solo sus propios contribuyentes y datos. Al suspender, deja de poder leer y guardar, pero sus datos se conservan. Aprobar solo a quien usted conozca.</p>`;
  };
  $("contenido").addEventListener("click", async e => { const t = e.target; if (MOD.modo !== "ADM" || !(t.dataset.nba || t.dataset.nbs)) return; t.disabled = true;
    try { await F.cambiarAcceso(t.dataset.nba || t.dataset.nbs, t.dataset.nba ? "activo" : "suspendido"); await modRender(); } catch(x){ t.disabled = false; mensaje("No se pudo cambiar el acceso.", true); } });
}
