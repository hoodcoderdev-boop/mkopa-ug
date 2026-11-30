import Image from "next/image";

/**
 * The real M-KOPA wordmark (black ink, green ring with rising bars), with a
 * white-ink variant for the dark green panels.
 */
export function Logo({
  className = "",
  variant = "dark",
  showCountry = false,
}: {
  className?: string;
  variant?: "dark" | "light";
  showCountry?: boolean;
}) {
  return (
    <span className={`inline-flex flex-col items-start gap-1 ${className}`}>
      <Image
        src={variant === "light" ? "/mkopa-logo-light.png" : "/mkopa-logo.png"}
        alt="M-KOPA"
        width={540}
        height={129}
        priority
        className="h-6 w-auto sm:h-7"
      />
      {showCountry ? (
        <span
          className={`pl-0.5 text-[0.55rem] font-bold uppercase tracking-[0.34em] ${
            variant === "light" ? "text-white/55" : "text-ink/40"
          }`}
        >
          Uganda
        </span>
      ) : null}
    </span>
  );
}