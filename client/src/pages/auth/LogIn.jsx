import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthCard from "@/components/public/AuthCard";
import PasswordInput from "@/components/public/PasswordInput";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loaders";
import { useLogInMutation } from "@/features/api/userApi";
import { getErrorMessage, notify } from "@/lib/notify";

const LogIn = () => {
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [logIn, { isLoading }] = useLogInMutation();

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      // after a successful login the AuthenticatedUser route sends the user to his own page
      const result = await logIn(form).unwrap();
      notify.success(result.message);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to continue"
      footer={
        <>
          New to BookStore?{" "}
          <Link to="/register" state={location.state} className="font-medium text-primary hover:underline">Create an account</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" name="email" type="email" required value={form.email} onChange={handleChange} autoComplete="email" placeholder="you@example.com" />
          </Field>
          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Link to="/password/forgot" className="text-xs text-primary hover:underline">Forgot password?</Link>
            </div>
            <PasswordInput id="password" name="password" required value={form.password} onChange={handleChange} autoComplete="current-password" placeholder="Your password" />
          </Field>

          {error && <div role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</div>}

          <Button className="w-full" disabled={isLoading}>
            {isLoading ? <Spinner /> : "Log in"}
          </Button>
          <FieldError />
        </FieldGroup>
      </form>

      <div className="mt-5 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
        <b>Demo accounts</b> (created for app experience only, no restrictions):<br />
        Customer: reader@bookstore.com / Reader@12345<br />
        Seller: seller@bookstore.com / Seller@12345<br />
        Admin: admin@bookstore.com / Admin@12345
      </div>
    </AuthCard>
  );
};

export default LogIn;
