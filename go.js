// Only the checked-in anchor sets the destination. Never propagate URL input.
function openDestination() {
  const target = document.getElementById('target')
  try {
    const {event,source} = target.dataset
    if (location.origin !== 'https://sunnev.github.io' || !event) return
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl || navigator.webdriver) return

    const campaign = event.startsWith('yt-starfield-') ? 'starfield-command' : 'eteru-vfx'
    const from = source ? {x:'x',y:'youtube',t:'tiktok'}[source[0]] : event.startsWith('yt-') ? 'youtube' : ''
    // One event per short link keeps the studio's page-view counter intact. A link with a source
    // adds to the same total, to its own count and to the total of the source.
    for (const path of source ? [event, source, source[0]+'-all'] : [event]) {
      const params = new URLSearchParams({
        e: 'true',
        ns: 'true', // Count another deliberate open in the same session.
        rnd: String(Math.random()),
        p: path,
        t: target.textContent.trim()
      })
      if (from) params.set('q', 'utm_campaign='+campaign+'&utm_source='+from)
      // A no-cors request has to follow redirects. With any other setting the browser
      // refuses it before it is sent, and nothing is ever counted.
      fetch('https://sunnev.goatcounter.com/count?' + params, {
        method: 'GET', keepalive: true, mode: 'no-cors',
        cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer'
      }).catch(() => {})
    }
  } finally {
    // Navigation must work immediately, including when analytics is blocked.
    location.replace(target.href)
  }
}

if (document.prerendering) {
  document.addEventListener('prerenderingchange', openDestination, { once: true })
} else {
  openDestination()
}
