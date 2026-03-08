import Image from "next/image";

export function RoomShowcaseCard({
  title,
  description,
  imageSrc,
}: {
  title: string;
  description: string;
  imageSrc: string;
}) {
  return (
    <div className="group flex flex-col">
      <div
        className="relative w-full aspect-square rounded-2xl bg-[#0a0a0a] overflow-hidden
                    transition-all duration-500 hover:scale-[1.03]"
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
    </div>
  );
}
