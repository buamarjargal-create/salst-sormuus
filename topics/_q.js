'use strict';
// Асуулт бичих товч туслахууд. M: эхний сонголт нь ЗӨВ хариулт (байрыг нь _build.js сольдог).
const M = (n, q, o, e, m, d, x) => Object.assign({ t: 'mcq', l: 2, n, q, o, c: 0, e, m, d }, x || {});
const T = (n, q, c, e, m, d, x) => Object.assign({ t: 'tf', l: 2, n, q: '«' + q + '» Үнэн үү, худал уу?', c, e, m, d }, x || {});
const O = (n, q, i, e, m, d) => ({ t: 'order', l: 2, n, q, i, e, m, d });
const P = (n, q, p, e, m, d) => ({ t: 'match', l: 2, n, q, p, e, m, d });
const W = (n, q, k, e, m, d) => ({ t: 'short', l: 3, n, q, k, e: 'Загвар хариулт: ' + e, m, d });
const A = (a, x) => Object.assign({}, x, { a });
// def.s1: [[сэдвийн бүлэг 1..4, асуулт] x6]; s3, s4, bank: бүлэг 1..4-өөр дарааллаараа 4, 4, 4
const topic = d => require('./_build').build(Object.assign({}, d, { s1: d.s1.map(([a, x]) => A(a, x)), s2: d.s2.map(x => A(1, x)), bank: d.bank.map((x, i) => A(i + 1, x)) }));
module.exports = { M, T, O, P, W, topic };
