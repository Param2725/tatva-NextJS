/** The wordmark, sized by the text size of its parent. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span translate="no" className={`flex w-fit flex-col items-center font-serif text-white ${className}`}>
      <span className="relative flex items-start">
        <span className="text-[1em] leading-none font-black tracking-[0.05em]">TATVA</span>
        <span className="mt-[0.1em] ml-0.5 text-[0.4em] leading-none">®</span>
      </span>
      <span className="mt-1 text-[0.41em] leading-normal font-semibold tracking-[0.08em] uppercase">
        Consultancy Services
      </span>
    </span>
  );
}
