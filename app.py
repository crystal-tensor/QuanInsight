import streamlit as st
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import os
import shutil
from datetime import datetime

# --- Configuration & Aesthetics ---
st.set_page_config(
    page_title="Quantum Insight Monitor",
    page_icon="⚛️",
    layout="wide",
    initial_sidebar_state="expanded",
)

# Custom CSS for Quantum Aesthetic
st.markdown("""
<style>
    /* Background */
    .stApp {
        background-color: #050510;
        color: #E0E0E0;
    }
    
    /* Sidebar */
    [data-testid="stSidebar"] {
        background-color: #0A0A15;
        border-right: 1px solid #1F1F30;
    }
    
    /* Text Colors */
    h1, h2, h3, h4, h5, h6, span, div, p {
        color: #E0E0E0 !important;
    }
    
    /* Metric Cards */
    [data-testid="stMetricValue"] {
        color: #00F3FF !important;
        text-shadow: 0 0 10px rgba(0, 243, 255, 0.5);
    }
    
    /* Buttons */
    .stButton>button {
        color: #050510 !important;
        background-color: #00F3FF !important;
        border: none;
        box-shadow: 0 0 10px rgba(0, 243, 255, 0.3);
    }
    
    /* Input/Select/Upload */
    .stSelectbox, .stFileUploader {
        color: #E0E0E0;
    }
    
</style>
""", unsafe_allow_html=True)

# --- Constants & Colors ---
DEFAULT_COLORS = [
    '#00F3FF', '#BC13FE', '#FF2A6D', '#FFD700', '#FF8C00', '#00FF00', '#FF00FF', '#00FFFF'
]

FIXED_COLORS = {
    '渴望入门与科普': '#00F3FF',  # Cyan
    '动手实践与体验': '#BC13FE',  # Purple
    '硬件购买与收藏': '#FF2A6D',  # Red
    '投资与赚钱': '#FFD700',      # Gold
    '职业发展与焦虑': '#FF8C00',    # Dark Orange
    'Uncategorized': '#505050'     # Grey
}

def get_color_map(categories):
    color_map = FIXED_COLORS.copy()
    color_index = 0
    for cat in categories:
        if cat not in color_map:
            color_map[cat] = DEFAULT_COLORS[color_index % len(DEFAULT_COLORS)]
            color_index += 1
    return color_map

DATA_DIR = 'data'
PROCESSED_TRENDS_PATH = os.path.join(DATA_DIR, 'processed_trends.csv')
RAW_HISTORY_PATH = os.path.join(DATA_DIR, 'raw_history.csv')
WEEKLY_UPLOADS_DIR = os.path.join(DATA_DIR, 'weekly_uploads')

# --- Helper Functions ---
@st.cache_data
def load_data():
    if os.path.exists(PROCESSED_TRENDS_PATH):
        df = pd.read_csv(PROCESSED_TRENDS_PATH)
        df['Date'] = pd.to_datetime(df['Date'])
        return df
    return pd.DataFrame()

@st.cache_data
def load_raw_data():
    if os.path.exists(RAW_HISTORY_PATH):
        # Read only a subset or needed columns if large
        try:
            df = pd.read_csv(RAW_HISTORY_PATH, engine='python', on_bad_lines='skip')
            df['publishedAt'] = pd.to_datetime(df['publishedAt'])
            return df
        except:
            return pd.DataFrame()
    return pd.DataFrame()

def save_uploaded_file(uploaded_file):
    if not os.path.exists(WEEKLY_UPLOADS_DIR):
        os.makedirs(WEEKLY_UPLOADS_DIR)
    
    file_path = os.path.join(WEEKLY_UPLOADS_DIR, uploaded_file.name)
    with open(file_path, "wb") as f:
        f.write(uploaded_file.getbuffer())
    return file_path

def trigger_update_script():
    # Run the update script
    os.system(f"python update_data.py")
    st.cache_data.clear()

# --- Layout ---

# Sidebar
with st.sidebar:
    st.title("⚛️ Quantum Insight")
    
    st.markdown("### Data Control")
    uploaded_file = st.file_uploader("Upload New Data (CSV)", type=['csv'])
    if uploaded_file is not None:
        if st.button("Process Upload"):
            with st.spinner("Collapsing wave function... (Processing Data)"):
                save_uploaded_file(uploaded_file)
                trigger_update_script()
            st.success("Data Entangled Successfully!")
            st.rerun()

    st.markdown("---")
    page = st.radio("Navigation", ["Dashboard", "Trend Analysis", "Data Explorer"])
    
    st.markdown("---")
    st.caption(f"Last Updated: {datetime.now().strftime('%Y-%m-%d')}")

# Main Content
df_trends = load_data()

if page == "Dashboard":
    st.title("全景驾驶舱 (Dashboard)")
    
    if df_trends.empty:
        st.warning("No data available. Please upload data.")
    else:
        # Top Metrics
        col1, col2, col3 = st.columns(3)
        
        total_comments = df_trends['Count'].sum()
        latest_date = df_trends['Date'].max()
        # Calculate weekly growth (dummy logic for now as we might not have enough history)
        
        with col1:
            st.metric("Total Observed States (Comments)", f"{total_comments:,}")
        with col2:
            st.metric("Latest Observation", latest_date.strftime('%Y-%m-%d'))
        with col3:
            # Most popular category all time
            top_cat = df_trends.groupby('Category')['Count'].sum().idxmax()
            st.metric("Dominant Eigenstate", top_cat)

        # Superposition Evolution (Stacked Area Chart)
        st.subheader("Superposition Evolution")
        
        # Aggregate by week to smooth it out
        df_weekly = df_trends.groupby([pd.Grouper(key='Date', freq='W'), 'Category'])['Count'].sum().reset_index()
        
        # Dynamic Color Map
        all_cats = df_weekly['Category'].unique()
        color_map = get_color_map(all_cats)

        fig = px.area(df_weekly, x="Date", y="Count", color="Category",
                      color_discrete_map=color_map,
                      template="plotly_dark")
        
        fig.update_layout(
            paper_bgcolor='rgba(0,0,0,0)',
            plot_bgcolor='rgba(0,0,0,0)',
            xaxis_title="",
            yaxis_title="Mentions",
            legend_title_text=""
        )
        st.plotly_chart(fig, use_container_width=True)

elif page == "Trend Analysis":
    st.title("需求波函数 (Trend Analysis)")
    
    if df_trends.empty:
        st.warning("No data available.")
    else:
        categories = df_trends['Category'].unique().tolist()
        selected_cats = st.multiselect("Select Quantum States (Categories)", categories, default=categories)
        
        if selected_cats:
            filtered_df = df_trends[df_trends['Category'].isin(selected_cats)]
            
            # Daily or Weekly view
            granularity = st.select_slider("Time Granularity", options=["Day", "Week", "Month"], value="Week")
            
            freq_map = {"Day": "D", "Week": "W", "Month": "M"}
            df_chart = filtered_df.groupby([pd.Grouper(key='Date', freq=freq_map[granularity]), 'Category'])['Count'].sum().reset_index()

            # Dynamic Color Map
            all_cats_chart = df_chart['Category'].unique()
            color_map_chart = get_color_map(all_cats_chart)

            fig = px.line(df_chart, x="Date", y="Count", color="Category",
                          color_discrete_map=color_map_chart,
                          template="plotly_dark",
                          markers=True)
            
            # Glowing effect simulation (markers) and aesthetics
            fig.update_traces(line=dict(width=3))
            fig.update_layout(
                paper_bgcolor='rgba(0,0,0,0)',
                plot_bgcolor='rgba(0,0,0,0)',
                xaxis_title="",
                yaxis_title="Normalized Heat Index",
                hovermode="x unified",
                xaxis=dict(showgrid=True, gridcolor='#1F1F30'),
                yaxis=dict(showgrid=True, gridcolor='#1F1F30')
            )
            
            st.plotly_chart(fig, use_container_width=True)

elif page == "Data Explorer":
    st.title("微观态探针 (Data Explorer)")
    
    raw_df = load_raw_data()
    
    if raw_df.empty:
        st.warning("Raw data not found.")
    else:
        # Search
        search_term = st.text_input("Search Comments (Regex supported)")
        
        if search_term:
            filtered_raw = raw_df[raw_df['text'].str.contains(search_term, case=False, na=False)]
        else:
            filtered_raw = raw_df.head(100) # Show top 100 by default
            
        st.dataframe(filtered_raw[['publishedAt', 'text', 'likeCount']], use_container_width=True)
