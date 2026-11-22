import Link from "next/link";

export default function NotFound() {
  return (
    <main className="row page">
      <div className="wrap">
        <div className="col-head">
          <h1 className="page-title">Page not found</h1>
          <p>This page does not exist.</p>
          <Link className="btn" href="/">Back to the front page</Link>
        </div>
      </div>
    </main>
  );
}
