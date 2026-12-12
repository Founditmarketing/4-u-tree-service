// Google tag: GA4 through Google tag G-5Z1GTPBF4G (feeds streams G-9W2211MQZZ / property 524509822 and the old
// Flywheel stream in 515799084) + Google Ads (AW-17794655169).
// 12/11/2026: G-9W2211MQZZ is a destination, not a tag Google serves (gtag/js 404s, so GA recorded nothing since launch);
// G-5Z1GTPBF4G is the stream's Google tag ID (GA4 > Data streams > Configure tag settings) and serves 200.
// Events: click_to_call on any tel: link, generate_lead when the quote form is accepted.
// v2 (12/4/2026): v1 as live, plus click_to_text on the TEXT US link (kit 06-tracking.md section 3, 05-website.md change 10).
// 12/12/2026: website call conversion "Website call 60s+ (256-996-4740)" in Google Ads 421-398-4372 (AW-17789985927,
// label YxtLCNGhj8sdEIfJ9qJC): Google swaps 256-996-4740 for a forwarding number and counts calls of 60s or longer.
(function () {
  var GA = 'G-5Z1GTPBF4G', ADS = 'AW-17794655169', CALLS = 'AW-17789985927';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA);
  gtag('config', ADS);
  gtag('config', CALLS);
  gtag('config', CALLS + '/YxtLCNGhj8sdEIfJ9qJC', { phone_conversion_number: '256-996-4740' });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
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
