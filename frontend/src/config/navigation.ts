import { ArrowLeftRight, Boxes, ChefHat, ClipboardList, History, LayoutDashboard, Package, Ruler } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  /** Nombre corto para la barra inferior en móvil */
  short: string;
  icon: LucideIcon;
}

// Cada operación principal tiene una entrada de navegación propia.
export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Panel principal", short: "Panel", icon: LayoutDashboard },
  { to: "/insumos", label: "Insumos", short: "Insumos", icon: Package },
  { to: "/lotes", label: "Lotes", short: "Lotes", icon: Boxes },
  { to: "/movimientos", label: "Movimientos", short: "Mov.", icon: ArrowLeftRight },
  { to: "/recetas", label: "Mis recetas", short: "Recetas", icon: ChefHat },
  { to: "/pedidos", label: "Pedidos", short: "Pedidos", icon: ClipboardList },
  { to: "/historial-pedidos", label: "Historial de pedidos", short: "Historial", icon: History },
  { to: "/unidades-medida", label: "Unidades de medida", short: "Unidades", icon: Ruler },
];
