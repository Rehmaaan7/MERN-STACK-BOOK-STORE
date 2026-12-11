import { Check, Trash2 } from "lucide-react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ListSkeleton from "@/components/skeletons/ListSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  useDeleteMessageMutation,
  useGetAllMessagesQuery,
  useReadMessageMutation,
} from "@/features/api/messageApi";
import { useGetAllSubscribersQuery } from "@/features/api/subscriberApi";
import { notify } from "@/lib/notify";
import { cn, formatDate } from "@/lib/utils";

const Messages = () => {
  const { data, isLoading, isError, refetch } = useGetAllMessagesQuery();
  const { data: subscriberData } = useGetAllSubscribersQuery();
  const [readMessage] = useReadMessageMutation();
  const [deleteMessage] = useDeleteMessageMutation();
  const messages = data?.messages || [];
  const subscribers = subscriberData?.subscribers || [];

  const handleRead = async (message) => {
    try {
      await readMessage({ id: message._id, read: !message.read }).unwrap();
    } catch (error) {
      notify.error(error);
    }
  };

  const handleDelete = (message) =>
    notify.confirm({
      title: "Delete this message?",
      onConfirm: async () => {
        const result = await deleteMessage(message._id).unwrap();
        notify.success(result.message);
      },
    });

  return (
    <div className="space-y-6">
      <DashboardHeader title="Messages" subtitle={`${messages.filter((m) => !m.read).length} unread`} />

      {isLoading ? (
        <ListSkeleton count={3} className="h-28" />
      ) : isError ? (
        <EmptyState icon="🔌" title="Can't load messages" onRetry={refetch} />
      ) : messages.length === 0 ? (
        <p className="text-muted-foreground">No messages yet.</p>
      ) : (
        <ul className="space-y-3">
          {messages.map((message) => (
            <li key={message._id} className={cn("rounded-xl border p-4", message.read ? "border-border bg-background" : "border-primary/40 bg-primary/5")}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{message.subject || "(no subject)"} {!message.read && <Badge>new</Badge>}</p>
                  <p className="text-sm text-muted-foreground">
                    {message.senderName} · <a className="underline" href={`mailto:${message.senderEmail}`}>{message.senderEmail}</a> · {formatDate(message.createdAt, true)}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="xs" onClick={() => handleRead(message)}><Check /> {message.read ? "Mark unread" : "Mark read"}</Button>
                  <Button variant="destructive" size="icon-xs" onClick={() => handleDelete(message)} aria-label="Delete"><Trash2 /></Button>
                </div>
              </div>
              <p className="mt-2 text-sm whitespace-pre-wrap">{message.message}</p>
            </li>
          ))}
        </ul>
      )}

      <section className="rounded-xl border border-border bg-background p-5">
        <h2 className="mb-2 font-bold">Newsletter subscribers ({subscribers.length})</h2>
        <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto">
          {subscribers.map((subscriber) => <Badge key={subscriber._id} variant="outline">{subscriber.email}</Badge>)}
          {subscribers.length === 0 && <span className="text-sm text-muted-foreground">No subscribers yet</span>}
        </div>
      </section>
    </div>
  );
};

export default Messages;
