import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loaders";
import { useAuth } from "@/hooks/useAuth";
import { useUpdateProfileMutation } from "@/features/api/userApi";
import { notify } from "@/lib/notify";

const ProfileDetails = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ fullName: user.fullName, phone: user.phone || "" });
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const result = await updateProfile(form).unwrap();
      notify.success(result.message);
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="fullName">Full name</FieldLabel>
          <Input id="fullName" name="fullName" required value={form.fullName} onChange={handleChange} />
        </Field>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" disabled value={user.email} />
        </Field>
        <Field>
          <FieldLabel htmlFor="phone">Phone</FieldLabel>
          <Input id="phone" name="phone" value={form.phone} onChange={handleChange} placeholder="03xx xxxxxxx" />
        </Field>
        <Button className="w-fit" disabled={isLoading}>{isLoading ? <Spinner /> : "Save changes"}</Button>
      </FieldGroup>
    </form>
  );
};

export default ProfileDetails;
