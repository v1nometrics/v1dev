import { profiles } from "@/config/site";

export function ContactLinks({ extended = false }: { extended?: boolean }) {
  const links = extended
    ? [...profiles, { label: "whatsapp", url: "https://wa.me/5581982290877" }]
    : profiles;
  return (
    <>
      {links.map(({ label, url }) => (
        <a
          key={label}
          href={url}
          target={url.startsWith("http") ? "_blank" : undefined}
          rel="noreferrer"
        >
          {label} <span aria-hidden="true">↗</span>
        </a>
      ))}
    </>
  );
}
