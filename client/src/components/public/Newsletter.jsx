import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loaders";
import { useSubscribeMutation } from "@/features/api/subscriberApi";
import { notify } from "@/lib/notify";

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [subscribe, { isLoading }] = useSubscribeMutation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const result = await subscribe({ email }).unwrap();
      notify.success(result.message);
      setEmail("");
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <section className="bg-secondary text-secondary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-12 text-center">
        <Mail size={32} />
        <h2 className="text-2xl font-bold md:text-3xl">Never miss a new arrival</h2>
        <p className="max-w-lg opacity-80">
          Join our newsletter for new releases, reading lists and exclusive discounts. No spam, unsubscribe anytime.
        </p>
        <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
          <Input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            aria-label="Email address"
            className="h-10 bg-background text-foreground"
          />
          <Button className="h-10" disabled={isLoading}>
            {isLoading ? <Spinner /> : "Subscribe"}
          </Button>
        </form>
      </div>
    </section>
  );
};

export default Newsletter;
