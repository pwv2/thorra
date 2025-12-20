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
import { WagmiProvider } from "wagmi";
import DappLayout from "./layouts/DappLayout";
import { wagmiConfig } from "./lib/wagmi";
import BridgePage from "./pages/BridgePage";
import DashboardPage from "./pages/DashboardPage";
import LandingPage from "./pages/LandingPage";
import MarketsPage from "./pages/MarketsPage";
import NotMatchPage from "./pages/NotMatchPage";
import PointsPage from "./pages/PointsPage";
import PoolDetailPage from "./pages/PoolDetailPage";
import PoolsPage from "./pages/PoolsPage";
import SwapPage from "./pages/SwapPage";
import VVUSDPage from "./pages/VVUSDPage";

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
        path: "/pools",
        element: <PoolsPage />,
      },
      {
        path: "/pools/:id",
        element: <PoolDetailPage />,
      },
      {
        path: "/markets",
        element: <MarketsPage />,
      },
      {
        path: "/vvusd",
        element: <VVUSDPage />,
      },
      {
        path: "/dashboard",
        element: <DashboardPage />,
      },
      {
        path: "/points",
        element: <PointsPage />,
      },
      {
        path: "/bridge",
        element: <BridgePage />,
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
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </WagmiProvider>
  </React.StrictMode>
);
