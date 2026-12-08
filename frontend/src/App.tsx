import { Route, Routes } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import DashboardPage from "./pages/DashboardPage";
import InventarioPage from "./pages/InventarioPage";
import PedidosPage from "./pages/PedidosPage";
import RecetasPage from "./pages/RecetasPage";
import UnidadesMedidaPage from "./pages/UnidadesMedidaPage";
import PendientePage from "./pages/PendientePage";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="inventario" element={<InventarioPage />} />
        <Route path="recetas" element={<RecetasPage />} />
        <Route path="pedidos" element={<PedidosPage />} />
        <Route path="unidades-medida" element={<UnidadesMedidaPage />} />
        <Route path="*" element={<PendientePage titulo="Página no encontrada" descripcion="Usa el menú para volver a una sección." />} />
      </Route>
    </Routes>
  );
}
