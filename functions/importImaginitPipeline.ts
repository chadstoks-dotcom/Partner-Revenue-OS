import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import * as XLSX from 'npm:xlsx@0.18.5';

const IMAGINIT_PARTNER_NAME = 'IMAGINiT Technologies';

function mapStage(forecastCategory) {
  const fc = (forecastCategory || '').toLowerCase();
  if (fc === 'commit') return 'Negotiation';
  if (fc === 'best case') return 'Proposal';
  if (fc === 'pipeline') return 'Qualified';
  if (fc === 'omitted' || fc === 'closed') return 'Closed Won';
  return 'Registered';
}

async function getOrCreatePartner(base44) {
  const partners = await base44.asServiceRole.entities.Partner.filter({ name: IMAGINIT_PARTNER_NAME });
  if (partners && partners.length > 0) {
    return partners[0];
  }
  // Create the partner if it doesn't exist
  const newPartner = await base44.asServiceRole.entities.Partner.create({
    name: IMAGINIT_PARTNER_NAME,
    tier: 'Gold',
    primary_contact_name: 'Tom Koons',
    primary_contact_email: 'tkoons@imaginit.com',
    status: 'Active',
    default_new_license_split: 20,
    default_renewal_split: 15,
  });
  return newPartner;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { file_url } = body;
    if (!file_url) {
      return Response.json({ error: 'No file_url provided' }, { status: 400 });
    }

    // Fetch the uploaded file
    const fileRes = await fetch(file_url);
    if (!fileRes.ok) {
      return Response.json({ error: 'Failed to fetch file from URL' }, { status: 400 });
    }
    const arrayBuffer = await fileRes.arrayBuffer();

    const workbook = XLSX.read(new Uint8Array(arrayBuffer), { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (!rows || rows.length === 0) {
      return Response.json({ error: 'No data found in file' }, { status: 400 });
    }

    // Ensure partner exists
    const partner = await getOrCreatePartner(base44);
    const partnerId = partner.id;

    // Group rows by Salesforce ID18 (unique account identifier)
    const groupedByAccount = {};
    for (const row of rows) {
      const accountId = row['Opportunity : Account Name : ID18'];
      if (!accountId) continue;
      if (!groupedByAccount[accountId]) {
        groupedByAccount[accountId] = [];
      }
      groupedByAccount[accountId].push(row);
    }

    // Load existing Deals for IMAGINiT for deduplication
    const existingDeals = await base44.asServiceRole.entities.Deal.filter({ partner_id: partnerId });
    const existingByAccountId = {};
    for (const deal of existingDeals) {
      if (deal.salesforce_account_id) {
        existingByAccountId[deal.salesforce_account_id] = deal;
      }
    }

    let created = 0;
    let updated = 0;

    for (const [accountId, lineItems] of Object.entries(groupedByAccount)) {
      const firstRow = lineItems[0];
      const totalRevenue = lineItems.reduce((sum, r) => sum + (parseFloat(r['Split Revenue (converted)']) || 0), 0);
      const totalMargin = lineItems.reduce((sum, r) => sum + (parseFloat(r['Split Margin (converted)']) || 0), 0);
      const totalQuantity = lineItems.reduce((sum, r) => sum + (parseInt(r['Quantity']) || 0), 0);

      const closeDate = firstRow['Close Date']
        ? new Date(firstRow['Close Date']).toISOString().split('T')[0]
        : null;

      const dealData = {
        company_name: firstRow['Opportunity : Account Name : Account Name'] || 'Unknown',
        opportunity_name: firstRow['Opportunity Name'] || '',
        use_case: firstRow['Forecast Breakdown'] || firstRow['Forecast Bucket'] || 'General',
        industry_vertical: 'Other',
        partner_id: partnerId,
        partner_name: IMAGINIT_PARTNER_NAME,
        salesforce_account_id: accountId,
        forecast_category: firstRow['Forecast Category'] || '',
        forecast_bucket: firstRow['Forecast Bucket'] || '',
        billing_state: firstRow['Opportunity : Account Name : Billing State/Province'] || '',
        account_owner: firstRow['Account Owner'] || '',
        customer_classification: firstRow['Opportunity : Account Name : Master Customer Classification'] || '',
        arr_estimate: totalRevenue,
        total_revenue: totalRevenue,
        total_margin: totalMargin,
        quantity: totalQuantity,
        expected_close_date: closeDate,
        stage: mapStage(firstRow['Forecast Category']),
        approval_status: 'Approved',
        notes: `Imported from Salesforce pipeline report. ${lineItems.length} line item(s).`,
      };

      const existing = existingByAccountId[accountId];
      if (existing) {
        await base44.asServiceRole.entities.Deal.update(existing.id, dealData);
        updated++;
      } else {
        await base44.asServiceRole.entities.Deal.create(dealData);
        created++;
      }
    }

    // Update partner totals
    const allDeals = await base44.asServiceRole.entities.Deal.filter({ partner_id: partnerId });
    const totalArr = allDeals.reduce((sum, d) => sum + (d.total_revenue || d.arr_estimate || 0), 0);
    await base44.asServiceRole.entities.Partner.update(partnerId, {
      total_arr: totalArr,
      active_deals: allDeals.length,
    });

    return Response.json({
      success: true,
      message: `Import complete. ${created} deals created, ${updated} deals updated.`,
      created,
      updated,
      total_accounts: Object.keys(groupedByAccount).length,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});