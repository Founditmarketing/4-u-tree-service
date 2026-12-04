// The two quote forms (home #quote and /contact) come from the bundle with no submit action.
// This listens for their submit, reads the fields, and posts them to /api/lead.
(function () {
  var PHONE = '256-996-4740'
  // v4: a visit's campaign and click ID ride along to the form. An ad lands on a service page with utm_*, gclid, gbraid,
  // wbraid or fbclid; GET A FREE ESTIMATE then opens /contact inside the app with no query and no referrer. The tagged
  // address is kept for this tab, and a send from an untagged page adds those same values to page_url.
  var TAGS = /^(utm_[a-z]+|gclid|gbraid|wbraid|fbclid)$/
  function tags(href) {
    var out = []
    try { new URL(href).searchParams.forEach(function (v, k) { if (v && TAGS.test(k)) out.push([k, v]) }) } catch (e) {}
    return out
  }
  function keepLanding() { try { if (tags(location.href).length) sessionStorage.setItem('lead_landing_url', location.href) } catch (e) {} }
  keepLanding()
  function pageUrl() {
    keepLanding()
    var landed = null
    try { landed = sessionStorage.getItem('lead_landing_url') } catch (e) {}
    if (!landed || tags(location.href).length) return location.href
    var u = new URL(location.href)
    tags(landed).forEach(function (kv) { u.searchParams.append(kv[0], kv[1]) })
    return u.href
  }
  function say(form, text, bad) {
    var p = form.querySelector('[data-lead-status]')
    if (!p) {
      p = document.createElement('p')
      p.setAttribute('data-lead-status', '')
      p.setAttribute('role', 'status')
      p.style.cssText = 'margin-top:12px;font-weight:700;font-size:16px;line-height:1.4'
      form.appendChild(p)
    }
    p.style.color = bad ? '#f87171' : '#ffffff'
    p.textContent = text
  }
  function val(el) { return el ? String(el.value || '').trim() : '' }
  // A US number is ten digits (a leading 1 allowed). The words sit under the phone box, where the fix is (10/4/2026).
  function phoneOk(v) { var d = String(v || '').replace(/\D/g, ''); return d.length === 10 || (d.length === 11 && d[0] === '1') }
  function phoneSay(input, text) {
    if (!input) return
    var p = input.parentNode && input.parentNode.querySelector('[data-lead-phone-error]')
    if (!text) { if (p) p.remove(); input.removeAttribute('aria-invalid'); return }
    if (!p) {
      p = document.createElement('p')
      p.setAttribute('data-lead-phone-error', '')
      p.setAttribute('role', 'alert')
      p.style.cssText = 'margin-top:6px;font-weight:700;font-size:16px;line-height:1.4;color:#f87171'
      input.insertAdjacentElement('afterend', p)
    }
    p.textContent = text
    input.setAttribute('aria-invalid', 'true')
  }

  document.addEventListener('submit', function (e) {
    var form = e.target
    if (!(form instanceof HTMLFormElement) || !form.querySelector('textarea')) return
    e.preventDefault()
    if (form.getAttribute('data-sending') === '1') return

    var texts = form.querySelectorAll('input[type="text"]:not([name="website"])')
    var addr = null
    for (var i = 0; i < texts.length; i++) if (/address|zip/i.test(texts[i].placeholder || '')) addr = texts[i]
    var sel = form.querySelector('select')
    var service = sel && sel.value ? ((sel.options[sel.selectedIndex] || {}).text || sel.value) : ''
    var fields = {
      name: val(texts[0] && texts[0] !== addr ? texts[0] : null),
      phone: val(form.querySelector('input[type="tel"]')),
      email: val(form.querySelector('input[type="email"]')),
      service: service,
      address: val(addr),
      message: val(form.querySelector('textarea')),
      website: val(form.querySelector('input[name="website"]')),
    }
    if (!fields.phone && !fields.email) { say(form, 'Add a phone number or email so we can reach you.', true); return }
    var tel = form.querySelector('input[type="tel"]')
    if (fields.phone && !phoneOk(fields.phone)) { phoneSay(tel, 'Check the phone number: ten digits, like ' + PHONE + '.'); tel.focus(); return }
    phoneSay(tel, null)

    var btn = form.querySelector('button')
    form.setAttribute('data-sending', '1')
    if (btn) btn.disabled = true
    say(form, 'Sending', false)
    // One id per send: Meta counts the browser Lead (eventID) and the server Lead (event_id) once.
    var eventId = 'lead-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10)
    fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: fields, page_url: pageUrl(), referrer: document.referrer || null, meta_event_id: eventId }),
    })
      .then(function (r) { return r.json().catch(function () { return { ok: false } }) })
      .catch(function () { return { ok: false } })
      .then(function (j) {
        form.removeAttribute('data-sending')
        if (btn) btn.disabled = false
        if (j && j.ok) { form.reset(); say(form, 'Got it. We will reach out soon.', false); try { window.dispatchEvent(new CustomEvent('lead:sent', { detail: { event_id: eventId } })) } catch (e) {} }
        else if (j && j.busy) say(form, 'Too many requests from here just now. Call us at ' + PHONE + '.', true)
        else say(form, 'That did not go through. Call us at ' + PHONE + '.', true)
      })
  })

  // A field people never see; a bot that fills it is dropped by the app.
  function trap() {
    var forms = document.querySelectorAll('form')
    for (var i = 0; i < forms.length; i++) {
      if (!forms[i].querySelector('textarea') || forms[i].querySelector('input[name="website"]')) continue
      var hp = document.createElement('input')
      hp.type = 'text'; hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off'
      hp.setAttribute('aria-hidden', 'true')
      hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0'
      forms[i].appendChild(hp)
    }
  }
  new MutationObserver(trap).observe(document.documentElement, { childList: true, subtree: true })
})()
