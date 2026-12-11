import { BookOpen } from "lucide-react";

// the white card in the middle of the login / sign up pages
const AuthCard = ({ title, subtitle, children, footer }) => (
  <div className="grid min-h-[calc(100vh-4rem)] place-items-center bg-muted px-4 py-10">
    <div className="w-full max-w-md rounded-2xl border border-border bg-background p-8 shadow-xl">
      <div className="mb-6 text-center">
        <span className="mx-auto mb-3 grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
          <BookOpen />
        </span>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {children}
      {footer && <div className="mt-6 text-center text-sm">{footer}</div>}
    </div>
  </div>
);

export default AuthCard;
