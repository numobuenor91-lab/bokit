export default function BokitLogo({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="brand-svg"
    >
      <rect width="64" height="64" rx="15" fill="#0f3d36" />
      <path
        fill="#f7f3ea"
        d="M18 14h16.5c6.4 0 10.6 3.7 10.6 9.3 0 3.7-1.9 6.4-5.1 7.8 3.9 1.3 6.2 4.4 6.2 8.7 0 6.2-4.7 10.2-11.5 10.2H18V14Z"
      />
      <rect x="25.5" y="21.5" width="11.5" height="21" rx="2.4" fill="#0f3d36" />
      <circle cx="31.25" cy="28.3" r="3" fill="#f7f3ea" />
      <path d="M27.3 39.2c0-2.6 1.8-4.5 3.95-4.5s3.95 1.9 3.95 4.5v.8h-7.9v-.8Z" fill="#f7f3ea" />
      <circle cx="50.5" cy="13.5" r="4.3" fill="#d5502a" />
    </svg>
  );
}
