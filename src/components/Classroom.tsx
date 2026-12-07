import { useState } from 'react'
import { getSource } from '../data/catalog'
import { number } from '../lib/format'
import { compare } from '../lib/model'
import type { Input, Result } from '../lib/model'
import { ComparisonGraphic } from './ComparisonGraphic'
import { INITIAL_DECISION, OPTIONS } from './Brief'
import type { DecisionState } from './Brief'

export const lessons = [
  { id: 'standort', label: 'Standort', material: 'M1–M2', action: 'Das System verstehen', task: 'Ergänzt am Schema zwei externe Zuflüsse. Markiert drei Standortfaktoren und erklärt einen davon in einem Satz.', timing: '5 Min. Einstieg · 25 Min. Material · 15 Min. Schema' },
  { id: 'vergleich', label: 'Vergleich', material: 'M3–M4', action: 'Belege abwägen', task: 'Sichert drei Belege mit Einheit, Jahr und Grenze. Zeichnet zwei Ketten aus Ursache, Wirkung und betroffener Gruppe. Welcher Einwand trifft eure bevorzugte Option?', timing: '20 Min. Daten · 15 Min. Positionen · 10 Min. Sicherung' },
  { id: 'recherche', label: 'Recherche', material: 'M5', action: 'Eine Behauptung prüfen', task: 'Öffnet V3 und V4. Findet genau eine belegte Bedingung, unter der sich der Klimavergleich ändern kann.', timing: '5 Min. Prüffrage · 25 Min. Recherche · 15 Min. Quellencheck und Urteil' },
  { id: 'entscheidung', label: 'Entscheidung', material: 'M6', action: 'Eine Empfehlung vertreten', task: 'Gewichtet zwei der fünf Kriterien. Belegt je drei Argumente dafür und dagegen. Nennt zwei überprüfbare Bedingungen und beantwortet den stärksten Einwand.', timing: '5 Min. gewichten · 25 Min. Brief (450 Wörter) oder A3-Plakat (250 Wörter) · 10 Min. Gegenprüfung · 5 Min. Kurzvortrag' },
] as const

export function LessonGuide({ index }: { index: number }) {
  const lesson = lessons[index]
  return <section className="lesson-guide no-print" aria-label="Arbeitsauftrag"><div><small>DALTON · STUNDE {index + 1} VON 4</small><strong>{lesson.action}</strong></div><div><p>{lesson.task}</p><small>{lesson.material} · {lesson.timing}</small></div></section>
}

const fields = ['Behauptung', 'Befund und eine Bedingung', 'Autor und Titel', 'URL und genaue Fundstelle', 'Datenjahr und Abrufdatum', 'Verbleibende Unsicherheit']
export function Research() {
  const key = 'stadtlabor-recherche-v1'
  const [notes, setNotes] = useState<string[]>(() => {
    try { const data = JSON.parse(localStorage.getItem(key) ?? 'null'); if (Array.isArray(data) && data.length === fields.length && data.every(x => typeof x === 'string')) return data } catch { /* Optional storage */ }
    return fields.map(() => '')
  })
  const [saved, setSaved] = useState(true)
  function edit(index: number, value: string) {
    const next = notes.map((v, i) => i === index ? value : v)
    setNotes(next)
    try { localStorage.setItem(key, JSON.stringify(next)); setSaved(true) } catch { setSaved(false) }
  }
  return <section className="research-page"><header><h1>Ist regionaler Salat automatisch klimafreundlicher?</h1><p>Vergleicht eine lokale Pflanzenfabrik mit einer konkreten Lieferalternative. Achtet darauf, welche Prozesse jede Quelle einbezieht.</p></header><div className="reading-grid">{[['V3','stanghellini2024','Wie verändern Beleuchtung und Transport den Vergleich?'],['V4','fraunhofer','Welche Ressourcen kann ein Dachgewächshaus mit dem Gebäude teilen?']].map(([ref,id,q]) => {
    const s = getSource(id)!
    return <article key={id}><small>{ref} · {s.kind}</small><h2>{s.short}</h2><p>{q}</p><a href={s.url} target="_blank" rel="noreferrer">Originalquelle lesen ↗</a></article>
  })}</div><h2>Eure Recherchekarte</h2><p>Ein Stichpunkt je Feld. Prüft Autor, Methode und Interessen an der Fundstelle.</p><div className="note-grid">{fields.map((f,i) => <label key={f}>{f}<textarea rows={2} value={notes[i]} onChange={e => edit(i,e.target.value)} /></label>)}</div><small role="status">{saved ? 'Einträge werden in diesem Browser gespeichert.' : 'Speichern ist hier gesperrt. Sichert eure Stichpunkte vor dem Schließen.'}</small></section>
}

export function SlideContent({step,input,result,onSource,draft}: {step:number; input:Input; result:Result; onSource:(id:string)=>void; draft?:DecisionState}) {
  if (step === 0) return <div className="opening-slide"><img src="./renders/vertical-farm-poster.webp" alt="Schnittmodell der vertikalen Farm" /><div><strong>268 kg</strong><p>essbare Biomasse in neun Monaten. EDEN ISS, Antarktis, 2018.</p><button className="atlas-text" onClick={()=>onSource('dlrproject')}>V1 · DLR</button><p>Was ändert sich, wenn eine Stadt am Niederrhein bereits aus dem Umland versorgt wird?</p></div></div>
  if (step === 2) return <><ComparisonGraphic input={input} rows={compare(input,'harvest',result.harvest)} mode="harvest" /><p>Modellvergleich für {number(result.harvest / 1000,1)} t Salat pro Jahr. Gewächshaus und Freiland beruhen auf niederländischen Referenzfällen.</p></>
  if (step === 3) return <div className="lecture-data"><strong>0,13 <small>kg/kWh</small></strong><p>Literaturmittel · 34 Werte</p><strong>0,08 <small>kg/kWh</small></strong><p>Unternehmensmittel · 6 Werte</p><button className="atlas-text" onClick={()=>onSource('pennisi2025')}>V2 · Pennisi et al. (2025), Abb. 3</button><p>Beide Gruppen beschreiben Salat in vertikalen Farmen. Unterschiedliche Erhebungsmethoden begrenzen den Vergleich.</p></div>
  if (step === 4) return <div className="choice-grid">{OPTIONS.map(o=><article key={o.id}><b>{o.id}</b><h2>{o.label}</h2><p>{o.description}</p></article>)}</div>
  const brief = draft ?? INITIAL_DECISION
  return <div className="closing-slide">
    <h2>{draft ? 'Empfehlung aus dem Decision Brief' : 'Beispielurteil zur Diskussion'}</h2>
    <p>{brief.recommendation}</p>
    <ul>{brief.conditions.filter(Boolean).map((v,i)=><li key={i}>{v}</li>)}</ul>
    <h3>Zur Diskussion</h3><p>{brief.conflictQuestion}</p><p>{brief.comparisonQuestion}</p>
  </div>
}
