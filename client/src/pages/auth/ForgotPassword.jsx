import { useState } from "react";
import { Link } from "react-router-dom";
import { MailCheck } from "lucide-react";
import AuthCard from "@/components/public/AuthCard";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loaders";
import { useForgotPasswordMutation } from "@/features/api/userApi";
import { getErrorMessage } from "@/lib/notify";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await forgotPassword({ email }).unwrap();
      setSent(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="We will email you a link to choose a new one"
      footer={<Link to="/login" className="font-medium text-primary hover:underline">← Back to log in</Link>}
    >
      {sent ? (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <MailCheck className="size-12 text-success" />
          <p className="font-semibold">Check your email</p>
          <p className="text-sm text-muted-foreground">
            We sent a reset link to <b>{email}</b>. It works for 15 minutes.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" />
            </Field>
            {error && <div role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</div>}
            <Button className="w-full" disabled={isLoading}>
              {isLoading ? <Spinner /> : "Send reset link"}
            </Button>
          </FieldGroup>
        </form>
      )}
    </AuthCard>
  );
};

export default ForgotPassword;
