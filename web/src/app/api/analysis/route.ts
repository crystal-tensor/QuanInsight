import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const word = searchParams.get('word');

    if (!category) {
        return NextResponse.json({ error: 'Missing category param' }, { status: 400 });
    }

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
    
    // Filter by category
    const filtered = rows.filter(row => row.Category === category);
    
    // Stop words list (basic English)
    const stopWords = new Set([
        'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
        'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there',
        'their', 'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time', 'no',
        'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then',
        'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well',
        'way', 'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'is', 'are', 'was', 'were', 'has', 'had', 'been',
        'am', 'does', 'did', 'being', 'having', 'should', 'might', 'must'
    ]);

    // Calculate Word Frequency
    const wordCounts: Record<string, number> = {};
    
    filtered.forEach(row => {
        if (!row.text) return;
        // Normalize text: remove punctuation, convert to lowercase
        const words = row.text.toLowerCase()
            .replace(/[^\w\s]/g, '')
            .split(/\s+/)
            .filter((w: string) => w.length > 2 && !stopWords.has(w) && !/^\d+$/.test(w)); // Filter short words, stop words, and numbers
        
        words.forEach((word: string) => {
            wordCounts[word] = (wordCounts[word] || 0) + 1;
        });
    });

    // Convert to array and sort
    const sortedWords = Object.entries(wordCounts)
        .map(([word, count]) => ({ word, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 50); // Top 50 words

    let comments = filtered;
    if (word) {
        const lowerWord = word.toLowerCase();
        comments = filtered.filter(row => row.text && row.text.toLowerCase().includes(lowerWord));
    }

    return NextResponse.json({
        words: sortedWords,
        comments: comments.slice(0, 100) // Return first 100 filtered comments
    });

  } catch (error) {
    console.error('Error analyzing category:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
