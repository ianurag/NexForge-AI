export function AuthBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-48 top-[8%] h-[560px] w-[560px] rounded-full bg-brand/25 blur-[150px]" />
      <div className="absolute -right-32 -top-40 h-[520px] w-[520px] rounded-full bg-accent/20 blur-[150px]" />
      <div className="absolute -bottom-56 left-[18%] h-[500px] w-[760px] rounded-full bg-accent/12 blur-[140px]" />
      <div className="absolute inset-0 nf-bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent" />
    </div>
  );
}
