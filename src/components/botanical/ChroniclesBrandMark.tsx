import { BotanicalSprig } from "@/components/botanical/BotanicalSprig";

export function ChroniclesBrandMark({
  title = "Smart Pemira",
  subtitle = "Poltek CWE",
  tone = "light",
  size = "md",
}: {
  title?: string;
  subtitle?: string;
  tone?: "light" | "field";
  size?: "sm" | "md" | "lg";
}) {
  const isField = tone === "field";
  const sprigSize = size === "lg" ? 40 : size === "sm" ? 26 : 32;
  const titleCls =
    size === "lg"
      ? "text-[1.45rem]"
      : size === "sm"
        ? "text-[1rem]"
        : "text-[1.15rem]";

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex shrink-0 items-center justify-center rounded-[10px] border px-1.5 py-1 ${
          isField
            ? "border-[#D5CFC2]/40 bg-[#F1EBE0]"
            : "border-[#D7CEC0] bg-[#FBF7F0]"
        }`}
      >
        <BotanicalSprig size={sprigSize} />
      </div>
      <div className="min-w-0 leading-tight">
        <p
          className={`font-display font-bold tracking-[-0.025em] ${titleCls} ${
            isField ? "text-[#F6F1E6]" : "text-[#1E1B18]"
          }`}
        >
          {title}
        </p>
        <p
          className={`mt-0.5 text-[0.76rem] ${
            isField ? "text-[#D5CFC2]" : "text-[#554E45]"
          }`}
        >
          <span className="font-serif-brand">Chronicles</span>
          {subtitle ? ` · ${subtitle}` : ""}
        </p>
      </div>
    </div>
  );
}
