import { site } from "@/content/site";
import { Rich } from "@/components/Rich";
import { ContactForm } from "@/components/ContactForm";

// "Get in touch": the dark panel with the contact lines and the CV, beside the form.
export function ContactPanel() {
  const { contact } = site;
  return (
    <div className="contact bubble">
      <div className="panel-dark">
        <h2 className="small">Get in touch</h2>
        <p>{contact.text}</p>
        <div className="contact-lines">
          <span><Rich text={contact.phone} /></span>
          <span><Rich text={contact.email} /></span>
          {contact.links.length > 0 ? (
            contact.links.map((l) => (
              <a key={l.url} href={l.url}>{l.label}</a>
            ))
          ) : (
            <span><Rich text={contact.linksPlaceholder} /></span>
          )}
        </div>
        <div className="cv-line">
          <span>Click here to see my CV:</span>
          {contact.cvUrl ? (
            <a className="pdf" href={contact.cvUrl} aria-label="Open CV (PDF)">PDF</a>
          ) : (
            <span className="pdf" aria-label="CV not added yet">PDF</span>
          )}
        </div>
      </div>
      <ContactForm />
    </div>
  );
}
