import type { SectionHeading } from "@/sanity/types";

export function SectionHead({ heading, id, as: Tag = "h2" }: { heading: SectionHeading; id?: string; as?: "h1" | "h2" }) {
  return (
    <div className="sec-h rv">
      <p className="mono">{heading.label}</p>
      <Tag className="h2" id={id}>
        {heading.title}
      </Tag>
    </div>
  );
}
