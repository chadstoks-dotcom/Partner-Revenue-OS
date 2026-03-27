import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { spreadsheet_id, range } = await req.json();

    if (!spreadsheet_id) {
      return Response.json({ error: 'spreadsheet_id is required' }, { status: 400 });
    }

    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlesheets');

    const sheetRange = range || 'Sheet1';
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet_id}/values/${encodeURIComponent(sheetRange)}`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const err = await response.text();
      return Response.json({ error: `Google Sheets API error: ${err}` }, { status: response.status });
    }

    const data = await response.json();
    const rows = data.values || [];

    if (rows.length === 0) {
      return Response.json({ headers: [], rows: [] });
    }

    const headers = rows[0];
    const records = rows.slice(1).map((row) => {
      const record = {};
      headers.forEach((header, idx) => {
        record[header] = row[idx] || '';
      });
      return record;
    });

    return Response.json({ headers, rows: records });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});