// Paste into your Google Form: menu (⋮) > Apps Script. Then add a trigger:
// Triggers > Add trigger > sendToSite > From form > On form submit
const SITE = 'https://YOUR-APP.onrender.com';
const SECRET = 'SAME-VALUE-AS-FORM_SECRET';

function sendToSite(e) {
  const answers = {};
  e.response.getItemResponses().forEach(r => answers[r.getItem().getTitle()] = String(r.getResponse()));
  UrlFetchApp.fetch(SITE + '/api/form-response', {
    method: 'post', contentType: 'application/json',
    headers: { 'x-form-secret': SECRET },
    payload: JSON.stringify({ answers: answers })
  });
}
