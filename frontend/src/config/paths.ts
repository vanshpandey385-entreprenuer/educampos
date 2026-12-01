/**
 * Page URLs.
 *
 * Every page is a real Next.js route: a folder under src/app/(app)/ that holds a page.tsx.
 *   Overview            ->  /dashboard      (src/app/(app)/dashboard/page.tsx)
 *   Students            ->  /students       (src/app/(app)/students/page.tsx)
 *   Teacher attendance  ->  /teacher-attendance
 *
 * The menu (navigation.ts) names pages by id. This file converts between a page id and its address,
 * so menu links and "go to page" buttons always point at a real route.
 */

/** The page id of the home screen of every role. */
const HOME_ID = "overview";

/** The address folder of the home screen. */
const HOME_PATH_NAME = "dashboard";

/** The address of the sign-in page. */
export const LOGIN_PATH = "/login";

/** The address every role lands on after signing in. */
export const DASHBOARD_PATH = "/" + HOME_PATH_NAME;

/** "overview" -> "/dashboard", "students" -> "/students". */
export function pageIdToPath(pageId: string): string {
  return "/" + (pageId === HOME_ID ? HOME_PATH_NAME : pageId);
}

/** "/dashboard" -> "overview", "/students/" -> "students", "/" -> "". */
export function pathToPageId(pathname: string): string {
  const name = pathname.replace(/^\/+|\/+$/g, "");
  return name === HOME_PATH_NAME ? HOME_ID : name;
}
