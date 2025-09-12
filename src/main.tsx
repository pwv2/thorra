import "@fontsource-variable/roboto";
import "@fontsource-variable/roboto-mono";
import "@mantine/core/styles.css";

import { createTheme, MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import PageLayout from "./layouts/PageLayout";
import BridgePage from "./pages/BridgePage";
import EarnPage from "./pages/EarnPage/EarnPage";
import LandingPage from "./pages/LandingPage";
import LendingPage from "./pages/LendingPage/LendingPage";
import NotMatchPage from "./pages/NotMatchPage";
import SwapPage from "./pages/SwapPage";

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {
    element: <PageLayout />,
    children: [
      {
        path: "/",
        element: <LandingPage />,
      },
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
      {
        path: "*",
        element: <NotMatchPage />,
      },
    ],
  },
]);

const theme = createTheme({
  fontFamily: "Roboto Variable, sans-serif",
  colors: {
    thorra: [
      "#fffbe0",
      "#fff6ca",
      "#ffeb99",
      "#ffe063",
      "#ffd736",
      "#ffd013",
      "#ffce01",
      "#e3b600",
      "#caa100",
      "#af8b00",
    ],
  },
  primaryColor: "thorra",
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <MantineProvider theme={theme} defaultColorScheme="dark">
        <RouterProvider router={router} />
      </MantineProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
