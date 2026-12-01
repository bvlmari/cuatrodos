import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminPanel from "./AdminPanel";
import { AUTH_COOKIE, isAdminToken } from "../utils/auth";

export default async function AdminPage() {
    const cookieStore = await cookies();
    if (!isAdminToken(cookieStore.get(AUTH_COOKIE)?.value)) {
        redirect("/");
    }
    return <AdminPanel />;
}
