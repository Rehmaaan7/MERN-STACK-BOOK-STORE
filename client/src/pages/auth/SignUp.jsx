import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthCard from "@/components/public/AuthCard";
import PasswordInput from "@/components/public/PasswordInput";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loaders";
import { useRegisterUserMutation } from "@/features/api/userApi";
import { getErrorMessage, notify } from "@/lib/notify";

const SignUp = () => {
  const location = useLocation();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [registerUser, { isLoading }] = useRegisterUserMutation();

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("password must be atleast 8 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("password and confirm password do not match");
      return;
    }

    try {
      const result = await registerUser(form).unwrap();
      notify.success(result.message, "your account is ready");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join to save books, track orders and more"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" state={location.state} className="font-medium text-primary hover:underline">Log in</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="fullName">Full name</FieldLabel>
            <Input id="fullName" name="fullName" required minLength={2} value={form.fullName} onChange={handleChange} autoComplete="name" placeholder="Your name" />
          </Field>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" name="email" type="email" required value={form.email} onChange={handleChange} autoComplete="email" placeholder="you@example.com" />
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <PasswordInput id="password" name="password" required value={form.password} onChange={handleChange} autoComplete="new-password" placeholder="At least 8 characters" />
          </Field>
          <Field>
            <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
            <PasswordInput id="confirmPassword" name="confirmPassword" required value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" placeholder="Repeat password" />
            <FieldDescription>Use letters and numbers, at least 8 characters.</FieldDescription>
          </Field>

          {error && <div role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</div>}

          <Button className="w-full" disabled={isLoading}>
            {isLoading ? <Spinner /> : "Sign up"}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  );
};

export default SignUp;
