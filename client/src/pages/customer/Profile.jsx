import { useState } from "react";
import { Link } from "react-router-dom";
import AddressBook from "@/components/customer/AddressBook";
import PasswordForm from "@/components/customer/PasswordForm";
import ProfileDetails from "@/components/customer/ProfileDetails";
import PageTitle from "@/components/public/PageTitle";
import { buttonVariants } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const Profile = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState("details");

  return (
    <>
      <PageTitle title={`Hi, ${user.fullName.split(" ")[0]} 👋`} subtitle={user.email}>
        <div className="flex gap-2">
          <Link to="/orders" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>My orders</Link>
          <Link to="/wishlist" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>Wishlist</Link>
        </div>
      </PageTitle>

      <div className="mx-auto max-w-4xl px-4 py-8">
        <Tabs
          className="mb-6"
          value={tab}
          onValueChange={setTab}
          tabs={[
            { value: "details", label: "Details" },
            { value: "addresses", label: "Addresses" },
            { value: "password", label: "Password" },
          ]}
        />
        {tab === "details" && <ProfileDetails />}
        {tab === "addresses" && <AddressBook />}
        {tab === "password" && <PasswordForm />}
      </div>
    </>
  );
};

export default Profile;
