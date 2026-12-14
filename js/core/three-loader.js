/**
 * Bộ nạp thư viện Three.js r128 có cơ chế dự phòng 3 CDN.
 */
(function loadThreeWithFallback() {
  var cdns = [
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js',
    'https://unpkg.com/three@0.128.0/build/three.min.js'
  ];
  var idx = 0;

  function tryNext() {
    if (typeof window.THREE !== 'undefined') return;
    if (idx >= cdns.length) return;
    var s = document.createElement('script');
    s.src = cdns[idx++];
    s.async = false;
    s.onerror = tryNext;
    document.head.appendChild(s);
  }

  tryNext();
})();
