import type { NarrativeModel, Phase, Landmark } from "./contracts";
import {explainBuiltin} from './station-explanations';
const phase = (id: string, name: string, start: number, end: number, explanation: string): Phase => ({ id, name, start, end, explanation });
const point = (id: string, name: string, at: number, explanation: string): Landmark => ({ id, name, at, explanation });
const ordered = (items: readonly (readonly [string, string])[]): Phase[] => items.map(([name, explanation], i) => phase(`p${i}`, name, i / items.length, (i + 1) / items.length, explanation));
export const mystery: NarrativeModel = {
  id: "custom", name: "Eigenes / Mystery-Schema", variant: "Mystery-Arbeitsvorschlag · frei veränderbar",
  description: "Eine offene Frage führt über prüfbare Spuren und revidierte Deutungen zur Erklärung und ihren Folgen.",
  timingNote: "Eigener Arbeitsvorschlag aus STORYFORGE-Prinzipien; gleich große Abschnitte dienen nur der Darstellung. Kein anerkanntes festes Mystery-Zeitmodell.",
  source: "STORYFORGE, Wissenskarten M01, M02, M10, M13, M14, jeweils Version 1; eigene Zusammenstellung.",
  phases: ordered([
    ["Offene Frage", "Welche Beobachtung braucht eine Erklärung? Eine verborgene Ursache kann mehrere Spuren verbinden."],
    ["Spuren und Hypothesen", "Wer weiß welchen Teil? Mehrere nachvollziehbare Deutungen dürfen nebeneinander stehen."],
    ["Deutung prüfen", "Welche Spur widerspricht der ersten Erklärung? Zeitliche Nähe allein belegt keine Ursache."],
    ["Enthüllung", "Eine Erklärung soll frühere Hinweise nachvollziehbar verbinden. Eine erste richtige Antwort kann eine tiefere Wahrheit verdecken."],
    ["Folgen", "Was verändert das neue Wissen für Entscheidungen und Beziehungen? Frühere Aussagen können eine zweite Bedeutung erhalten."],
  ]),
  landmarks: [point("question", "Leitfrage", .1, "Die Frage ist ein Vorschlag für die Planung, kein im Skript erkannter Befund."), point("reframe", "Neue Lesart", .6, "Eine frühere Annahme könnte überprüft werden."), point("reveal", "Aufklärung", .8, "Hier liegt nur die relative Referenz des eigenen Schemas.")],
};
const library: readonly NarrativeModel[] = [
  {
    id: "save-cat", name: "Save the Cat", variant: "Blake Snyder · 15 Beats / 110-Seiten-Referenz",
    description: "Ausgangslage und Veränderungsanstoß führen in eine neue Situation, durch eine Krise und zu einer veränderten Schlusslage.",
    timingNote: "Snyders Seitenanker werden hier relativ auf 110 Einheiten bezogen und auf die gewählte Zeitbasis übertragen. Diese Übertragung ist eine Visualisierungsannahme, keine Seiten-Minuten-Regel für Hörspiele.",
    source: "Blake Snyder: Save the Cat! (2005), Blake Snyder Beat Sheet; savethecat.com/beat-sheets.",
    phases: [phase("setup", "Akt I · Ausgangslage", 0, 25 / 110, "Figur, Welt und Veränderungsanstoß; eine Entscheidung führt in die neue Situation."), phase("confront", "Akt II · Neue Situation", 25 / 110, 85 / 110, "Das Versprechen des Stoffes wird erprobt; ein Umschlag und wachsender Druck führen zur Krise."), phase("resolve", "Akt III · Lösung", 85 / 110, 1, "Ein neuer Ansatz wird im Finale erprobt; die Schlusslage zeigt die Veränderung.")],
    landmarks: [
      point("opening", "Opening Image", 1 / 110, "Ein Anfangsbild vermittelt die Ausgangslage."),
      point("theme", "Theme Stated", 5 / 110, "Eine Frage oder Aussage deutet das Thema an."),
      point("setup-beat", "Set-Up", 10 / 110, "Referenz für den Bereich Seite 1–10: Welt, Beziehungen und offene Bedürfnisse etablieren."),
      point("catalyst", "Catalyst", 12 / 110, "Ein Ereignis bringt die Ausgangslage in Bewegung."),
      point("debate", "Debate", 18.5 / 110, "Bereich Seite 12–25; die Markierung zeigt dessen Mitte. Die Figur wägt den Aufbruch ab."),
      point("break2", "Break into Two", 25 / 110, "Die Figur tritt in eine neue Situation ein."),
      point("b-story", "B Story", 30 / 110, "Eine ergänzende Beziehung oder Handlung beleuchtet das Thema."),
      point("fun", "Fun and Games", 42.5 / 110, "Bereich Seite 30–55, hier in der Mitte markiert: das besondere Versprechen der Geschichte erkunden."),
      point("mid", "Midpoint", 55 / 110, "Ein scheinbarer Erfolg oder Rückschlag verändert die Lage."),
      point("pressure", "Bad Guys Close In", 65 / 110, "Bereich Seite 55–75, hier in der Mitte markiert: äußerer und innerer Druck wachsen."),
      point("lost", "All Is Lost", 75 / 110, "Der bisherige Weg scheint zu scheitern."),
      point("dark", "Dark Night of the Soul", 80 / 110, "Bereich Seite 75–85, hier in der Mitte markiert: die Krise verarbeiten."),
      point("break3", "Break into Three", 85 / 110, "Ein neuer Lösungsansatz verbindet bisherige Erfahrungen."),
      point("finale", "Finale", 97.5 / 110, "Bereich Seite 85–110, hier in der Mitte markiert: den neuen Ansatz handelnd erproben."),
      point("final", "Final Image", 1, "Das Schlussbild lässt sich mit der Ausgangslage vergleichen."),
    ],
  },
  {
    id: "hero", name: "Heldenreise", variant: "Christopher Vogler · zwölf Stationen",
    description: "Eine Figur verlässt ihre vertraute Welt, wird geprüft und kehrt mit einer Veränderung zurück. Diese Variante ist Voglers Adaption, nicht Campbells 17-stufige Fassung.",
    timingNote: "Die zwölf Stationen sind hier gleich breit dargestellt. Vogler schreibt damit keine gleichen Laufzeiten vor; die zeitliche Einteilung ist eine eigene grafische Orientierung.",
    source: "Christopher Vogler: The Writer’s Journey (3. Auflage, 2007); thewritersjourney.com/hero's_journey.htm.",
    phases: ordered([
      ["Gewohnte Welt", "Die bisherige Lebensweise und ihre Grenzen kennenlernen."], ["Ruf des Abenteuers", "Eine Aufgabe oder Störung eröffnet Veränderung."],
      ["Weigerung", "Angst oder Bindungen machen den Aufbruch schwierig."], ["Mentor", "Begegnung oder Erfahrung gibt Hilfen für den Weg."],
      ["Erste Schwelle", "Eine Entscheidung führt in unbekanntes Gebiet."], ["Prüfungen und Verbündete", "Regeln, Gegenspieler und Beziehungen werden erprobt."],
      ["Annäherung", "Die Figur bereitet sich auf eine zentrale Gefahr vor."], ["Entscheidende Prüfung", "Eine Krise fordert den bisherigen Selbstentwurf heraus."],
      ["Belohnung", "Ein Ergebnis oder eine Einsicht wird gewonnen."], ["Rückweg", "Die Folgen des Erreichten verlangen neue Entscheidungen."],
      ["Erneuerung", "Eine letzte Prüfung zeigt, ob die Veränderung trägt."], ["Rückkehr mit dem Elixier", "Das Erfahrene verändert den Alltag oder die Gemeinschaft."],
    ]),
    landmarks: [point("threshold", "Aufbruch", 4 / 12, "Relative Grenze zur ersten Schwelle; keine automatische Szenenzuordnung."), point("ordeal", "Zentrale Prüfung", 7.5 / 12, "Grafische Mitte der achten Station; kein universeller Wendepunktzeitpunkt."), point("return", "Rückkehr", 11 / 12, "Beginn der letzten Station in dieser Darstellung.")],
  },
  {
    id: "three-act", name: "Drei-Akt-Struktur", variant: "Syd Field · 1:2:1-Arbeitsraster",
    description: "Einrichtung, Konfrontation und Auflösung bilden einen groben Rahmen. Übergänge verändern Richtung und Einsatz des Handelns.",
    timingNote: "25/50/25 Prozent sind eine vereinfachte relative Darstellung des Field-Paradigmas. Sie sind keine Pflichtproportionen und keine Messung der Dramaturgie.",
    source: "Syd Field: Screenplay (1979), Paradigma; sydfield.com/syd-field-paradigm/.",
    phases: [phase("act1", "Akt I · Einrichtung", 0, .25, "Figuren, Situation und Konflikt werden verständlich."), phase("act2", "Akt II · Konfrontation", .25, .75, "Versuche, Hindernisse und Konsequenzen entwickeln den Konflikt."), phase("act3", "Akt III · Auflösung", .75, 1, "Der Konflikt wird entschieden und seine Folgen werden erfahrbar.")],
    landmarks: [point("plot1", "Erster Übergang", .25, "Ein Ereignis oder eine Entscheidung richtet die Handlung neu aus."), point("mid", "Mitte", .5, "Optionale Orientierung für eine Veränderung innerhalb der Konfrontation."), point("plot2", "Zweiter Übergang", .75, "Die Handlung richtet sich auf die Entscheidung des Konflikts aus.")],
  },
  {
    id: "circle", name: "Story Circle", variant: "Dan Harmon · acht Schritte",
    description: "Eine Figur hat ein Bedürfnis, betritt eine andere Situation, passt sich an, gewinnt etwas und kehrt verändert zurück.",
    timingNote: "Acht gleich große Segmente machen die Reihenfolge sichtbar. Die Gleichverteilung ist eine eigene Darstellungsannahme, keine feste Zeitvorschrift Harmons.",
    source: "Dan Harmon: Story Structure 101 / 104, Channel 101 (2009); channel101.fandom.com/wiki/Story_Structure_101:_Super_Basic_Shit.",
    phases: ordered([["You · Vertraute Lage", "Wer steht im Mittelpunkt und in welcher vertrauten Lage?"], ["Need · Bedürfnis", "Ein Mangel oder Wunsch setzt die Figur in Bewegung."], ["Go · Aufbruch", "Die Figur betritt eine ungewohnte Situation."], ["Search · Suche", "Sie passt sich an und versucht, ihr Ziel zu erreichen."], ["Find · Finden", "Das Gewünschte scheint erreichbar oder ist gewonnen."], ["Take · Preis", "Der Gewinn verlangt einen Preis oder hat Folgen."], ["Return · Rückkehr", "Die Figur kehrt in einen vertrauteren Zusammenhang zurück."], ["Change · Veränderung", "Handeln oder Blick auf die Welt sind verändert."]]),
    landmarks: [point("go", "Aufbruch", .25, "Beginn von Go in dieser gleichmäßigen Darstellung."), point("find", "Fund", .5, "Beginn von Find; kein erkannter Erfolg im Skript."), point("return", "Rückkehr", .75, "Beginn von Return in dieser Darstellung.")],
  },
  mystery,
];
export const models:readonly NarrativeModel[]=library.map(explainBuiltin);
export function getModel(id: string, custom = mystery): NarrativeModel | undefined { return id === "custom" ? custom : models.find(m => m.id === id); }
