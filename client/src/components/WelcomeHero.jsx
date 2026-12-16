import HeroArt from './HeroArt';

// Big greeting banner shown at the top of every dashboard
export default function WelcomeHero({ title, subtitle, children }) {
  return (
    <section className="hero px-6 py-7 sm:px-9 sm:py-9">
      <div className="relative z-10 max-w-xl">
        <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-2 text-sm font-medium text-muted sm:text-base">{subtitle}</p>}
        {children && <div className="mt-5 flex flex-wrap gap-3">{children}</div>}
      </div>
      <HeroArt className="pointer-events-none absolute -bottom-2 right-0 hidden h-[110%] w-auto opacity-95 sm:block md:right-6" />
    </section>
  );
}
