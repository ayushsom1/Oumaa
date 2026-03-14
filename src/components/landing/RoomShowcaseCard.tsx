import Image from "next/image";
import Link from "next/link";

export function RoomShowcaseCard({
  title,
  description,
  imageSrc,
  features,
  href,
}: {
  title: string;
  description: string;
  imageSrc: string;
  features?: string[];
  href?: string;
}) {
  const hasFeatures = features && features.length > 0;
  const isClickable = hasFeatures || !!href;
  const linkHref = href || "/login";

  /* ── Card with features (rooms page style) ── */
  if (hasFeatures) {
    const card = (
      <>
        <div className="relative w-full aspect-[4/3] bg-[#0a0a0a] overflow-hidden">
          <Image
            src={imageSrc}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, 33vw"
          />
        </div>

        <div className="flex flex-col flex-1 p-5 sm:p-6">
          <h3 className="text-lg font-serif font-normal tracking-tight text-foreground">
            {title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {description}
          </p>

          <ul className="mt-4 space-y-2.5 flex-1">
            {features.map((f) => (
              <li
                key={f}
                className="flex items-start gap-2.5 text-sm text-muted/90 leading-relaxed"
              >
                <span className="mt-1.5 w-1 h-1 rounded-full bg-foreground/40 shrink-0" />
                {f}
              </li>
            ))}
          </ul>

          <div
            className="mt-6 w-full text-center py-2.5 rounded-full
                       bg-[#5B7FD6] text-white text-sm font-medium tracking-wide
                       group-hover:bg-[#4A6BC2] transition-all duration-300
                       group-hover:shadow-[0_0_16px_rgba(91,127,214,0.35)]"
          >
            Login to Continue
          </div>
        </div>
      </>
    );

    return (
      <Link
        href={linkHref}
        className="group flex flex-col rounded-2xl border border-border/50 bg-card overflow-hidden
                   transition-all duration-300 hover:shadow-xl hover:border-[rgba(212,168,67,0.25)]
                   hover:-translate-y-1"
      >
        {card}
      </Link>
    );
  }

  /* ── Simple card (home page / other pages) ── */
  const simple = (
    <>
      <div
        className="relative w-full aspect-square rounded-2xl bg-[#0a0a0a] overflow-hidden
                    transition-all duration-500 group-hover:scale-[1.02]"
        style={{
          boxShadow:
            "0 0 0 1px rgba(212,168,67,0.1), inset 0 1px 0 rgba(255,255,255,0.03)",
        }}
      >
        <Image
          src={imageSrc}
          alt={title}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, 33vw"
        />
      </div>
      <h3 className="mt-5 text-xl font-serif font-normal tracking-tight text-foreground">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted sm:max-w-[260px]">
        {description}
      </p>
    </>
  );

  if (isClickable) {
    return (
      <Link href={linkHref} className="group flex flex-col cursor-pointer">
        {simple}
      </Link>
    );
  }

  return (
    <div className="group flex flex-col">
      {simple}
    </div>
  );
}
