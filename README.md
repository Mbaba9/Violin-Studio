# Violin Studio · 0.01

Kostenlose, werbefreie, lokal arbeitende Geigen-Lernapp. Keine Registrierung und keine Übertragung von Mikrofonaufnahmen oder Noten. Separate Speicherbereiche und separater Service Worker; Piano Studio bleibt unverändert.

## Veröffentlichung
1. Im Repository Mbaba9/Violin-Studio alle Dateien **aus** diesem Verzeichnis in den Hauptordner hochladen (nicht den übergeordneten Ordner).
2. Settings → Pages → Build and deployment → Deploy from a branch → main → /(root) → Save.
3. Nach erfolgreichem Deployment: https://mbaba9.github.io/Violin-Studio/
4. iPhone/iPad: in Safari öffnen → Teilen → Zum Home-Bildschirm. Mikrofonfreigabe erteilen.

Lokal: im Ordner `python -m http.server 8000` starten und http://localhost:8000 öffnen. Mikrofon benötigt sicheren Kontext. Ein Doppelklick auf index.html reicht nur zur Ansicht, nicht für alle Funktionen.

## Version 0.01
- Monophone Tonhöhenerkennung (normalisierte Autokorrelation/MPM), Cent-Anzeige, 3 Toleranzen, A4 438–444 Hz, kurze Median-Glättung für Vibrato.
- Stimmgerät G/D/A/E, schematisches Griffbrett (Vorschläge erste Lage), Wait/Tempo/Anhören. Referenzklang synthetisch, kein gesampelter Geigenklang. Bei unmittelbar wiederholten Tönen kurze Tonunterbrechung nötig.
- Vier eigene Übungen, vereinfachte horizontale Notenansicht, MusicXML-Einzelstimme (erster Part), PDF-Originale separat. Keine Doppelgriffe, vollständige Notensatz- oder Wiederholungsexpansion; Vorschlagsnoten werden ausgelassen, klingende Oktavierungen müssen vorbereitet sein. Rhythmus wird aus MusicXML-Dauern und Pausen gelesen, Auftaktpausen vor dem ersten Ton werden beim Start nicht abgespielt.
- Eigene IndexedDB, Coverbilder, JSON-Sicherung mit PDF, Einstellungen und Noten. OneDrive via Dateiauswahl, keine direkte Cloud-API. Backup ergänzt vorhandene Einträge und überspringt Duplikate. Browser-Speichergrenzen gelten weiterhin; regelmäßig sichern.
- Diagnose JSON ohne Audio, lokal im Arbeitsspeicher (kein festes Zeitlimit).

Erste Testversion: echte Geigentöne, Browser und insbesondere iOS müssen praktisch getestet werden. Die App ist keine automatische Bewertung der Bogenhaltung, Fingerposition oder Geigentechnik.

## 0.02 – Solo violin playback
Original stereo arco vibrato WAV recordings from [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE), upstream revision `440300901dfe9275fd84e0b7763af1f8443ae62e`, `Strings/Solo Violin/Arco Vib`. CC0 1.0 Universal. Recorded by Sam Gossner and Simon Dalzell; sample cutting Elan Hickler/Soundemote. Dolce and Concert select original p and f sample layers. Up to 15 roots per layer. Loaded from raw.githubusercontent.com as required, local Cache Storage when permitted. No private scores or audio sent. Reference tone is synthesized. Sustain looping for unusually long notes, pitch-corrected where analysis is reliable. No recorded legato transitions. First playback needs internet; offline availability depends on cache retention.
