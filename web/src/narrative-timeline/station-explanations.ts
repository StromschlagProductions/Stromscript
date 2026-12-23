import type {NarrativeModel} from './contracts';
/** Additional authored guidance for the existing library. Custom author text
 * never passes through this enrichment and is never replaced on model change. */
const guidance:Record<string,Record<string,string>>={
 'save-cat':{
  'phase:setup':'Alltag, Beziehungen und eine Störung machen verständlich, was auf dem Spiel steht. Eigene Notizen passen hierher, wenn sie die Ausgangslage zeigen oder den Aufbruch vorbereiten.',
  'phase:confront':'Die neue Lage eröffnet Möglichkeiten und legt zugleich Hindernisse frei. Gedanken zu Versuchen, Erfolgen und ihren wachsenden Kosten lassen sich hier sammeln.',
  'phase:resolve':'Erfahrungen werden zu einer veränderten Handlungsweise verbunden. Notizen zum entscheidenden Versuch und seinen Folgen zeigen, ob diese Veränderung trägt.',
  opening:'Eine Handlung, ein Klang oder eine Begegnung kann den bisherigen Zustand erfahrbar machen. Ein Gedanke passt hierher, wenn sein späteres Gegenbild eine Veränderung verdeutlichen könnte.',
  theme:'Das Thema kann als beiläufige Bemerkung, Streitfrage oder widersprüchlicher Wunsch auftauchen. Passende Gedanken stellen die Frage hinter dem äußeren Konflikt, ohne sie bereits lösen zu müssen.',
  'setup-beat':'Gewohnheiten, Beziehungen und ungelöste Bedürfnisse erhalten konkrete Gestalt. Hier passen Beobachtungen, die spätere Entscheidungen verständlich oder kostspielig machen.',
  catalyst:'Eine Nachricht, Begegnung oder Störung unterbricht das bisherige Gleichgewicht. Erkennbar ist die Funktion daran, dass ein Weiterleben wie zuvor schwieriger wird.',
  debate:'Zweifel, Gegenargumente und erste vergebliche Auswege machen den Einsatz des Aufbruchs sichtbar. Hier passen Notizen darüber, weshalb eine Figur noch zögert oder was sie zurückhält.',
  break2:'Eine Entscheidung oder äußere Zuspitzung beendet das bloße Abwägen. Ein passender Gedanke verändert die Spielregeln und eröffnet einen neuen Handlungsraum.',
  'b-story':'Eine zweite Beziehung kann dieselbe Leitfrage aus einem anderen Blickwinkel erfahrbar machen. Gedanken dazu passen hierher, wenn sie den Hauptkonflikt ergänzen und später beeinflussen können.',
  fun:'Ungewöhnliche Situationen, Versuche und Begegnungen zeigen, was diesen Stoff besonders macht. Hier passen Ideen, die seine zentrale Ausgangsidee konkret hörbar oder handelnd erfahrbar machen.',
  mid:'Neue Information, ein Erfolg mit Haken oder eine Niederlage verändert Ziel und Einsatz. Ein Gedanke erfüllt diese Funktion, wenn bisherige Versuche danach eine andere Bedeutung bekommen.',
  pressure:'Gegenspieler, Folgen eigener Entscheidungen und innere Widersprüche engen die Möglichkeiten ein. Notizen zu Rückschlägen passen hierher, wenn sie den bisherigen Lösungsweg zunehmend fragwürdig machen.',
  lost:'Ein Verlust oder eine Erkenntnis entzieht dem bisherigen Vorgehen seine Grundlage. Hier passen Gedanken, in denen eine Figur das Gewünschte scheinbar nicht mehr auf dem vertrauten Weg erreichen kann.',
  dark:'Rückzug, Gespräch oder ein erneuter Blick auf frühere Erfahrungen kann die Krise verarbeiten. Passende Notizen öffnen eine neue Sicht, statt nur ein weiteres äußeres Hindernis hinzuzufügen.',
  break3:'Eine Einsicht verbindet zuvor getrennte Erfahrungen zu einer neuen Möglichkeit. Hier passen Gedanken zum Entschluss, mit veränderter Haltung erneut zu handeln.',
  finale:'Ein konkreter Versuch bringt den neuen Ansatz mit dem zentralen Konflikt zusammen. Notizen passen hierher, wenn Entscheidungen und Konsequenzen die Veränderung tatsächlich prüfen.',
  final:'Alltag, Beziehung oder Klangmotiv kann jetzt anders erscheinen als am Anfang. Ein passender Gedanke macht die Folgen des Erlebten erfahrbar, ohne sie ausdrücklich erklären zu müssen.',
 },
 hero:{
  'phase:p0':'Alltag, Bindungen und unerfüllte Bedürfnisse geben der Reise einen Ausgangspunkt. Hier passen Gedanken darüber, was vertraut ist und was darin bereits nicht mehr stimmt.',
  'phase:p1':'Eine Begegnung, Nachricht oder Störung eröffnet einen möglichen Weg. Ein Gedanke passt hierher, wenn er die Figur mit einer bisher vermiedenen Möglichkeit konfrontiert.',
  'phase:p2':'Angst, Verantwortung oder fehlendes Vertrauen können das Handeln verzögern. Eigene Notizen zeigen hier, was der Aufbruch kosten könnte und weshalb er noch vermieden wird.',
  'phase:p3':'Eine Person, Erinnerung oder Erfahrung vermittelt Wissen, Schutz oder einen neuen Blick. Hier passen Hilfen, deren Bedeutung sich erst im späteren Handeln erweist.',
  'phase:p4':'Eine Entscheidung macht die neue Situation verbindlich. Passende Gedanken verändern Regeln, Beziehungen oder Möglichkeiten so, dass die Figur nicht einfach im bisherigen Alltag fortfahren kann.',
  'phase:p5':'Versuche und Begegnungen lassen die Figur die neue Welt kennenlernen. Hier passen Notizen, die Vertrauen, Fähigkeiten und Gegnerschaft konkret auf die Probe stellen.',
  'phase:p6':'Vorbereitung, Annäherung oder ein Plan richtet die Aufmerksamkeit auf die zentrale Gefahr. Ein Gedanke passt hierher, wenn die nächste Auseinandersetzung dadurch greifbar und persönlich wird.',
  'phase:p7':'Ein Verlust, eine Konfrontation oder eine Entscheidung bringt bisherige Sicherheiten an ihre Grenze. Passende Notizen prüfen, was die Figur aufzugeben oder neu zu verstehen bereit ist.',
  'phase:p8':'Ein Fund, eine Versöhnung oder neues Wissen verändert die Möglichkeiten nach der Krise. Hier passen Gedanken dazu, was tatsächlich gewonnen wurde und welche Folgen noch offen sind.',
  'phase:p9':'Gewinn und Gefahr wirken über den ersten Erfolg hinaus. Notizen passen hierher, wenn sie die Entscheidung zur Rückkehr oder deren Schwierigkeiten sichtbar machen.',
  'phase:p10':'Eine weitere Zuspitzung kann zeigen, ob die neue Haltung im Handeln trägt. Hier passen Gedanken, die einen alten Fehler unter veränderten Bedingungen erneut berühren.',
  'phase:p11':'Wissen, Beziehung oder Handlung wirkt im vertrauten Umfeld weiter. Ein Gedanke passt hierher, wenn die Veränderung für andere oder für den Alltag der Figur erfahrbar wird.',
  threshold:'Der Orientierungspunkt bezeichnet den Übergang in die verbindlich neue Lage. Hier passen konkrete Entscheidungen, durch die aus einer Möglichkeit ein tatsächlich beschrittener Weg wird.',
  ordeal:'Die Station bündelt die zentrale Konfrontation dieser Darstellung. Eigene Gedanken passen hierher, wenn sie den Einsatz der Reise und die Grenzen der bisherigen Haltung zuspitzen.',
  return:'Das Erfahrene begegnet wieder dem vertrauten Umfeld. Hier lassen sich Gedanken sammeln, die den Unterschied zwischen bloßer Heimkehr und wirksamer Veränderung zeigen.',
 },
 'three-act':{
  'phase:act1':'Alltag, Beziehungen und eine Störung geben dem Konflikt einen nachvollziehbaren Ausgangspunkt. Notizen passen hierher, wenn sie Ziele und Einsätze verständlich machen oder eine neue Richtung vorbereiten.',
  'phase:act2':'Versuche führen zu Widerständen und unerwarteten Folgen. Hier passen Gedanken, die Möglichkeiten verändern, Entscheidungen erschweren oder das Verständnis des Konflikts vertiefen.',
  'phase:act3':'Ein entscheidender Versuch und seine Konsequenzen schaffen eine neue Lage. Eigene Notizen können hier zeigen, was gelöst wird und welche Folgen offen bleiben.',
  plot1:'Eine Entscheidung, Entdeckung oder Zuspitzung macht den Hauptkonflikt verbindlich. Ein Gedanke passt hierher, wenn die folgende Handlung dadurch eine klare neue Richtung erhält.',
  mid:'Ein Erfolg, Rückschlag oder neuer Blick kann die bisherigen Versuche anders gewichten. Hier passen Gedanken, die den Einsatz verändern, ohne einen vorgeschriebenen Wendepunkt erfüllen zu müssen.',
  plot2:'Neue Information, eine Krise oder ein Entschluss eröffnet den Weg zur Entscheidung. Passende Gedanken machen deutlich, weshalb das bisherige Vorgehen endet und jetzt etwas anderes versucht wird.',
 },
 circle:{
  'phase:p0':'Alltag, Beziehung und Gewohnheit machen den Ausgangszustand erfahrbar. Hier passen Beobachtungen darüber, was eine Figur als selbstverständlich betrachtet.',
  'phase:p1':'Ein Wunsch oder Mangel schafft eine Spannung zur vertrauten Lage. Eigene Gedanken passen hierher, wenn sie benennen oder zeigen, was der Figur fehlt.',
  'phase:p2':'Eine Entscheidung oder ein Ereignis führt aus den bisherigen Sicherheiten heraus. Hier passen Notizen, die neue Regeln und unbekannte Möglichkeiten eröffnen.',
  'phase:p3':'Versuche, Fehler und Begegnungen verändern den Umgang mit der neuen Situation. Ein Gedanke passt hierher, wenn die Figur etwas ausprobieren oder dazulernen muss.',
  'phase:p4':'Ein Fund, Erfolg oder eine Einsicht erfüllt scheinbar das ursprüngliche Bedürfnis. Hier passen Gedanken dazu, was gewonnen wurde und ob dieser Gewinn tatsächlich genügt.',
  'phase:p5':'Folgen und Verluste geben dem scheinbaren Gewinn ein anderes Gewicht. Passende Notizen machen erfahrbar, welchen Preis Entscheidungen oder Erfolge haben.',
  'phase:p6':'Die Figur begegnet erneut einem vertrauten Zusammenhang. Hier passen Gedanken, die zeigen, was sich beim Zurückkommen gleich anfühlt und was nicht mehr möglich ist.',
  'phase:p7':'Eine Entscheidung, Beziehung oder Gewohnheit zeigt eine neue Haltung. Eigene Notizen passen hierher, wenn die Veränderung im Handeln sichtbar oder hörbar wird.',
  go:'Der Punkt markiert den Eintritt in eine ungewohnte Situation. Hier passen Gedanken zum konkreten Schritt, durch den vertraute Sicherheiten verlassen werden.',
  find:'Ein Ziel scheint erreicht oder eine Antwort liegt vor. Notizen passen hierher, wenn sie diesen Gewinn greifbar machen und zugleich Raum für seine Folgen lassen.',
  return:'Die Bewegung führt wieder in einen vertrauten Zusammenhang. Hier passen Gedanken, die den bisherigen Zustand mit dem Erlebten in Beziehung setzen.',
 },
};
export function explainBuiltin(model:NarrativeModel):NarrativeModel{
 const extra=guidance[model.id];if(!extra)return model;
 return {...model,phases:model.phases.map(p=>({...p,explanation:p.explanation+' '+(extra['phase:'+p.id]??'')})),landmarks:model.landmarks.map(p=>({...p,explanation:p.explanation+' '+(extra[p.id]??'')}))};
}
