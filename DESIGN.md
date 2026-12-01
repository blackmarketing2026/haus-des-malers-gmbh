# Haus des Malers – Designsystem

Originalquelle: https://hausdesmalers.de/ (Abruf 1. Dezember 2026).

## Markenidentität

- Original-Logo: `assets/logo.webp` (720 × 696 px, transparent).
- Favicon: `assets/icon.png` (180 × 180 px).
- Farbwelt: Rot (#FF0000 als Vorlagenakzent, #E50008 als Web-Akzent), Weiß (#FFFFFF), Anthrazit (#1D1D1E), Hellgrau (#F5F5F3), Grau (#666666).
- Vorlage: rote Kontaktleiste, weißer Navigationskopf, schwarzes und rotes Logo, große kontrastreiche Überschriften, rote Aktionsflächen.
- Typografie: klare serifenlose Schrift; kräftige Überschriften, gut lesbare Fließtexte.
- Originalbildmaterial: `assets/haus*.webp` und `assets/referenz-*.jpg`.

## Neues Konzept

Der Angebotsassistent steht im Mittelpunkt der Startseite. Er fragt Objekt, Arbeiten, Flächen und Zustand ab und erstellt eine Zusammenfassung zur Kontaktaufnahme. Ohne bestätigte Preisparameter wird kein Preis angezeigt. Telefon, WhatsApp und E-Mail stehen zur Verfügung. Beide Formulare versenden über `/api/lead` und SMTP.

## Serverkonfiguration (Vercel)

Die Variablen `SMTP_SERVER`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` und `LEAD_EMAIL` werden ausschließlich serverseitig gelesen. Keine Zugangsdaten ins Repository übernehmen.
