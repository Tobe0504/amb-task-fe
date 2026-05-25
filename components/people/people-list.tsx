import { Fragment } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { UserCard, type PeopleUser } from "./user-card";

type PeopleListProps = {
  users: PeopleUser[];
  onUpdate: (userId: string, isFollowing: boolean) => void;
};

export function PeopleList({ users, onUpdate }: PeopleListProps) {
  if (users.length === 0) {
    return <EmptyState title="No people yet" description="As more users join Circle, they will appear here." />;
  }

  return (
    <Card className="overflow-hidden px-4">
      {users.map((user, index) => (
        <Fragment key={user.id}>
          <UserCard user={user} onUpdate={onUpdate} />
          {index < users.length - 1 ? <Separator /> : null}
        </Fragment>
      ))}
    </Card>
  );
}
