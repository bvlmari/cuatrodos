import { google } from "googleapis";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    const body = await req.json();
    const auth = new google.auth.GoogleAuth({
        credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY as string),
        scopes: ["https://www.googleapis.com/auth/spreadsheets"]
    });
    const sheets = google.sheets({ version: "v4", auth});
    const spreadsheetId = process.env.GOOGLE_SHEET_ID as string;
    const range = "Sheet1!A:D";

    await sheets.spreadsheets.values.append({
        spreadsheetId,
        range,
        valueInputOption: "RAW",
        requestBody: {
            values: [body.row], // e.g. { row: ["value1", "value2"] }
        },
    });

    return NextResponse.json({ success: true });
}