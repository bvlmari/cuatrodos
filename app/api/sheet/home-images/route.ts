import { google } from "googleapis";
import { NextResponse } from "next/server";
import { getDriveDirectUrl } from "@/app/utils/drive";

export async function GET() {
    const auth = new google.auth.GoogleAuth({
        credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY as string),
        scopes: ["https://www.googleapis.com/auth/spreadsheets"]
    });
    const sheets = google.sheets({ version: "v4", auth});
    const spreadsheetId = process.env.GOOGLE_SHEET_ID as string;
    const range = "HomeImgs!A:D";
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId,
            range
        });
        const data = response.data.values;
        const images = data?.slice(1).map(row => ({
            id: row[0],
            image_url: `/api/fetch-image?url=${encodeURIComponent(getDriveDirectUrl(row[1]))}`,
            order: Number(row[2]),
            image_blur: row[3]
        }));
        images?.sort((a, b) => a.order - b.order);

        return NextResponse.json(images);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch data from Google Sheets" }, { status: 500 });
    }
}