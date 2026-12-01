async function submitLead(form, project='') {
  const status=form.querySelector('[role=status]');
  const button=form.querySelector('button[type=submit]');
  const data=Object.fromEntries(new FormData(form));
  button.disabled=true; status.textContent='Ihre Anfrage wird versendet …';
  try {
    const response=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,consent:data.consent==='on',project})});
    const result=await response.json();if(!response.ok||!result.ok)throw Error(result.error||'Versand fehlgeschlagen.');
    status.textContent='Vielen Dank! Ihre Anfrage wurde erfolgreich versendet.';form.reset();
  } catch {status.textContent='Der Versand ist momentan nicht möglich. Bitte kontaktieren Sie uns telefonisch oder per WhatsApp.';}
  finally {button.disabled=false;}
}
document.querySelector('.contact .form').addEventListener('submit',e=>{e.preventDefault();submitLead(e.target);});
