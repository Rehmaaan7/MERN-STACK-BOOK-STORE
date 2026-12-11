import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { BACKEND_URL } from "@/lib/config";
import { userLoggedOut } from "@/features/authSlice";
import { notify } from "@/lib/notify";

// every api uses this: it sends the login cookie, and logs the user out
// (with a message) when the server says the session is over
export const createBaseQuery = (entity) => {
  const baseQuery = fetchBaseQuery({
    baseUrl: `${BACKEND_URL}/api/bookstore/${entity}`,
    credentials: "include",
  });

  return async (args, api, extraOptions) => {
    const result = await baseQuery(args, api, extraOptions);

    const wasLoggedIn = api.getState().auth.isAuthenticated;
    if (result.error?.status === 401 && wasLoggedIn) {
      api.dispatch(userLoggedOut());
      notify.info("session expired", "please log in again");
    }

    return result;
  };
};
