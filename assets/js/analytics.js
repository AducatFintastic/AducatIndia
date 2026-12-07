// Loads Google Tag Manager once a container ID is configured.
// All tags (GA4, Google Ads, Meta Pixel, Clarity) are managed inside GTM and
// listen to these dataLayer events: form_start, form_submit, generate_lead,
// cta_click, whatsapp_click, phone_click.
(function () {
  var GTM_ID = ''; // e.g. 'GTM-XXXXXXX' — set when the container is created
  if (!GTM_ID) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
  document.head.appendChild(s);
})();
