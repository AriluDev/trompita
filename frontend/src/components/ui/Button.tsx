import type { ButtonHTMLAttributes } from "react";

type Variante = "primario" | "secundario" | "peligro";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
}

const estilos: Record<Variante, string> = {
  primario: "bg-frambuesa-600 text-white hover:bg-frambuesa-700",
  secundario: "border border-masa-200 bg-white text-cacao-900 hover:bg-masa-100",
  peligro: "bg-frambuesa-600 text-white hover:bg-frambuesa-700",
};

export default function Button({ variante = "primario", className = "", ...props }: Props) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${estilos[variante]} ${className}`}
    />
  );
}
