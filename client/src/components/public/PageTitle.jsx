// the grey title bar at the top of a page
const PageTitle = ({ title, subtitle, children }) => (
  <div className="border-b border-border bg-muted">
    <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-3 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  </div>
);

export default PageTitle;
