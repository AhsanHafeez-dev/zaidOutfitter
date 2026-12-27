import fs from 'node:fs';
const files = ['src/app/cart/page.tsx','src/app/checkout/CheckoutClient.tsx','src/app/layout.tsx','src/app/search/page.tsx','src/app/track/page.tsx','src/components/CartDrawer.tsx','src/components/Footer.tsx','src/components/SearchOverlay.tsx'];
for (const f of files) {
  const b = fs.readFileSync(f);
  let s = b.toString('latin1');
  s = s.replace(/\u00e2\u20ac\u201d|\u00e2\u20ac\u201c/g, '-');
  s = s.replace(/\u00e2\u20ac\u2122/g, "'");
  s = s.replace(/\u00e2\u20ac\u0153|\u00e2\u20ac\u009d/g, '"');
  s = s.replace(/\u00c2\u00a0/g, ' ');
  s = s.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, (ch) => {
    if (ch === '\u00D7' || ch === '\u00d7') return 'x';
    return '';
  });
  fs.writeFileSync(f, s, 'utf8');
  console.log('fixed', f);
}
