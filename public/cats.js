/* Сурагч бүрийн өөрийн муур: нэр + ангиас үргэлж ижил муур зурагдана (эх зураг, өөрсдийн бүтээл). */
(function () {
  var COAT = [['#f2a65a', '#d9822f', '#fff3e2'], ['#fbf7f2', '#e3d9cf', '#ffffff'], ['#8d8fa3', '#686a80', '#eef0f6'], ['#4a4458', '#2f2a3c', '#f4f0fa'], ['#f6dcb8', '#dfb681', '#fffaf0'], ['#a9714b', '#7f4f30', '#fbeadb'], ['#c9b6a6', '#9f8774', '#fbf5ef'], ['#b7c4d6', '#8b9cb5', '#f7faff'], ['#e9c7b5', '#c48f76', '#fff6f1'], ['#6d5a4e', '#4b3c33', '#f3e7dc']];
  var EYE = ['#6fbf73', '#e0a526', '#58a6dc', '#a77fd6', '#c9793b', '#3fb3a5'], BG = ['#ffd9e6', '#dccffa', '#ffeeb0', '#c9efdb', '#ffd9c2', '#cfe5fb', '#f7cfe9', '#e3f0c4'], ACC = ['#f08fb5', '#9d85dc', '#f0b93a', '#62b58f', '#ee8f5b', '#5d9fdb'];
  var PAT = 7, WEAR = 11, MOUTH = 3, EYES = 3, cache = {};
  function h32(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return (h ^ h >>> 16) >>> 0; }
  function traits(name) {
    var k = String(name || '').toLowerCase().replace(/ё/g, 'е').replace(/[\s·]+/g, ''), n = 0, r = function (m) { return h32(k + '#' + n++) % m; };
    return { coat: r(COAT.length), pat: r(PAT), eye: r(EYE.length), odd: r(12) === 0, bg: r(BG.length), wear: r(WEAR), acc: r(ACC.length), mouth: r(MOUTH), eyes: r(EYES) };
  }
  function svg(name) {
    var t = traits(name), c = COAT[t.coat], A = ACC[t.acc], e1 = EYE[t.eye], e2 = t.odd ? EYE[(t.eye + 2) % EYE.length] : e1, line = '#3d3149', o = '';
    var HEAD = 'M16 58C16 36 31 27 50 27S84 36 84 58 69 88 50 88 16 80 16 58Z';
    o += '<defs><clipPath id="h"><path d="' + HEAD + '"/></clipPath></defs><rect width="100" height="100" fill="' + BG[t.bg] + '"/><ellipse cx="50" cy="106" rx="31" ry="20" fill="' + c[0] + '"/>';
    var ear = t.pat === 4 || t.pat === 6 ? c[1] : c[0], ear2 = t.pat === 3 ? c[1] : ear;
    o += '<path d="M19 49Q15 21 21 14Q34 20 44 32Z" fill="' + ear + '"/><path d="M81 49Q85 21 79 14Q66 20 56 32Z" fill="' + ear2 + '"/><path d="M24 40Q22 26 25 22Q33 27 37 33Z" fill="#f7b3c2"/><path d="M76 40Q78 26 75 22Q67 27 63 33Z" fill="#f7b3c2"/>';
    o += '<path d="' + HEAD + '" fill="' + c[0] + '"/><g clip-path="url(#h)">';
    if (t.pat === 1) o += '<path d="M50 24V43M41 25L43 39M59 25L57 39M12 56L27 59M12 66L26 66M88 56L73 59M88 66L74 66" stroke="' + c[1] + '" stroke-width="5" stroke-linecap="round" fill="none"/>';
    if (t.pat === 2) o += '<path d="M50 30Q56 52 78 70L76 94H24L22 70Q44 52 50 30Z" fill="' + c[2] + '"/>';
    if (t.pat === 3) o += '<ellipse cx="74" cy="42" rx="23" ry="21" fill="' + c[1] + '"/><ellipse cx="20" cy="76" rx="13" ry="12" fill="#f2a65a"/>';
    if (t.pat === 4) o += '<ellipse cx="50" cy="71" rx="26" ry="24" fill="' + c[1] + '" opacity=".75"/>';
    if (t.pat === 5) o += '<rect x="50" y="20" width="40" height="75" fill="' + c[1] + '"/>';
    if (t.pat === 6) o += '<path d="M14 24H86V47Q68 38 50 48Q32 38 14 47Z" fill="' + c[1] + '"/>';
    o += '</g>';
    o += '<ellipse cx="42" cy="72" rx="11" ry="9" fill="' + c[2] + '"/><ellipse cx="58" cy="72" rx="11" ry="9" fill="' + c[2] + '"/>';
    o += '<ellipse cx="25" cy="69" rx="6" ry="4" fill="#f58fab" opacity=".55"/><ellipse cx="75" cy="69" rx="6" ry="4" fill="#f58fab" opacity=".55"/>';
    var eye = function (x, col) {
      if (t.eyes === 2 && x > 50) return '<circle cx="' + x + '" cy="57" r="10" fill="#fff" opacity=".22"/><path d="M' + (x - 8) + ' 58Q' + x + ' 49 ' + (x + 8) + ' 58" fill="none" stroke="' + line + '" stroke-width="3.6" stroke-linecap="round"/>';
      return '<circle cx="' + x + '" cy="57" r="10.6" fill="#fff"/><circle cx="' + x + '" cy="57" r="9" fill="' + col + '"/><ellipse cx="' + x + '" cy="57" rx="' + (t.eyes === 1 ? 3.4 : 6) + '" ry="7.6" fill="#2b2136"/><circle cx="' + (x + 3) + '" cy="53" r="2.8" fill="#fff"/><circle cx="' + (x - 3) + '" cy="61" r="1.4" fill="#fff"/>';
    };
    o += eye(33, e1) + eye(67, e2);
    o += '<path d="M46 66.5Q50 65 54 66.5Q53 71 50 71.5Q47 71 46 66.5Z" fill="#ee7f98"/>';
    if (t.mouth === 2) o += '<path d="M44 74Q50 78 56 74Q55 84 50 84T44 74Z" fill="#8d3a52"/><ellipse cx="50" cy="81" rx="3.4" ry="2.4" fill="#f58fab"/>';
    else o += '<path d="M50 71V74Q46 79 41 75M50 74Q54 79 59 75" fill="none" stroke="' + line + '" stroke-width="2.2" stroke-linecap="round"/>' + (t.mouth === 1 ? '<path d="M47 77.3Q47 84 50.3 84T53.3 77.3Z" fill="#f58fab"/>' : '');
    o += '<path d="M29 73L13 70M29 77L14 79M71 73L87 70M71 77L86 79" stroke="' + line + '" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>';
    var w = t.wear;
    if (w === 1) o += '<g fill="' + A + '"><path d="M50 93L35 85V101ZM50 93L65 85V101Z"/><circle cx="50" cy="93" r="4.4" fill="#fff"/></g>';
    if (w === 2) o += '<g fill="#fff" fill-opacity=".25" stroke="' + line + '" stroke-width="2.6"><circle cx="33" cy="57" r="13.5"/><circle cx="67" cy="57" r="13.5"/><path d="M46.500 55Q50 52 53.500 55" fill="none"/></g>';
    if (w === 3) o += '<g fill="' + A + '"><circle cx="73" cy="23" r="4.600"/><circle cx="81" cy="29" r="4.600"/><circle cx="78" cy="38" r="4.600"/><circle cx="68" cy="38" r="4.600"/><circle cx="65" cy="29" r="4.600"/></g><circle cx="73" cy="31" r="4.400" fill="#fff3b0"/>';
    if (w === 4) o += '<path d="M21 86Q50 99 79 86L81 95Q50 109 19 95Z" fill="' + A + '"/><path d="M62 94L72 92L75 104H65Z" fill="' + A + '" stroke="#fff" stroke-width="1.200"/>';
    if (w === 5) o += '<path d="M50 29Q47 17 55 9" fill="none" stroke="#5aa469" stroke-width="3" stroke-linecap="round"/><path d="M54 12Q66 3 72 12Q64 20 54 12Z" fill="#7cc98a"/><path d="M50 18Q39 10 34 18Q41 25 50 18Z" fill="#93d79f"/>';
    if (w === 6) o += '<path d="M15 54Q15 14 50 14T85 54" fill="none" stroke="' + A + '" stroke-width="5"/><rect x="8" y="48" width="13" height="21" rx="6" fill="' + A + '"/><rect x="79" y="48" width="13" height="21" rx="6" fill="' + A + '"/>';
    if (w === 7) o += '<path d="M50 9L86 21L50 33L14 21Z" fill="#4a3a5c"/><path d="M33 27V35Q50 42 67 35V27L50 33Z" fill="#5f4c75"/><path d="M84 21V36" stroke="' + A + '" stroke-width="2.400"/><circle cx="84" cy="38" r="3.600" fill="' + A + '"/>';
    if (w === 8) o += '<path d="M28 24L31 30L38 31L33 36L34 43L28 39L22 43L23 36L18 31L25 30Z" fill="' + A + '" stroke="#fff" stroke-width="1.600"/>';
    if (w === 9) o += '<path d="M24 88Q50 101 76 88" fill="none" stroke="' + A + '" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="96" r="5" fill="#f6cf4e" stroke="#c99a1e" stroke-width="1.200"/>';
    if (w === 10) o += '<path d="M24 31Q26 9 50 9T76 31Q50 22 24 31Z" fill="' + A + '"/><path d="M21 34Q50 20 79 34L77 27Q50 15 23 27Z" fill="#fff"/><circle cx="50" cy="8" r="5" fill="#fff"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">' + o + '</svg>';
  }
  window.catSrc = function (name) { return cache[name] || (cache[name] = 'data:image/svg+xml,' + encodeURIComponent(svg(name)).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')); };
  window.catImg = function (name, sz, cls) { sz = sz || 26; return '<img class="catav ' + (cls || '') + '" src="' + window.catSrc(name) + '" width="' + sz + '" height="' + sz + '" alt="">'; };
  window.catTraits = traits;
})();
