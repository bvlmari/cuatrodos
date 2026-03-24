import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { redirect } from "next/navigation";
import AdminPanel from "./AdminPanel";

const JWT_SECRET = process.env.JWT_SECRET!;

export default async function AdminPage() {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
        redirect("/");
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        if (typeof payload === "object" && payload.role !== "admin") {
            redirect("/");
        }
    } catch {
        redirect("/");
    }

    return <AdminPanel />;
}