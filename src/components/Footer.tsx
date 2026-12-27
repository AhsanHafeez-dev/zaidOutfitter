import Link from "next/link";

const COLUMNS = [
  { title: "Shopping Guide", links: [["How To Buy","/how-to-buy"],["Size Guide","/size-guide"],["Track Order","/track"],["Log In / Sign Up","/admin/login"]] },
  { title: "Customer Care", links: [["Exchange & Returns","/exchange-returns"],["Shipping & Deliveries","/shipping"],["Payment Help","/payment-help"],["Contact Us","/contact"]] },
  { title: "About Soledrop", links: [["About Us","/about"],["All Products","/products"],["Search","/search"],["Cart","/cart"]] },
];

export function Footer() {
  return (
    <footer className="mt-12 lg:mt-16 border-t border-line bg-white">
      <div className="container-page py-10 grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-12">
        <div>
          <img src="/images/brand/pic.jpeg" alt="Soledrop logo" className="h-10 w-auto" />
          <h2 className="eyebrow mt-5">Join Soledrop</h2>
          <p className="mt-2 text-[13px] text-muted">New drops and seasonal edits, straight to your inbox.</p>
          <div className="mt-4 flex items-center gap-3">
            <a href="https://www.instagram.com/soledrop.site?dmpr=MTY0d3B5emQ4MmsyYw==" target="_blank" rel="noreferrer" aria-label="Instagram" className="h-9 w-9 inline-flex items-center justify-center text-muted hover:text-ink transition-colors">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" /></svg>
            </a>
            <a href="https://www.facebook.com/share/p/1AER5tJmy9/" target="_blank" rel="noreferrer" aria-label="Facebook" className="h-9 w-9 inline-flex items-center justify-center text-muted hover:text-ink transition-colors">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.92 3.78-3.92 1.1 0 2.24.2 2.24.2v2.47H15.2c-1.24 0-1.63.78-1.63 1.58v1.88h2.78l-.44 2.91h-2.34V20A10 10 0 0 0 22 12.06Z" /></svg>
            </a>
            <a href="https://x.com/soledropsite" target="_blank" rel="noreferrer" aria-label="X" className="h-9 w-9 inline-flex items-center justify-center text-muted hover:text-ink transition-colors">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            </a>
          </div>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="eyebrow">{col.title}</h3>
            <ul className="mt-2 space-y-2.5">
              {col.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="text-[13px] text-muted hover:text-ink hover:underline">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="container-page py-6 flex flex-col md:flex-row gap-4 md:items-center justify-between text-[12px] text-muted">
          <p> {new Date().getFullYear()} Soledrop. All rights reserved.</p>
          <p>Care: <a className="underline hover:text-ink" href="tel:+923170002289">+92 317 0002289</a>  <a className="underline hover:text-ink" href="mailto:Soledrop.site@gmail.com">Soledrop.site@gmail.com</a> DHA  Karachi, Pakistan</p>
        </div>
      </div>
    </footer>
  );
}
