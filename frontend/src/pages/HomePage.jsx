export default function HomePage() {
  return (
    <main className="bg-navy-950 h-[calc(100dvh-84px)] w-full overflow-hidden">
      {/* Standalone Showroom Front Elevation — Zero Nearby Buildings, Full Screen Fit, Single Screen */}
      <section className="relative w-full h-full flex items-center justify-center overflow-hidden bg-navy-950">
        {/* Ambient backdrop only on narrow portrait mobile screens where contain preserves full signboard */}
        <img
          src="/images/showroom-front.jpg"
          alt=""
          aria-hidden="true"
          className="sm:hidden absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-85 pointer-events-none"
        />

        <img
          src="/images/showroom-front.jpg"
          alt="NEW INDIA MOTORS Multi-Brand EV Bike Showroom, Chennimalai"
          className="relative z-10 w-full h-full object-contain sm:object-cover object-center"
        />
      </section>
    </main>
  );
}
