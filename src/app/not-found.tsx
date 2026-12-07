import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap flex min-h-[80vh] flex-col items-start justify-center gap-6">
      <p className="mono text-accent">404</p>
      <h1 className="h2">This page does not exist.</h1>
      <div className="cta-row">
        <Link className="btn btn-solid" href="/">
          Go home
        </Link>
        <Link className="btn btn-line" href="/projects">
          See projects
        </Link>
      </div>
    </main>
  );
}
