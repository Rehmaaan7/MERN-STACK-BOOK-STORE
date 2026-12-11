import { useState } from "react";
import PasswordInput from "@/components/public/PasswordInput";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/loaders";
import { useChangePasswordMutation } from "@/features/api/userApi";
import { notify } from "@/lib/notify";

const emptyForm = { currentPassword: "", newPassword: "", confirmPassword: "" };

const PasswordForm = () => {
  const [form, setForm] = useState(emptyForm);
  const [changePassword, { isLoading }] = useChangePasswordMutation();

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const result = await changePassword(form).unwrap();
      notify.success(result.message);
      setForm(emptyForm);
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
          <PasswordInput id="currentPassword" name="currentPassword" required value={form.currentPassword} onChange={handleChange} autoComplete="current-password" />
        </Field>
        <Field>
          <FieldLabel htmlFor="newPassword">New password</FieldLabel>
          <PasswordInput id="newPassword" name="newPassword" required minLength={8} value={form.newPassword} onChange={handleChange} autoComplete="new-password" placeholder="At least 8 characters" />
        </Field>
        <Field>
          <FieldLabel htmlFor="confirmPassword">Confirm new password</FieldLabel>
          <PasswordInput id="confirmPassword" name="confirmPassword" required value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" />
        </Field>
        <Button className="w-fit" disabled={isLoading}>{isLoading ? <Spinner /> : "Update password"}</Button>
      </FieldGroup>
    </form>
  );
};

export default PasswordForm;
