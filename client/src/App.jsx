import { RouterProvider } from "react-router-dom";
import { appRouter } from "@/routes/appRouter";
import { useGetCurrentUserQuery } from "@/features/api/userApi";

const App = () => {
  // checks the login cookie once when the website opens (fills the auth state)
  useGetCurrentUserQuery();

  return <RouterProvider router={appRouter} />;
};

export default App;
