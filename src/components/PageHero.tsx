export function PageHero({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <section className="bg-brand-glow relative overflow-hidden text-white">
      <div className="relative mx-auto max-w-page px-5 pt-32 pb-12 sm:px-8 sm:pt-36 sm:pb-14">
        <h1 className="text-3xl leading-[1.1] font-extrabold tracking-tight text-balance sm:text-5xl">{title}</h1>
        {lead && <p className="measure mt-4 text-base leading-7 text-pretty text-on-dark-muted">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
