type Props = { label: string; statement: string; figures: { value: string; label: string }[] };

/** The navy card with a statement and three figures, used on Home and About. */
export function NavyCard({ label, statement, figures }: Props) {
  return (
    <div className="rounded-2xl bg-linear-135 from-navy to-blue-deep p-8 shadow-[0_20px_60px_rgba(3,4,94,0.25)]">
      <div className="mb-6 border-b border-white/10 pb-6">
        <p className="mb-1.5 text-[12px] font-semibold tracking-[0.5px] text-white/60">{label}</p>
        <p className="text-[20px] leading-[1.4] font-bold text-white">{statement}</p>
      </div>
      <dl className="grid grid-cols-3 gap-4">
        {figures.map((figure) => (
          <div key={figure.label} className="flex flex-col-reverse justify-end text-center">
            <dt className="mt-1 text-[12px] text-white/60">{figure.label}</dt>
            <dd className="text-[24px] leading-none font-extrabold text-aqua">{figure.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
