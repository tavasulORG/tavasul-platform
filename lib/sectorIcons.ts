import {
  Baby,
  Building2,
  Droplets,
  GraduationCap,
  HandHeart,
  Heart,
  HeartPulse,
  Home,
  LifeBuoy,
  Stethoscope,
  Tent,
  TrendingUp,
  Users,
  Wheat,
  type LucideIcon,
} from "lucide-react";

/**
 * Icons a sector (or an impact story) can use, keyed by the `iconName` stored with it.
 * The admin's icon picker and the public pages read this one list, so whatever can be picked
 * is also what visitors see. HandHeart is the relief icon: the warning triangle that used to
 * stand for emergency relief suggested danger, not help.
 */
export const SECTOR_ICONS: Record<string, LucideIcon> = {
  GraduationCap,
  HeartPulse,
  HandHeart,
  TrendingUp,
  Users,
  Droplets,
  Home,
  Tent,
  Stethoscope,
  Wheat,
  Baby,
  Building2,
  Heart,
  LifeBuoy,
};
