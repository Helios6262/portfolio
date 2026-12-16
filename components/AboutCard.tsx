import { site } from "@/content/site";
import { Rich } from "@/components/Rich";
import { Photo } from "@/components/Photo";
import { Languages } from "@/components/Languages";

// Who I am: a short story and the languages. With no portrait yet, the languages stand beside the story
// (on a computer); once a picture is set it takes that side and the languages go under the text.
export function AboutCard({ title = "About me" }: { title?: string | null }) {
  const { about } = site;
  return (
    <div className={`about-card bubble${about.image ? "" : " solo"}`}>
      <div className="about-text">
        <div className="about-story">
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
        </div>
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
