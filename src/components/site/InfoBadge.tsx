import type { LucideIcon } from "lucide-react";

/** A small white card with an icon, used under the navy cards on Home and About. */
export function InfoBadge({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <li className="flex min-w-[200px] flex-auto items-center gap-3 rounded-xl border border-[#e0f2fe] bg-white px-4 py-3 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e0f2fe]">
        <Icon size={18} className="text-blue" aria-hidden />
      </span>
      <span>
        <span className="block text-[13px] font-bold text-navy">{title}</span>
        <span className="block text-[11px] text-gray-500">{text}</span>
      </span>
    </li>
  );
}
