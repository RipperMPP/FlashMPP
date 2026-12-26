// ─────────────────────────────────────────────────────────────────────────────
// FlashMPP — Pré-remplissage de la signature depuis « Mon profil » (profil.html).
// Le profil est lu dans le navigateur (localStorage) : rien n'est envoyé à un serveur.
// L'enregistrement, la modification et la suppression se font sur profil.html.
// ─────────────────────────────────────────────────────────────────────────────
(function () {
  const CLE = "flashmpp_profil";
  const $ = id => document.getElementById(id);

  // Fonctions de remise à zéro des modules : on réapplique le profil après chacune
  const FONCTIONS_RESET = ["resetFormulaire", "resetSanction", "resetPromotion", "resetNotation"];

  // Certains modules utilisent un autre intitulé pour la même fonction
  const EQUIVALENCES = {
    "Responsable Ressources Humaines":         "Responsable des Ressources Humaines",
    "Responsable Ressources Humaines Adjoint": "Responsable RH Adjoint",
  };
  const canon = v => EQUIVALENCES[v] || v;

  function lire() {
    try {
      const brut = localStorage.getItem(CLE);
      if (!brut) return null;
      const p = JSON.parse(brut);
      if (!p || typeof p !== "object") return null;
      return {
        grade:    typeof p.grade    === "string" ? p.grade    : "",
        pseudo:   typeof p.pseudo   === "string" ? p.pseudo   : "",
        fonction: typeof p.fonction === "string" ? p.fonction : "",
        caserne:  typeof p.caserne  === "string" ? p.caserne  : "",
      };
    } catch (e) { return null; }
  }

  function choisir(select, correspond) {
    for (const option of select.options) {
      if (correspond(option)) { select.value = option.value; return true; }
    }
    return false;
  }

  function appliquer() {
    const p = lire();
    if (!p) return false;
    if (p.pseudo) {
      $("sig_pseudo").value = p.pseudo;
      $("sig_pseudo").dispatchEvent(new Event("input", { bubbles: true })); // met à jour la progression
    }
    if (p.grade)    choisir($("sig_grade"),    o => o.value.split("|")[0] === p.grade);
    if (p.fonction) choisir($("sig_fonction"), o => canon(o.value) === canon(p.fonction));
    if (p.caserne)  choisir($("sig_caserne"),  o => o.value === p.caserne);
    return true;
  }

  // Petite ligne sous la signature : rappelle d'où viennent les valeurs et mène à la page profil
  function ajouterIndication(profilTrouve) {
    const style = document.createElement("style");
    style.textContent = ".profil-indic { color: #8b949e; font-size: 12px; margin: -4px 0 14px; } " +
                        ".profil-indic a { color: #e63946; }";
    document.head.appendChild(style);

    const p = document.createElement("p");
    p.className = "profil-indic";
    const lien = document.createElement("a");
    lien.href = "profil.html";
    if (profilTrouve) {
      p.append("👤 Signature pré-remplie depuis ton profil. ");
      lien.textContent = "Modifier";
      p.append(lien);
    } else {
      p.append("👤 ");
      lien.textContent = "Crée ton profil";
      p.append(lien, " pour pré-remplir cette signature automatiquement.");
    }
    const champ = $("sig_caserne").closest(".champ");
    if (champ) champ.insertAdjacentElement("afterend", p);
    else $("sig_caserne").parentElement.appendChild(p);
  }

  function brancherResets() {
    FONCTIONS_RESET.forEach(nom => {
      const original = window[nom];
      if (typeof original !== "function") return;
      window[nom] = function () {
        const resultat = original.apply(this, arguments);
        appliquer();
        return resultat;
      };
    });
  }

  function init() {
    // Page sans signature : rien à faire
    if (!["sig_grade", "sig_pseudo", "sig_fonction", "sig_caserne"].every($)) return;
    const trouve = appliquer();
    ajouterIndication(trouve);
    brancherResets();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();