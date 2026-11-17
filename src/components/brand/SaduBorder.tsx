/**
 * Sadu weaving strip. Brand rule: use as borders, headers and trims — never behind text.
 */
export function SaduBorder({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`h-3 w-full ${className}`}
      style={{
        backgroundColor: "#B23A2E",
        backgroundImage: [
          // pearl diamonds
          "linear-gradient(45deg, transparent 35%, #F6F0E4 35%, #F6F0E4 42%, transparent 42%, transparent 58%, #F6F0E4 58%, #F6F0E4 65%, transparent 65%)",
          "linear-gradient(-45deg, transparent 35%, #F6F0E4 35%, #F6F0E4 42%, transparent 42%, transparent 58%, #F6F0E4 58%, #F6F0E4 65%, transparent 65%)",
          // dark edges
          "linear-gradient(to bottom, #3a1612 0 2px, transparent 2px calc(100% - 2px), #3a1612 calc(100% - 2px))",
        ].join(","),
        backgroundSize: "12px 12px, 12px 12px, 100% 100%",
      }}
    />
  );
}
