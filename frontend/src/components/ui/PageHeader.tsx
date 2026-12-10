import type { ReactNode } from "react";

interface Props {
  titulo: string;
  descripcion?: string;
  accion?: ReactNode;
}

export default function PageHeader({ titulo, descripcion, accion }: Props) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:gap-4">
      <div className="min-w-0">
        <h1 className="break-words font-display text-2xl leading-tight text-cacao-950 sm:text-3xl lg:text-4xl">
          {titulo}
        </h1>
        {descripcion && <p className="mt-1 max-w-prose text-cacao-500">{descripcion}</p>}
      </div>
      {accion && <div className="flex w-full justify-end sm:w-auto">{accion}</div>}
    </div>
  );
}
