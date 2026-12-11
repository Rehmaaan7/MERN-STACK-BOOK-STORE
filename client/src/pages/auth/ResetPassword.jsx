import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import AuthCard from "@/components/public/AuthCard";
import PasswordInput from "@/components/public/PasswordInput";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/loaders";
import { useResetPasswordMutation } from "@/features/api/userApi";
import { getErrorMessage, notify } from "@/lib/notify";

const ResetPassword = () => {
  const { token } = useParams();
  const [form, setForm] = useState({ newPassword: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.newPassword !== form.confirmPassword) {
      setError("new password and confirm password do not match");
      return;
    }

    try {
      // the user is logged in by the server after a successful reset
      const result = await resetPassword({ token, ...form }).unwrap();
      notify.success(result.message);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AuthCard
      title="Choose a new password"
      subtitle="At least 8 characters"
      footer={<Link to="/login" className="font-medium text-primary hover:underline">← Back to log in</Link>}
    >
      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="newPassword">New password</FieldLabel>
            <PasswordInput id="newPassword" name="newPassword" required minLength={8} value={form.newPassword} onChange={handleChange} autoComplete="new-password" />
          </Field>
          <Field>
            <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
            <PasswordInput id="confirmPassword" name="confirmPassword" required value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" />
          </Field>
          {error && <div role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</div>}
          <Button className="w-full" disabled={isLoading}>
            {isLoading ? <Spinner /> : "Reset password"}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  );
};

export default ResetPassword;
