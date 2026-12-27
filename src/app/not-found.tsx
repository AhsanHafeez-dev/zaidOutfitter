import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-20 text-center">
      <p className="eyebrow text-muted">404</p>
      <h1 className="heading-hero mt-2">Page not found</h1>
      <p className="mt-3 text-[14px] text-muted">The page or product you were looking for is not available.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="btn-primary">Go home</Link>
        <Link href="/collections/all" className="btn-secondary">Shop all shoes</Link>
      </div>
    </div>
  );
}
