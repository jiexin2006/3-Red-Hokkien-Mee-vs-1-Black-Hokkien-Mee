import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { ShoppingList } from "./pages/ShoppingList";
import { Recipes } from "./pages/Recipes";
import { RecipeDetail } from "./pages/RecipeDetail";
import { History } from "./pages/History";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "shopping-list", Component: ShoppingList },
      { path: "recipes", Component: Recipes },
      { path: "recipe/:id", Component: RecipeDetail },
      { path: "history", Component: History },
    ],
  },
]);
