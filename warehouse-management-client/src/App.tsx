import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import WarehousePage from "./pages/WarehousePage";
import ReceiptsPage from "./pages/ReceiptsPage";
import ShipmentsPage from "./pages/ShipmentsPage";
import ReferencesPage from "./pages/ReferencesPage";

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<WarehousePage />} />
          <Route path="/receipts" element={<ReceiptsPage />} />
          <Route path="/shipments" element={<ShipmentsPage />} />
          <Route path="/references" element={<ReferencesPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
