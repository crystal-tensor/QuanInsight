import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), '../data/keyword_trends.csv');
    
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Keyword data file not found' }, { status: 404 });
    }

    const fileContent = fs.readFileSync(filePath, 'utf8');
    
    const parsed = Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
    });

    return NextResponse.json(parsed.data);
  } catch (error) {
    console.error('Error reading keyword data:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
