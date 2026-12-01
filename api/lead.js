const nodemailer = require('nodemailer');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'Nur POST erlaubt'});
  const b = req.body || {};
  const clean = (v, max) => typeof v === 'string' ? v.trim().slice(0,max) : '';
  const name=clean(b.name,120), email=clean(b.email,200), phone=clean(b.phone,60), message=clean(b.message,4000), project=clean(b.project,2000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || (!message && !project) || b.consent !== true || b.website) return res.status(400).json({error:'Bitte prüfen Sie Ihre Angaben.'});
  const {SMTP_SERVER,SMTP_USER,SMTP_PASSWORD,SMTP_PORT,LEAD_EMAIL}=process.env;
  if (!SMTP_SERVER || !SMTP_USER || !SMTP_PASSWORD || !LEAD_EMAIL) return res.status(503).json({error:'Versand vorübergehend nicht verfügbar.'});
  try {
    const port=Number(SMTP_PORT||465);
    const transport=nodemailer.createTransport({host:SMTP_SERVER,port,secure:port===465,requireTLS:port!==465,auth:{user:SMTP_USER,pass:SMTP_PASSWORD},connectionTimeout:10000,socketTimeout:15000});
    await transport.sendMail({from:SMTP_USER,to:LEAD_EMAIL,replyTo:email,subject:project?'Neue Angebotsanfrage – Haus des Malers':'Neue Kontaktanfrage – Haus des Malers',text:`Name: ${name}\nE-Mail: ${email}\nTelefon: ${phone}\n\n${project}\n\nNachricht: ${message}`});
    return res.status(200).json({ok:true});
  } catch { return res.status(502).json({error:'Die Anfrage konnte nicht versendet werden. Bitte versuchen Sie es erneut.'}); }
};
