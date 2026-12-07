// Enquiry forms: UTM capture, validation, submission, tracking events.
(function () {
  'use strict';
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];
  var STORE = 'educat_attribution';

  // First-touch attribution, kept for 30 days.
  function attribution() {
    var params = new URLSearchParams(location.search);
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) {}
    var fresh = {};
    UTM_KEYS.forEach(function (k) { if (params.get(k)) fresh[k] = params.get(k); });
    var expired = saved.t && Date.now() - saved.t > 30 * 864e5;
    if (Object.keys(fresh).length && (!saved.t || expired)) {
      saved = fresh;
      saved.t = Date.now();
      saved.referrer = document.referrer || '';
      try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch (e) {}
    }
    if (!saved.referrer && document.referrer && document.referrer.indexOf(location.host) === -1) saved.referrer = document.referrer;
    return saved;
  }

  function track(event, data) {
    window.dataLayer = window.dataLayer || [];
    var payload = Object.assign({ event: event }, data || {});
    window.dataLayer.push(payload);
  }

  function setError(form, name, msg) {
    var el = form.querySelector('[name="' + name + '"]');
    if (!el) return;
    var wrap = el.closest('.field');
    var err = wrap && wrap.querySelector('.err');
    if (err) err.textContent = msg || '';
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }

  function clientValidate(form) {
    var ok = true;
    var first = null;
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (!el.name || el.type === 'hidden' || el.name === 'company_website') return;
      var msg = '';
      var v = el.type === 'checkbox' ? el.checked : el.value.trim();
      if (el.required && !v) msg = el.type === 'checkbox' ? 'Please agree so we can contact you.' : 'This field is required.';
      else if (v && el.name === 'phone' && !/^\+[1-9][\d\s-]{7,18}$/.test(v)) msg = 'Enter your number with country code, e.g. +91 98765 43210.';
      else if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Enter a valid email address.';
      else if (v && el.type === 'url' && !/^https?:\/\/\S+\.\S+/.test(v)) msg = 'Enter a full URL starting with https://';
      else if (v && el.minLength > 0 && v.length < el.minLength) msg = 'Please add a little more detail.';
      setError(form, el.name, msg);
      if (msg) { ok = false; if (!first) first = el; }
    });
    if (first) first.focus();
    return ok;
  }

  function init(form) {
    var programme = form.dataset.programme;
    var loadedAt = Date.now();
    var started = false;
    var status = form.querySelector('.form-status');
    var button = form.querySelector('button[type="submit"]');

    form.addEventListener('input', function () {
      if (!started) { started = true; track('form_start', { programme: programme }); }
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (button.disabled) return;
      if (!clientValidate(form)) { status.textContent = 'Please check the highlighted fields.'; return; }

      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = typeof v === 'string' ? v.trim() : v; });
      var attr = attribution();
      UTM_KEYS.forEach(function (k) { if (attr[k]) data[k] = attr[k]; });
      data.referrer = attr.referrer || '';
      data.sourcePage = location.href.split('#')[0];
      data.elapsedMs = Date.now() - loadedAt;

      button.disabled = true;
      var label = button.textContent;
      button.textContent = 'Sending…';
      status.textContent = '';

      fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
        .then(function (res) {
          if (res.body.ok) {
            track('form_submit', { programme: programme });
            try { sessionStorage.setItem('educat_lead', JSON.stringify({ id: res.body.leadId, programme: programme })); } catch (e) {}
            location.href = '/thank-you?programme=' + encodeURIComponent(programme);
            return;
          }
          if (res.body.errors) Object.keys(res.body.errors).forEach(function (k) { setError(form, k, res.body.errors[k]); });
          status.textContent = res.body.error || 'Please check the highlighted fields.';
          button.disabled = false; button.textContent = label;
        })
        .catch(function () {
          status.innerHTML = 'Sorry, we could not send your enquiry. Please try again, or <a href="https://wa.me/918368151145" data-contact="whatsapp">message us on WhatsApp</a>.';
          button.disabled = false; button.textContent = label;
        });
    });
  }

  // Thank-you page: fire one lead conversion per Lead ID (prevents duplicates on refresh).
  function thankYou() {
    if (location.pathname.replace(/\/$/, '') !== '/thank-you') return;
    var lead;
    try { lead = JSON.parse(sessionStorage.getItem('educat_lead') || 'null'); } catch (e) {}
    if (!lead) return;
    var ref = document.getElementById('lead-ref');
    if (ref && lead.id) ref.textContent = 'Your reference number: ' + lead.id;
    var key = 'educat_conv_' + (lead.id || 'x');
    if (lead.id && !localStorage.getItem(key)) {
      track('generate_lead', { programme: lead.programme, lead_id: lead.id });
      try { localStorage.setItem(key, '1'); } catch (e) {}
    }
  }

  // CTA, WhatsApp and phone click tracking.
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a');
    if (!a) return;
    var f = document.querySelector('.lead-form');
    var programme = f ? f.dataset.programme : '';
    if (a.dataset.contact === 'whatsapp') track('whatsapp_click', { programme: programme || '', location: a.dataset.cta || '' });
    else if (a.dataset.contact === 'phone') track('phone_click', { programme: programme || '' });
    else if (a.dataset.cta) track('cta_click', { programme: programme || '', cta: a.dataset.cta });
  });

  attribution();
  document.querySelectorAll('form.lead-form').forEach(init);
  thankYou();
})();
