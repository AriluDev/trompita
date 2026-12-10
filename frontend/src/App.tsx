import { Navigate, Route, Routes } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import DashboardPage from "./pages/DashboardPage";
import InsumosPage from "./pages/InsumosPage";
import LotesPage from "./pages/LotesPage";
import HistorialPedidosPage from "./pages/HistorialPedidosPage";
import MovimientosPage from "./pages/MovimientosPage";
import PedidosPage from "./pages/PedidosPage";
import RecetasPage from "./pages/RecetasPage";
import UnidadesMedidaPage from "./pages/UnidadesMedidaPage";
import PendientePage from "./pages/PendientePage";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="insumos" element={<InsumosPage />} />
        <Route path="lotes" element={<LotesPage />} />
        <Route path="inventario" element={<Navigate to="/insumos" replace />} />
        <Route path="movimientos" element={<MovimientosPage />} />
        <Route path="recetas" element={<RecetasPage />} />
        <Route path="pedidos" element={<PedidosPage />} />
        <Route path="historial-pedidos" element={<HistorialPedidosPage />} />
        <Route path="unidades-medida" element={<UnidadesMedidaPage />} />
        <Route path="*" element={<PendientePage titulo="Página no encontrada" descripcion="Usa el menú para volver a una sección." />} />
      </Route>
    </Routes>
  );
}
