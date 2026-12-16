import { Wordmark, Mark, Arrow } from "./marks";
import { StudioExperience, StartProject } from "./experience";
import { InboxDemo } from "./inbox-demo";
import { Clocks } from "./clocks";

const services = [
  [
    "Custom software",
    "We design and build the internal tools your team is missing, from a quoting desk to an operations dashboard.",
  ],
  [
    "Applied AI",
    "We turn emails and documents into structured drafts. Your team can check each suggestion against the source.",
  ],
  [
    "Data & automation",
    "We connect your inbox, CRM and reporting tools so information moves once and failed transfers are easy to spot.",
  ],
];

function Work() {
  return (
    <section className="bia-work bia-shell" id="work" aria-labelledby="work-heading">
      <div className="bia-work-head">
        <div>
          <div className="bia-label">What we build</div>
          <h2 id="work-heading">
            Software for the
            <br /> <em>work in between.</em>
          </h2>
        </div>
        <div className="bia-services">
          {services.map(([name, description], i) => (
            <details key={name} name="capabilities" open={i === 0}>
              <summary>
                <span className="bia-index">0{i + 1}</span>
                {name}
                <span aria-hidden="true" />
              </summary>
              <p>{description}</p>
            </details>
          ))}
        </div>
      </div>
      <InboxDemo />
    </section>
  );
}

function Studio() {
  return (
    <section className="bia-studio" id="studio" aria-labelledby="studio-heading">
      <div className="bia-shell">
        <div className="bia-label">The studio</div>
        <div className="bia-studio-layout">
          <div>
            <h2 id="studio-heading">
              Two by blood.
              <br />
              <em>Three by choice.</em>
            </h2>
            <p>
              Two of us grew up together. The third is a close friend. We started Brothers in Arms to build
              the kind of software we’d want to use at work.
            </p>
            <p>
              Bring us the spreadsheet, the inbox, the step everyone dreads on Friday. The engineers you
              meet on the first call are the ones who build with you.
            </p>
          </div>
          <div className="bia-signature">
            <Mark />
          </div>
        </div>
        <Clocks />
      </div>
    </section>
  );
}

function Contact() {
  return (
    <footer id="contact" className="bia-footer bia-shell">
      <div className="bia-label">Get in touch</div>
      <div className="bia-contact">
        <h2>
          What still gets
          <br />
          <em>done by hand?</em>
        </h2>
        <div>
          <p>Tell us about one task that takes too long. We’ll start there.</p>
          <StartProject />
          <a
            className="bia-address"
            href="mailto:contato@v1torres.dev?subject=Brothers%20in%20Arms%20%E2%80%94%20Project%20enquiry"
          >
            contato@v1torres.dev
          </a>
        </div>
      </div>
      <div className="bia-end">
        <Wordmark />
        <span>Independent Software &amp; AI Engineering Studio</span>
        <a href="#top">
          Back to top <Arrow angle={-90} />
        </a>
      </div>
    </footer>
  );
}

export default function BrothersInArms() {
  return (
    <StudioExperience footer={<Contact />}>
      <Work />
      <Studio />
    </StudioExperience>
  );
}
