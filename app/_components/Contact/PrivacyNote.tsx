import Link from "next/link";

export default function PrivacyNote({ className = "" }: { className?: string }) {
  return (
    <p className={`text-sm text-foreground/80 ${className}`}>
      We’ll only use your details to deal with your enquiry. Read our{" "}
      <Link href="/privacy" target="_blank" className="underline underline-offset-4">
        privacy policy
      </Link>
      .
    </p>
  );
}
