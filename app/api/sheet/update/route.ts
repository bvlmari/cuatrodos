import { google } from "googleapis";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    const body = await req.json();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
        return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }
    const auth = new google.auth.GoogleAuth({
        credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY as string),
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    const sheets = google.sheets({ version: "v4", auth });

    const spreadsheetId = process.env.GOOGLE_SHEET_ID!;
    const sheetName = "Sheet1";

    // Find the row number for the given id (you may need to fetch all rows and search)
    const getRows = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: sheetName,
    });
    const rows = getRows.data.values || [];
    const rowIndex = rows.slice(1).findIndex((row) => row[0] === id);

    if (rowIndex === -1) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Google Sheets API uses 1-based row numbers and includes the header row
    const updateRowNumber = rowIndex + 2;

    // Get the sheetId for the given sheetName
    const sheetInfo = await sheets.spreadsheets.get({
        spreadsheetId,
    });
    const sheet = sheetInfo.data.sheets?.find(
        (s) => s.properties?.title === sheetName
    );
    const sheetId = sheet?.properties?.sheetId;
    if (sheetId === undefined) {
        return NextResponse.json({ error: "Sheet not found" }, { status: 404 });
    }

    await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${sheetName}!A${updateRowNumber}:Z${updateRowNumber}`,
        valueInputOption: "RAW",
        requestBody: {
            values: [body.row],
        },
    })

    return NextResponse.json({ success: true });
}