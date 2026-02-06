import { withAuth } from "next-auth/middleware";

export default withAuth;

export const config = {
    // Protect all routes except public ones
    // For now protecting everything under / (except /api/auth, /_next, etc which make public by default in matcher logic usually)
    // Actually default matches all. We might want to exclude public assets.
    matcher: ["/((?!register|api|auth|static|.*\\..*|_next).*)"],
};
