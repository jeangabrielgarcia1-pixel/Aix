"use strict";

const donnees = window.PORTFOLIO;
const parId = (id) => document.getElementById(id);
const apercu = document.body.dataset.apercu === "true";
const grille = parId("grille");
const vedette = parId("oeuvre-accueil");
const portrait = parId("portrait");
const dialogue = parId("visionneuse");
const zoneImage = parId("image-visionneuse");
const fichiers = parId("fichiers-apercu");
const numero = (id) => String(id).padStart(2, "0");
const extensionImage = /\.(jpe?g|png|webp|avif)$/i;
const emplacements = Array.from({ length: 20 }, (_, i) => i + 1);
const ordre = [...new Set([...donnees.ordre, ...emplacements].filter((id) => emplacements.includes(id)))];
const images = new Map();
const urlsLocales = new Map();
let liste = [];
let indexActif = 0;
let declencheur;
let pointTactile;
let cibleImport = null;
let chargementCompteur;

function element(balise, texte, classe) {
  const noeud = document.createElement(balise);
  if (texte) noeud.textContent = texte;
  if (classe) noeud.className = classe;
  return noeud;
}

// Seuls les fichiers d’images du dossier du site sont pris en charge.
function cheminImage(nom) {
  return typeof nom === "string" && /^[a-z0-9][a-z0-9._-]*$/i.test(nom) && extensionImage.test(nom)
    ? "./images/" + encodeURIComponent(nom)
    : "";
}

async function verifierImage(src) {
  if (!src) return false;
  const image = new Image();
  image.src = src;
  try {
    await image.decode();
    return true;
  } catch {
    return false;
  }
}

function construireImage(src, description) {
  const image = new Image();
  image.src = src;
  image.alt = description;
  return image;
}

document.querySelectorAll("[data-texte]").forEach((noeud) => {
  noeud.textContent = donnees.textes[noeud.dataset.texte];
});
document.title = donnees.textes.nom + " — " + donnees.textes.sousTitre;
document.querySelector('meta[name="description"]').content = document.title;
donnees.demarche.forEach((paragraphe) => parId("biographie").append(element("p", paragraphe)));
parId("citation").textContent = "« " + donnees.presse.citation + " »";
parId("attribution").textContent = "— " + donnees.presse.attribution;

const lienVideo = parId("lien-video");
if (/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(donnees.video?.url)) {
  lienVideo.href = donnees.video.url;
  lienVideo.textContent = donnees.video.libelle;
  lienVideo.hidden = false;
}

function lienContact(config, protocole, motif) {
  const valeur = config.valeur.trim();
  if (!config.actif || !motif.test(valeur)) return;
  const lien = element("a", valeur);
  const destination = protocole === "tel:" ? valeur.replace(/[^+\d]/g, "") : valeur;
  lien.href = protocole + destination;
  parId("coordonnees").append(lien);
  parId("coordonnees").hidden = false;
}

lienContact(donnees.contact.email, "mailto:", /^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]+$/);
lienContact(donnees.contact.telephone, "tel:", /^\+?[\d ().-]{5,25}$/);

function remplirLegende(legende, oeuvre) {
  const informations = [oeuvre.annee, oeuvre.dimensions, oeuvre.materiaux].filter((texte) => String(texte ?? "").trim());
  const titre = (oeuvre.titre ?? "").trim();
  legende.hidden = !titre && !informations.length;
  legende.replaceChildren();
  if (titre) legende.append(element("strong", titre));
  if (informations.length) legende.append(element("span", informations.join(" · ")));
}

function description(oeuvre) {
  return oeuvre.description?.trim() || oeuvre.titre?.trim() || "Œuvre " + numero(oeuvre.id);
}

function vignette(oeuvre) {
  const figure = element("figure");
  const bouton = element("button", "", "support");
  bouton.type = "button";
  bouton.dataset.oeuvre = oeuvre.id;
  const image = construireImage(oeuvre.src, description(oeuvre));
  const symbole = element("span", "+", "agrandir");
  symbole.setAttribute("aria-hidden", "true");
  bouton.setAttribute("aria-label", "Agrandir — " + (oeuvre.titre?.trim() || description(oeuvre)));
  bouton.addEventListener("click", () => ouvrir(oeuvre.id, bouton));
  bouton.append(image, symbole);
  const legende = element("figcaption", "", "legende");
  remplirLegende(legende, oeuvre);
  figure.append(bouton, legende);
  return figure;
}

function emplacement(id, texte) {
  const bouton = element("button", "", "emplacement");
  bouton.type = "button";
  bouton.append(element("strong", id === "portrait" ? "Portrait" : numero(id)), element("small", texte));
  bouton.setAttribute("aria-label", id === "portrait" ? "Choisir le portrait pour l’aperçu" : "Choisir une photo pour l’emplacement " + numero(id));
  bouton.addEventListener("click", () => importer(id));
  return bouton;
}

function afficherGalerie() {
  liste = ordre.filter((id) => images.has(id)).map((id) => ({ ...donnees.oeuvres[id], id, src: images.get(id) }));
  const parNumero = new Map(liste.map((oeuvre) => [oeuvre.id, oeuvre]));
  const choix = parNumero.get(donnees.oeuvreAccueil) || liste[0];
  vedette.hidden = !choix && !apercu;
  vedette.replaceChildren();
  if (choix) vedette.append(vignette(choix));
  else if (apercu) vedette.append(emplacement(emplacements.includes(donnees.oeuvreAccueil) ? donnees.oeuvreAccueil : ordre[0], "Choisir l’œuvre d’accueil"));

  const cartes = [];
  for (const id of ordre) {
    const oeuvre = parNumero.get(id);
    if (!oeuvre && !apercu) continue;
    const carte = element("li");
    carte.append(oeuvre ? vignette(oeuvre) : emplacement(id, "Choisir une photo"));
    cartes.push(carte);
  }
  grille.replaceChildren(...cartes);
  parId("galerie-vide").hidden = apercu || liste.length > 0;
  parId("nombre-toiles").textContent = apercu
    ? liste.length + " / 20 emplacements remplis"
    : liste.length > 0 ? liste.length + (liste.length === 1 ? " œuvre" : " œuvres") : "";

  const sourcePortrait = images.get("portrait");
  portrait.hidden = !apercu && !sourcePortrait;
  portrait.replaceChildren();
  if (sourcePortrait) portrait.append(construireImage(sourcePortrait, donnees.portrait.description));
  else if (apercu) portrait.append(emplacement("portrait", "Choisir une photo"));
}

async function chargerGalerie() {
  const sources = [...ordre.map((id) => [id, cheminImage(donnees.oeuvres[id].fichier)]), ["portrait", cheminImage(donnees.portrait.fichier)]];
  const verifications = await Promise.all(sources.map(async ([id, src]) => [id, src, await verifierImage(src)]));
  for (const [id, src, valide] of verifications) {
    if (valide && !urlsLocales.has(id)) images.set(id, src);
  }
  afficherGalerie();
}

// Charge le compteur au premier agrandissement sur le site en ligne.
function compterAgrandissement(id) {
  const origine = donnees.goatCounter?.trim().replace(/\/$/, "");
  if (apercu || location.protocol !== "https:" || !/^https:\/\/[a-z0-9][a-z0-9-]*\.goatcounter\.com$/i.test(origine ?? "")) return;
  if (!chargementCompteur) {
    chargementCompteur = new Promise((resoudre) => {
      const script = document.createElement("script");
      script.src = "https://gc.zgo.at/count.js";
      script.dataset.goatcounter = origine + "/count";
      script.dataset.goatcounterSettings = JSON.stringify({ no_onload: true });
      script.addEventListener("load", resoudre, { once: true });
      script.addEventListener("error", resoudre, { once: true });
      document.head.append(script);
    });
  }
  chargementCompteur.then(() => {
    window.goatcounter?.count?.({
      path: "toile-" + numero(id),
      title: "Toile " + numero(id),
      event: true,
      no_session: true,
      referrer: "",
    });
  });
}

function afficherAgrandissement() {
  const oeuvre = liste[indexActif];
  zoneImage.replaceChildren(construireImage(oeuvre.src, description(oeuvre)));
  remplirLegende(parId("legende-visionneuse"), oeuvre);
  parId("position").textContent = (indexActif + 1) + " / " + liste.length;
  parId("commandes").hidden = liste.length < 2;
  compterAgrandissement(oeuvre.id);
}

function ouvrir(id, bouton) {
  indexActif = liste.findIndex((oeuvre) => oeuvre.id === id);
  declencheur = bouton;
  afficherAgrandissement();
  dialogue.showModal();
}

function changer(decalage) {
  if (liste.length < 2) return;
  indexActif = (indexActif + decalage + liste.length) % liste.length;
  afficherAgrandissement();
}

parId("fermer").addEventListener("click", () => dialogue.close());
parId("precedente").addEventListener("click", () => changer(-1));
parId("suivante").addEventListener("click", () => changer(1));
dialogue.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    changer(event.key === "ArrowLeft" ? -1 : 1);
  }
});
dialogue.addEventListener("close", () => {
  if (declencheur?.isConnected) declencheur.focus();
  pointTactile = undefined;
});
zoneImage.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch" && event.isPrimary) {
    pointTactile = { id: event.pointerId, x: event.clientX, y: event.clientY };
    zoneImage.setPointerCapture(event.pointerId);
  }
});
zoneImage.addEventListener("pointercancel", () => { pointTactile = undefined; });
zoneImage.addEventListener("pointerup", (event) => {
  if (!pointTactile || pointTactile.id !== event.pointerId) return;
  const dx = event.clientX - pointTactile.x;
  const dy = event.clientY - pointTactile.y;
  if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) changer(dx < 0 ? 1 : -1);
  pointTactile = undefined;
});

function importer(cible) {
  cibleImport = cible;
  fichiers.multiple = cible === null;
  fichiers.click();
}

function destinationFichier(nom) {
  if (!extensionImage.test(nom)) return undefined;
  const base = nom.toLowerCase().replace(extensionImage, "");
  if (base === "portrait") return "portrait";
  const correspondance = /^toile-?(0?[1-9]|1\d|20)$/.exec(base);
  return correspondance ? Number(correspondance[1]) : undefined;
}

if (apercu) {
  parId("apercu").hidden = false;
  parId("choisir-images").addEventListener("click", () => importer(null));
  fichiers.addEventListener("change", async () => {
    const lot = Array.from(fichiers.files);
    const cible = cibleImport;
    fichiers.value = "";
    let compte = 0;
    for (const fichier of lot) {
      const id = cible ?? destinationFichier(fichier.name);
      if (id === undefined || !extensionImage.test(fichier.name)) continue;
      const src = URL.createObjectURL(fichier);
      if (!await verifierImage(src)) {
        URL.revokeObjectURL(src);
        continue;
      }
      if (urlsLocales.has(id)) URL.revokeObjectURL(urlsLocales.get(id));
      urlsLocales.set(id, src);
      images.set(id, src);
      compte++;
    }
    const statut = parId("etat-apercu");
    statut.hidden = false;
    statut.textContent = compte + " / " + lot.length + " photos affichées. " +
      (compte === lot.length ? "Elles sont visibles dans cet aperçu." : "Pour un import groupé, utiliser portrait.jpg ou toile-01.jpg à toile-20.jpg, avec la bonne extension.");
    afficherGalerie();
  });
}

chargerGalerie();
