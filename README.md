# Geht das?

Eine Website für verrückte Ideen: Was gedacht, ausgerechnet, gezeichnet und gebaut wurde.
Sie besteht nur aus normalen Dateien. Es muss nichts installiert und nichts übersetzt werden.

## Neues Projekt eintragen

Nur eine Datei ändern: [`projekte.js`](projekte.js). Einen Block kopieren, einfügen, ausfüllen:

```js
{
  name: 'Mein Projekt',
  kurz: 'Ein Satz, worum es geht.',
  stand: 'gerechnet',            // idee, gerechnet, modell oder laeuft
  thema: 'Auto',                 // zum Filtern, darf fehlen
  text: ['Erster Absatz.', 'Zweiter Absatz.'],
  zahlen: [['67 %', 'weniger Weg'], ['0,15 s', 'pro Runde']],
  offen: 'Was noch nicht klar ist.',
  bild: 'bilder/mein-projekt.webp',
  seite: 'projekte/mein-projekt/index.html',
  zeigen: true,                  // der Roboterarm hält es oben hoch
},
```

Pflicht sind nur `name`, `kurz` und `stand`. Alles andere darf fehlen, die Seite passt sich an:

- Ohne Bild malt sie ein eigenes Zeichen aus dem Namen.
- Ab fünf Projekten erscheinen von selbst Filter nach Stand und Thema.
- Der Roboterarm zeigt alle Projekte mit `zeigen: true`. Am besten höchstens vier, sonst wird das Scrollen lang.
- Jedes Projekt hat einen eigenen Link: `#projekt-mein-projekt` hinten an der Adresse.

Steht statt der Liste „In projekte.js steckt ein Tippfehler“, fehlt meist ein Komma oder ein Anführungszeichen.

## Eigene Seite für ein Projekt

Ordner anlegen, zum Beispiel `projekte/mein-projekt/`, dort eine `index.html` hineinlegen und sie bei `seite` eintragen. So machen es schon:

- `projekte/feder/`: Aufdreh-Feder für die Vorderachse eines Formel-1-Autos (Deutsch und Englisch, umschaltbar)
- `projekte/schalthebel/`: Schalthebel mit H-Schaltung und sequenzieller Schaltung
- `projekte/lebens-app/`: eine App für den ganzen Tag, nachgebaut mit erfundenen Beispielen
- `projekte/heimkino/`: Kino für die eigene Videosammlung, mit gezeichneten Filmen
- `projekte/abstaubroboter/`: Konzept für einen Roboter, der Regale abstaubt

Alle nutzen Dateien aus dem Hauptordner mit (`archivo.woff2`, die 3D-Seiten auch `three.min.js`, der Roboter auch `arm.js`). Die drei letzten teilen sich `projekte/unterseite.css`.

## Was steckt wo

| Datei | Aufgabe |
| --- | --- |
| `projekte.js` | alle Projekte |
| `index.html` | Texte und Aufbau |
| `stil.css` | Aussehen |
| `fahrt.js` | die Geschichte beim Scrollen |
| `arm.js` | 3D-Modelle: Arm, Kugel, Getriebe |
| `zahnrad.js` | Form der Zähne, Übersetzung |
| `liste.js` | baut Übersicht und Filter |
| `versuche.js` | Malen und Getriebe drehen |
| `rahmen.js` | Kopfleiste und Menü |

## Fremde Teile

[three.js](https://threejs.org) r128 (MIT-Lizenz) für 3D, Schrift [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL Open Font License). Beide liegen im Ordner, die Seite lädt nichts von fremden Servern. Genaueres steht in [`LIZENZEN.txt`](LIZENZEN.txt).
