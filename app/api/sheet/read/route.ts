import { google } from "googleapis";
import { NextResponse } from "next/server";

export async function GET() {
    const auth = new google.auth.GoogleAuth({
        credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY as string),
        scopes: ["https://www.googleapis.com/auth/spreadsheets"]
    });
    const sheets = google.sheets({ version: "v4", auth});
    const spreadsheetId = process.env.GOOGLE_SHEET_ID as string;
    const range = "Sheet1!A:E";
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId,
            range
        });
        return NextResponse.json(response.data);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch data from Google Sheets" }, { status: 500 });
    }
}