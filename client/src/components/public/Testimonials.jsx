import { Quote } from "lucide-react";

const reviews = [
  ["Ayesha K.", "Fast delivery and the free classics section is a gem. My go-to bookshop now."],
  ["Hamza R.", "Clean site, easy checkout and my order arrived well packed. Highly recommended."],
  ["Sara M.", "Love the wishlist and the honest reviews. Found three books I never would have discovered."],
];

const Testimonials = () => (
  <section className="mx-auto max-w-7xl px-4 py-12">
    <h2 className="mb-6 text-center text-2xl font-bold md:text-3xl">Readers love us</h2>
    <div className="grid gap-4 md:grid-cols-3">
      {reviews.map(([name, text]) => (
        <figure key={name} className="rounded-xl border border-border bg-background p-6">
          <Quote className="mb-3 text-primary" size={24} />
          <blockquote className="text-foreground/80">{text}</blockquote>
          <figcaption className="mt-4 text-sm font-semibold">— {name}</figcaption>
        </figure>
      ))}
    </div>
  </section>
);

export default Testimonials;
