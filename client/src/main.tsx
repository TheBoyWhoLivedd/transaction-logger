import React from "react";
import ReactDOM from "react-dom/client";

import "./index.css";

import { RouterProvider, createBrowserRouter } from "react-router-dom";

import { Provider } from "react-redux";
import { store } from "./app/store.ts";
import Welcome from "./features/landing/Welcome.tsx";
import Layout from "./components/layout/layout.tsx";
import DashLayout from "./components/layout/dash-layout.tsx";
import Dashboard05 from "./components/dashboards/dashboard-05.tsx";
import Dashboard07 from "./components/dashboards/dashboard-07.tsx";
import Dashboard04 from "./components/dashboards/dashboard-04.tsx";
import AuthComponents from "./components/auth/auth-components.tsx";
import TransactionsList from "./features/transactions/TransactionsList.tsx";
import SignInPage from "./components/auth/sign-in-page.tsx";
import SignUpPage from "./components/auth/sign-up-page.tsx";
import BudgetList from "./features/budgets/budget-list.tsx";
import BudgetDetails from "./features/budgets/budget-details.tsx";
import OverviewDashboard from "./components/dashboards/overview-dashboard.tsx";
import SettingsPage from "./features/subscriptions/SettingsPage.tsx";
import NotFound from "./components/NotFound.tsx";
import CategoryList from "./features/categories/CategoryList.tsx";
import ContactUs from "./features/contact/ContactUs.tsx";
import { Analytics } from "@vercel/analytics/react"

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Welcome /> },
      { path: "/sign-in/*", element: <SignInPage /> },
      { path: "/sign-up/*", element: <SignUpPage /> },
      {
        element: <DashLayout />,
        path: "dash",
        children: [
          { index: true, element: <OverviewDashboard /> },
          { path: "dashboard-05", element: <Dashboard05 /> },
          { path: "dashboard-07", element: <Dashboard07 /> },
          { path: "dashboard-04", element: <Dashboard04 /> },
          { path: "auth-components", element: <AuthComponents /> },
          { path: "transactions", element: <TransactionsList /> },
          { path: "budgets", element: <BudgetList /> },
          { path: "budgets/details", element: <BudgetDetails /> },
          { path: "settings", element: <SettingsPage /> },
          { path: "categories", element: <CategoryList /> },
          { path: "contact", element: <ContactUs /> },
        ],
      },
    ],
  },
  // Add a catch-all route at the end
  {
    path: "*",
    element: <NotFound />,
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
      <Analytics />
    </Provider>
  </React.StrictMode>
);
