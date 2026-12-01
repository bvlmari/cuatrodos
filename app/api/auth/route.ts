import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET as string;

export async function POST(req: NextRequest) {
    const { password } = await req.json();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (password === adminPassword) {
        const token = jwt.sign(
            { role: "admin" },
            JWT_SECRET,
            { expiresIn: "10h" }
        );
        const response = NextResponse.json({ success: true });
        response.cookies.set("auth_token", token, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 10 * 60 * 60,
        });
        return response;
    } else {
        return NextResponse.json({ unauthorized: true });
    }
}

// Cerrar sesión
export async function DELETE() {
    const response = NextResponse.json({ success: true });
    response.cookies.set("auth_token", "", { httpOnly: true, secure: true, sameSite: "strict", maxAge: 0 });
    return response;
}