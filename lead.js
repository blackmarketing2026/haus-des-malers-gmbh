async function submitLead(form, project='') {
  const status=form.querySelector('[role=status]');
  const button=form.querySelector('button[type=submit]');
  if(button.disabled)return;
  const data=Object.fromEntries(new FormData(form));
  button.disabled=true; status.textContent='Ihre Anfrage wird versendet …';
  try {
    const response=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,consent:data.consent==='on',project})});
    const result=await response.json();if(!response.ok||!result.ok)throw Error(result.error||'Versand fehlgeschlagen.');
    status.textContent='Vielen Dank! Ihre Anfrage wurde erfolgreich versendet.';
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({event:'fc_contact_form_sent',form_type:project?'quiz':'contact'});
    form.reset();
  } catch {status.textContent='Der Versand ist momentan nicht möglich. Bitte kontaktieren Sie uns telefonisch oder per WhatsApp.';}
  finally {button.disabled=false;}
}
document.querySelectorAll('.contact .form').forEach(form=>form.addEventListener('submit',e=>{e.preventDefault();let project='';if(form.dataset.project==='putz'){const d=new FormData(form);project=['Putzarbeiten: '+d.get('work'),'Objekt: '+d.get('object'),'Fläche: '+(d.get('area')?d.get('area')+' m²':'Nicht angegeben'),'Ort: '+(d.get('place')||'Nicht angegeben')].join('\n');}submitLead(form,project);}));
