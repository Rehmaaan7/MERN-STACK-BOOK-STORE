import { useState } from "react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import {
  useGetAllUsersQuery,
  useToggleBlockUserMutation,
  useUpdateUserRoleMutation,
} from "@/features/api/userApi";
import { notify } from "@/lib/notify";
import { formatDate } from "@/lib/utils";

const Users = () => {
  const { user: me } = useAuth();
  const [search, setSearch] = useState("");
  const { data, isLoading, isError, refetch } = useGetAllUsersQuery();
  const [updateUserRole] = useUpdateUserRoleMutation();
  const [toggleBlockUser] = useToggleBlockUserMutation();

  const users = (data?.users || []).filter((user) =>
    `${user.fullName} ${user.email}`.toLowerCase().includes(search.toLowerCase()),
  );

  const handleRole = async (user, role) => {
    try {
      const result = await updateUserRole({ id: user._id, role }).unwrap();
      notify.success(result.message);
    } catch (error) {
      notify.error(error);
    }
  };

  const handleBlock = (user) => {
    const action = async () => {
      const result = await toggleBlockUser(user._id).unwrap();
      notify.success(result.message, user.fullName);
    };
    // blocking asks first, unblocking does not
    if (user.isBlocked) {
      action().catch((error) => notify.error(error));
    } else {
      notify.confirm({
        title: `Block ${user.fullName}?`,
        description: "he can not log in until you unblock him",
        confirmLabel: "Block",
        onConfirm: action,
      });
    }
  };

  return (
    <>
      <DashboardHeader title="Users" subtitle={`${data?.users?.length ?? 0} users`}>
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or email..." className="h-8 w-56" />
      </DashboardHeader>

      {isLoading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : isError ? (
        <EmptyState icon="🔌" title="Can't load users" onRetry={refetch} />
      ) : (
        <div className="rounded-xl border border-border bg-background">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>User</TableHead><TableHead>Role</TableHead><TableHead>Joined</TableHead><TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => {
                const isMe = user._id === me._id;
                return (
                  <TableRow key={user._id}>
                    <TableCell>
                      <b>{user.fullName}</b> {isMe && <Badge variant="muted">you</Badge>}
                      <span className="block text-xs text-muted-foreground">{user.email}</span>
                    </TableCell>
                    <TableCell>
                      <Select className="h-7 w-32 text-xs" disabled={isMe} value={user.role} onChange={(event) => handleRole(user, event.target.value)}>
                        <option value="customer">customer</option>
                        <option value="seller">seller</option>
                        <option value="admin">admin</option>
                      </Select>
                    </TableCell>
                    <TableCell>{formatDate(user.createdAt)}</TableCell>
                    <TableCell>
                      {!isMe && (
                        <Button size="xs" variant={user.isBlocked ? "destructive" : "outline"} onClick={() => handleBlock(user)}>
                          {user.isBlocked ? "Blocked - unblock" : "Block"}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
};

export default Users;
