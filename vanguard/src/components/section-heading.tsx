type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
};

export function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="space-y-3">
      {eyebrow ? (
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{eyebrow}</p>
      ) : null}
      <h2 className="font-serif text-3xl text-foreground md:text-4xl">{title}</h2>
      {description ? <p className="text-muted-foreground">{description}</p> : null}
    </div>
  );
}
