import "@fontsource-variable/funnel-display";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "~/styles/global.scss";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import DappLayout from "./layouts/DappLayout";
import BridgePage from "./pages/BridgePage";
import EarnPage from "./pages/EarnPage/EarnPage";
import LandingPage from "./pages/LandingPage";
import LendingPage from "./pages/LendingPage/LendingPage";
import NotMatchPage from "./pages/NotMatchPage";
import SwapPage from "./pages/SwapPage";

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    element: <DappLayout />,
    children: [
      {
        path: "/swap",
        element: <SwapPage />,
      },
      {
        path: "/bridge",
        element: <BridgePage />,
      },
      {
        path: "/lending",
        element: <LendingPage />,
      },
      {
        path: "/earn",
        element: <EarnPage />,
      },
    ],
  },
  {
    path: "*",
    element: <NotMatchPage />,
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </React.StrictMode>
);
