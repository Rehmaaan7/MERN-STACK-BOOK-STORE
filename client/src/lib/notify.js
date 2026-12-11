import { toast } from "sonner";

// the message of an error coming from the server (or from the network)
export const getErrorMessage = (error, fallback = "something went wrong") => {
  if (error?.status === "FETCH_ERROR") {
    return "cannot reach the server, is the backend running?";
  }
  return error?.data?.message || error?.message || fallback;
};

// one place for all notifications, so every toast looks and behaves the same
export const notify = {
  success: (message, description) => toast.success(message, { description }),

  error: (error, fallback) => toast.error(getErrorMessage(error, fallback)),

  info: (message, description) => toast.info(message, { description }),

  // example: notify.promise(addBook(data).unwrap(), { loading: "saving...", success: "book saved" })
  promise: (promise, { loading, success, error }) =>
    toast.promise(promise, {
      loading,
      success: (data) => (typeof success === "function" ? success(data) : success),
      error: (err) => getErrorMessage(err, error),
    }),

  // "are you sure?" toast with Delete / Cancel buttons
  confirm: ({ title, description = "this action can not be undone", confirmLabel = "Delete", onConfirm }) =>
    toast.warning(title, {
      description,
      duration: 8000,
      action: {
        label: confirmLabel,
        onClick: async () => {
          try {
            await onConfirm();
          } catch (error) {
            toast.error(getErrorMessage(error));
          }
        },
      },
      cancel: {
        label: "Cancel",
        onClick: () => toast.dismiss(),
      },
    }),
};
