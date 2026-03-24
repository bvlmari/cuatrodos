import { google } from "googleapis";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const auth = new google.auth.GoogleAuth({
        credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY as string),
        scopes: ["https://www.googleapis.com/auth/spreadsheets"]
    });
    const sheets = google.sheets({ version: "v4", auth});
    const spreadsheetId = process.env.GOOGLE_SHEET_ID as string;
    const range = "Sheet1!A:F";
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId,
            range
        });
        const data = response.data;
        const { searchParams } = new URL(request.url);
        const slug = searchParams.get("slug");
        if (slug && data.values) {
            const postRow = data.values.find(row => row[2] === `${slug}`);
            if (postRow) {
                return NextResponse.json({
                    id: postRow[0],
                    title: postRow[1],
                    slug: postRow[2],
                    location: postRow[3],
                    images: postRow[4],
                    caption: postRow[5],
                });
            } else {
                return NextResponse.json({error: "Post not found"}, {status: 404});
            }
        } 
        return NextResponse.json(response.data);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch data from Google Sheets" }, { status: 500 });
    }
}