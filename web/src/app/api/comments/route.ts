import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const category = searchParams.get('category');

    if (!date || !category) {
        return NextResponse.json({ error: 'Missing date or category params' }, { status: 400 });
    }

    // Path to the RAW history file
    const filePath = path.join(process.cwd(), '../data/raw_history.csv');
    
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Data file not found' }, { status: 404 });
    }

    // Read file (For large files, streaming is better, but 50k rows is okay for synchronous read in this prototype)
    const fileContent = fs.readFileSync(filePath, 'utf8');
    
    const parsed = Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false, // Keep strings as strings
    });

    const rows = parsed.data as any[];
    
    // Filter
    const filtered = rows.filter(row => {
        // Ensure date matches (row.Date is YYYY-MM-DD string)
        if (row.Date !== date) return false;
        // Ensure category matches
        if (row.Category !== category) return false;
        return true;
    });

    return NextResponse.json(filtered);
  } catch (error) {
    console.error('Error reading comments:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
