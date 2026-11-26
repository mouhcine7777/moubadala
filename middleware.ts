import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/publier(.*)",
  "/messages(.*)",
  "/admin(.*)",
  "/ressources-professionnelles(.*)",
]);

// Public domains that show the "Site bientôt en ligne" page instead of the platform.
// Any other host (moubadala.vercel.app, localhost, demo subdomain...) shows the full site.
// To reopen the platform to the public: set COMING_SOON=false in Vercel and redeploy.
const HIDDEN_HOSTS = ["moubadala.ma", "www.moubadala.ma"];
const comingSoonEnabled = process.env.COMING_SOON !== "false";

export default clerkMiddleware(async (auth, req) => {
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();

  if (comingSoonEnabled && HIDDEN_HOSTS.includes(host)) {
    return NextResponse.rewrite(new URL("/bientot.html", req.url));
  }

  if (isProtectedRoute(req)) {
    await auth.protect();
  }

  // Keep the demo link out of Google while the platform is private.
  if (comingSoonEnabled) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
