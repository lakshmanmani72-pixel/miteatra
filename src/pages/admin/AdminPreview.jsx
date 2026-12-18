
import React, { useState } from "react";
import { createRoot } from "react-dom/client";

import AdminDashboard from "./AdminDashboard";
import OrderManagement from "./OrderManagement";
import MenuManagement from "./MenuManagement";
import AddFood from "./AddFood";
import Analytics from "./Analytics";
import KitchenDisplay from "../kitchen/KitchenDisplay";

function AdminPreview() {
  const [selectedPage, setSelectedPage] = useState("dashboard");

  const pages = {
    dashboard: <AdminDashboard />,
    orders: <OrderManagement />,
    menu: <MenuManagement />,
    addFood: <AddFood />,
    analytics: <Analytics />,
    kitchen: <KitchenDisplay />,
  };

  return (
    <>
      <div
        style={{
          padding: "15px",
          background: "#3A111B",
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
        }}
      >
        {Object.entries({
          dashboard: "Dashboard",
          orders: "Orders",
          menu: "Menu",
          addFood: "Add Food",
          analytics: "Analytics",
          kitchen: "Kitchen",
        }).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setSelectedPage(key)}
            style={{
              padding: "10px 16px",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
              background:
                selectedPage === key ? "#E8D8D0" : "#FFFFFF",
              color: "#3A111B",
              fontWeight: "600",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {pages[selectedPage]}
    </>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AdminPreview />
  </React.StrictMode>
);
