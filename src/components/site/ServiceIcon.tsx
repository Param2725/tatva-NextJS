import {
  ArrowUpRight, Award, BadgeCheck, Banknote, Briefcase, Building2, ChartColumn, CircleCheck, ClipboardCheck, Cog,
  Coins, CreditCard, Factory, FileText, Fingerprint, Flame, Globe, HardHat, Landmark, Layers, Leaf, Lock, Megaphone,
  Package, RefreshCcw, Rocket, Scale, Settings, ShieldCheck, ShoppingBag, ShoppingCart, Star, TrendingUp, Users,
  Wrench, type LucideIcon,
} from "lucide-react";
import type { CSSProperties } from "react";

/** Icons a service or card may use, by the name stored in the database. */
export const serviceIcons: Record<string, LucideIcon> = {
  "arrow-up-right": ArrowUpRight,
  award: Award,
  "badge-check": BadgeCheck,
  banknote: Banknote,
  briefcase: Briefcase,
  building2: Building2,
  "chart-column": ChartColumn,
  "circle-check": CircleCheck,
  "clipboard-check": ClipboardCheck,
  cog: Cog,
  coins: Coins,
  "credit-card": CreditCard,
  factory: Factory,
  "file-text": FileText,
  fingerprint: Fingerprint,
  flame: Flame,
  globe: Globe,
  "hard-hat": HardHat,
  landmark: Landmark,
  layers: Layers,
  leaf: Leaf,
  lock: Lock,
  megaphone: Megaphone,
  package: Package,
  "refresh-ccw": RefreshCcw,
  rocket: Rocket,
  scale: Scale,
  settings: Settings,
  "shield-check": ShieldCheck,
  "shopping-bag": ShoppingBag,
  "shopping-cart": ShoppingCart,
  star: Star,
  "trending-up": TrendingUp,
  users: Users,
  wrench: Wrench,
};

type Props = { name: string; size?: number; className?: string; style?: CSSProperties };

export function ServiceIcon({ name, size = 22, className, style }: Props) {
  const Icon = serviceIcons[name] ?? FileText;
  return <Icon size={size} className={className} style={style} aria-hidden />;
}
