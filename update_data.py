import pandas as pd
import os
import glob
import re
from datetime import datetime

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')
RAW_HISTORY_PATH = os.path.join(DATA_DIR, 'raw_history.csv')
PROCESSED_TRENDS_PATH = os.path.join(DATA_DIR, 'processed_trends.csv')
WEEKLY_UPLOADS_DIR = os.path.join(DATA_DIR, 'weekly_uploads')

# Need Categories with Regex Patterns (Aligned with extract_needs.py)
NEED_CATEGORIES = {
    "Learning & Education": {
        "patterns": [
            r"how to start", r"where to start", r"beginner", r"explain like i'm 5", 
            r"too complex", r"don't understand", r"make it simple", r"tutorial",
            r"books for", r"course", r"learn"
        ]
    },
    "Hands-on Practice": {
        "patterns": [
            r"download", r"app", r"software", r"simulate", r"simulator", 
            r"can i run", r"how to use", r"code", r"programming", r"python", r"sdk"
        ]
    },
    "Career & Future": {
        "patterns": [
            r"job", r"career", r"salary", r"hiring", r"replace programmers", 
            r"will ai replace", r"future of work", r"study major", r"degree"
        ]
    },
    "Hardware & Collection": {
        "patterns": [
            r"buy", r"purchase", r"cost", r"price", r"where to buy", 
            r"chip", r"souvenir", r"model", r"at home", r"personal computer"
        ]
    },
    "Investment & Market": {
        "patterns": [
            r"stock", r"invest", r"share price", r"market", r"money", 
            r"buy shares", r"trading", r"microsoft stock", r"google stock"
        ]
    }
}

def categorize_comment(text):
    if not isinstance(text, str):
        return 'Uncategorized'
    
    text = text.lower()
    for category, info in NEED_CATEGORIES.items():
        pattern = "|".join(info['patterns'])
        if re.search(pattern, text):
            return category
    return 'Uncategorized'

def load_and_merge_data():
    # Load existing history
    if os.path.exists(RAW_HISTORY_PATH):
        try:
            # Use python engine to avoid C engine buffer overflow issues
            history_df = pd.read_csv(RAW_HISTORY_PATH, engine='python', on_bad_lines='skip')
        except Exception as e:
            print(f"Error reading history: {e}")
            history_df = pd.DataFrame()
    else:
        history_df = pd.DataFrame()

    # Load new uploads
    upload_files = glob.glob(os.path.join(WEEKLY_UPLOADS_DIR, '*.csv'))
    new_data_frames = []
    
    for file_path in upload_files:
        try:
            df = pd.read_csv(file_path, engine='python', on_bad_lines='skip')
            new_data_frames.append(df)
            print(f"Loaded {file_path}")
        except Exception as e:
            print(f"Error reading {file_path}: {e}")
    
    if new_data_frames:
        new_data = pd.concat(new_data_frames, ignore_index=True)
        # Combine with history
        if not history_df.empty:
            combined_df = pd.concat([history_df, new_data], ignore_index=True)
        else:
            combined_df = new_data
    else:
        combined_df = history_df

    # Deduplicate based on commentId
    if 'commentId' in combined_df.columns:
        combined_df.drop_duplicates(subset=['commentId'], keep='last', inplace=True)
    
    # --- ADDED: Pre-calculate Category and Date for raw history ---
    if 'text' in combined_df.columns:
        combined_df['Category'] = combined_df['text'].apply(categorize_comment)
    
    if 'publishedAt' in combined_df.columns:
        # Convert to datetime
        combined_df['publishedAt'] = pd.to_datetime(combined_df['publishedAt'], errors='coerce')
        # Create a string Date column for easy filtering
        combined_df['Date'] = combined_df['publishedAt'].dt.strftime('%Y-%m-%d')
    
    # Save back to raw history (now with Category and Date)
    combined_df.to_csv(RAW_HISTORY_PATH, index=False)
    print(f"Updated raw history saved to {RAW_HISTORY_PATH}. Total records: {len(combined_df)}")
    
    return combined_df

def process_trends(df):
    if df.empty:
        print("No data to process.")
        return

    # Ensure publishedAt is datetime (already done in load_and_merge_data but safe to keep checks)
    if 'publishedAt' not in df.columns:
         df['publishedAt'] = pd.to_datetime(df['publishedAt'], errors='coerce')

    # Drop rows with invalid dates
    df = df.dropna(subset=['publishedAt'])

    # Categorize (Already done in load_and_merge_data, but if run separately...)
    if 'Category' not in df.columns:
        if 'text' in df.columns:
            df['Category'] = df['text'].apply(categorize_comment)
        else:
            print("Error: 'text' column missing.")
            return

    # Extract date (daily granularity) if not exists
    if 'Date' not in df.columns:
        df['Date'] = df['publishedAt'].dt.date
    
    # Aggregate
    trends = df.groupby(['Date', 'Category']).size().reset_index(name='Count')
    
    # Save processed trends
    trends.to_csv(PROCESSED_TRENDS_PATH, index=False)
    print(f"Processed trends saved to {PROCESSED_TRENDS_PATH}.")
    
    # --- ADDED: Process Keyword Trends ---
    process_keyword_trends(df)

def process_keyword_trends(df):
    print("Processing keyword trends...")
    
    # Top keywords to track (from keywords_top.csv, hardcoded here for simplicity or loaded)
    # Ideally, we load this from keywords_top.csv, but for this task, we can pick the top interesting ones
    # filtering out stop words like 'don', 'now', 'only' etc.
    target_keywords = ['computer', 'run', 'understand', 'world', 'chip', 'microsoft', 'real', 'future', 'quantum', 'google', 'ibm', 'nvidia']
    
    keyword_data = []
    
    # Ensure text column exists and fill NA
    if 'text' not in df.columns:
        return
        
    df = df.copy()
    df.loc[:, 'text'] = df['text'].fillna('').astype(str).str.lower()
    
    # Iterate over each date
    for date, group in df.groupby('Date'):
        # Combine all text for that day (optimization) or iterate
        # Iterating is safer for accurate counts
        daily_counts = {k: 0 for k in target_keywords}
        
        for text in group['text']:
            for keyword in target_keywords:
                if keyword in text:
                    daily_counts[keyword] += 1
        
        for keyword, count in daily_counts.items():
            if count > 0:
                keyword_data.append({'Date': date, 'Category': keyword, 'Count': count})
                
    keyword_df = pd.DataFrame(keyword_data)
    
    if not keyword_df.empty:
        # Save to a new file for keyword trends
        keyword_trends_path = os.path.join(DATA_DIR, 'keyword_trends.csv')
        keyword_df.to_csv(keyword_trends_path, index=False)
        print(f"Keyword trends saved to {keyword_trends_path}")

def main():
    print("Starting data update...")
    df = load_and_merge_data()
    process_trends(df)
    print("Data update complete.")

if __name__ == "__main__":
    main()
