import pandas as pd
import re

def extract_user_needs(comments_file):
    print("正在深入挖掘用户需求...")
    
    try:
        df = pd.read_csv(comments_file, engine='python', on_bad_lines='skip')
    except Exception as e:
        print(f"Error reading file: {e}")
        return

    # Define Need Categories with Regex Patterns (English -> Chinese Intent)
    need_categories = {
        "渴望入门与科普": {
            "patterns": [
                r"how to start", r"where to start", r"beginner", r"explain like i'm 5", 
                r"too complex", r"don't understand", r"make it simple", r"tutorial",
                r"books for", r"course", r"learn"
            ],
            "description": "用户希望找到低门槛的学习资料，不管是视频、书籍还是课程。"
        },
        "动手实践与体验": {
            "patterns": [
                r"download", r"app", r"software", r"simulate", r"simulator", 
                r"can i run", r"how to use", r"code", r"programming", r"python", r"sdk"
            ],
            "description": "用户不满足于理论，想亲自运行或模拟量子计算。"
        },
        "职业发展与焦虑": {
            "patterns": [
                r"job", r"career", r"salary", r"hiring", r"replace programmers", 
                r"will ai replace", r"future of work", r"study major", r"degree"
            ],
            "description": "用户担心失业，或想知道如何转行进入这个高薪领域。"
        },
        "硬件购买与收藏": {
            "patterns": [
                r"buy", r"purchase", r"cost", r"price", r"where to buy", 
                r"chip", r"souvenir", r"model", r"at home", r"personal computer"
            ],
            "description": "用户想买量子计算机（虽然不可能），或者是相关的周边模型/芯片。"
        },
        "投资与赚钱": {
            "patterns": [
                r"stock", r"invest", r"share price", r"market", r"money", 
                r"buy shares", r"trading", r"microsoft stock", r"google stock"
            ],
            "description": "用户想知道买哪只股票能蹭上量子计算的热度。"
        }
    }

    results = []
    
    # Process text
    df['text_lower'] = df['text'].astype(str).str.lower()

    print("\n" + "="*50)
    print("用户核心需求挖掘报告")
    print("="*50)

    for category, info in need_categories.items():
        pattern = "|".join(info['patterns'])
        matches = df[df['text_lower'].str.contains(pattern, regex=True, na=False)]
        count = len(matches)
        
        print(f"\n🏷️  需求类别：{category}")
        print(f"🔥 热度：{count} 条相关评论")
        print(f"📝 说明：{info['description']}")
        print(f"💬 典型用户原声：")
        
        # Get 3 short, representative samples
        samples = matches[matches['text'].str.len() < 150]['text'].head(3).tolist()
        for s in samples:
            print(f"   - \"{s.strip()}\"")
            
        results.append({
            "需求类别": category,
            "热度(提及数)": count,
            "需求说明": info['description'],
            "典型评论1": samples[0] if len(samples) > 0 else "",
            "典型评论2": samples[1] if len(samples) > 1 else "",
            "典型评论3": samples[2] if len(samples) > 2 else ""
        })

    # Save detailed CSV
    df_res = pd.DataFrame(results)
    df_res.to_csv("user_needs_cn.csv", index=False, encoding="utf-8-sig")
    print("\n已保存需求分析至: user_needs_cn.csv")

if __name__ == "__main__":
    extract_user_needs("comments_top.csv")
