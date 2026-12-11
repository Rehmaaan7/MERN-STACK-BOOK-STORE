import { useState } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import PageTitle from "@/components/public/PageTitle";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loaders";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useSendMessageMutation } from "@/features/api/messageApi";
import { notify } from "@/lib/notify";

const Contact = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    senderName: user?.fullName || "",
    senderEmail: user?.email || "",
    subject: "",
    message: "",
  });
  const [sendMessage, { isLoading }] = useSendMessageMutation();

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const result = await sendMessage(form).unwrap();
      notify.success(result.message);
      setForm({ ...form, subject: "", message: "" });
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <>
      <PageTitle title="Contact us" subtitle="Questions about an order or a book? We’d love to help." />
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-[1fr_300px]">
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="senderName">Name</FieldLabel>
                <Input id="senderName" name="senderName" required minLength={3} value={form.senderName} onChange={handleChange} autoComplete="name" />
              </Field>
              <Field>
                <FieldLabel htmlFor="senderEmail">Email</FieldLabel>
                <Input id="senderEmail" name="senderEmail" type="email" required value={form.senderEmail} onChange={handleChange} autoComplete="email" />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="subject">Subject</FieldLabel>
              <Input id="subject" name="subject" required minLength={3} value={form.subject} onChange={handleChange} />
            </Field>
            <Field>
              <FieldLabel htmlFor="message">Message</FieldLabel>
              <Textarea id="message" name="message" required minLength={10} rows={6} maxLength={3000} value={form.message} onChange={handleChange} />
            </Field>
            <Button className="w-fit" disabled={isLoading}>{isLoading ? <Spinner /> : "Send message"}</Button>
          </FieldGroup>
        </form>

        <aside className="space-y-4 rounded-xl border border-border bg-muted/50 p-6 text-sm">
          <p className="flex gap-3"><MapPin className="shrink-0 text-primary" size={18} /> Blue Area, Islamabad, Pakistan</p>
          <p className="flex gap-3"><Phone className="shrink-0 text-primary" size={18} /> +92 300 0000000</p>
          <p className="flex gap-3"><Mail className="shrink-0 text-primary" size={18} /> hello@bookstore.com</p>
          <p className="flex gap-3"><Clock className="shrink-0 text-primary" size={18} /> Mon–Sat, 10:00 – 18:00</p>
        </aside>
      </div>
    </>
  );
};

export default Contact;
