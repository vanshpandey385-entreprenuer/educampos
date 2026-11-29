/**
 * Page URLs.
 *
 * Every menu page has its own address, like a normal website:
 *   Overview            ->  /dashboard
 *   Students            ->  /students
 *   Teacher attendance  ->  /teacher-attendance
 *
 * The menu uses page ids (see navigation.ts). This file converts between an id and its URL.
 */

/** The page id of the home screen of every role. */
const HOME_ID = "overview";

/** The URL name of the home screen. */
const HOME_PATH_NAME = "dashboard";

/** The address of the sign-in page. */
export const LOGIN_PATH = "/login";

/** "overview" -> "/dashboard", "students" -> "/students". */
export function pageIdToPath(pageId: string): string {
  return "/" + (pageId === HOME_ID ? HOME_PATH_NAME : pageId);
}

/** "/dashboard" -> "overview", "/students/" -> "students", "/" -> "" (nothing chosen). */
export function pathToPageId(pathname: string): string {
  const name = pathname.replace(/^\/+|\/+$/g, "");
  return name === HOME_PATH_NAME ? HOME_ID : name;
}
