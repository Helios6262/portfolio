import { site } from "@/content/site";
import { Rich } from "@/components/Rich";
import { Photo } from "@/components/Photo";
import { Languages } from "@/components/Languages";

// Who I am: a short story, then the languages. The photo column shows once a picture is set.
export function AboutCard({ title = "About me" }: { title?: string | null }) {
  const { about } = site;
  return (
    <div className={`about-card bubble${about.image ? "" : " solo"}`}>
      <div className="about-text">
        {title ? (
          <>
            <h2>{title}</h2>
            <p className="sub">{about.subtitle}</p>
          </>
        ) : (
          <h2 className="mid">{about.subtitle}</h2>
        )}
        {about.paragraphs.map((t, i) => (
          <p key={i}>
            <Rich text={t} />
          </p>
        ))}
        <Languages items={about.languages} />
      </div>
      {about.image && (
        <div className="about-photo">
          <Photo src={about.image} hint={about.imageHint} alt="" />
        </div>
      )}
    </div>
  );
}
