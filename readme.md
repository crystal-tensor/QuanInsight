# Quantum Insight Monitor

**Dynamic Quantum Computing Demand Analysis Platform**

Quantum Insight Monitor is a sophisticated data analytics platform designed to track, categorize, and visualize public sentiment and trends regarding quantum computing. By analyzing user comments and discussions, it provides real-time insights into what the community is interested in—from learning resources to hardware acquisition and career opportunities.

## 🚀 Features

*   **📊 Interactive Dashboard**: Real-time visualization of trend evolution using dynamic charts (Recharts).
*   **🌍 Multi-language Support**: Seamless switching between English and Chinese (EN/ZH) for global accessibility.
*   **🏷️ Intelligent Categorization**: Automatic classification of user intent into key sectors:
    *   Learning & Education (渴望入门与科普)
    *   Hands-on Practice (动手实践与体验)
    *   Career & Future (职业发展与焦虑)
    *   Hardware & Collection (硬件购买与收藏)
    *   Investment & Market (投资与赚钱)
*   **⚛️ Quantum Aesthetic**: A modern, dark-mode UI inspired by quantum mechanics concepts (superposition, wave functions).
*   **🔍 Drill-Down Analysis**: Explore specific data points to view actual user comments and sources.
*   **🧪 Sentiment Analysis**: Experimental gauge for measuring community optimism vs. anxiety.

## 🛠️ Tech Stack

### Frontend
*   **Framework**: Next.js (App Router)
*   **Language**: TypeScript
*   **Styling**: Tailwind CSS
*   **Visualization**: Recharts
*   **Animations**: Framer Motion
*   **Icons**: Lucide React

### Data Processing & Backend
*   **Language**: Python 3
*   **Libraries**: Pandas (Data manipulation), RegEx (Pattern matching)
*   **Pipeline**: Automated scripts (`update_data.py`) to process raw CSV logs into trend metrics on every startup.

## 🏁 Getting Started

### Prerequisites
*   Node.js (v18+)
*   Python 3.8+
*   pip (Python package manager)

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/crystal-tensor/quantuminsight.git
    cd quantuminsight
    ```

2.  **Install Python Dependencies**
    Ensure you have `pandas` installed for the data processing script.
    ```bash
    pip install pandas
    ```

3.  **Install Frontend Dependencies**
    ```bash
    cd web
    npm install
    ```

### Running the Application

To start the development server (which automatically updates data):

```bash
cd web
npm run dev
```

The application will be available at **http://localhost:6612**.

## 📂 Project Structure

```
quantuminsight/
├── data/                   # Data storage (CSV files)
│   ├── raw_history.csv     # Collected user comments
│   ├── processed_trends.csv# Aggregated trend data
│   └── ...
├── web/                    # Next.js Frontend application
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── app/            # App Router pages and API
│   │   ├── components/     # Reusable UI components
│   │   └── lib/            # Utilities and i18n logic
│   └── ...
├── update_data.py          # Core Python script for data processing
├── extract_needs.py        # Utility for refining categorization rules
└── README.md               # Project documentation
```

## 📬 Contact

**Wave Function Design**
Email: [wavefunction61@gmail.com](mailto:wavefunction61@gmail.com)

---
*Powered by Quantum Insight Analysis Engine*
