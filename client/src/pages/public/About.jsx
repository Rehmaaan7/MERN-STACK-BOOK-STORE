import { useState } from "react";
import { Link } from "react-router-dom";
import { BookHeart, ChevronDown, Gift, Truck } from "lucide-react";
import PageTitle from "@/components/public/PageTitle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const faqs = [
  ["How long does delivery take?", "Most orders ship within 1–2 business days and arrive in 3–5 days inside Pakistan."],
  ["Is shipping free?", "Yes — on orders over $50. Otherwise a flat $4.99 shipping fee applies."],
  ["Can I cancel my order?", "You can cancel from the order page any time before it has shipped. Stock is returned automatically."],
  ["Are the free books really free?", "Yes. They’re public-domain classics — add them to your cart and check out at $0."],
  ["Which payment methods do you accept?", "Cash on delivery today. The online payment option is a demo until a payment gateway is connected."],
  ["Can I sell my own books here?", "Yes. Contact us and we will upgrade your account to a seller account."],
];

const About = () => {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <>
      <PageTitle title="About BookStore" subtitle="Books for every kind of reader." />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <p className="text-lg leading-relaxed text-foreground/80">
          BookStore started with a simple idea: finding a good book should be easy and joyful. We stock a carefully chosen catalogue of
          classics, bestsellers and everyday favourites, and we keep a shelf of free public-domain titles so anyone can start reading today.
        </p>

        <div className="my-10 grid gap-4 sm:grid-cols-3">
          {[
            [BookHeart, "Curated with care", "Every title is picked by readers, for readers."],
            [Gift, "Free classics", "Great literature shouldn’t cost a thing."],
            [Truck, "Fast, careful delivery", "Packed with love and shipped quickly."],
          ].map(([Icon, title, text]) => (
            <div key={title} className="rounded-xl border border-border p-6 text-center">
              <Icon className="mx-auto mb-3 text-primary" size={30} />
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>

        <h2 className="mb-4 text-2xl font-bold">Frequently asked questions</h2>
        <div className="space-y-2">
          {faqs.map(([question, answer], index) => (
            <div key={question} className="rounded-xl border border-border bg-background">
              <button
                className="flex w-full items-center justify-between gap-3 p-4 text-left font-semibold"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                aria-expanded={openIndex === index}
              >
                {question}
                <ChevronDown size={18} className={cn("shrink-0 transition-transform", openIndex === index && "rotate-180")} />
              </button>
              {openIndex === index && <p className="px-4 pb-4 text-muted-foreground">{answer}</p>}
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link to="/contact" className={buttonVariants()}>Still have questions? Contact us</Link>
        </div>
      </div>
    </>
  );
};

export default About;
