import type { ReactNode } from "react";

interface Props {
  titulo: string;
  descripcion?: string;
  accion?: ReactNode;
}

export default function PageHeader({ titulo, descripcion, accion }: Props) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl text-cacao-950 sm:text-4xl">{titulo}</h1>
        {descripcion && <p className="mt-1 max-w-prose text-cacao-500">{descripcion}</p>}
      </div>
      {accion}
    </div>
  );
}
