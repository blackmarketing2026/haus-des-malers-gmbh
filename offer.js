const icons = {
  apartment:'<path d="M4 21V3h16v18M2 21h20M8 7h2m4 0h2M8 11h2m4 0h2M8 15h2m4 0h2M11 21v-3h2v3"/>',
  house:'<path d="M3 11 12 3l9 8M5 10v11h14V10M10 21v-7h4v7"/>',
  garage:'<path d="M3 21V8l9-5 9 5v13M6 21V11h12v10M6 14h12M6 17h12"/>',
  wall:'<path d="M3 4h18v16H3zM3 12h18M10 4v8m5 0v8"/>',
  ceiling:'<path d="M3 5h18v14H3zM3 5l5 4h8l5-4M8 9v10m8-10v10"/>',
  roller:'<path d="M4 4h14v5H4zM18 6h3v7h-9v3m-2 0h4v6h-4z"/>',
  plaster:'<path d="M3 18h18l-9-13zM10 18v4h4v-4"/>',
  other:'<path d="M4 12h16M12 4v16"/>'
};
const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>`;
const root = document.querySelector('#offer-wizard');
const state = {object:'', jobs:[], area:'', condition:'', timing:''};
let step = 0;
const objects = [['Wohnung','apartment'],['Haus','house'],['Garage','garage']];
const jobs = [['Wände streichen','roller'],['Decken streichen','ceiling'],['Innenputz','plaster'],['Fassade streichen','house'],['Außenputz','wall'],['Sonstiges','other']];
const choices = (items, selected, multi=false) => `<div class="offer-choices">${items.map(([label, key]) => `<button type="button" class="offer-choice ${selected.includes(label)?'selected':''}" data-choice="${label}" aria-pressed="${selected.includes(label)}">${icon(key)}<span>${label}</span></button>`).join('')}</div>`;
function render(){
  const titles=['Welche Immobilie möchten Sie renovieren?','Welche Arbeiten sollen ausgeführt werden?','Wie groß ist Ihr Projekt?','Wie ist der aktuelle Zustand?','Ihre Projektübersicht'];
  const help=['Wählen Sie Ihr Objekt aus.','Mehrfachauswahl möglich.','Eine ungefähre Angabe reicht aus.','Damit wir den Aufwand besser einschätzen können.','Ihre Angaben für ein kostenloses individuelles Angebot.'];
  let body='';
  if(step===0) body=choices(objects,[state.object]);
  if(step===1) body=choices(jobs,state.jobs,true);
  if(step===2) body=`<label class="offer-label" for="area">Zu bearbeitende Fläche (ca. m²)</label><input id="area" type="number" min="1" max="100000" placeholder="z. B. 80" value="${state.area}"><label class="offer-label" for="timing">Gewünschter Zeitraum</label><select id="timing"><option value="">Bitte auswählen</option>${['So bald wie möglich','In den nächsten 4 Wochen','In den nächsten 3 Monaten','Noch offen'].map(v=>`<option ${state.timing===v?'selected':''}>${v}</option>`).join('')}</select>`;
  if(step===3) body=choices([['Gut erhalten','wall'],['Renovierungsbedürftig','roller'],['Neubau / Rohbau','house'],['Nicht sicher','other']],[state.condition]);
  if(step===4) body=`<dl class="offer-summary"><dt>Objekt</dt><dd>${state.object}</dd><dt>Arbeiten</dt><dd>${state.jobs.join(', ')}</dd><dt>Fläche</dt><dd>${state.area} m²</dd><dt>Zustand</dt><dd>${state.condition}</dd><dt>Zeitraum</dt><dd>${state.timing||'Noch offen'}</dd></dl><p class="offer-note">Den individuellen Preis erhalten Sie nach persönlicher Abstimmung.</p><form class="offer-lead"><label class="offer-label" for="offer-name">Ihr Name</label><input id="offer-name" name="name" required maxlength="120"><label class="offer-label" for="offer-email">E-Mail-Adresse</label><input id="offer-email" name="email" type="email" required maxlength="200"><label class="offer-label" for="offer-phone">Handynummer (Pflichtfeld)</label><input id="offer-phone" name="phone" type="tel" required maxlength="60"><div class="lead-trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><label class="lead-consent"><input type="checkbox" name="consent" required> Ich habe die <a href="https://hausdesmalers.de/datenschutz/">Datenschutzerklärung</a> gelesen.</label><button class="button" type="submit">Kostenloses Angebot anfordern</button><p role="status" aria-live="polite"></p></form>`;
  root.innerHTML=`<div class="offer-top"><span>KOSTENLOS & UNVERBINDLICH</span><strong>Schritt ${step+1} von 5</strong></div><div class="offer-track"><i style="width:${(step+1)*20}%"></i></div><h2 tabindex="-1">${titles[step]}</h2><p class="offer-help">${help[step]}</p>${body}<div class="offer-nav"><button type="button" class="offer-back" ${step===0?'disabled':''}>Zurück</button>${step<4?'<button type="button" class="button offer-next">Weiter</button>':'<button type="button" class="offer-reset">Neue Anfrage</button>'}</div><p class="offer-error" role="alert"></p>`;
}
function summary(){return `Guten Tag, ich möchte ein kostenloses Angebot anfragen.\nObjekt: ${state.object}\nArbeiten: ${state.jobs.join(', ')}\nFläche: ${state.area} m²\nZustand: ${state.condition}\nZeitraum: ${state.timing||'Noch offen'}`;}
root.addEventListener('click', e=>{
  const btn=e.target.closest('button');
  // The submit button belongs to the form, not the wizard navigation.
  if(!btn || btn.type==='submit')return;
  if(!btn.dataset.choice && !['offer-next','offer-back','offer-reset'].some(name=>btn.classList.contains(name)))return;
  if(root.querySelector('.offer-lead button[type=submit]')?.disabled)return;
  if(btn.dataset.choice){const v=btn.dataset.choice;if(step===0)state.object=v;else if(step===1)state.jobs=state.jobs.includes(v)?state.jobs.filter(x=>x!==v):[...state.jobs,v];else if(step===3)state.condition=v;render();return;}
  if(step===2){state.area=root.querySelector('#area').value;state.timing=root.querySelector('#timing').value;}
  if(btn.classList.contains('offer-next')){const valid=[!!state.object,state.jobs.length>0,Number(state.area)>0&&Number(state.area)<=100000,!!state.condition][step];if(!valid){root.querySelector('.offer-error').textContent='Bitte vervollständigen Sie Ihre Auswahl.';return;}step++;}
  else if(btn.classList.contains('offer-back'))step=Math.max(0,step-1);
  else if(btn.classList.contains('offer-reset')){Object.assign(state,{object:'',jobs:[],area:'',condition:'',timing:''});step=0;}
  render();root.querySelector('h2').focus();
});
root.addEventListener('submit', e=>{if(e.target.matches('.offer-lead')){e.preventDefault();submitLead(e.target,summary());}});
render();
