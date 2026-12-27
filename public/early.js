// Fetches the backdrop of the first screen while the rest of the site is still on its way. Same dates as src/season.ts.
(function () {
  if (location.hash.length > 1) return
  var year = +new Date(2027, 0, 1), now = Date.now(), day = 864e5, l = document.createElement('link')
  l.rel = 'preload'; l.as = 'image'; l.setAttribute('fetchpriority', 'high')
  l.href = './bg/' + (now > year - 8 * day && now < year + 3 * day ? 'eve' : 'shan') + '.webp'
  document.head.appendChild(l)
})()
