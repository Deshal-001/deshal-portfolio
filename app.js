if ("scrollRestoration" in history) history.scrollRestoration = "manual";
const START_HASH = location.hash;   // read before it is cleared: "#tool" means coming back from a tool
if (location.hash) history.replaceState(null, "", location.pathname + location.search);
window.scrollTo(0, 0);
addEventListener("load", () => window.scrollTo(0, 0));

(() => {
"use strict";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const reduced = false;   // full motion for everyone, as chosen
if (!reduced) document.documentElement.classList.add("scrub");   // late sections follow the scroll instead of playing once
/* phones and tablets: same motion, but only effects their browsers can draw without re-rendering text every frame */
const TOUCH = matchMedia("(hover: none), (pointer: coarse)").matches;
if (TOUCH) document.documentElement.classList.add("touch");
if (reduced) document.documentElement.classList.add("rm");
const GH = "https://github.com/Deshal-001/";

/* ================= language: English or German ================= */
/* ?lang=de in the link wins, then the visitor's last choice, then the browser's language */
const LANG = (() => {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "de" || q === "en") { try { localStorage.setItem("lang", q); } catch (e) {} return q; }
  try { const s = localStorage.getItem("lang"); if (s === "de" || s === "en") return s; } catch (e) {}
  // where the visitor is, not what their browser speaks: Germany's time zones get German, everywhere else English
  let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  return /^Europe\/(Berlin|Busingen)$/.test(tz) ? "de" : "en";
})();
const DE = LANG === "de";
const tr = (en, de) => DE ? de : en;
document.documentElement.lang = LANG;
if (DE) {
  document.title = "Kavindu Deshal Hembadura – Softwareentwickler in Hannover";
  const md = $('meta[name="description"]'); if (md) md.content = "Kavindu Deshal Hembadura (Deshal), Softwareentwickler in Hannover. Flutter-, Full-Stack- und KI-Projekte: Ankomm, GemLens, UniConnect, dazu Artikel auf Medium.";
  $$("[data-de]").forEach(el => { el.textContent = el.dataset.de; });
  $$("[data-de-html]").forEach(el => { el.innerHTML = el.dataset.deHtml; });
  $$("[data-de-aria]").forEach(el => el.setAttribute("aria-label", el.dataset.deAria));
}
/* the cursor ring's one-word labels */
const CUR = { Read: "Lesen", Open: "Öffnen", Visit: "Besuchen", Code: "Code", Write: "Schreiben", Copy: "Kopieren", CV: "CV", Show: "Zeigen", Go: "Los", DE: "EN" };
const curWord = w => DE ? (CUR[w] || w) : w;
$("#lang").addEventListener("click", () => {
  const to = DE ? "en" : "de";
  try { localStorage.setItem("lang", to); sessionStorage.setItem("langY", String(scrollY)); } catch (e) {}
  document.body.classList.add("leaving");
  setTimeout(() => location.replace(location.pathname + "?lang=" + to), 260);
});

/* ================= content ================= */
const P = [
  { name: "Ankomm", c: "#7DF0FF", year: "2026", role: "Solo, live", live: "https://ankomm.vercel.app",
    summary: "Arrival in Germany, sorted. A personalised checklist for international students, from Anmeldung to the first bank account.",
    points: ["Onboarding builds a checklist from city, university and situation, with task dependencies and progress tracking.", "Official links, city-specific guidance, document references, reminders and account data export.", "NestJS API on PostgreSQL with Prisma, JWT auth, rate limiting and Swagger docs.", "Next.js and TypeScript front end, deployed on Vercel with Docker and Jest behind the backend."],
    stack: ["Next.js", "TypeScript", "NestJS", "Prisma", "PostgreSQL", "JWT", "Swagger", "Docker", "Vercel"] },
  { name: "UniConnect", c: "#5CF2C8", year: "2025", role: "Full stack", repo: "UniConnect",
    summary: "Campus events, in one place. Students find and book events at their university; organisers run everything from one dashboard.",
    points: ["Flutter app on Clean Architecture and BLoC: sign-up, login, university selection, English and German.", "Angular dashboard for creating, editing and deleting events and managing users and attendees.", "Spring Boot API on PostgreSQL, secured with JWT and role-based access.", "Documented security model, Docker images and CI on GitHub Actions."],
    stack: ["Flutter", "BLoC", "Dio + Retrofit", "Angular", "Spring Boot", "JWT", "PostgreSQL", "Docker", "GitHub Actions"] },
  { name: "GemLens", c: "#93A6FF", year: "2023 – 2024", role: "University project", repo: "GemLens",
    summary: "Gemstone identification that shows its reasoning. One photo in; the stone, its colour and the evidence out.",
    points: ["Classifier trained on roughly 24,000 gemstone images, exported to ONNX for fast inference.", "Flask API serving predictions, class details and image analysis.", "LIME overlays mark the regions behind every prediction. No black box.", "Dominant colour extracted with k-means clustering.", "One Flutter codebase across Android, iOS, web and desktop."],
    stack: ["Python", "TensorFlow / Keras", "ONNX Runtime", "LIME", "scikit-learn", "Flask", "Flutter"] },
  { name: "EVion", c: "#FFA897", year: "2026", role: "Backend", repo: "evion-backend",
    summary: "Electric trips without range anxiety. Route, battery forecast, charging stops and an eco-score for every drive.",
    points: ["Node.js and Express API on PostgreSQL, with JWT and separate driver and admin roles.", "OpenRouteService routing paired with a battery model for eco, normal and aggressive driving.", "Charging stops placed exactly where the range runs out.", "Eco-score built from energy use, speed and driving style.", "Migrated from Java to Node.js with every API route intact. Swagger docs, Jest tests, Docker Compose."],
    stack: ["Node.js", "Express", "Sequelize", "PostgreSQL", "JWT", "OpenRouteService", "Swagger", "Jest", "Docker"] },
  { name: "Fleet", c: "#C3CCFF", year: "2026, in progress", role: "Solo", repo: "fleet-management",
    summary: "Fleet management as Spring Cloud microservices, built one recorded decision at a time.",
    points: ["Eureka registry: services discover each other, no hardcoded addresses.", "A single API gateway in front of every service, routing by service name.", "Each architecture choice captured as an ADR, alternatives and migration path included.", "Built so far: discovery and gateway. Next: vehicle, driver and trip services."],
    stack: ["Java", "Spring Boot", "Spring Cloud Gateway", "Eureka", "Maven", "ADRs"] },
  { name: "Snake Eyes", c: "#B9E68A", year: "2022", role: "Team project", repo: "Snake-Eyes", repo2: "https://github.com/CyberKnights2022/SnakeEyes-Final",
    summary: "A photo becomes a species name, and a species name becomes first aid. Snake identification for Sri Lanka.",
    points: ["Flutter app: camera and gallery capture, a 12-step first-aid guide and a gallery of common snakes.", "In the team build, a Python machine-learning model identifies the species and Google Maps finds the nearest hospital.", "University team project, CyberKnights."],
    stack: ["Flutter", "Dart", "Machine learning", "Camera"] }
];
const MORE = [
  ["SwiftUI-Weather-App", "iOS weather app with hourly and daily forecasts and a MapKit map of nearby places.", "Swift"],
  ["Formula1_Championship_Manager", "Championship manager with race entry, standings, file persistence and unit tests.", "Java, Swing"],
  ["BookStack-RestAPI", "Inventory and order management API for a bookstore.", "Spring Boot"],
  ["Room-Reservation-API-Springboot", "Room reservation API, containerised with Docker.", "Spring Boot"],
  ["Student-RestAPI", "Student records REST API on PostgreSQL.", "Spring Boot"],
  ["Tool-to-Sort-ARB-Files", "CLI that sorts Flutter localisation keys. One executable for the team.", "Python"],
  ["Sr-Lanka-Reisen-zur-Natur", "German-language website for a Sri Lanka travel agency.", "HTML, CSS"],
  ["COVID-19-Vaccination-Center-Program", "Manages vaccination booths and prints receipts.", "JavaFX"],
  ["React-Movie-App", "Movie browsing web app.", "React"],
  ["Movie-App", "Native Android movie app.", "Kotlin"],
  ["ThreadGroupHierarchyDemo", "Java thread groups and their hierarchy.", "Java"],
  ["Advanced_web_task3", "Angular app from the Advanced Web module at Hildesheim.", "Angular"]
];
const LIFE = [
  ["2020", "Roots", "Holy Cross College, Kalutara", "A/Ls in Physics, Combined Maths and IT. Where it all started."],
  ["2021", "Start", "Into software engineering", "BEng in Software Engineering, and the habit of building things just to see if I could."],
  ["2022", "Work", "First job, IFS Colombo", "A year supporting IFS customers worldwide. How enterprise software really runs."],
  ["2024", "Degree", "First Class Honours", "BEng Software Engineering, University of Westminster at IIT. GemLens was born here."],
  ["2024", "Work", "Software Engineer, Irusri Group", "Internship in Sweden (remote), then full-time. Mobile apps from first plan to the stores."],
  ["2025", "Venture / Jan", "Co-founded Siggi's Ceylon", "A travel company showing people the real Sri Lanka. Brand and partners."],
  ["2025", "Move / Apr", "New country, new chapter", "From Sri Lanka to Germany for an MSc in Software Engineering at Hildesheim."],
  ["2025", "Work / Nov", "Fullstack-Entwickler, Comitec IT Systems", "Flutter, Node.js and CI/CD for a German IT company, alongside the master's.", "now"],
  ["2026", "Build", "Ankomm goes live", "A guide for international students arriving in Germany. The one I wished I had."],
  ["2026", "Sport", "Best ODI bowler, Niedersachsen", "The season it all clicked. Best ODI bowler in Lower Saxony.", "g"]
];
/* German versions of the content above, same order */
const P_DE = [
  { role: "Solo, live", summary: "Ankommen in Deutschland, sortiert. Eine persönliche Checkliste für internationale Studierende, von der Anmeldung bis zum ersten Bankkonto.",
    points: ["Das Onboarding erstellt eine Checkliste aus Stadt, Hochschule und Situation, mit Abhängigkeiten zwischen Aufgaben und Fortschrittsanzeige.", "Offizielle Links, Hinweise für jede Stadt, Dokumentverweise, Erinnerungen und Datenexport.", "NestJS-API auf PostgreSQL mit Prisma, JWT-Auth, Rate Limiting und Swagger-Doku.", "Next.js- und TypeScript-Frontend auf Vercel, dahinter ein Backend mit Docker und Jest."] },
  { role: "Full Stack", summary: "Campus-Events an einem Ort. Studierende finden und buchen Events an ihrer Hochschule; Veranstalter steuern alles über ein Dashboard.",
    points: ["Flutter-App mit Clean Architecture und BLoC: Registrierung, Login, Hochschulauswahl, Englisch und Deutsch.", "Angular-Dashboard zum Anlegen, Bearbeiten und Löschen von Events und zur Verwaltung von Nutzern und Teilnehmenden.", "Spring-Boot-API auf PostgreSQL, abgesichert mit JWT und rollenbasiertem Zugriff.", "Dokumentiertes Sicherheitskonzept, Docker-Images und CI mit GitHub Actions."] },
  { role: "Uniprojekt", summary: "Edelsteinerkennung, die ihre Begründung zeigt. Ein Foto rein, Stein, Farbe und Belege raus.",
    points: ["Klassifikator, trainiert auf rund 24.000 Edelsteinbildern und als ONNX exportiert für schnelle Inferenz.", "Flask-API für Vorhersagen, Klassendetails und Bildanalyse.", "LIME-Overlays markieren die Bildbereiche hinter jeder Vorhersage. Keine Blackbox.", "Dominante Farbe per k-Means-Clustering bestimmt.", "Eine Flutter-Codebasis für Android, iOS, Web und Desktop."] },
  { role: "Backend", summary: "Elektrisch unterwegs ohne Reichweitenangst. Route, Akkuprognose, Ladestopps und ein Eco-Score für jede Fahrt.",
    points: ["Node.js- und Express-API auf PostgreSQL, mit JWT und getrennten Rollen für Fahrer und Admins.", "Routing mit OpenRouteService, kombiniert mit einem Akkumodell für sparsames, normales und sportliches Fahren.", "Ladestopps genau dort, wo die Reichweite endet.", "Eco-Score aus Energieverbrauch, Geschwindigkeit und Fahrstil.", "Von Java nach Node.js migriert, alle API-Routen erhalten. Swagger-Doku, Jest-Tests, Docker Compose."] },
  { year: "2026, in Arbeit", role: "Solo", summary: "Flottenmanagement als Spring-Cloud-Microservices, Entscheidung für Entscheidung dokumentiert.",
    points: ["Eureka-Registry: Services finden sich gegenseitig, ohne fest codierte Adressen.", "Ein einziges API-Gateway vor allen Services, Routing über den Servicenamen.", "Jede Architekturentscheidung als ADR festgehalten, mit Alternativen und Migrationspfad.", "Bisher gebaut: Discovery und Gateway. Als Nächstes: Fahrzeug-, Fahrer- und Fahrten-Services."] },
  { role: "Teamprojekt", summary: "Aus einem Foto wird ein Artname, aus dem Artnamen Erste Hilfe. Schlangenerkennung für Sri Lanka.",
    points: ["Flutter-App: Aufnahme per Kamera oder Galerie, eine Erste-Hilfe-Anleitung in 12 Schritten und eine Galerie häufiger Schlangen.", "Im Team-Build erkennt ein Python-Machine-Learning-Modell die Art, und Google Maps findet das nächste Krankenhaus.", "Uni-Teamprojekt, CyberKnights."],
    stack: ["Flutter", "Dart", "Machine Learning", "Kamera"] }
];
const MORE_DE = {
  "SwiftUI-Weather-App": "iOS-Wetter-App mit stündlicher und täglicher Vorhersage und einer MapKit-Karte mit Orten in der Nähe.",
  "Formula1_Championship_Manager": "Meisterschaftsmanager mit Renneingabe, Tabellen, Dateispeicherung und Unit-Tests.",
  "BookStack-RestAPI": "API für Bestands- und Bestellverwaltung einer Buchhandlung.",
  "Room-Reservation-API-Springboot": "API für Raumreservierungen, containerisiert mit Docker.",
  "Student-RestAPI": "REST-API für Studierendendaten auf PostgreSQL.",
  "Tool-to-Sort-ARB-Files": "CLI, das Flutter-Lokalisierungsschlüssel sortiert. Eine ausführbare Datei fürs ganze Team.",
  "Sr-Lanka-Reisen-zur-Natur": "Deutschsprachige Website für ein Reisebüro in Sri Lanka.",
  "COVID-19-Vaccination-Center-Program": "Verwaltet Impfkabinen und druckt Belege.",
  "React-Movie-App": "Web-App zum Stöbern in Filmen.",
  "Movie-App": "Native Android-App für Filme.",
  "ThreadGroupHierarchyDemo": "Java-Threadgruppen und ihre Hierarchie.",
  "Advanced_web_task3": "Angular-App aus dem Modul Advanced Web in Hildesheim."
};
const LIFE_DE = [
  ["Wurzeln", "Holy Cross College, Kalutara", "A-Levels in Physik, Mathematik und IT. Hier fing alles an."],
  ["Start", "Rein in die Softwareentwicklung", "BEng in Software Engineering und die Angewohnheit, Dinge zu bauen, nur um zu sehen, ob ich es kann."],
  ["Arbeit", "Erster Job, IFS Colombo", "Ein Jahr Support für IFS-Kunden weltweit. So läuft Unternehmenssoftware wirklich."],
  ["Abschluss", "First Class Honours", "BEng Software Engineering, University of Westminster am IIT. Hier entstand GemLens."],
  ["Arbeit", "Software Engineer, Irusri Group", "Praktikum für Schweden (remote), dann Vollzeit. Mobile Apps vom ersten Plan bis in die Stores."],
  ["Gründung / Jan", "Mitgründer von Siggi's Ceylon", "Ein Reiseunternehmen, das Menschen das echte Sri Lanka zeigt. Marke und Partner."],
  ["Umzug / Apr", "Neues Land, neues Kapitel", "Von Sri Lanka nach Deutschland, für den MSc Software Engineering in Hildesheim."],
  ["Arbeit / Nov", "Fullstack-Entwickler, Comitec IT Systems", "Flutter, Node.js und CI/CD für ein deutsches IT-Unternehmen, neben dem Master."],
  ["Projekt", "Ankomm geht live", "Ein Leitfaden für internationale Studierende, die in Deutschland ankommen. Den hätte ich mir selbst gewünscht."],
  ["Sport", "Bester ODI-Bowler, Niedersachsen", "Die Saison, in der alles passte. Bester ODI-Bowler in Niedersachsen."]
];
const F_DE = {
  mobile: { title: "Eine App, die auf dem Homescreen bleibt", desc: "Eine Flutter-Codebasis für iOS und Android, von der ersten Skizze bis zum Store-Release.", get: ["Klickbarer Prototyp in der ersten Woche", "Clean Architecture, leicht erweiterbar", "Push, Karten, Zahlungen, offline", "Store-Release und Updates"] },
  web: { title: "Eine Webplattform, die sich sofort anfühlt", desc: "Buchungssysteme, Dashboards, Portale oder eine Produktseite. Modernes Frontend, solide API, deployt und live.", get: ["Responsiv auf jedem Bildschirm", "Login, Rollen und Admin-Bereich", "SEO-bereit und schnell", "CI/CD vom ersten Tag an"] },
  api: { title: "Der Motor hinter deinem Produkt", desc: "Sichere, dokumentierte APIs und Datenbanken, auf die sich deine Apps verlassen können. Skalierbar und gut lesbar.", get: ["REST-APIs mit Swagger-Doku", "JWT-Auth und rollenbasierter Zugriff", "PostgreSQL-Schema und Migrationen", "Docker, Tests und CI/CD"] },
  ai: { title: "KI, die ihre Begründung zeigt", desc: "Bilderkennung, smarte Suche oder Automatisierung in deinem Produkt. Modelle, die ihre Antworten erklären.", get: ["Prototyp mit deinen eigenen Daten", "Modell trainiert und evaluiert", "Erklärungen, denen Nutzer vertrauen", "Ausgeliefert in deiner App"] },
  new: { title: "Etwas, das es noch nicht gibt", desc: "Eine verrückte Idee, ein Nebenprojekt, ein Tool, das noch niemand gebaut hat. Schnell einen Prototyp bauen und gemeinsam herausfinden.", get: ["Aus der Idee wird ein Plan", "Schneller Proof of Concept", "Ehrliches Feedback, was funktioniert", "Ein Partner, der genauso neugierig ist"], stack: ["Was passt", "Schnelle Prototypen", "Neugier"] }
};
if (DE) {
  P.forEach((p, i) => Object.assign(p, P_DE[i]));
  MORE.forEach(m => { if (MORE_DE[m[0]]) m[1] = MORE_DE[m[0]]; });
  LIFE.forEach((e, i) => { e[1] = LIFE_DE[i][0]; e[2] = LIFE_DE[i][1]; e[3] = LIFE_DE[i][2]; });
}
/* what each project actually does, taken from its code */
const FEAT = [[["Your own checklist", "Answer a few questions about your city, university and situation, and get a to-do list built for you."], ["Steps in the right order", "Tasks know what they depend on, so the next step is always clear."], ["Official links, city by city", "Every task points to the right office, form and local guidance."], ["Reminders and documents", "Deadlines with reminders, plus a record of which documents you already have."], ["Try it as a guest", "Browse without an account; your progress carries over when you sign up."], ["Admin console", "Staff manage guide content, announcements, feedback and users, with live statistics."]], [["Find events", "Browse upcoming university events and search by name or location."], ["Book a place", "Book or cancel with one tap; organisers see who is coming."], ["Pick your university", "Sign up, log in and choose your university in the app."], ["English and German", "The app ships in both languages."], ["Organiser dashboard", "An Angular panel to create, edit and delete events and manage users."], ["Secure by role", "JWT login with separate user and admin rights."]], [["Scan or upload", "Take a photo or choose one; GemLens names the stone from 12 gemstone types, with a confidence score."], ["See why", "A LIME overlay highlights the parts of the photo that drove the answer."], ["True colour", "k-means clustering pulls out the stone's dominant colour."], ["Gem library", "Browse and search every gemstone, each with its own page."], ["Runs everywhere", "One Flutter app for Android, iOS, web and desktop."]], [["Plan a trip", "Start and destination in; a real road route out, with distance and drive time."], ["Charging stops", "The battery model finds where the range runs out and adds stops at nearby stations."], ["Driving style counts", "Eco, normal or aggressive mode changes the energy estimate."], ["Battery check", "See charge and remaining range for a vehicle before you leave."], ["Trip log and eco-score", "Every trip is logged with an eco-score that adds up in the driver's profile."], ["Vehicles and stations", "Drivers manage their cars; admins manage the charging-station list."]], [["Service registry", "Eureka keeps a live list of every running service, so nothing is hard-coded."], ["One front door", "Spring Cloud Gateway sends every request from the app or Postman to the right service."], ["Decisions on record", "Each architecture choice is written up as an ADR: context, decision, alternatives, consequences."], ["What comes next", "Vehicle, driver and trip services, then a move to Kubernetes-native discovery."]], [["Capture or choose", "Take a photo with the camera or pick one from the gallery."], ["Name the snake", "In the team build, a Python model identifies the species from the photo."], ["First aid, step by step", "An illustrated 12-step guide for what to do after a bite."], ["Know your snakes", "A gallery of common snakes found in Sri Lanka."], ["Nearest hospital", "Google Maps points to the closest hospital in an emergency (team build)."]]];
const FEAT_DE = [[["Deine eigene Checkliste", "Ein paar Fragen zu Stadt, Hochschule und Situation, und du bekommst eine To-do-Liste nur für dich."], ["Schritte in der richtigen Reihenfolge", "Aufgaben kennen ihre Abhängigkeiten, der nächste Schritt ist immer klar."], ["Offizielle Links, Stadt für Stadt", "Jede Aufgabe führt zum richtigen Amt, Formular und zu lokalen Hinweisen."], ["Erinnerungen und Dokumente", "Fristen mit Erinnerungen und ein Überblick, welche Unterlagen du schon hast."], ["Erst als Gast testen", "Ohne Konto stöbern; der Fortschritt bleibt bei der Registrierung erhalten."], ["Admin-Konsole", "Das Team pflegt Inhalte, Ankündigungen, Feedback und Nutzer, mit Live-Statistiken."]], [["Events finden", "Kommende Hochschul-Events durchsuchen, nach Name oder Ort."], ["Platz buchen", "Mit einem Tipp buchen oder stornieren; Veranstalter sehen, wer kommt."], ["Hochschule wählen", "Registrieren, einloggen und in der App die eigene Hochschule wählen."], ["Englisch und Deutsch", "Die App gibt es in beiden Sprachen."], ["Veranstalter-Dashboard", "Ein Angular-Panel zum Anlegen, Bearbeiten und Löschen von Events und zur Nutzerverwaltung."], ["Sicher nach Rollen", "JWT-Login mit getrennten Rechten für Nutzer und Admins."]], [["Scannen oder hochladen", "Foto aufnehmen oder auswählen; GemLens erkennt den Stein unter 12 Edelsteinarten, mit Konfidenzwert."], ["Sehen, warum", "Ein LIME-Overlay markiert die Bildbereiche, die zur Antwort geführt haben."], ["Echte Farbe", "k-Means-Clustering bestimmt die dominante Farbe des Steins."], ["Edelstein-Bibliothek", "Alle Edelsteine durchsuchen, jeder mit eigener Seite."], ["Läuft überall", "Eine Flutter-App für Android, iOS, Web und Desktop."]], [["Fahrt planen", "Start und Ziel rein, eine echte Straßenroute raus, mit Distanz und Fahrzeit."], ["Ladestopps", "Das Akkumodell erkennt, wo die Reichweite endet, und plant Stopps an Ladesäulen in der Nähe."], ["Fahrstil zählt", "Eco-, Normal- oder Sportmodus verändert die Energieprognose."], ["Akku-Check", "Ladestand und Restreichweite eines Fahrzeugs vor der Abfahrt sehen."], ["Fahrtenbuch und Eco-Score", "Jede Fahrt wird mit Eco-Score gespeichert, der sich im Fahrerprofil summiert."], ["Fahrzeuge und Ladesäulen", "Fahrer verwalten ihre Autos; Admins pflegen die Liste der Ladesäulen."]], [["Service-Registry", "Eureka führt eine Live-Liste aller laufenden Services, nichts ist fest codiert."], ["Ein Eingang", "Spring Cloud Gateway leitet jede Anfrage von App oder Postman an den richtigen Service."], ["Entscheidungen dokumentiert", "Jede Architekturentscheidung als ADR: Kontext, Entscheidung, Alternativen, Folgen."], ["Wie es weitergeht", "Fahrzeug-, Fahrer- und Fahrten-Services, danach Kubernetes-natives Discovery."]], [["Aufnehmen oder auswählen", "Foto mit der Kamera aufnehmen oder aus der Galerie wählen."], ["Die Schlange erkennen", "Im Team-Build erkennt ein Python-Modell die Art anhand des Fotos."], ["Erste Hilfe, Schritt für Schritt", "Eine bebilderte Anleitung in 12 Schritten nach einem Biss."], ["Schlangen kennen", "Eine Galerie häufiger Schlangen in Sri Lanka."], ["Nächstes Krankenhaus", "Google Maps zeigt im Notfall das nächste Krankenhaus (Team-Build)."]]];
P.forEach((p, i) => { p.features = (DE ? FEAT_DE : FEAT)[i]; });
/* one picture per project, in the site's own black and orange */
const SHOTS = ["ankomm", "uniconnect", "gemlens", "evion", "fleet", "snakeeyes"];
P.forEach((p, i) => { p.shot = `assets/work/${SHOTS[i]}.webp`; });
LIFE.reverse(); // latest first
/* LinkedIn recommendations: [text, name, role]. The section stays hidden while this is empty. */
const RECS = [];
const F = {
  mobile: { title: "A mobile app people keep on their home screen", desc: "One Flutter codebase for iOS and Android, from the first sketch to the store release.", get: ["Clickable prototype in the first week", "Clean Architecture, easy to extend", "Push, maps, payments, offline", "Store release and updates"], stack: ["Flutter", "Dart", "BLoC", "Firebase", "REST"] },
  web: { title: "A web platform that feels instant", desc: "Booking systems, dashboards, portals or a product site. Modern front end, solid API, deployed and live.", get: ["Responsive on every screen", "Auth, roles and admin panel", "SEO-ready and fast", "CI/CD from day one"], stack: ["Next.js", "React", "Angular", "TypeScript", "Vercel"] },
  api: { title: "The engine behind your product", desc: "Secure, documented APIs and databases your apps can rely on. Built to scale and easy to read.", get: ["REST APIs with Swagger docs", "JWT auth and role-based access", "PostgreSQL schema and migrations", "Docker, tests and CI/CD"], stack: ["Spring Boot", "Node.js", "NestJS", "PostgreSQL", "Docker"] },
  ai: { title: "AI that shows its reasoning", desc: "Image recognition, smart search or automation inside your product. Models that explain their answers.", get: ["Prototype on your own data", "Model trained and evaluated", "Explanations users can trust", "Shipped inside your app"], stack: ["Python", "TensorFlow", "ONNX", "LIME", "Flask"] },
  new: { title: "Something that doesn't exist yet", desc: "A wild idea, a side project, a tool nobody has made. Prototype it fast and find out together.", get: ["Idea shaped into a plan", "Fast proof of concept", "Honest feedback on what works", "A partner who's curious too"], stack: ["Whatever fits", "Fast prototypes", "Curiosity"] }
};

if (DE) Object.keys(F_DE).forEach(k => Object.assign(F[k], F_DE[k]));

/* ================= render ================= */
$$("[data-chars]").forEach(el => {
  el.innerHTML = [...el.textContent].map((ch, i) => `<span class="c" style="--i:${i}">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("");
});

$("#projects").innerHTML = P.map((p, i) => `<article class="card pc" style="--i:${i}"><div class="card-in">
  <p class="pc-top"><b>${String(i + 1).padStart(2, "0")} / ${String(P.length).padStart(2, "0")}</b><span>${esc(p.year)} / ${esc(p.role)}</span></p>
  <div class="pc-l"><h3 class="pc-name">${esc(p.name)}</h3><img class="pc-shot" src="${p.shot}" alt="${esc(p.name)}: ${esc(tr("preview", "Vorschau"))}" width="1200" height="750" loading="${i ? "lazy" : "eager"}" decoding="async"></div>
  <div class="pc-body">
    <p class="pc-sum">${esc(p.summary)}</p>
    <p class="pc-stack">${p.stack.slice(0, 6).map(esc).join(" / ")}</p>
    <div class="pc-act"><button type="button" class="btn o" data-i="${i}" data-c="${curWord("Open")}">${tr("Open project", "Projekt öffnen")}</button>${p.live ? `<a class="btn" href="${p.live}" target="_blank" rel="noopener" data-c="${curWord("Visit")}">${tr("Live site", "Live-Seite")}</a>` : ""}${p.repo ? `<a class="btn" href="${GH + p.repo}" target="_blank" rel="noopener" data-c="Code">GitHub</a>` : ""}</div>
  </div>
  <p class="pc-big" aria-hidden="true">${String(i + 1).padStart(2, "0")}</p>
  <i class="shade" aria-hidden="true"></i>
</div></article>`).join("");

const GROUPS = [
  ["APIs", ["BookStack-RestAPI", "Room-Reservation-API-Springboot", "Student-RestAPI"]],
  ["Web", ["React-Movie-App", "Advanced_web_task3", "Sr-Lanka-Reisen-zur-Natur"]],
  ["Desktop", ["Formula1_Championship_Manager", "COVID-19-Vaccination-Center-Program", "ThreadGroupHierarchyDemo"]],
  ["Apps", ["SwiftUI-Weather-App", "Movie-App", "Tool-to-Sort-ARB-Files"]]
];
const byName = Object.fromEntries(MORE.map(m => [m[0], m]));
$("#fxTabs").innerHTML = GROUPS.map(([g, names], i) => `<li${i ? "" : ' class="on"'}><button type="button" data-g="${i}" data-c="Show">${g}<small>${String(names.length).padStart(2, "0")}</small></button></li>`).join("");
$("#repos").innerHTML = GROUPS.map(([g, names], i) => `<div class="pane${i ? "" : " on"}"><p class="pane-h"><span>${g}</span><span>${String(i + 1).padStart(2, "0")} / ${String(GROUPS.length).padStart(2, "0")}</span></p>${names.map((n, k) => { const [, d, l] = byName[n]; return `<a class="repo" style="--k:${k}" href="${GH + n}" target="_blank" rel="noopener" data-c="Code"><b>${esc(n.replace(/[-_]+/g, " "))}</b><em>${esc(l)}</em><span>${esc(d)}</span></a>`; }).join("")}</div>`).join("");
$("#repoCount").textContent = MORE.length;

$("#life").innerHTML = LIFE.map(e => `<article class="ev ${e[4] || ""}">
  <span class="y">${e[0]}</span><i class="dot"></i><div class="body"><span class="k">${esc(e[1])}</span><h3>${esc(e[2])}</h3><p>${esc(e[3])}</p></div></article>`).join("");

if (RECS.length) {
  $("#recs").hidden = false;
  $("#recList").innerHTML = RECS.map(([t, n, r]) => `<article class="rec rise"><blockquote>${esc(t)}</blockquote><footer><b>${esc(n)}</b><span>${esc(r)}</span></footer></article>`).join("");
}

/* project sheet */
const sheet = $("#sheet");
function openSheet(i) {
  const p = P[i];
  $("#shMeta").innerHTML = `<span>${esc(p.year)}</span><span>${esc(p.role)}</span>`;
  $("#shName").textContent = p.name;
  const si = $("#shImg"); si.src = p.shot; si.alt = `${p.name}: ${tr("preview", "Vorschau")}`;
  $("#shSum").textContent = p.summary;
  $("#shFeat").innerHTML = p.features.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join("");
  $("#shPts").innerHTML = p.points.map(x => `<li>${esc(x)}</li>`).join("");
  $("#shStack").textContent = p.stack.join(" / ");
  $("#shLinks").innerHTML = (p.live ? `<a href="${p.live}" target="_blank" rel="noopener">${tr("Open the live site", "Live-Seite öffnen")}</a>` : "") +
    (p.repo ? `<a href="${GH + p.repo}" target="_blank" rel="noopener">${tr("Code on GitHub", "Code auf GitHub")}</a>` : "") +
    (p.repo2 ? `<a href="${p.repo2}" target="_blank" rel="noopener">${tr("Team repository", "Team-Repository")}</a>` : "");
  sheet.classList.remove("closing");
  sheet.scrollTop = 0;
  sheet.showModal ? sheet.showModal() : sheet.setAttribute("open", "");
  if (lenis) lenis.stop();
  document.body.style.overflow = "hidden";
  // a history entry, so the phone's back gesture closes the project instead of leaving the site
  try { history.pushState({ sheet: 1 }, ""); } catch (e) {}
}
let shT = 0;
function closeSheet() {
  if (!sheet.open || sheet.classList.contains("closing")) return;
  sheet.classList.add("closing");
  clearTimeout(shT);
  shT = setTimeout(() => { sheet.classList.remove("closing"); sheet.close ? sheet.close() : sheet.removeAttribute("open"); }, 340);
}
function requestClose() { history.state && history.state.sheet ? history.back() : closeSheet(); }
addEventListener("popstate", () => { if (sheet.open) closeSheet(); });
sheet.addEventListener("cancel", e => { e.preventDefault(); requestClose(); });   // Esc
sheet.addEventListener("close", () => { document.body.style.overflow = ""; if (lenis) lenis.start(); });
$("#projects").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) openSheet(+b.dataset.i); });
$("#shClose").addEventListener("click", requestClose);

/* ================= fit text ================= */
function fit() {
  $$(".fit").forEach(el => {
    const box = el.closest(".hname, .pword, .fname");
    const cs = getComputedStyle(box);
    let target = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (box.classList.contains("hname")) target *= innerWidth > 820 ? .7 : .9;   // the name: big, not wall-to-wall
    if (box.classList.contains("pword") && innerWidth > 820) target *= .72;
    if (box.classList.contains("fname") && innerWidth > 820) target *= .8;
    el.style.fontSize = "100px";
    el.style.fontSize = (100 * target / el.getBoundingClientRect().width * (box.classList.contains("hname") ? .995 : .97)) + "px";
  });
}

/* ================= reveal once ================= */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });
$$(".disc li, .f-grid a").forEach(el => el.style.setProperty("--i", [...el.parentNode.children].indexOf(el)));
$$(".rise").forEach(el => reduced ? el.classList.add("in") : io.observe(el));
const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io2.unobserve(e.target); } }), { rootMargin: "0px 0px -28% 0px", threshold: 0 });
$$(".reveal").forEach(el => reduced ? el.classList.add("in") : io2.observe(el));

/* KH messages: arrive like a chat, typing then words */
const says = $$(".say");
says.forEach(el => { const sp = el.querySelector("span"); el.dataset.text = sp.textContent; if (!reduced) sp.innerHTML = '<span class="dots"><b></b><b></b><b></b></span>'; });
function sayPlay(el) {
  const sp = el.querySelector("span"), text = el.dataset.text;
  el.classList.add("in");
  setTimeout(() => {
    let i = 0;
    sp.textContent = "";
    const tick = () => {
      i = Math.min(text.length, i + 2);
      sp.innerHTML = esc(text.slice(0, i)) + (i < text.length ? '<span class="caret"></span>' : "");
      if (i < text.length) setTimeout(tick, 22);
    };
    tick();
  }, 900);
}
const io3 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io3.unobserve(e.target); sayPlay(e.target); } }), { rootMargin: "0px 0px -22% 0px" });
says.forEach(el => reduced ? el.classList.add("in") : io3.observe(el));
/* the quote, one word at a time (keeps the orange "is nothing.") */
const qp = $("#quote p");
qp.innerHTML = [...qp.childNodes].map(n => {
  const inner = n.textContent.trim().split(/\s+/).filter(Boolean).map(w => `<span class="w">${esc(w)}</span>`).join(" ");
  return n.nodeType === 3 ? inner : `<span>${inner}</span>`;
}).join(" ");
const qWords = $$("#quote .w");

/* ================= scroll: only the name screen moves ================= */
const hero = $("#top"), r1 = $(".hname .r1"), r2 = $(".hname .r2"), heroMid = $("#heroMid"), prog = $("#prog");
/* every section knows its own place on the page; measured once, not on every frame */
const L = {};
const docTop = el => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
const stacks = $$(".stack").map(st => ({ st, cards: [...st.querySelectorAll(".card")] }));
function measure() {
  const vh = stableVh();
  L.vh = vh;
  stacks.forEach(S => {
    S.top = docTop(S.st); S.bottom = S.top + S.st.offsetHeight;
    S.sticky = S.cards.map(c => parseFloat(getComputedStyle(c).top));
    S.natural = S.cards.map(c => { const t = c.style.transform; c.style.transform = ""; const y = docTop(c); c.style.transform = t; return y; });
  });
  [["hero", hero], ["tl", tl], ["finds", finds], ["wr", wr], ["work", $("#work")]].forEach(([k, el]) => { L[k] = { top: docTop(el), h: el.offsetHeight }; });
  L.extra = Math.max(0, track.scrollWidth - innerWidth);
  L.evLeft = tlCards.map(c => c.offsetLeft);
  L.max = document.documentElement.scrollHeight - vh;
  L.waves = waves.map(docTop);
  L.quote = { top: docTop(quoteEl), h: quoteEl.offsetHeight };
  L.build = { top: docTop(buildLns[0]), h: buildLns[0].offsetHeight };
  [["poly", polyEl], ["qpin", qpinEl], ["bpin", bpinEl]].forEach(([k, el]) => { L[k] = { top: docTop(el), h: el.offsetHeight }; });
  L.tools = { top: docTop(toolsEl), h: toolsEl.offsetHeight };
  L.fname = { top: docTop(fnameEl) };
  // a pinned screen can't be taller than the screen: shrink the content to fit when it would be cut off
  [polyWrap, qWrap].forEach(w => {
    w.style.transform = "";
    const avail = vh - 4.6 * 16 - 22, hh = w.offsetHeight;
    w.style.transform = hh > avail ? `scale(${(avail / hh).toFixed(4)})` : "";
  });
  const fxp = $("#repos");
  if (fxp && !reduced) { fxp.style.minHeight = Math.max(...$$("#repos .pane").map(p => p.offsetHeight)) + "px"; }
}
const near = (k, y) => y + L.vh > L[k].top - 200 && y < L[k].top + L[k].h + 200;
const pin = (k, y) => clamp((y - L[k].top) / Math.max(1, L[k].h - L.vh));

function stackFx(y) {
  stacks.forEach(S => {
    if (y + L.vh < S.top || y > S.bottom) return;
    const n = S.cards.length;
    const prog = S.cards.map((c, j) => clamp(1 - (S.natural[j] - y - S.sticky[j]) / (L.vh * .7)));
    S.cards.forEach((c, i) => {
      let s = 0;
      for (let j = i + 1; j < n && j <= i + 3; j++) s += prog[j];
      const tr = s && !TOUCH ? `scale(${(1 - s * .045).toFixed(4)})` : "", dk = Math.min(.6, s * .22).toFixed(2);
      if (c._tr !== tr) { c._tr = tr; c.style.transform = tr; }
      if (c._dk !== dk) { c._dk = dk; (c._sh || (c._sh = c.querySelector(".shade"))).style.opacity = dk; }
    });
  });
}
/* timeline: vertical scroll drives a sideways track */
const tl = $("#timeline"), track = $("#life"), tlBar = $("#tlBar"), tlNow = $("#tlNow"), tlCards = [...track.children];
/* phones show and hide their address bar while you scroll (mostly when scrolling up), which changes innerHeight.
   Layout uses the tallest height seen at the current width, so nothing jumps or gets rebuilt mid-scroll. */
/* the "large" viewport (address bar hidden), measured once with a 100lvh probe, so the first hide causes no jump */
const largeVh = () => { const p = document.createElement("div"); p.style.cssText = "position:fixed;top:0;height:100vh;height:100lvh;width:0;visibility:hidden;pointer-events:none"; document.body.appendChild(p); const h = p.offsetHeight; p.remove(); return h; };
let VW = innerWidth, VH = Math.max(innerHeight, largeVh());
const stableVh = () => (VH = Math.max(VH, innerHeight));
function tlSize() {
  if (reduced) return;
  const extra = Math.max(0, track.scrollWidth - innerWidth);
  tl.style.height = (stableVh() + extra) + "px";
}
let tlCur = -1;
function tlFx(y) {
  if (!near("tl", y)) return;
  const p = pin("tl", y), shift = p * L.extra;
  track.style.transform = `translate3d(${(-shift).toFixed(1)}px,0,0)`;
  tlBar.style.transform = `scaleX(${p.toFixed(4)})`;
  const mid = innerWidth * .4;
  let ci = 0;
  L.evLeft.forEach((x, i) => { if (x - shift < mid) ci = i; });
  if (ci === tlCur) return;
  tlCur = ci;
  tlCards.forEach((c, i) => { c.classList.toggle("on", i === ci); c.classList.toggle("past", i < ci); });
  tlNow.textContent = tlCards[ci].querySelector(".y").textContent;
}
/* smaller finds: scroll picks the group */
const finds = $("#archive"), fxTabs = $$("#fxTabs li"), panes = $$("#repos .pane");
let fxCur = 0;
function setGroup(i) {
  if (i === fxCur) return;
  fxCur = i;
  fxTabs.forEach((t, k) => t.classList.toggle("on", k === i));
  panes.forEach((p, k) => p.classList.toggle("on", k === i));
}
$("#fxTabs").addEventListener("click", e => {
  const b = e.target.closest("[data-g]"); if (!b) return;
  const i = +b.dataset.g;
  if (reduced) { setGroup(i); return; }
  goTo(L.finds.top + (i + .5) / GROUPS.length * (L.finds.h - innerHeight));
});
function findsFx(y) {
  if (!near("finds", y)) return;
  const p = pin("finds", y);
  setGroup(Math.min(GROUPS.length - 1, Math.floor(p * GROUPS.length)));
}

/* writing: each article flips up and away */
const wr = $("#writing"), posts = $$("#deck .post");
const deckN = document.createElement("p"); deckN.className = "deck-n"; deckN.innerHTML = posts.map(() => "<i></i>").join("");
$("#deck").after(deckN);
const deckDots = [...deckN.children];
/* the deck follows the scroll through its own eased loop, so a flick never makes a card jump */
let deckT = 0, deckS = 0, deckRaf = 0;
const smooth = t => t * t * (3 - 2 * t);
function deckApply(t) {
  posts.forEach((el, i) => {
    const d = i - t;
    let tr, op;
    if (d < 0) { const q = Math.min(1, -d), e = smooth(q); tr = `translate3d(0,${(-e * 42).toFixed(2)}%,0) rotateX(${(e * 40).toFixed(2)}deg) scale(${(1 - e * .1).toFixed(4)})`; op = 1 - e; }
    else { const e = Math.min(d, 3); tr = `translate3d(0,${(e * 24).toFixed(2)}px,0) scale(${(1 - e * .045).toFixed(4)})`; op = clamp(1 - Math.max(0, d - 1.6) / .9) * (1 - Math.min(d, 1.6) * .22); }
    el.style.transform = tr; el.style.opacity = op.toFixed(3);
    el.style.zIndex = String(100 - i);
    el.style.pointerEvents = Math.abs(d) < .5 ? "auto" : "none";
  });
  const on = Math.round(t);
  deckDots.forEach((dt, i) => dt.classList.toggle("on", i === on));
}
function deckLoop() {
  const d = deckT - deckS;
  deckS = Math.abs(d) < .0005 ? deckT : deckS + d * .12;
  deckApply(deckS);
  deckRaf = deckS !== deckT ? requestAnimationFrame(deckLoop) : 0;
}
function deckFx(y) {
  if (!near("wr", y)) return;
  const raw = pin("wr", y) * (posts.length - .4);
  const k = Math.floor(raw), f = raw - k;
  deckT = Math.min(posts.length - 1, k + smooth(clamp((f - .15) / .7)));
  if (!deckRaf) deckRaf = requestAnimationFrame(deckLoop);
}

/* after the timeline: water edges, the quote, the build heading */
const waves = $$(".wave"), quoteEl = $("#quote"), buildLns = $$(".slide2 .ln");
const CAP_H = () => Math.min(180, innerHeight * .2);
waves.forEach(sec => {
  const cap = document.createElement("i");
  cap.className = "cap"; cap.setAttribute("aria-hidden", "true");
  cap.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0H100V100Q50 -98 0 100Z"/></svg>';
  sec.prepend(cap);
  sec._cap = cap; sec._amp = -1;
});
function capColours() {
  waves.forEach(sec => {
    let prev = sec.previousElementSibling, bg = getComputedStyle(document.body).backgroundColor;
    while (prev && (prev.hidden || getComputedStyle(prev).display === "none")) prev = prev.previousElementSibling;
    if (!prev && sec.tagName === "FOOTER") prev = $("main > section:last-of-type");
    if (prev) { const c = getComputedStyle(prev).backgroundColor; if (c && c !== "rgba(0, 0, 0, 0)") bg = c; }
    sec._cap.style.setProperty("--capc", bg);
    sec._cap.style.height = CAP_H() + "px";
  });
}
function afterFx(y) {
  if (!L.waves) return;
  const vh = L.vh;
  waves.forEach((sec, i) => {
    const r = { top: L.waves[i] - y };
    if (r.top > vh || r.top < -vh) return;
    const k = 1 - ease(clamp((vh - r.top) / (vh * .9)));
    const v = Math.round(k * 1000) / 1000;
    if (v === sec._amp) return;
    sec._amp = v;
    sec._cap.style.transform = `scaleY(${v})`;
  });
  endFx(y);
}

/* ================= the endings: each late section holds the screen while your scroll plays it ================= */
const polyEl = $("#polymath"), polyWrap = $("#polymath .stage > .wrap"), pLet = $$("#polymath .pword .c"), pSub = $("#polymath .psub"),
  discUl = $("#polymath .disc"), discLi = $$("#polymath .disc li"), techs = $("#polymath .techs");
const qpinEl = $("#quoteSec"), qWrap = $("#quoteSec .stage > .wrap"), qCite = $("#quote cite"), bpinEl = $(".bpin");
const toolsEl = $(".tools") || document.body, toolCards = $$(".tool-card"), fnameEl = $(".fname"), fLet = $$(".fname .c");
// progress through a pinned section, starting a little before it pins so the screen is never empty on arrival
const pinIn = (k, y, lead) => clamp((y - (L[k].top - lead * L.vh)) / Math.max(1, L[k].h - L.vh + lead * L.vh));
const inView = (k, y) => L[k] && y > L[k].top - L.vh * 1.2 && y < L[k].top + L[k].h + L.vh * .2;
const put = (el, v) => { if (el._v !== v) { el._v = v; el.style.transform = v; } };
const op = (el, v) => { const s = v.toFixed(3); if (el._o !== s) { el._o = s; el.style.opacity = s; } };
let discNow = -2, discDone = null;
function endFx(y) {
  const vh = L.vh;
  // POLYMATH: the word rises letter by letter, the disciplines land one at a time, the stack slides in last
  if (inView("poly", y)) {
    const p = pinIn("poly", y, .55), n = pLet.length;
    pLet.forEach((c, i) => { const t = ease(clamp((p - .02 - i * (.14 / n)) / .1)); put(c, t >= 1 ? "none" : `translate3d(0,${((1 - t) * 105).toFixed(1)}%,0)`); });
    const ts = ease(clamp((p - .17) / .06)); op(pSub, ts); put(pSub, `translate3d(0,${((1 - ts) * 20).toFixed(1)}px,0)`);
    let now = -1;
    discLi.forEach((li, i) => {
      const a = .25 + i * .07, t = ease(clamp((p - a) / .055));
      if (p >= a) now = i;
      op(li, t); put(li, t >= 1 ? "none" : `translate3d(0,${((1 - t) * 60).toFixed(1)}px,0)`);
    });
    const done = p > .86;
    if (now !== discNow) { discLi.forEach((li, i) => li.classList.toggle("now", i === now)); discNow = now; }
    if (done !== discDone) { discUl.classList.toggle("done", done); discDone = done; }
    const tt = ease(clamp((p - .86) / .08)); op(techs, tt); put(techs, `translate3d(${((1 - tt) * 8).toFixed(2)}vw,0,0)`);
  }
  // the quote holds still and lights up word by word, then the name under it
  if (inView("qpin", y)) {
    const p = pinIn("qpin", y, .5);
    const lit = Math.round(clamp((p - .06) / .64) * qWords.length);
    qWords.forEach((w, i) => { const on = i < lit; if (w._on !== on) { w._on = on; w.classList.toggle("on", on); } });
    const tc = ease(clamp((p - .76) / .1)); op(qCite, tc); put(qCite, `translate3d(0,${((1 - tc) * 16).toFixed(1)}px,0)`);
  }
  // "Let's build / something": the two lines slide in from opposite sides and lock together while the screen holds
  if (inView("bpin", y)) {
    const p = ease(clamp(pinIn("bpin", y, .6) / .7));
    put(buildLns[0], `translate3d(${(-(1 - p) * 60).toFixed(2)}vw,0,0)`);
    put(buildLns[1], `translate3d(${((1 - p) * 60).toFixed(2)}vw,0,0)`);
  }
  // the two tool cards slide in from the sides and meet
  if (toolCards.length && y > L.tools.top - vh * 1.2 && y < L.tools.top + L.tools.h) {
    const t = ease(clamp((y + vh - L.tools.top) / (vh * .8)));
    const one = toolCards.length < 2 || innerWidth <= 760;
    toolCards.forEach((c, i) => put(c, t >= 1 ? "none" : `translate3d(${(((i % 2 ? 1 : -1) * (1 - t) * (one ? 18 : 28))).toFixed(2)}vw,0,0)`));
  }
  // the name in the footer rises letter by letter as you reach the very bottom
  if (fLet.length && y > L.fname.top - vh * 1.4) {
    const start = Math.min(L.fname.top - vh, L.max - vh * .6), p = clamp((y - start) / Math.max(1, L.max - start)), n = fLet.length;
    fLet.forEach((c, i) => { const t = ease(clamp((p - i * (.55 / n)) / .4)); put(c, t >= 1 ? "none" : `translate3d(0,${((1 - t) * 105).toFixed(1)}%,0)`); });
  }
}

function frame() {
  const y = scrollY;
  prog.style.transform = `scaleY(${clamp(y / L.max).toFixed(4)})`;
  if (reduced) return;
  stackFx(y);
  tlFx(y);
  findsFx(y);
  deckFx(y);
  ski(y);
  afterFx(y);
  if (!near("hero", y)) return;
  // the name splits over the first 70% of the pin (same pace as before); the rest is POLYMATH alone, then the skier
  const hpin = pin("hero", y), hp = ease(clamp(hpin / .7));
  const sc = TOUCH ? "" : ` scale(${(1 + hp * .15).toFixed(4)})`;
  r1.style.transform = `translate3d(${(-hp * 62).toFixed(3)}vw,0,0)${sc}`;
  r2.style.transform = `translate3d(${(hp * 62).toFixed(3)}vw,0,0)${sc}`;
  heroMid.style.opacity = clamp((hp - .15) / .3).toFixed(3);
  const mk = clamp((hp - .15) / .5);
  heroMid.style.transform = TOUCH ? `translate3d(-50%,calc(-50% + ${((1 - mk) * 24).toFixed(1)}px),0)` : `translate(-50%,-50%) scale(${lerp(.8, 1, mk).toFixed(4)})`;
  morphTo(hpin >= .34 ? 1 : 0);
}
/* ================= the name screen: "Software engineer" decodes into "Polymath" as the skier comes in ================= */
const midWord = heroMid.firstElementChild, midSub = heroMid.lastElementChild;
const MORPH = DE ? [["Softwareentwickler", "Hannover, DE"], ["Polymath", "Neugierig auf zu viele Dinge"]]
               : [["Software engineer", "Hannover, DE"], ["Polymath", "Curious about too many things"]];
const GLYPHS = "#%&$@!?<>/\\=+*01ΔΣΞ";
let mState = 0;
function scramble(el, to, dur, delay) {
  if (el._raf) cancelAnimationFrame(el._raf);
  const from = el.textContent, n = Math.max(from.length, to.length), t0 = performance.now() + delay;
  const at = [...Array(n)].map((_, i) => .2 + .65 * (i / n) + Math.random() * .12);
  let last = -1, glyph = [];
  const esc = c => c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === "&" ? "&amp;" : c;
  (function step(now) {
    const p = clamp((now - t0) / dur);
    const tick = Math.floor(now / 45);
    if (tick !== last) { last = tick; glyph = at.map(() => GLYPHS[Math.random() * GLYPHS.length | 0]); }
    let html = "";
    for (let i = 0; i < n; i++) {
      if (p >= at[i]) html += to[i] ? esc(to[i]) : "";
      else if (p > at[i] - .32) html += (to[i] === " " && from[i] === " ") ? " " : `<i class="gl">${esc(glyph[i])}</i>`;
      else html += from[i] ? esc(from[i]) : "";
    }
    el.innerHTML = html;
    if (p < 1) el._raf = requestAnimationFrame(step);
    else { el.textContent = to; el._raf = 0; }
  })(performance.now());
}
function morphTo(s) {
  if (s === mState) return;
  mState = s;
  scramble(midWord, MORPH[s][0], 760, 0);
  scramble(midSub, MORPH[s][1], 620, 120);
  heroMid.classList.remove("hit"); void heroMid.offsetWidth; heroMid.classList.add("hit");
}

/* ================= the slalom: a silhouette carving a solid wall of water that turns orange ================= */
const sk = $("#ski"), g = sk.getContext("2d");
let SW = 0, SH = 0, DPR = 1, skQ = 0, skVel = 0;
function skSize() {
  SW = innerWidth; SH = stableVh();
  sk.style.height = SH + "px";
  DPR = Math.min(TOUCH ? 1.25 : 1.5, devicePixelRatio || 1, Math.sqrt(1.6e6 / (SW * SH)));
  sk.width = Math.round(SW * DPR); sk.height = Math.round(SH * DPR);
  skMode = "clear";
}
// the skier runs while the hero is still pinned and ends exactly when the projects screen is fully in, at its own top
const skRange = () => [L.work.top - L.vh * .95, L.work.top];
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (c1, c2, t) => c1.map((v, i) => Math.round(v + (c2[i] - v) * t));
const WHITE = [243, 241, 236], OR = [255, 79, 18];
const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;

/* the skier: a silhouette image; an orange copy gives it a rim of light */
const skImg = new Image(); let skRim = null, skInk = null;
skImg.onload = () => {
  const c = document.createElement("canvas"); c.width = skImg.width; c.height = skImg.height;
  const x = c.getContext("2d"); x.drawImage(skImg, 0, 0);
  x.globalCompositeOperation = "source-in"; x.fillStyle = "#FF4F12"; x.fillRect(0, 0, c.width, c.height);
  skRim = c;
  const c2 = document.createElement("canvas"); c2.width = skImg.width; c2.height = skImg.height;
  const x2 = c2.getContext("2d"); x2.drawImage(skImg, 0, 0);
  x2.globalCompositeOperation = "source-in"; x2.fillStyle = "#F3F1EC"; x2.fillRect(0, 0, c2.width, c2.height);
  skInk = c2;
};
skImg.src = "assets/skier.png";
const TAIL = [.62, .965], WATER = .99;          // where the ski's tail sits, and the waterline, inside the image

/* a solid wall of water: smooth body, rolling scalloped crest */
function wall(ox, oy, len, hgt, t, col, seed) {
  const N = 48;
  g.beginPath();
  g.moveTo(ox + 14, oy);
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    // the crest: rises fast off the ski, peaks, then falls away behind
    const bx = ox - len * u;
    const by = oy - hgt * Math.pow(Math.sin(Math.min(1, u * 1.15) * Math.PI), .8) * (1 - .25 * u);
    const bump = Math.sin(u * 22 + t * .006 + seed) * .5 + Math.sin(u * 9 - t * .004 + seed * 2) * .5;
    g.lineTo(bx, by - bump * hgt * .035 * Math.sin(u * Math.PI));
  }
  g.lineTo(ox - len, oy + 4);
  g.closePath();
  g.fillStyle = col; g.fill();
}

/* the rider and his orange rim, pre-drawn once at the size they appear: one cheap copy per frame */
let skSp = null;
function skSprite(w, h) {
  const key = `${Math.round(w)}x${DPR}`;
  if (skSp && skSp._key === key) return skSp;
  const pad = Math.ceil(w * .015), c = document.createElement("canvas");
  c.width = Math.ceil((w + pad * 2) * DPR); c.height = Math.ceil((h + pad * 2) * DPR);
  const x = c.getContext("2d"); x.scale(DPR, DPR);
  // a full orange outline around the black rider, so he reads on the black name screen as well as on the sea
  if (skRim) { const o = Math.max(1.5, w * .006); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.drawImage(skRim, pad + Math.cos(a) * o, pad + Math.sin(a) * o, w, h); } }
  x.drawImage(skImg, pad, pad, w, h);
  c._key = key; c._pad = pad; c._w = w + pad * 2; c._h = h + pad * 2;
  return (skSp = skRim ? c : null) || c;
}
/* the run: the projects screen rides in from the left on the skier's wake. #work sits under the hero
   (margin-top:-100vh) and is moved with transform only, so the slide costs the compositor, not paint */
const WK = $("#work");
let wkX = null, wkY = null;
// the run: the sea has already risen under POLYMATH; he rides in on it towing the projects screen behind him
// on a rope. the screen is moved with transform only (compositor), its leading edge foaming on the water
let seaR = 0;
const skGap = () => Math.max(SW * .32, 130);
function skGeo(q) {
  const w = Math.min(SW * .6, SH * 1.15), h = w * skImg.naturalHeight / skImg.naturalWidth;
  const ix = lerp(-w * .95, SW + skGap() * 1.1, q);
  return { w, h, ix, s: q, tx: ix + w * TAIL[0] };
}
const skEdge = q => q <= 0 ? -SW * 1.2 : skGeo(q).ix - skGap();
function workPos(y, q) {
  let X = 0, Y = 0;
  if (y < L.work.top) { X = Math.min(0, Math.round(skEdge(q) - SW)); Y = Math.round(y - L.work.top); if (X <= -SW) X = -SW - 60; }
  if (X === wkX && Y === wkY) return;
  wkX = X; wkY = Y;
  WK.style.transform = X || Y ? `translate3d(${X}px,${Y}px,0)` : "";
  WK.style.visibility = X <= -SW ? "hidden" : "";
}
function skDraw(q, t) {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.clearRect(0, 0, SW, SH);
  if (!skImg.complete || !skImg.naturalWidth) return;
  sk.style.opacity = "1";
  const surface = SH * .74;
  const { w, h, ix, tx } = skGeo(q);
  const lift = Math.sin(q * Math.PI) * SH * .05;
  const tilt = Math.cos(q * Math.PI) * -.06;
  const iy = surface - h * WATER - lift;
  const ty = iy + h * TAIL[1];
  const E = skEdge(q);
  const big = SW > 600 ? 1.4 : 1;

  // the sea: rises from the bottom while POLYMATH stands, then carries him. ahead of the screen only
  const calm = surface - h * (WATER - TAIL[1]) - 4;
  const lvl = q > 0 ? ty - 4 : lerp(SH + 30, calm, ease(seaR));
  const x0 = q > 0 ? Math.max(-10, E) : -10;
  if (x0 < SW + 10) {
    g.beginPath(); g.moveTo(x0, SH + 10);
    for (let x = x0; ; x += 12) {
      const xx = Math.min(x, SW + 22);
      g.lineTo(xx, lvl + Math.sin(xx * .021 + t * .0045) * 5 + Math.sin(xx * .0068 - t * .0028) * 9 * big);
      if (xx >= SW + 22) break;
    }
    g.lineTo(SW + 22, SH + 10); g.closePath(); g.fillStyle = rgb(OR); g.fill();
  }
  if (q <= 0 || q >= 1) return;

  // the wave: thrown up off his ski, it climbs back to the top of the screen and is the leading edge of
  // the projects screen it carries along behind him
  const wake = (lead, back, col, seed) => {
    const N = 44, sx = tx + 8 - lead, len = sx - E;
    if (len < 2) return;
    g.beginPath();
    g.moveTo(E - SW * back, -10);
    for (let i = N; i >= 0; i--) {
      const u = i / N;
      const rise = 1 - Math.pow(1 - u, 2.2);
      const bump = (Math.sin(u * 16 + t * .007 + seed) + Math.sin(u * 6 - t * .004 + seed)) * .5 * SH * .025 * Math.sin(u * Math.PI);
      g.lineTo(sx - u * len, ty - (ty + 10) * rise - bump);
    }
    g.quadraticCurveTo(sx - len * .2, ty + (SH - ty) * .5, E + SW * .03, SH + 10);
    for (let i = 10; i >= 0; i--) { const v = i / 10; g.lineTo(E - SW * back * (.6 + .4 * Math.sin(v * 9 + t * .004)), -10 + (SH + 20) * v); }
    g.closePath(); g.fillStyle = col; g.fill();
  };
  wake(0, .05, rgb(WHITE), 1.3);
  wake(SW * .03, .07, "rgb(255,168,128)", 4.1);
  wake(SW * .07, .09, rgb(OR), 7.7);

  g.save();
  g.translate(tx, ty); g.rotate(tilt); g.translate(-tx, -ty);
  g.strokeStyle = "#FF4F12"; g.lineWidth = Math.max(2.5, w * .0042); g.lineCap = "butt";
  g.beginPath(); g.moveTo(ix + w * .99, iy + h * .372); g.lineTo(ix + w + SW * 2.5, iy + h * .372); g.stroke();
  const sp = skSprite(w, h);
  g.drawImage(sp, ix - sp._pad, iy - sp._pad, sp._w, sp._h);
  g.restore();
}

let skAnim = 0, skT = 0, skLast = 0, skMode = "clear";
/* the canvas is only touched when its picture changes: an idle canvas costs nothing per frame */
function skSet(mode) {
  if (mode === skMode) return;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.clearRect(0, 0, SW, SH);
  skMode = mode;
}
function skFrame(t) {
  const y = scrollY, [a, b] = skRange();
  skT = clamp((y - a) / (b - a));
  const d = skT - skQ;
  skVel = d;
  // desktop: ease after the (already smoothed) wheel scroll. phones: follow the finger exactly
  skQ = TOUCH || Math.abs(d) < .0004 ? skT : skQ + d * .085;
  const y0 = L.hero.top + (L.hero.h - L.vh) * .36;
  seaR = clamp((y - y0) / Math.max(1, a - y0));
  const live = (skQ > 0 && skQ < 1) || (skQ <= 0 && seaR > 0);
  if (live) { skSet("draw"); skDraw(skQ, t); } else skSet("clear");
  workPos(y, skQ);
  const busy = Math.abs(skT - skQ) > .0004 || live;
  skAnim = busy ? requestAnimationFrame(skFrame) : 0;
}
function ski(y) {
  // wake the loop near the hand-off; it sleeps everywhere else
  const [a] = skRange();
  if (y > a - L.vh && y < L.work.top + 10) { if (!skAnim) skAnim = requestAnimationFrame(skFrame); }
  else {
    if (skAnim) cancelAnimationFrame(skAnim);
    skAnim = 0; skQ = skT = y < a ? 0 : 1; skSet("clear"); workPos(y, skQ);
  }
}
/* ================= smooth scrolling ================= */
let lenis = null;
function goTo(top) { lenis ? lenis.scrollTo(top) : scrollTo({ top, behavior: reduced ? "auto" : "smooth" }); }
if (!reduced && window.Lenis) {
  lenis = new Lenis({ lerp: .085, wheelMultiplier: .95, touchMultiplier: 1.3, smoothWheel: true });
  (function loop(t) { lenis.raf(t); requestAnimationFrame(loop); })(performance.now());
}
/* every scroll, smooth or native touch, drives the animations: one update per frame */
let rafQ = 0;
const queue = () => { if (!rafQ) rafQ = requestAnimationFrame(() => { rafQ = 0; frame(); }); };
addEventListener("scroll", queue, { passive: true });
addEventListener("touchmove", queue, { passive: true });
if (lenis) lenis.on("scroll", queue);
let rzT = 0;
addEventListener("resize", () => {
  if (innerWidth !== VW) {
    // a real resize or rotation: rebuild everything once
    VW = innerWidth; VH = Math.max(innerHeight, largeVh());
    fit(); tlSize(); capColours(); measure(); skSize(); frame();
    return;
  }
  // height only (address bar): no re-fitting, no canvas rebuild; re-measure once things settle, and only if it grew
  if (innerHeight <= VH) return;
  clearTimeout(rzT);
  rzT = setTimeout(() => { tlSize(); measure(); skSize(); frame(); }, 180);
});

/* ================= cursor ================= */
if (matchMedia("(hover:hover) and (pointer:fine)").matches && !reduced) {
  const cur = $("#cur"), dot = $(".cur-dot"), ring = $(".cur-ring"), ct = $("#curT");
  let x = -100, y = -100, rx = x, ry = y;
  addEventListener("pointermove", e => {
    x = e.clientX; y = e.clientY; cur.classList.add("on"); moved = true;
  }, { passive: true });
  let moved = false, tick = 0;
  document.addEventListener("pointerleave", () => cur.classList.remove("on"));
  addEventListener("pointerdown", () => cur.classList.add("down"));
  addEventListener("pointerup", () => cur.classList.remove("down"));
  document.addEventListener("pointerover", e => {
    const t = e.target.closest("a, button");
    cur.classList.toggle("hot", !!t);
    ct.textContent = t ? curWord(t.dataset.c || (t.target === "_blank" ? "Open" : "Go")) : "";
  });
  (function loop() {
    rx += (x - rx) * .18; ry += (y - ry) * .18;
    if (moved && ++tick % 4 === 0) {
      moved = false;
      const el = document.elementFromPoint(x, y);
      cur.classList.toggle("dark", !!(el && el.closest(".hot") && !el.closest(".card-in, .forge")));
    }
    dot.style.transform = `translate3d(${x}px,${y}px,0)`;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    requestAnimationFrame(loop);
  })();
}

/* ================= quick links rail ================= */
/* the email button copies the address as well as opening the mail app: an email link alone does nothing
   on computers with no mail app set up, so the visitor always leaves with the address */
(() => {
  const a = $("#rlMail"), t = $("#rlMailT"); if (!a) return;
  const label = t.textContent; let tm = 0;
  a.addEventListener("click", () => {
    const done = () => { a.classList.add("say"); t.textContent = tr("Address copied", "Adresse kopiert"); clearTimeout(tm); tm = setTimeout(() => { a.classList.remove("say"); t.textContent = label; }, 2400); };
    try { navigator.clipboard.writeText("kavindudeshal2@gmail.com").then(done, () => {}); } catch (e) {}
  });
})();

/* ================= rail tab on phones ================= */
(() => { const rail = $("#rail"), tab = $("#rlTab"); if (!rail || !tab) return; let tm = 0, y0 = 0;
  const close = () => { if (!rail.classList.contains("open")) return; rail.classList.remove("open"); tab.setAttribute("aria-expanded", "false"); clearTimeout(tm); };
  tab.addEventListener("click", (e) => { e.stopPropagation(); rail.classList.add("open"); tab.setAttribute("aria-expanded", "true"); y0 = scrollY;
    const first = rail.querySelector(".rl"); if (first) first.focus({ preventScroll: true });
    clearTimeout(tm); tm = setTimeout(close, 6000); });
  addEventListener("scroll", () => { if (Math.abs(scrollY - y0) > 40) close(); }, { passive: true });
  document.addEventListener("click", (e) => { if (!rail.contains(e.target)) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); }); })();

/* ================= light / dark theme ================= */
/* the choice is remembered; the inline script in <head> applies it before the first paint */
(() => {
  const btn = $("#theme"); if (!btn) return;
  const meta = $('meta[name="theme-color"]');
  const label = () => {
    const light = document.documentElement.classList.contains("light");
    btn.setAttribute("aria-label", light ? tr("Switch to dark theme", "Zum dunklen Design wechseln") : tr("Switch to light theme", "Zum hellen Design wechseln"));
    btn.dataset.c = light ? tr("Dark", "Dunkel") : tr("Light", "Hell");
    if (meta) meta.content = light ? "#ffffff" : "#000000";
  };
  label();
  btn.addEventListener("click", () => {
    const root = document.documentElement;
    root.classList.add("theming");
    const light = root.classList.toggle("light");
    try { localStorage.setItem("theme", light ? "light" : "dark"); } catch (e) {}
    label(); capColours(); frame();
    // the section colours fade for .35s: read the curved edges' colours again once they have settled
    setTimeout(() => { root.classList.remove("theming"); capColours(); frame(); }, 450);
  });
})();

/* ================= build console ================= */
(function () {
  const tabs = $$(".pick button"), out = $(".out"), go = $("#fGo");
  function show(k) {
    const f = F[k];
    tabs.forEach(t => t.setAttribute("aria-selected", t.dataset.k === k));
    out.classList.remove("swap"); void out.offsetWidth; out.classList.add("swap");
    $("#fTitle").textContent = f.title; $("#fDesc").textContent = f.desc;
    $("#fGet").innerHTML = f.get.map(x => `<li>${esc(x)}</li>`).join("");
    $("#fStack").textContent = f.stack.join(" / ");
    const label = tabs.find(t => t.dataset.k === k).textContent;
    // the same ready-written message for every way of sending it
    const to = "kavindudeshal2@gmail.com";
    const sub = DE ? "Lass uns bauen: " + label : "Let's build: " + label;
    const body = DE ? "Hallo Kavindu,\n\nich möchte gern Folgendes bauen: " + label + ".\n\nDie Idee:\n" : "Hi Kavindu,\n\nI'd like to build: " + label.toLowerCase() + ".\n\nThe idea:\n";
    const e = encodeURIComponent;
    go.href = $("#sMail").href = `mailto:${to}?subject=${e(sub)}&body=${e(body)}`;
    $("#sGmail").href = `https://mail.google.com/mail/?view=cm&fs=1&to=${e(to)}&su=${e(sub)}&body=${e(body)}`;
    $("#sOutlook").href = `https://outlook.live.com/mail/0/deeplink/compose?to=${e(to)}&subject=${e(sub)}&body=${e(body)}`;
  }
  tabs.forEach(t => t.addEventListener("click", () => show(t.dataset.k)));
  show("mobile");
  // "Start building" opens the ways to send it: an email link alone does nothing when no mail app is set up
  const send = $("#fSend");
  go.addEventListener("click", ev => {
    ev.preventDefault();
    const open = send.hidden;
    send.hidden = !open; go.setAttribute("aria-expanded", String(open));
    if (open) { send.classList.remove("in"); void send.offsetWidth; send.classList.add("in"); }
  });
  $("#sCopy").addEventListener("click", async () => {
    const b = $("#sCopy"), was = b.textContent;
    try { await navigator.clipboard.writeText("kavindudeshal2@gmail.com"); b.textContent = tr("Copied", "Kopiert"); }
    catch (err) { b.textContent = "kavindudeshal2@gmail.com"; }
    setTimeout(() => b.textContent = was, 2200);
  });
})();

/* ================= small things ================= */
const toast = $("#toast");
function say(m) { toast.textContent = m; toast.classList.add("on"); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove("on"), 2000); }
$("#copyEmail").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText("kavindudeshal2@gmail.com"); say(tr("Email copied", "E-Mail kopiert")); }
  catch { location.href = "mailto:kavindudeshal2@gmail.com"; }
});
$("#yr2").textContent = new Date().getFullYear();
const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", second: "2-digit" });
const clockEl = $("#clock");
const clock2 = $("#clock2");
function tickClock() { const t = fmt.format(new Date()); clockEl.textContent = "Hannover " + t; clock2.textContent = t; }
tickClock(); setInterval(tickClock, 1000);

$$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
  const t = document.querySelector(a.getAttribute("href")); if (!t) return;
  e.preventDefault(); goTo(a.getAttribute("href") === "#top" ? 0 : docTop(t));
}));
$$(".tool-card").forEach((a, i) => a.addEventListener("click", () => { try { sessionStorage.setItem("toolY", String(Math.round(a.getBoundingClientRect().top) + 1)); sessionStorage.setItem("toolI", String(i)); } catch (e) {} }));
/* put the tool card the visitor left from back where it was on screen. the page may still be settling
   (fonts, images, pinned sections measuring), so it is checked again a few times and once everything has loaded */
function toolReturn(force) {
  let ty = 0, ti = 0;
  try { ty = +sessionStorage.getItem("toolY") || 0; ti = +sessionStorage.getItem("toolI") || 0; sessionStorage.removeItem("toolY"); } catch (e) {}
  if (!ty && !force) return 0;
  const cards = $$(".tool-card"), card = cards[ti] || cards[0], sec = $("#tool");
  if (!card) return 0;
  const want = ty ? ty - 1 : Math.round(L.vh * .22);          // straight from a shared link: just show the cards
  const go = to => { lenis ? lenis.scrollTo(to, { immediate: true }) : scrollTo(0, to); frame(); };
  const fix = () => { const d = card.getBoundingClientRect().top - want; if (Math.abs(d) > 2) go(scrollY + d); };
  [120, 400, 900, 1600, 2600].forEach(ms => setTimeout(fix, ms));
  addEventListener("load", () => setTimeout(fix, 50), { once: true });
  return Math.max(1, docTop(card) - want);
}
// Safari and Chrome may show the page from memory on "back" instead of reloading it: re-sync the smooth scroll
// to where the page really is, and if the visitor is coming back from a tool, put the card back in place
addEventListener("pageshow", e => {
  if (!e.persisted) return;
  document.body.classList.remove("leaving");
  try { if (lenis) { lenis.resize && lenis.resize(); lenis.scrollTo(scrollY, { immediate: true }); } } catch (err) {}
  measure(); frame();
  const to = toolReturn(false); if (to) { lenis ? lenis.scrollTo(to, { immediate: true }) : scrollTo(0, to); frame(); }
});
const start = () => {
  fit(); tlSize(); capColours(); measure(); skSize(); frame();
  let back = 0; try { back = +sessionStorage.getItem("langY") || 0; sessionStorage.removeItem("langY"); } catch (e) {}
  // coming back from a tool (its "Back to portfolio" link opens /#tool, or the phone's back gesture): land on that card again
  try {
    const hash = START_HASH === "#tool", nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    const fromTool = hash || /\/(shrink|qr)/.test(document.referrer) || (nav && nav.type === "back_forward");
    if (fromTool && !back) back = toolReturn(hash) || 0;
  } catch (e) {}
  if (back) { lenis ? lenis.scrollTo(back, { immediate: true }) : scrollTo(0, back); frame(); }
  requestAnimationFrame(() => document.body.classList.add("loaded"));
};
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
})();
