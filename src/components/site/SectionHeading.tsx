export function SectionHeading({ title, intro, id }: { title: string; intro?: string; id?: string }) {
  return (
    <div className="max-w-[44rem]">
      <h2 id={id} className="text-section text-navy">
        {title}
      </h2>
      {intro ? <p className="mt-4 text-lg text-slate">{intro}</p> : null}
    </div>
  );
}
