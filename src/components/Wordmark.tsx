export function Wordmark({ className = "h-6 w-auto", inverse = false }: { className?: string; inverse?: boolean }) {
  const fill = inverse ? "#FFFFFF" : "#121212";
  return (
    <svg className={className} viewBox="0 0 196 32" role="img" aria-label="Soledrop" xmlns="http://www.w3.org/2000/svg">
      <text
        x="0" y="23"
        fontFamily="Inter, Helvetica Neue, Arial, sans-serif"
        fontSize="24" fontWeight="800" letterSpacing="3.5"
        fill={fill}
      >SOLEDROP</text>
    </svg>
  );
}
