// HIER KOMMEN DIE PROJEKTE REIN. Mehr muss für ein neues Projekt nicht geändert werden.
//
// So geht es: einen Block von { bis }, kopieren, einfügen, ausfüllen. Nur name, kurz und stand sind Pflicht.
//
//   name    Name des Projekts
//   kurz    ein Satz, worum es geht
//   stand   'idee', 'gerechnet', 'modell' oder 'laeuft'
//   thema   ein Wort zum Filtern, zum Beispiel 'Auto', 'Roboter', 'Software'
//   text    Absätze für den aufgeklappten Teil
//   zahlen  bis zu drei wichtige Zahlen, jeweils [Zahl, Erklärung]
//   offen   was noch nicht klar ist
//   bild    Bild aus dem Ordner bilder, dazu bildtext: was darauf zu sehen ist. Ohne Bild malt die Seite selbst ein Zeichen
//   seite   eigene Unterseite, zum Beispiel 'projekte/mein-projekt/index.html'
//   zeigen  true: Der Roboterarm hält das Projekt oben auf der Startseite hoch (höchstens 6, mehr zeigt er nicht)

const PROJEKTE = [
  {
    name: 'Aufdreh-Feder',
    kurz: 'Eine Feder für die Vorderachse eines Formel-1-Autos, die sich unter Last aufdreht und kaum nachgibt.',
    stand: 'gerechnet',
    thema: 'Auto',
    zeigen: true,
    text: [
      'Die Luft drückt das Auto auf die Straße und die Feder zusammen. Eine Stange und ein Rohr machen aus diesem Druck einen Zug an drei Drähten. Die Drähte drehen sich auf und halten dagegen, ganz ohne Motor.',
      'Getauscht wird nur ein einziges Teil. Für den ersten Test braucht es kein Auto, nur eine Presse für 2 Tonnen.',
      'Auf der Projektseite fährst du mit der Kamera in die Feder, drückst sie zusammen und vergleichst eine ganze Runde auf dem Red Bull Ring. Die Seite gibt es auf Deutsch und Englisch, umschalten kannst du oben in der Leiste.',
    ],
    zahlen: [
      ['−67 %', 'Federweg: 2,2 statt 6,8 mm'],
      ['−13 %', 'Bewegung am ganzen Auto, denn die Reifen geben weiter nach'],
      ['−0,15 s', 'pro Runde im Rechenmodell, so klein wie dessen Unsicherheit'],
    ],
    offen: 'Alles ist gerechnet, noch nichts gemessen. Unklar ist, wie viel Grip es kostet, dass die Vorderräder unruhiger laufen.',
    bild: 'projekte/feder/bilder/patrone.webp',
    bildtext: 'Aufgeschnittene Feder: drei rote Drähte laufen schräg um ein Rohr aus Metall',
    seite: 'projekte/feder/index.html',
  },
  {
    name: 'Schalthebel',
    kurz: 'Ein Schalthebel zum Drucken, der auf Knopfdruck von H-Schaltung auf sequenziell wechselt.',
    stand: 'modell',
    thema: 'Auto',
    zeigen: true,
    text: [
      'Im H liegen sechs Gänge, Leerlauf und Rückwärtsgang. Nach einem Druck auf den Knopf ziehst du den Hebel zum Hochschalten und drückst ihn zum Runterschalten. Der Gang bleibt beim Wechsel drin.',
      'Wer will, baut einen Motor an. Dann schaltet der Motor, und der Hebel steht still.',
      'Auf der Projektseite schaltest du jeden Gang selbst und siehst, wie sich Bolzen, Klinken und Seile bewegen.',
    ],
    zahlen: [
      ['2 in 1', 'H-Schaltung und sequenziell'],
      ['6 + R', 'Gänge im H, sequenziell 1 bis 6'],
      ['über 60', 'Teile im 3D-Modell'],
    ],
    offen: 'Seilwege und Kräfte sind angenommen, nicht am Auto gemessen.',
    bild: 'projekte/schalthebel/bild.webp',
    bildtext: 'Zerlegter Schalthebel als 3D-Modell: links der schwarze Griff mit rotem Knopf, rechts daneben schweben die weißen und grauen Teile',
    seite: 'projekte/schalthebel/index.html',
  },
  {
    name: 'Lebens-App',
    kurz: 'Eine App für den ganzen Tag: Aufgaben, Essen, Einkauf und Training an einem Ort.',
    stand: 'laeuft',
    thema: 'Software',
    zeigen: true,
    text: [
      'Morgens zeigt sie, was ansteht. Abends weiß sie, was es zu essen gibt und was im Kühlschrank bald wegmuss. Fehlt eine Zutat, landet sie auf der Einkaufsliste.',
      'Auf der Projektseite ziehst du die Sonne um das Handy und erlebst einen ganzen Tag. Alles dort ist nachgebaut, Aufgaben und Rezepte sind erfunden.',
    ],
    zahlen: [
      ['4 in 1', 'Aufgaben, Essen, Einkauf und Training'],
      ['12', 'Designs, die Bedienung bleibt gleich'],
    ],
    bild: 'projekte/lebens-app/bild.webp',
    bildtext: 'Vier Handys nebeneinander zeigen die App von morgens bis abends, der Himmel dahinter wird dunkler',
    seite: 'projekte/lebens-app/index.html',
  },
  {
    name: 'Heimkino',
    kurz: 'Die eigene Videosammlung als richtiges Kino, mit Startseite, Profilen und Intro-Knopf.',
    stand: 'laeuft',
    thema: 'Software',
    zeigen: true,
    text: [
      'Weiterschauen, suchen, Untertitel wählen, Folgen mitnehmen: alles wie bei den großen Anbietern, nur selbst gebaut und für die eigene Sammlung.',
      'Das Intro einer Serie findet es selbst. Es vergleicht den Ton der Folgen und sucht die Stelle, die in allen gleich klingt.',
      'Auf der Projektseite startest du sechs erfundene Filme und suchst das Intro mit der Hand.',
    ],
    zahlen: [
      ['13', 'Designs, jedes mit eigenem Aufbau'],
      ['3', 'Stufen für die Bildqualität'],
    ],
    bild: 'projekte/heimkino/bild.webp',
    bildtext: 'Ein Fernseher im dunklen Zimmer zeigt einen gezeichneten Nachtzug, daneben sitzt eine schwarze Katze',
    seite: 'projekte/heimkino/index.html',
  },
  {
    name: 'Abstaubroboter',
    kurz: 'Ein Roboter, der nur eine Sache macht: Regale und Möbel abstauben.',
    stand: 'idee',
    thema: 'Roboter',
    zeigen: true,
    text: [
      'Ein fahrbares Unterteil, eine Säule zum Ausfahren, ein Arm und vorn ein Saugkopf. Er wirbelt den Staub auf, wischt mit einer weichen Lippe nach und saugt alles ein.',
      'Auf der Projektseite führst du den Saugkopf selbst über das Regal, testest drei Köpfe im Wind und bringst den Roboter zum Umkippen.',
    ],
    zahlen: [
      ['400×', 'so fest wie grober klebt feiner Staub, gemessen an seinem Gewicht'],
      ['2.000 €', 'kostet das Material mindestens, grob geschätzt'],
      ['10 min', 'spart er pro Woche, vielleicht auch 15'],
    ],
    offen: 'Alle Zahlen sind Faustwerte. Ob der Kopf feinen Staub wirklich löst, muss der erste Versuch zeigen: Babypuder auf einer schwarzen Fliese.',
    bild: 'projekte/abstaubroboter/bild.webp',
    bildtext: 'Weißer Roboter mit ausgefahrener Säule wischt die Schrift „Putz mich!“ aus dem Staub auf einem Regal',
    seite: 'projekte/abstaubroboter/index.html',
  },
];
