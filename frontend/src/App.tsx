import { Route, Routes } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import DashboardPage from "./pages/DashboardPage";
import UnidadesMedidaPage from "./pages/UnidadesMedidaPage";
import PendientePage from "./pages/PendientePage";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<DashboardPage />} />
        <Route
          path="inventario"
          element={
            <PendientePage
              titulo="Mi inventario"
              descripcion="Aquí verás tus insumos y sus lotes, con el stock actual, el stock mínimo y las fechas de vencimiento."
            />
          }
        />
        <Route
          path="recetas"
          element={
            <PendientePage
              titulo="Mis recetas"
              descripcion="Aquí armarás tus recetas indicando qué insumos usa cada una y cuánto lleva."
            />
          }
        />
        <Route
          path="pedidos"
          element={
            <PendientePage
              titulo="Pedidos"
              descripcion="Aquí registrarás los pedidos. Al elegir una receta, el sistema descontará los insumos del almacén."
            />
          }
        />
        <Route path="unidades-medida" element={<UnidadesMedidaPage />} />
        <Route path="*" element={<PendientePage titulo="Página no encontrada" descripcion="Usa el menú para volver a una sección." />} />
      </Route>
    </Routes>
  );
}
