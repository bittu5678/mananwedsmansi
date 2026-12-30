export const FloralCorner = ({
  className = "",
  position = "top-left",
}: {
  className?: string;
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}) => {
  const rotation =
    position === "top-right"
      ? "scale-x-[-1]"
      : position === "bottom-left"
        ? "scale-y-[-1]"
        : position === "bottom-right"
          ? "scale-[-1]"
          : "";

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none transition-all duration-700 ease-in-out hover:scale-110 hover:drop-shadow-[0_0_15px_rgba(245,158,11,0.5)] ${rotation} ${className}`}
    >
      <defs>
        <filter id="golden-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      
      <g filter="url(#golden-glow)" className="group-hover:animate-pulse">
        <path
          d="M8 108C8 56 36 16 108 10"
          stroke="url(#gold-gradient)"
          strokeWidth="2"
          strokeOpacity="0.9"
        />
        <path
          d="M16 92C22 52 46 28 92 20"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeOpacity="0.7"
          strokeDasharray="4 5"
          className="animate-[dash_10s_linear_infinite]"
        />
        {/* Lotus / floral petals */}
        <path
          d="M24 24C14 14 14 6 24 6C34 6 34 14 24 24Z"
          fill="url(#gold-gradient)"
          fillOpacity="0.4"
          stroke="#FDE68A"
          strokeWidth="1.5"
        />
        <path
          d="M24 24C14 34 6 34 6 24C6 14 14 14 24 24Z"
          fill="currentColor"
          fillOpacity="0.3"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M24 24C34 34 38 24 44 18C34 14 28 18 24 24Z"
          fill="url(#gold-gradient)"
          fillOpacity="0.35"
          stroke="#FDE68A"
          strokeWidth="1.5"
        />
        <circle cx="24" cy="24" r="4" fill="#FDE68A" fillOpacity="0.9" />
        <circle cx="52" cy="14" r="3" fill="currentColor" fillOpacity="0.7" />
        <circle cx="14" cy="52" r="3" fill="currentColor" fillOpacity="0.7" />
      </g>
    </svg>
  );
};

export const OrnamentalDivider = ({
  light = false,
  className = "",
}: {
  light?: boolean;
  className?: string;
}) => {
  const lineColor = light ? "bg-gradient-to-r from-transparent via-amber-200/50 to-transparent" : "bg-gradient-to-r from-transparent via-amber-400/60 to-transparent";
  const motifColor = light ? "text-amber-200" : "text-amber-400";

  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-4 group/divider ${className}`}
    >
      <span className={`h-[1px] w-16 sm:w-24 ${lineColor} group-hover/divider:animate-pulse`} />
      
      {/* Floating Center Motif */}
      <div className="relative flex items-center justify-center">
        {/* Glow behind motif */}
        <div className={`absolute inset-0 blur-[8px] rounded-full opacity-0 group-hover/divider:opacity-100 transition-opacity duration-500 bg-current ${motifColor}`} />
        
        <svg
          viewBox="0 0 36 20"
          className={`w-10 h-6 ${motifColor} drop-shadow-sm transition-transform duration-700 ease-in-out group-hover/divider:-translate-y-1 group-hover/divider:scale-110 animate-[bounce_3s_ease-in-out_infinite]`}
          fill="none"
        >
          <path
            d="M18 2C20.5 6.5 23.5 9.5 28 10C23.5 10.5 20.5 13.5 18 18C15.5 13.5 12.5 10.5 8 10C12.5 9.5 15.5 6.5 18 2Z"
            fill="currentColor"
            fillOpacity="0.4"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="4" cy="10" r="2.5" fill="currentColor" fillOpacity="0.9" />
          <circle cx="32" cy="10" r="2.5" fill="currentColor" fillOpacity="0.9" />
        </svg>
      </div>
      
      <span className={`h-[1px] w-16 sm:w-24 ${lineColor} group-hover/divider:animate-pulse`} />
    </div>
  );
};

const PETALS = [
  { left: "8%", size: 18, duration: "18s", delay: "0s", color: "hsl(345 80% 75% / 0.8)", blur: "none" },
  { left: "15%", size: 12, duration: "22s", delay: "3s", color: "hsl(38 90% 65% / 0.7)", blur: "blur-[1px]" },
  { left: "25%", size: 22, duration: "20s", delay: "6s", color: "hsl(345 70% 70% / 0.75)", blur: "none" },
  { left: "38%", size: 14, duration: "25s", delay: "1.5s", color: "hsl(35 85% 70% / 0.6)", blur: "blur-[2px]" },
  { left: "52%", size: 20, duration: "19s", delay: "8s", color: "hsl(345 75% 80% / 0.8)", blur: "none" },
  { left: "65%", size: 15, duration: "23s", delay: "4s", color: "hsl(38 85% 60% / 0.7)", blur: "blur-[1px]" },
  { left: "78%", size: 24, duration: "21s", delay: "2s", color: "hsl(345 65% 75% / 0.7)", blur: "blur-[1px]" },
  { left: "88%", size: 13, duration: "17s", delay: "7s", color: "hsl(345 80% 85% / 0.8)", blur: "none" },
  { left: "95%", size: 16, duration: "24s", delay: "5s", color: "hsl(38 80% 70% / 0.6)", blur: "blur-[2px]" },
];

export const FloatingPetals = ({ enabled }: { enabled: boolean }) => {
  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-30">
      <style>{`
        @keyframes fall-and-sway {
          0% { transform: translateY(-10vh) translateX(0) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          50% { transform: translateY(50vh) translateX(30px) rotate(180deg); }
          90% { opacity: 1; }
          100% { transform: translateY(110vh) translateX(-20px) rotate(360deg); opacity: 0; }
        }
      `}</style>
      
      {PETALS.map((petal, idx) => (
        <span
          key={idx}
          className="absolute top-0"
          style={{
            left: petal.left,
            width: `${petal.size}px`,
            height: `${petal.size * 1.3}px`,
            animation: `fall-and-sway ${petal.duration} linear infinite`,
            animationDelay: petal.delay,
            filter: `drop-shadow(0px 4px 6px rgba(0,0,0,0.25)) ${petal.blur}`,
          }}
        >
          <svg viewBox="0 0 20 24" className="w-full h-full" fill="none">
            <defs>
              <linearGradient id={`petal-grad-${idx}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={petal.color} stopOpacity="1" />
                <stop offset="100%" stopColor={petal.color} stopOpacity="0.6" />
              </linearGradient>
            </defs>
            <path
              d="M10 1C15.5 6 18 12.5 15.5 18.5C13.5 22.5 6.5 22.5 4.5 18.5C2 12.5 4.5 6 10 1Z"
              fill={`url(#petal-grad-${idx})`}
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="0.5"
            />
          </svg>
        </span>
      ))}
    </div>
  );
};