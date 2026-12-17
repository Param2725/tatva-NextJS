import Image from "next/image";
import clients from "@/content/clients.json";

function LogoSet({ isCopy = false }: { isCopy?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={isCopy}>
      {clients.map((client) => (
        <li
          key={client.name}
          className="flex shrink-0 items-center justify-center rounded-xl border-[1.5px] border-navy/10 bg-white px-6 py-4 shadow-[0_2px_8px_rgba(3,4,94,0.06)]"
        >
          <Image
            src={client.logo}
            alt={isCopy ? "" : client.name}
            width={200}
            height={100}
            draggable={false}
            className="h-[100px] w-[200px] object-contain select-none"
          />
        </li>
      ))}
    </ul>
  );
}

/** A slow, endless row of client logos. It pauses on hover. */
export function ClientTicker() {
  return (
    <section aria-labelledby="clients-heading" className="relative overflow-hidden bg-[#caf0f8] pt-14 pb-12">
      <h2
        id="clients-heading"
        className="mb-9 text-center text-[clamp(1.25rem,2.5vw,1.75rem)] leading-[1.3] font-bold tracking-[-0.02em] text-navy"
      >
        Trusted By Startups &amp; Businesses
      </h2>
      <div className="relative before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:z-10 before:w-20 before:bg-linear-to-r before:from-[#caf0f8] before:to-transparent after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:z-10 after:w-20 after:bg-linear-to-l after:from-[#caf0f8] after:to-transparent">
        <div className="flex w-max animate-ticker items-center pl-10 hover:[animation-play-state:paused]">
          <LogoSet />
          <LogoSet isCopy />
        </div>
      </div>
    </section>
  );
}
