import { Hammer } from "lucide-react";

import PageHeader from "../components/ui/PageHeader";

interface Props {
  titulo: string;
  descripcion: string;
}

/** Pantalla provisional para las secciones que aún no tienen backend. */
export default function PendientePage({ titulo, descripcion }: Props) {
  return (
    <>
      <PageHeader titulo={titulo} />
      <div className="rounded-xl border border-dashed border-masa-200 bg-white p-6 text-center sm:p-10">
        <Hammer className="mx-auto size-8 text-cacao-300" aria-hidden />
        <p className="mx-auto mt-3 max-w-md text-cacao-500">{descripcion}</p>
        <p className="mt-2 text-sm font-medium">Esta sección se construye después.</p>
      </div>
    </>
  );
}
