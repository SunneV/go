// Only the checked-in anchor sets the destination. Never propagate URL input.
function openDestination() {
  const target = document.getElementById('target')
  try {
    const {event} = target.dataset
    if (location.origin !== 'https://sunnev.github.io' || !event) return
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl || navigator.webdriver) return

    // A separate event per short link keeps the studio's page-view counter intact.
    const params = new URLSearchParams({
      e: 'true',
      ns: 'true', // Count another deliberate open in the same session.
      rnd: String(Math.random()),
      p: event,
      t: target.textContent.trim()
    })
    if (event.startsWith('yt-')) {
      const campaign = event.startsWith('yt-starfield-') ? 'starfield-command' : 'eteru-vfx'
      params.set('q', 'utm_campaign='+campaign+'&utm_source=youtube')
    }
    fetch('https://sunnev.goatcounter.com/count?' + params, {
      method: 'GET', keepalive: true, mode: 'no-cors', redirect: 'error',
      cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer'
    }).catch(() => {})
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
