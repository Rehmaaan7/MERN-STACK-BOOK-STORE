import { Link } from "react-router-dom";
import { BookOpen, Headphones, Mail, MapPin, Phone, RotateCcw, ShieldCheck, Truck } from "lucide-react";

const perks = [
  [Truck, "Free delivery", "On orders over $50"],
  [ShieldCheck, "Secure checkout", "Your data stays private"],
  [RotateCcw, "Easy cancellation", "Cancel before it ships"],
  [Headphones, "Friendly support", "We reply within a day"],
];

const currentYear = new Date().getFullYear();

const Footer = () => (
  <footer className="mt-12 border-t border-border bg-muted">
    <div className="mx-auto grid max-w-7xl gap-6 border-b border-border px-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
      {perks.map(([Icon, title, text]) => (
        <div key={title} className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-primary/10 text-primary">
            <Icon size={20} />
          </span>
          <div>
            <p className="font-semibold">{title}</p>
            <p className="text-sm text-muted-foreground">{text}</p>
          </div>
        </div>
      ))}
    </div>

    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4">
      <div>
        <Link to="/" className="flex items-center gap-2 text-xl font-bold">
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <BookOpen size={20} />
          </span>
          <span className="font-heading">Book<span className="text-primary">Store</span></span>
        </Link>
        <p className="mt-3 text-sm text-muted-foreground">
          A friendly little bookshop on the internet. Find free classics, new releases and timeless favourites.
        </p>
      </div>

      <div>
        <h4 className="mb-3 font-semibold">Shop</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li><Link className="hover:text-primary" to="/books">All books</Link></li>
          <li><Link className="hover:text-primary" to="/books?free=true">Free books</Link></li>
          <li><Link className="hover:text-primary" to="/books?sort=popular">Bestsellers</Link></li>
          <li><Link className="hover:text-primary" to="/books?sort=newest">New arrivals</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="mb-3 font-semibold">Account</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li><Link className="hover:text-primary" to="/profile">My profile</Link></li>
          <li><Link className="hover:text-primary" to="/orders">My orders</Link></li>
          <li><Link className="hover:text-primary" to="/wishlist">Wishlist</Link></li>
          <li><Link className="hover:text-primary" to="/cart">Cart</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="mb-3 font-semibold">Contact</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2"><MapPin size={14} /> Islamabad, Pakistan</li>
          <li className="flex items-center gap-2"><Phone size={14} /> +92 300 0000000</li>
          <li className="flex items-center gap-2"><Mail size={14} /> hello@bookstore.com</li>
          <li><Link className="text-primary hover:underline" to="/contact">Send us a message</Link></li>
        </ul>
      </div>
    </div>

    <div className="border-t border-border py-4 text-center text-sm text-muted-foreground">
      © {currentYear} BookStore. All rights reserved.
    </div>
  </footer>
);

export default Footer;
