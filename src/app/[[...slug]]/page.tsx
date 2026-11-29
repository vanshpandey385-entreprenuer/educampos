import { notFound } from "next/navigation";
import { AppRouter } from "@/routes/AppRouter";
import { AppStoreProvider } from "@/store/AppStore";

/**
 * Every address (/dashboard, /students, /fees ...) opens this one page.
 * AppRouter reads the address and shows the matching screen, so each screen has its own URL
 * and refreshing the browser keeps you on the same screen.
 */
export default function AppPage({ params }: { params: { slug?: string[] } }) {
  // An unknown /api/... address is an error, not the app.
  if (params.slug?.[0] === "api") notFound();

  return (
    <AppStoreProvider>
      <AppRouter />
    </AppStoreProvider>
  );
}
