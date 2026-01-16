import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
        return NextResponse.json({ error: 'Missing query param' }, { status: 400 });
    }

    const searchTerm = query.replace(/　/g, ' ').toLowerCase();
    const keywords = searchTerm.split(/\s+/).filter(k => k.length > 0);
    
    console.log(`Search Query: "${query}", Keywords: ${JSON.stringify(keywords)}`);

    // Path to the RAW history file
    const filePath = path.join(process.cwd(), '../data/raw_history.csv');
    
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Data file not found' }, { status: 404 });
    }

    // Read file
    const fileContent = fs.readFileSync(filePath, 'utf8');
    
    const parsed = Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
    });

    const rows = parsed.data as any[];
    
    // Filter by search term (AND logic for multiple keywords)
    const matches = rows.filter(row => {
        if (!row.text) return false;
        const text = row.text.toLowerCase();
        return keywords.every(keyword => text.includes(keyword));
    });
    
    console.log(`Matches found: ${matches.length}`);

    // Calculate Trend
    // Group by Date
    const trendMap: Record<string, number> = {};
    matches.forEach(row => {
        const date = row.Date; // Date is YYYY-MM-DD
        if (date) {
            trendMap[date] = (trendMap[date] || 0) + 1;
        }
    });

    // Convert to DataPoint[]
    const trend = Object.entries(trendMap).map(([date, count]) => ({
        Date: date,
        Category: query, // Use the search query as the category name
        Count: count
    })).sort((a, b) => new Date(a.Date).getTime() - new Date(b.Date).getTime());

    return NextResponse.json({
        count: matches.length,
        comments: matches,
        trend: trend
    });

  } catch (error) {
    console.error('Error searching comments:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
