import Link from "next/link";

/** Shown for any address that is not a page of the app. */
export default function NotFound() {
  return (
    <div className="boot">
      <div style={{ textAlign: "center" }}>
        <h1>Page not found</h1>
        <p>The address you opened does not exist.</p>
        <p>
          <Link href="/dashboard">Go to your dashboard</Link>
        </p>
      </div>
    </div>
  );
}
