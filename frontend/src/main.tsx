import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import "./index.css";
import { UserProvider } from "./contexts/UserContext.tsx";
import { CartItemsProvider } from "./contexts/CartItemsContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
   <UserProvider>
  <CartItemsProvider>
    <RouterProvider router={router} />
  </CartItemsProvider>
</UserProvider>
  </StrictMode>,
);
