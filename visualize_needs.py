import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Setup Chinese Font
plt.rcParams['font.sans-serif'] = ['Heiti TC', 'PingFang SC', 'Arial Unicode MS']
plt.rcParams['axes.unicode_minus'] = False

def visualize_user_needs(csv_file):
    print("正在生成用户需求图表...")
    try:
        df = pd.read_csv(csv_file)
    except Exception as e:
        print(f"Error reading CSV: {e}")
        return

    # Sort by count
    df = df.sort_values("热度(提及数)", ascending=False)

    # --- 1. Bar Chart ---
    plt.figure(figsize=(10, 6))
    sns.set_theme(style="whitegrid")
    # Reset font after seaborn theme override
    plt.rcParams['font.sans-serif'] = ['Heiti TC', 'PingFang SC', 'Arial Unicode MS']
    
    barplot = sns.barplot(x="热度(提及数)", y="需求类别", data=df, palette="viridis")
    
    plt.title("用户核心需求热度排行", fontsize=16, pad=20)
    plt.xlabel("提及次数", fontsize=12)
    plt.ylabel("需求类别", fontsize=12)
    
    # Add value labels
    for i, v in enumerate(df["热度(提及数)"]):
        barplot.text(v + 10, i, str(v), color='black', va='center')

    plt.tight_layout()
    plt.savefig("user_needs_chart.png", dpi=300)
    print("已保存图表: user_needs_chart.png")

    # --- 2. Table Image ---
    plt.figure(figsize=(12, 6))
    plt.axis('off')
    
    # Select columns for table
    table_data = df[["需求类别", "热度(提及数)", "需求说明"]]
    
    # Create table
    the_table = plt.table(cellText=table_data.values,
                          colLabels=table_data.columns,
                          cellLoc='left',
                          loc='center',
                          colColours=["#f2f2f2"] * 3)
    
    the_table.auto_set_font_size(False)
    the_table.set_fontsize(11)
    the_table.scale(1, 2)  # Adjust row height
    
    # Adjust column widths
    the_table.auto_set_column_width([0, 1]) # Auto width for first two columns
    # Manually set width for Description column to avoid too wide
    # This is tricky in matplotlib, usually auto is fine or we iterate
    
    plt.title("用户核心需求详细清单", fontsize=16, pad=20)
    plt.tight_layout()
    plt.savefig("user_needs_table.png", dpi=300, bbox_inches='tight')
    print("已保存表格图片: user_needs_table.png")

if __name__ == "__main__":
    visualize_user_needs("user_needs_cn.csv")
