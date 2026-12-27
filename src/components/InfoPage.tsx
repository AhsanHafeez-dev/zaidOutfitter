import Link from "next/link";

export function InfoPage({ title, breadcrumb, children }: { title: string; breadcrumb: string; children: React.ReactNode }) {
  return (
    <div className="container-page py-6 max-w-[900px]">
      <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.08em] text-muted">
        <Link href="/">Home</Link><span className="mx-2">/</span><span className="text-ink">{breadcrumb}</span>
      </nav>
      <h1 className="heading-hero mt-3">{title}</h1>
      <div className="mt-6 space-y-6 text-[14px] leading-relaxed text-muted [&_h2]:text-[16px] [&_h2]:font-bold [&_h2]:uppercase [&_h2]:tracking-[0.04em] [&_h2]:text-ink [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mt-1 [&_a]:text-link [&_a]:text-ink">
        {children}
      </div>
    </div>
  );
}
