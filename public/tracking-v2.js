// Google tag: GA4 (G-9W2211MQZZ, property 524509822) + Google Ads (AW-17794655169).
// Events: click_to_call on any tel: link, generate_lead when the quote form is accepted.
// v2 (12/4/2026): v1 as live, plus click_to_text on the TEXT US link (kit 06-tracking.md section 3, 05-website.md change 10).
// The website call number line of the kit's tracker waits on its conversion label and ships later as its own file (/tracking-v3.js).
(function () {
  var GA = 'G-9W2211MQZZ', ADS = 'AW-17794655169';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA);
  gtag('config', ADS);
  var s = document.createElement('script');
  s.async = true;
  // Load by the Ads ID: on 2026-12-02 gtag/js?id=G-9W2211MQZZ returned 404 (the GA4 stream's tag
  // isn't being served yet); the GA4 config below starts reporting once it is.
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS;
  document.head.appendChild(s);

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="tel:"]');
    if (!a) return;
    gtag('event', 'click_to_call', { link_url: a.getAttribute('href'), page_path: location.pathname });
  }, true);
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="sms:"]');
    if (a) gtag('event', 'click_to_text', { link_url: a.getAttribute('href'), page_path: location.pathname });
  }, true);
  window.addEventListener('lead:sent', function () {
    gtag('event', 'generate_lead', { form: 'quote', page_path: location.pathname });
  });
})();
