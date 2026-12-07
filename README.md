# Simulationen zu Mathematik und Physik

Eine wachsende Sammlung interaktiver Simulationen für den Unterricht.
Übersicht und Experimente sind in Schweizer Hochdeutsch (`de-CH`) verfasst.

## Mit Lernenden teilen

Übersicht: https://enigmaldc.github.io/simulations/

- Jo-Jo-Labor: https://enigmaldc.github.io/simulations/physics/yoyo/
- Spulenparadoxon: https://enigmaldc.github.io/simulations/physics/spool/
- Rollen auf der schiefen Ebene: https://enigmaldc.github.io/simulations/physics/rolling/
- KSHBot · PID- und LQR-Labor: https://enigmaldc.github.io/simulations/physics/kshbot/
- Einführung - Bloch-Kugel: https://enigmaldc.github.io/simulations/physics/bloch-intro/
- Bloch-Kugel · Qubit-Pulslabor: https://enigmaldc.github.io/simulations/physics/bloch/
- Verschränkungs-Labor · Zwei Qubits: https://enigmaldc.github.io/simulations/physics/entanglement/

Benötigt wird ein aktueller Browser. Einzelne 3D-Experimente verwenden WebGL 2. Konten und
Installationen sind nicht nötig. Die Physik wird im Browser berechnet; es gibt
keine kostenpflichtigen KI-Aufrufe und keine API-Schlüssel.

## Aufbau des Repositorys

```text
index.html                 # Übersicht mit Suche und Fachfiltern
simulations.json           # Liste aller Simulationen
.nojekyll                  # Dateien ohne Jekyll-Verarbeitung ausliefern
physics/
  yoyo/index.html          # Jo-Jo-Labor
  spool/index.html         # Spulenparadoxon
  rolling/index.html       # Rollen auf der schiefen Ebene
  kshbot/index.html        # LQR-Regelung eines Balanceroboters
  bloch-intro/index.html   # Einführung mit Polarwinkeln und Zustandsdefinition
  bloch/index.html         # Qubit-Zustände, Pulsfolgen und Bloch-Kugel
  entanglement/index.html  # Bell-Zustand, CNOT und Messkorrelationen
mathematics/               # Für spätere Mathematik-Experimente anlegen
```

Jeder Versuch liegt in einem eigenen Ordner und hat eine dauerhafte Adresse.
Die relativen Links funktionieren unter dem GitHub-Pages-Projektpfad
`/simulations/`. Die Übersicht liest `simulations.json`; ein Build-Schritt ist
nicht nötig. Three.js und OrbitControls verwenden beide Version 0.180.0.

## GitHub Pages einmalig einrichten

1. Öffne https://github.com/enigmaldc/simulations/settings/pages
2. Wähle **Deploy from a branch**.
3. Wähle **main** und **/(root)** und klicke auf **Save**.
4. Warte, bis der Pages-Lauf im Tab **Actions** erfolgreich abgeschlossen ist.
5. Öffne **Visit site** in den Pages-Einstellungen, um die Übersicht zu prüfen.

Weitere Commits auf `main` werden automatisch veröffentlicht. GitHub Pages
steht für öffentliche Repositorys mit GitHub Free zur Verfügung. Für diese
Einrichtung muss das Repository öffentlich bleiben.

## Weitere Simulation hinzufügen

1. Erstelle einen aussagekräftigen Ordner, zum Beispiel `physics/pendulum/`
   oder `mathematics/trigonometry/`.
2. Lege darin die Startdatei `index.html` ab. Weitere Dateien gehören in
   denselben Ordner; verwende relative URLs für diese Dateien.
3. Ergänze die JSON-Liste in `simulations.json` um einen Eintrag:

```json
{
  "id": "pendulum",
  "title": "Pendellabor",
  "subject": "Physik",
  "topic": "Schwingungen",
  "description": "Untersuche, wie Länge und Fallbeschleunigung die Schwingungsdauer beeinflussen.",
  "path": "physics/pendulum/",
  "icon": "generic",
  "tags": ["Schwingungsdauer", "Schwerkraft", "Schwingungen"]
}
```

4. Verwende eine eindeutige `id`. Der `path` bleibt relativ, ohne `/` am
   Anfang und ohne `..`-Segmente. Trenne Einträge durch Kommas; nach dem
   letzten Eintrag steht kein Komma.
5. Ergänze im Experiment einen sichtbaren Link zurück zur Übersicht. Bei
   zwei Unterordnern lautet er `<a href="../../">Alle Simulationen</a>`.
6. Committe den neuen Ordner und den JSON-Eintrag gemeinsam. Die Übersicht
   wird aus der Liste automatisch aufgebaut. Neue Fächer erhalten automatisch
   einen Filter; für Mathematik verwende `"subject": "Mathematik"`.
7. Prüfe die veröffentlichte Seite und alle Bedienelemente, bevor du sie teilst.

Als Kartenillustrationen stehen `yoyo`, `spool` und `generic` zur Verfügung.
Unbekannte Namen verwenden ebenfalls die allgemeine Illustration. Die HTML-Datei
der Übersicht muss für neue Listeneinträge nicht angepasst werden.

## Lokale Vorschau unter Windows

Öffne PowerShell im Repositoryordner und führe folgenden Befehl aus:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Öffne anschliessend http://localhost:8000/. Lokale Datei-URLs können die
JSON-Liste nicht zuverlässig laden; verwende einen lokalen Webserver oder
die veröffentlichte Website.

Das frühere Repository `YoYoSim` ist unabhängig. Die dort bereits geteilten
Links funktionieren weiter. Für die neue Übersicht werden die Kopien in
diesem Repository gepflegt; die frühere Sammlung bleibt unverändert.

## Quellen

- [GitHub Pages einrichten (Englisch)](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [UMass Amherst: «Walking the Spool» (Englisch)](https://people.umass.edu/plecprep/mech/1k1030.html)

## Bloch-Kugel · Qubit-Pulslabor

Das Pulslabor läuft ohne externe Bibliotheken. Die drehbare Bloch-Kugel zeigt
Anfangszustand, aktuellen Zustand und Trajektorie eines reinen Qubits im
rotierenden Bezugssystem. Sechs Zustandsvorgaben und die Winkel θ und φ
initialisieren das Qubit. Bis zu 32 Pulse lassen sich bearbeiten, umordnen
und entfernen: XY-Rotationen mit frei wählbarer Phase, Z-Rotationen und
Wartezeiten, jeweils mit Dauer in ns. π- und π/2-Pulse können direkt ergänzt
werden. Rechteck-, Gauss- und sin²-Pulse werden auf die gewählte Pulsfläche
normiert. Verstimmung in MHz wirkt auch während Wartezeiten.

Abspielen, Pause, Zeitschieber und Sprung zum nächsten Pulsende zeigen die
kontinuierliche Entwicklung; Diagramm und CSV enthalten Bloch-Komponenten,
Messwahrscheinlichkeiten und Pulsamplitude. Vorgaben: Inversion,
Superposition, Ramsey, Spin-Echo und vier π/2-Pulse. Änderungen setzen die
Zeit auf null. Standardmässig ist Rauschen ausgeschaltet; optional stehen Relaxation (T₁), reine Dephasierung (Tφ) und Depolarisierung (Tdep) zur Verfügung.
Globale Phase ist auf der Bloch-Kugel nicht sichtbar. Das Modell und seine
Einheiten werden auf der Seite erläutert.

Physiktests (Node.js, ohne Installation):

```powershell
node --test physics/bloch/model.test.mjs physics/bloch/quantum.test.mjs physics/bloch/view.test.mjs physics/bloch/noise.test.mjs
```

Das Bloch-Pulslabor zeigt zudem einen mathematischen Rechenweg: komplexe
Anfangsamplituden, Pulsmatrizen, beide Zeilen jeder Matrixmultiplikation,
Zwischenzustände und Messwahrscheinlichkeiten. Der aktuelle Zustandsvektor
folgt der Animation und dem Zeitschieber. Globale Phase bleibt in den
Amplituden erhalten. Bei geformten, verstimmten Pulsen wird die Matrix aus
denselben Zeitschritten wie die Kugelbewegung aufgebaut.

Das Rauschmodell zeigt den gemittelten Zustand als Bloch-Vektor im Inneren
der Kugel. Die Dichtematrix ersetzt bei aktivem Rauschen den reinen
Zustandsvektor im Rechenweg. Noise-Kanäle wirken auch während Pulsen;
symmetrische Aufteilung kombiniert exakte Dämpfung mit Rotation. T₂ wird
aus den Kanalraten berechnet. Der CSV-Export enthält Rauschparameter,
Bloch-Radius und Reinheit. Vorgegebene Rauschexperimente zeigen Relaxation,
Kohärenzverlust und Depolarisierung. Es wird kein einzelner stochastischer
Quantenverlauf simuliert.

## KSHBot-Labor

Das KSHBot-Labor enthält das bereitgestellte Gehäusemodell, schematische Zusatzbauteile und eine nichtlineare Längsdynamik. Die vier Rückführverstärkungen entsprechen den Parametern KTH, KOM, KX und KV. Massenverteilung und Trägheit sind veränderbare Schätzungen; die Simulation ist nicht am echten Roboter validiert. Three.js und das STL sind vollständig in der HTML-Datei enthalten.

Im KSHBot-Labor ist die Regelung zwischen LQR und Winkel-PID umschaltbar. PID bietet Kp/Ki/Kd und Sollwinkel sowie die Firmwarevarianten LSM6DSO (gefiltertes Gyro-D) und MPU6050 (PID_v1). Beim Wechsel werden Zustand, I-Speicher und Aufzeichnung zurückgesetzt. Die CSV-Datei enthält beide Parametersätze, Regler, PID-Variante und Modellwerte.

## Verschränkungs-Labor · Zwei Qubits

Das eigenständige Labor führt vom Produktzustand |00⟩ über eine Superposition
zum Bell-Zustand (|00⟩ + |11⟩)/√2. Schrittwahl, Wiedergabe und Zeitschieber
synchronisieren komplexe Amplituden, Messwahrscheinlichkeiten, lokale
Bloch-Vektoren und die Concurrence des reinen gemeinsamen Zustands.

In der X- oder Z-Basis lassen sich einzelne Messungen und 1.000 unabhängige
Versuche ausführen. Eine neue Präparation vor jedem Versuch ist ausdrücklich
angegeben. Am Endpunkt ist ein Vergleich mit der klassischen Mischung aus
|00⟩ und |11⟩ möglich. Die Erklärung unterscheidet diese Mischung von der
kohärenten Superposition und von einem vollständigen Bell-Test.

Die Zwischenwerte zeigen einen möglichen idealen kontinuierlichen Weg,
keine zeitlich kalibrierte Hardware-Pulsfolge. Die exakten Endpunkte sind
die Ergebnisse von H und CNOT für den gewählten Eingang |00⟩. Die Simulation
läuft ohne externe Bibliotheken, Konten oder Build-Schritt.

Physiktests (Node.js, ohne Installation):

```powershell
node --test physics/entanglement/model.test.cjs
```

## Einführung - Bloch-Kugel

Die separate Einführung unter `physics/bloch-intro/` zeigt eine grosse, drehbare
Bloch-Kugel ohne Pulse. θ und φ steuern Winkelbögen, Zustandsdefinition,
komplexe Amplituden, Messwahrscheinlichkeiten und kartesische Koordinaten.
Sechs Zustandsvorgaben erleichtern den Einstieg. Ziehen oder Pfeiltasten dreht
nur die Ansicht; «Ansicht zurücksetzen» stellt die Kamera zurück. An den Polen
wird die geometrische Unbestimmtheit von φ erklärt. Keine externen Bibliotheken
und kein Build-Schritt. Das bestehende Pulslabor bleibt separat verfügbar.

Prüfung der Winkeldefinition und Projektion:

```powershell
node --test physics/bloch-intro/model.test.mjs
```
