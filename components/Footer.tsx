import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="row foot">
      <div className="wrap">
        <span className="label">© {site.name}</span>
        {site.draft && <span className="label">Draft · no pictures yet</span>}
      </div>
    </footer>
  );
}
