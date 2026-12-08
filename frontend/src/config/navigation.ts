import { ChefHat, ClipboardList, LayoutDashboard, Package, Ruler } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  /** Nombre corto para la barra inferior en móvil */
  short: string;
  icon: LucideIcon;
}

// Solo lo que existe en la base de datos: insumos/lotes, recetas, pedidos y unidades de medida.
export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Panel principal", short: "Panel", icon: LayoutDashboard },
  { to: "/inventario", label: "Mi inventario", short: "Inventario", icon: Package },
  { to: "/recetas", label: "Mis recetas", short: "Recetas", icon: ChefHat },
  { to: "/pedidos", label: "Pedidos", short: "Pedidos", icon: ClipboardList },
  { to: "/unidades-medida", label: "Unidades de medida", short: "Unidades", icon: Ruler },
];
