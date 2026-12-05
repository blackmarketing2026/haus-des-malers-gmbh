const nodemailer = require('nodemailer');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'Nur POST erlaubt'});
  const b = req.body || {};
  const clean = (v, max) => typeof v === 'string' ? v.trim().slice(0,max) : '';
  const name=clean(b.name,120), email=clean(b.email,200), phone=clean(b.phone,60), message=clean(b.message,4000), project=clean(b.project,2000);
  if (!name || !phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || (!message && !project) || b.consent !== true || b.website) return res.status(400).json({error:'Bitte prüfen Sie Ihre Angaben.'});
  const {SMTP_SERVER,SMTP_USER,SMTP_PASSWORD,SMTP_PORT,LEAD_EMAIL,LEAD_EMAIL_ADDITIONAL}=process.env;
  const recipients=[...new Set([LEAD_EMAIL,LEAD_EMAIL_ADDITIONAL].filter(Boolean).map(value=>value.trim()).filter(Boolean))];
  if (!SMTP_SERVER || !SMTP_USER || !SMTP_PASSWORD || !LEAD_EMAIL) return res.status(503).json({error:'Versand vorübergehend nicht verfügbar.'});
  try {
    const port=Number(SMTP_PORT||465);
    const transport=nodemailer.createTransport({host:SMTP_SERVER,port,secure:port===465,requireTLS:port!==465,auth:{user:SMTP_USER,pass:SMTP_PASSWORD},connectionTimeout:10000,socketTimeout:15000});
    const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const lines = value => escape(value).replace(/\r?\n/g,'<br>');
    const rawPhone = phone.replace(/[^\d+]/g,'');
    const dial = rawPhone.startsWith('00') ? '+'+rawPhone.slice(2) : rawPhone.startsWith('0') ? '+49'+rawPhone.slice(1) : rawPhone;
    const validPhone = /^\+?\d{7,15}$/.test(dial);
    const whatsappPhone = dial.replace(/^\+/,'');
    const emailSubject = project ? 'Ihr kostenloses Angebot – Haus des Malers' : 'Ihre Anfrage – Haus des Malers';
    const button = (label, href, color) => '<a href="'+escape(href)+'" style="display:inline-block;background:'+color+';color:#ffffff;text-decoration:none;font-weight:bold;font-size:15px;line-height:20px;padding:13px 20px;border-radius:6px;margin:4px 5px 4px 0">'+label+'</a>';
    const phoneButton = validPhone ? button('Anrufen','tel:'+dial,'#e50008') : '';
    const whatsappButton = validPhone && dial.startsWith('+') ? button('WhatsApp öffnen','https://wa.me/'+whatsappPhone+'?text='+encodeURIComponent('Guten Tag '+name+', vielen Dank für Ihre Anfrage bei Haus des Malers.'),'#187b50') : '';
    const emailButton = button('E-Mail schreiben','mailto:'+encodeURIComponent(email)+'?subject='+encodeURIComponent(emailSubject),'#242424');
    const row = (label,value) => '<tr><td style="padding:11px 0;border-bottom:1px solid #eeeeee;color:#666666;font-size:13px;width:110px;vertical-align:top">'+label+'</td><td style="padding:11px 0;border-bottom:1px solid #eeeeee;color:#222222;font-size:15px;font-weight:bold;overflow-wrap:anywhere">'+value+'</td></tr>';
    const title = project ? 'Neue Angebotsanfrage' : 'Neue Kontaktanfrage';
    const html = '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#f3f3f3;font-family:Arial,Helvetica,sans-serif;color:#222222"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f3f3"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border-radius:10px;overflow:hidden"><tr><td style="background:#e50008;height:7px;font-size:0">&nbsp;</td></tr><tr><td style="padding:22px 28px;border-bottom:1px solid #eeeeee"><img src="https://www.haus-des-malers.de/assets/logo.webp?v=20261204" width="82" alt="Haus des Malers GmbH" style="display:block;width:82px;height:auto"><p style="font-size:12px;letter-spacing:1px;margin:10px 0 0;color:#666666">MALERMEISTERFACHBETRIEB · WETZLAR</p></td></tr><tr><td style="padding:28px;background:#242424;color:#ffffff"><p style="margin:0 0 8px;font-size:12px;color:#ffb5b5;font-weight:bold;letter-spacing:1px">NEUER LEAD · WEBSITE</p><h1 style="font-size:28px;line-height:1.2;margin:0">'+title+'</h1><p style="font-size:15px;line-height:1.5;margin:12px 0 0;color:#dddddd">Ein Interessent hat eine Anfrage gestellt.</p></td></tr><tr><td style="padding:26px 28px"><h2 style="margin:0 0 10px;font-size:20px">Kontaktdaten</h2><table width="100%" cellspacing="0" cellpadding="0">'+row('Name',escape(name))+row('Telefon',validPhone?'<a style="color:#e50008" href="tel:'+escape(dial)+'">'+escape(phone)+'</a>':escape(phone||'Nicht angegeben'))+row('E-Mail','<a style="color:#e50008" href="mailto:'+escape(encodeURIComponent(email))+'">'+escape(email)+'</a>')+'</table><div style="padding:18px 0 8px">'+phoneButton+whatsappButton+emailButton+'</div>'+(project?'<h2 style="font-size:20px;margin:23px 0 10px">Projektdaten</h2><div style="background:#f5f5f5;border-left:4px solid #e50008;padding:17px;font-size:15px;line-height:1.7">'+lines(project)+'</div>':'')+(message?'<h2 style="font-size:20px;margin:23px 0 10px">Nachricht</h2><div style="background:#f5f5f5;padding:17px;font-size:15px;line-height:1.7">'+lines(message)+'</div>':'')+'</td></tr><tr><td style="padding:20px 28px;background:#f5f5f5;color:#666666;font-size:12px;line-height:1.6">Haus des Malers GmbH · Friedenstr. 20 · 35578 Wetzlar<br>Automatische Benachrichtigung über eine Anfrage auf <a href="https://www.haus-des-malers.de" style="color:#e50008">haus-des-malers.de</a>.</td></tr></table></td></tr></table></body></html>';
    await transport.sendMail({from:SMTP_USER,to:recipients,replyTo:email,subject:title+' – Haus des Malers',text:`Name: ${name}\nE-Mail: ${email}\nTelefon: ${phone}\n\n${project}\n\nNachricht: ${message}`,html});
    return res.status(200).json({ok:true});
  } catch { return res.status(502).json({error:'Die Anfrage konnte nicht versendet werden. Bitte versuchen Sie es erneut.'}); }
};
