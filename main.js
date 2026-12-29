(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const tinh = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add(tinh ? 'tinh' : 'js');

const kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const doan = (v, a, b) => kep((v - a) / (b - a));
const em = t => t * t * (3 - 2 * t);

/* ---- Bình phong gấp: các tấm nối bản lề với nhau ---- */
const bp = $('.binhphong');
let tam = [], soTam = 0;
function dungBinhPhong() {
  const n = +getComputedStyle(bp).getPropertyValue('--n') || 6;
  if (n === soTam) return;
  soTam = n; tam = []; bp.innerHTML = '';
  let cha = document.createElement('div'); cha.className = 'canh1'; bp.append(cha);
  for (let i = 0; i < n; i++) {
    const t = document.createElement('div'), mat = document.createElement('i');
    t.className = 'to-gap'; mat.style.setProperty('--i', i);
    t.append(mat); cha.append(t); tam.push(t); cha = t;
  }
}
function gapBinhPhong(goc) {           // goc: 0 = mở phẳng, 90 = gấp kín
  const rad = goc * Math.PI / 180, w = bp.clientWidth / soTam;
  tam.forEach((t, i) => {
    const dau = i % 2 ? 1 : -1;
    t.style.transform = i === 0
      ? `translateX(${(bp.clientWidth - bp.clientWidth * Math.cos(rad)) / 2}px) rotateY(${goc}deg)`
      : `rotateY(${dau * -2 * goc}deg)`;
    t.firstChild.style.setProperty('--toi', (i % 2 ? .1 : .5) * Math.sin(rad));
  });
}

/* ---- Đi qua cổng rạp ---- */
const ngo = $('.ngo'), rap = $('.rap'), codau = $('.codau'), trong = $('.trong'),
      h1 = $('.ngo h1'), moi = $('.moi'), vaonha = $('.vaonha');
let vw, vh, g = {}, troi = [];
const top = el => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };

function do_() {
  vw = root.clientWidth; vh = $('.ngo .ghim').clientHeight;
  const W = rap.offsetWidth, s = W / 2048, x = rap.offsetLeft, y = rap.offsetTop;
  const f = Math.max(.82 * vh / RONG, vw / 1300);    // cỡ rạp lúc dừng: khe rèm vừa khổ một tấm ảnh dọc
  g = { s, x, y, ox: 1200 * s, f,
        ax0: x + GIUA * s, ay0: y + DINH * s, ax1: vw / 2, ay1: vh * .12 };   // đỉnh khe rèm, lúc đầu và lúc dừng
  // bề ngang ảnh bên trong: lúc còn đứng ngoài rèm (iw1) và lúc rèm đã mở hết (iw2)
  g.iw1 = Math.max(Math.min(RONG, vw / f) * 1.05 * f, vh * 1.05 / 1.5) / DOC;
  g.iw2 = Math.max(vw * 1.04, vh * 1.59, g.iw1 * 1.03);
  trong.style.width = g.iw2 + 'px';
  troi = $$('[data-s]').map(el => ({ el, s: +el.dataset.s, c: top(el) + el.offsetHeight / 2 }));
  dungBinhPhong();
}

// khe rèm, đo trên ảnh gốc 2048 x 1365: tim khe, đỉnh khe, bề rộng, đường viền (x tính từ tim khe)
const GIUA = 1180, DINH = 563, RONG = 548;
const CUA = [[-7,553],[13,603],[43,648],[83,703],[123,748],[163,797],[203,832],[243,861],[262,874],[270,1062],[276,2600],
             [-276,2600],[-275,874],[-257,861],[-217,832],[-177,797],[-137,748],[-97,703],[-57,648],[-27,603]];
const DOC = 1365 / 3072;      // phần ảnh dọc chụp thật chiếm bao nhiêu bề ngang tấm ảnh ngang
function veNgo(y) {
  const p = kep(y / Math.max(1, ngo.offsetHeight - vh));
  // 1. tiến lại gần rồi dừng một nhịp trước khe rèm
  const q = doan(p, 0, .38), F0 = g.s * Math.pow(g.f / g.s, 1 - Math.pow(1 - q, 1.5)), t = (F0 - g.s) / (g.f - g.s);
  // 2. rèm mở tung sang hai bên cho tới khi ảnh bên trong phủ kín màn hình
  const mo2 = doan(p, .4, .68), e = Math.pow(14, mo2 * mo2 * .6 + mo2 * .4), xong = mo2 >= 1, F = F0 * (1 + .16 * mo2);
  const ax = g.ax0 + (g.ax1 - g.ax0) * t, ay = g.ay0 + (g.ay1 - g.ay0) * t;
  rap.style.transform = `translate(${ax - GIUA * F - g.x}px,${ay - DINH * F - g.y}px) scale(${F / g.s})`;
  rap.style.visibility = xong ? 'hidden' : '';

  // ảnh bên trong
  const u = em(mo2), ha = em(doan(p, .6, 1));
  const w1 = Math.max((RONG * 1.2 / DOC + (g.iw1 / g.f - RONG * 1.2 / DOC) * t) * F0, Math.min(vw, RONG * F0) * 1.04 / DOC);
  const iw = w1 + (g.iw2 - w1) * u, ih = iw / 1.5;
  const x1 = ax - .518 * w1, x2 = Math.min(0, Math.max(vw - g.iw2, vw / 2 - .518 * g.iw2));
  const tx = x1 + (x2 - x1) * u;
  const y1 = ay - Math.max(0, ay + w1 / 1.5 - vh) * .3 * t, y2 = -(g.iw2 / 1.5 - vh) * (.3 + .6 * ha);
  const dinh = Math.max(0, ay + (850 - DINH) * F * (1 - e));      // đỉnh khe đang mở: mép trên của ảnh không được thấp hơn chỗ này
  const ty = Math.min(y1 + (y2 - y1) * u, dinh), m = iw / g.iw2;
  trong.style.transform = `translate(${tx}px,${ty}px) scale(${m})`;
  trong.style.zIndex = mo2 > 0 ? 1 : '';
  const px = v => (v / m).toFixed(1) + 'px';
  if (xong) trong.style.clipPath = '';
  else if (mo2 > 0) {
    const cy = ay + (850 - DINH) * F;
    trong.style.clipPath = 'polygon(' + CUA.map(([a, b]) => `${px(ax + a * F * e - tx)} ${px(cy + (b - 850) * F * e - ty)}`).join(',') + ')';
  } else {
    // không để phần bên trong lòi ra ngoài thân rạp
    const bx = a => ax + (a - GIUA) * F, by = b => ay + (b - DINH) * F, k0 = v => px(Math.max(0, v));
    trong.style.clipPath = `inset(${k0(by(320) - ty)} ${k0(tx + iw - bx(1880))} 0 ${k0(bx(540) - tx)})`;
  }

  // cô dâu ở gần nhất: lướt qua trước tiên
  const c = doan(p, 0, .19), kc = 1 + .9 * Math.pow(c, 1.5);
  codau.style.transform = `translate(${g.ox * (1 - kc) - vw * .16 * c * c}px,${1000 * g.s * (1 - kc) - vh * .05 + vh * 1.25 * Math.pow(c, 1.9)}px) scale(${kc})`;
  codau.style.visibility = c >= 1 ? 'hidden' : '';

  h1.style.transform = `translateY(${-vh * .5 * doan(p, 0, .4)}px) scale(${1 + .25 * doan(p, 0, .4)})`;
  h1.style.visibility = p > .45 ? 'hidden' : '';
  const mo = 1 - doan(p, .015, .08);
  moi.style.opacity = mo; moi.style.visibility = mo ? '' : 'hidden';
  const vn = em(doan(p, .72, .84));
  vaonha.style.transform = `translateY(${(1 - vn) * 101}%)`; vaonha.style.visibility = vn ? 'visible' : 'hidden';
}

/* ---- Sân khấu ---- */
const sk = $('.sankhau'), canh = $('.canh'), n1 = $('.n1'), n2 = $('.n2');
function veSanKhau(y) {
  const a = top(sk), p = kep((y - a + vh) / sk.offsetHeight);
  if (p <= 0 || p >= 1 && y > a + sk.offsetHeight) return;
  const v = 1 - Math.pow(1 - doan(p, .1, .9), 2);
  if (vw > 760) {
    canh.style.transform = `scale(${1.45 - .4 * v})`;
    n1.style.transform = `translateX(${(1 - v) * 30}vw)`; n2.style.transform = `translateX(${(1 - v) * -30}vw)`;
  } else {
    canh.style.transform = `translateY(${(1 - v) * 12}vh) scale(${1.25 - .25 * v})`;
    n1.style.transform = `translateY(${(1 - v) * 38}vh)`; n2.style.transform = `translateY(${(1 - v) * -30}vh)`;
  }
}

/* ---- Vòng vẽ ---- */
const gap = $('.gap'), goinhanh = $('.goinhanh'), hoi = $('.hoi');
let ym = scrollY, truoc = 0, dangChay = false;
function ve(tg) {
  const dt = Math.min(.04, (tg - truoc) / 1000 || .016); truoc = tg;
  ym += (scrollY - ym) * (1 - Math.exp(-dt * 11));
  if (Math.abs(scrollY - ym) < .3) ym = scrollY;
  veNgo(ym);
  for (const t of troi) {
    const lech = t.c - ym - vh / 2;
    if (Math.abs(lech) < vh * 1.6) t.el.style.transform = `translate3d(0,${(lech * -t.s * (vw > 760 ? 1 : .45)).toFixed(1)}px,0)`;
  }
  const pg = kep((ym - top(gap)) / Math.max(1, gap.offsetHeight - vh));
  gapBinhPhong(80 * (1 - em(doan(pg, .02, .72))));
  veSanKhau(ym);
  nutGoi();
  if (ym !== scrollY) requestAnimationFrame(ve); else dangChay = false;
}
function nutGoi() { goinhanh.classList.toggle('hien', scrollY > ngo.offsetHeight - vh * .5 && scrollY < top(hoi) - vh * .95); }
function chay() { if (!dangChay) { dangChay = true; truoc = performance.now(); requestAnimationFrame(ve); } }

do_();
if (tinh) { veNgo(0); gapBinhPhong(0); addEventListener('scroll', nutGoi, { passive: true }); }
else { addEventListener('scroll', chay, { passive: true }); chay(); }
addEventListener('resize', () => { do_(); tinh ? (veNgo(0), gapBinhPhong(0)) : chay(); });
addEventListener('load', () => { do_(); tinh ? (veNgo(0), gapBinhPhong(0)) : chay(); });
document.fonts?.ready.then(() => { do_(); if (!tinh) chay(); });

/* ---- Lời nhắn Zalo ---- */
const f = $('#nhan'), bao = $('.bao');
f.addEventListener('submit', async e => {
  e.preventDefault();
  const d = new FormData(f), ngay = d.get('ngay') ? d.get('ngay').split('-').reverse().join('.') : 'chưa chốt';
  const loi = `Chào Phúc Long, nhà mình ở ${d.get('noi')}, ngày tổ chức ${ngay}, nhờ Phúc Long làm ${d.get('viec')}. Tư vấn giúp mình nhé.`;
  // chép trước, mở Zalo sau: nếu mở trước thì trang mất focus và lệnh chép bị từ chối
  const dangChep = navigator.clipboard ? navigator.clipboard.writeText(loi).then(() => true, () => false) : Promise.resolve(false);
  const cua = window.open('https://zalo.me/0383442266', '_blank');
  const chep = await dangChep;
  bao.textContent = (chep ? 'Đã chép lời nhắn. Dán vào khung chat Zalo rồi gửi: ' : 'Trình duyệt không cho chép tự động. Bạn chép giúp câu này gửi vào Zalo 0383 44 22 66: ') + loi;
  if (cua) cua.opener = null;
});
})();
