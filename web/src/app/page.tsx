"use client";

import { useEffect, useState } from "react";
import dynamic from 'next/dynamic';
import {
  Activity,
  Database,
  Zap,
  Atom,
  TrendingUp,
  BarChart3,
  Search,
  Upload,
  X,
  ExternalLink,
  MessageSquare,
  Mail
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

const TrendChart = dynamic(() => import('@/components/TrendChart'), { ssr: false });
const AnalysisChart = dynamic(() => import('@/components/AnalysisChart'), { ssr: false });

interface DataPoint {
  Date: string;
  Category: string;
  Count: number;
}

interface Comment {
    videoId: string;
    commentId: string;
    text: string;
    publishedAt: string;
    likeCount: string;
}

import { useLanguage } from "@/lib/i18n/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function Home() {
  const { t } = useLanguage();
  const [currentView, setCurrentView] = useState("dashboard");
  const [data, setData] = useState<DataPoint[]>([]);
  const [filteredData, setFilteredData] = useState<DataPoint[]>([]);
  const [timeRange, setTimeRange] = useState("ALL");
  const [trendTimeRange, setTrendTimeRange] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [totalMentions, setTotalMentions] = useState(0);
  const [dominantTrend, setDominantTrend] = useState("Loading...");
  
  // Keyword Trends State
  const [keywordData, setKeywordData] = useState<DataPoint[]>([]);
  const [filteredKeywordData, setFilteredKeywordData] = useState<DataPoint[]>([]);
  const [loadingKeywords, setLoadingKeywords] = useState(false);

  // Drill Down State
  const [selectedCell, setSelectedCell] = useState<{date: string, category: string} | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);

  // Search State
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResult, setSearchResult] = useState<{count: number, comments: Comment[], trend: DataPoint[]} | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchTimeRange, setSearchTimeRange] = useState("ALL");
  const [filteredSearchTrend, setFilteredSearchTrend] = useState<DataPoint[]>([]);

  // Category Analysis State
  const [analysisResult, setAnalysisResult] = useState<{words: {word: string, count: number}[], comments: Comment[]} | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzingCategory, setAnalyzingCategory] = useState("");
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/data");
        const jsonData = await res.json();
        
        if (Array.isArray(jsonData)) {
            // Filter out any empty rows or errors
            const validData = jsonData.filter(item => item.Date && item.Category && item.Count);
            
            // Sort by date to ensure correct time filtering
            validData.sort((a, b) => new Date(a.Date).getTime() - new Date(b.Date).getTime());

            setData(validData);
            setFilteredData(validData); // Initial state
            
            // Calculate metrics
            const total = validData.reduce((acc: number, item: any) => acc + (Number(item.Count) || 0), 0);
            setTotalMentions(total);

            // Find dominant trend
            const catCounts: Record<string, number> = {};
            validData.forEach((item: any) => {
                catCounts[item.Category] = (catCounts[item.Category] || 0) + (Number(item.Count) || 0);
            });
            const topCat = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0];
            setDominantTrend(topCat ? topCat[0] : "None");
        }
      } catch (error) {
        console.error("Failed to fetch data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);
  
  // Fetch Keyword Data when view changes to trends
  useEffect(() => {
    if (currentView === "trends" && keywordData.length === 0) {
        const fetchKeywords = async () => {
            setLoadingKeywords(true);
            try {
                const res = await fetch("/api/keywords");
                const json = await res.json();
                if (Array.isArray(json)) {
                     // Filter out any empty rows or errors
                    const validData = json.filter(item => item.Date && item.Category && item.Count);
                    // Sort
                    validData.sort((a, b) => new Date(a.Date).getTime() - new Date(b.Date).getTime());
                    setKeywordData(validData);
                    setFilteredKeywordData(validData);
                }
            } catch (e) {
                console.error("Failed to fetch keywords", e);
            } finally {
                setLoadingKeywords(false);
            }
        };
        fetchKeywords();
    }
  }, [currentView, keywordData.length]);

  // Time Range Filtering Logic (Dashboard)
  useEffect(() => {
    if (data.length === 0) return;

    const now = new Date();
    let startDate = new Date(0); // Default to beginning of time

    if (timeRange === "1W") {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (timeRange === "1M") {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (timeRange === "3M") {
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    }

    const filtered = data.filter(item => new Date(item.Date) >= startDate);
    setFilteredData(filtered);
  }, [timeRange, data]);

  // Time Range Filtering Logic (Trend Analysis)
  useEffect(() => {
    if (keywordData.length === 0) return;

    const now = new Date();
    let startDate = new Date(0);

    if (trendTimeRange === "1W") {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (trendTimeRange === "1M") {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (trendTimeRange === "3M") {
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    }

    const filtered = keywordData.filter(item => new Date(item.Date) >= startDate);
    setFilteredKeywordData(filtered);
  }, [trendTimeRange, keywordData]);

  // Search Trend Filtering Logic
  useEffect(() => {
    if (!searchResult || !searchResult.trend) return;

    const now = new Date();
    let startDate = new Date(0);

    if (searchTimeRange === "1W") {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (searchTimeRange === "1M") {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (searchTimeRange === "3M") {
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    }

    const filtered = searchResult.trend.filter(item => new Date(item.Date) >= startDate);
    setFilteredSearchTrend(filtered);
  }, [searchTimeRange, searchResult]);

  const handleCategoryAnalysis = async (category: string) => {
    setAnalyzingCategory(category);
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setSelectedWord(null);
    setCurrentView("analysis");

    try {
        const res = await fetch(`/api/analysis?category=${encodeURIComponent(category)}`);
        const json = await res.json();
        setAnalysisResult(json);
    } catch (e) {
        console.error("Analysis failed", e);
    } finally {
        setIsAnalyzing(false);
    }
  };

  const handleWordClick = async (word: string) => {
    if (selectedWord === word) {
        // Deselect
        setSelectedWord(null);
        // Re-fetch category (without word filter)
        handleCategoryAnalysis(analyzingCategory);
        return;
    }

    setSelectedWord(word);
    setIsAnalyzing(true);
    
    try {
        const res = await fetch(`/api/analysis?category=${encodeURIComponent(analyzingCategory)}&word=${encodeURIComponent(word)}`);
        const json = await res.json();
        setAnalysisResult(json);
    } catch (e) {
        console.error("Analysis failed", e);
    } finally {
        setIsAnalyzing(false);
    }
  };

  const handleCellClick = async (date: string, category: string) => {
    setSelectedCell({ date, category });
    setLoadingComments(true);
    setComments([]);
    
    try {
        const res = await fetch(`/api/comments?date=${date}&category=${encodeURIComponent(category)}`);
        const json = await res.json();
        if (Array.isArray(json)) {
            setComments(json);
        }
    } catch (e) {
        console.error("Failed to load comments", e);
    } finally {
        setLoadingComments(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setIsSearching(true);
    setSearchResult(null);
    setCurrentView("search");

    try {
        // We reuse the existing comments API but we might need a new one for full text search
        // For now, let's create a new API route for search or reuse the existing logic if we had a search endpoint
        // Let's create a new simple search API
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}`);
        const json = await res.json();
        
        if (json.comments) {
            setSearchResult(json);
        }
    } catch (e) {
        console.error("Search failed", e);
    } finally {
        setIsSearching(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#050510] text-[#E0E0E0] font-sans">
      {/* Drill Down Modal */}
      <AnimatePresence>
        {selectedCell && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                onClick={() => setSelectedCell(null)}
            >
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-[#0A0A15] border border-[#1F1F30] rounded-xl w-full max-w-3xl max-h-[80vh] flex flex-col shadow-[0_0_50px_rgba(0,243,255,0.1)]"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="p-6 border-b border-[#1F1F30] flex justify-between items-center bg-[#0A0A15]">
                        <div>
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <MessageSquare className="w-5 h-5 text-[#00F3FF]" />
                                Quantum Trace
                            </h3>
                            <p className="text-sm text-gray-400 mt-1">
                                Analyzing <span className="text-[#00F3FF]">{t(`categories.${selectedCell.category}`)}</span> signals on <span className="font-mono text-white">{selectedCell.date}</span>
                            </p>
                        </div>
                        <button 
                            onClick={() => setSelectedCell(null)}
                            className="p-2 hover:bg-[#1F1F30] rounded-full transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-400" />
                        </button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {loadingComments ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <Atom className="w-10 h-10 text-[#00F3FF] animate-spin mb-4" />
                                <span className="text-gray-400 animate-pulse">Entangling comment states...</span>
                            </div>
                        ) : comments.length === 0 ? (
                            <div className="text-center py-12 text-gray-500">
                                No specific signals found in this sector.
                            </div>
                        ) : (
                            comments.map((comment, idx) => (
                                <div key={idx} className="bg-[#1F1F30]/30 border border-[#1F1F30] rounded-lg p-4 hover:border-[#00F3FF]/30 transition-colors">
                                    <p className="text-gray-300 text-sm mb-3 leading-relaxed">
                                        "{comment.text}"
                                    </p>
                                    <div className="flex justify-between items-center text-xs">
                                        <div className="flex gap-4 text-gray-500">
                                            <span>❤️ {comment.likeCount}</span>
                                            <span className="font-mono">{new Date(comment.publishedAt).toLocaleTimeString()}</span>
                                        </div>
                                        <a 
                                            href={`https://www.youtube.com/watch?v=${comment.videoId}&lc=${comment.commentId}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-1 text-[#00F3FF] hover:underline"
                                        >
                                            {t('view_source')} <ExternalLink className="w-3 h-3" />
                                        </a>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <div className="p-4 border-t border-[#1F1F30] bg-[#0A0A15] text-xs text-center text-gray-500">
                        Data source: data/raw_history.csv
                    </div>
                </motion.div>
            </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className="w-64 bg-[#0A0A15] border-r border-[#1F1F30] flex flex-col z-20">
        <div className="p-6 flex items-center gap-3 border-b border-[#1F1F30]">
          <div className="p-2 bg-[#00F3FF]/10 rounded-full">
            <Atom className="w-6 h-6 text-[#00F3FF]" />
          </div>
          <span className="font-bold text-lg tracking-wider text-white">
            QUANTUM<span className="text-[#00F3FF]">INSIGHT</span>
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <div 
            onClick={() => setCurrentView("dashboard")}
            className={`px-4 py-3 rounded-lg flex items-center gap-3 cursor-pointer transition-colors ${
              currentView === "dashboard" 
                ? "bg-[#00F3FF]/10 text-[#00F3FF] border border-[#00F3FF]/20 font-medium" 
                : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span>{t('dashboard')}</span>
          </div>
          <div 
            onClick={() => setCurrentView("trends")}
            className={`px-4 py-3 rounded-lg flex items-center gap-3 cursor-pointer transition-colors ${
              currentView === "trends" 
                ? "bg-[#00F3FF]/10 text-[#00F3FF] border border-[#00F3FF]/20 font-medium" 
                : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            <span>{t('trends')}</span>
          </div>
          <div 
            onClick={() => setCurrentView("raw_data")}
            className={`px-4 py-3 rounded-lg flex items-center gap-3 cursor-pointer transition-colors ${
              currentView === "raw_data" 
                ? "bg-[#00F3FF]/10 text-[#00F3FF] border border-[#00F3FF]/20 font-medium" 
                : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <Database className="w-5 h-5" />
            <span>{t('raw_data')}</span>
          </div>
        </nav>

        <div className="p-4 mt-auto flex justify-center">
          <a 
            href="mailto:wavefunction61@gmail.com"
            className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-[#1F1F30] hover:border-[#00F3FF] hover:shadow-[0_0_20px_rgba(0,243,255,0.3)] transition-all duration-300 group bg-white/5"
            title="Contact Us"
          >
             <Image src="/logo.png" alt="Wave Function Design" fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
          </a>
        </div>

        <div className="p-4 border-t border-[#1F1F30]">
          <div className="bg-[#1F1F30]/50 rounded-lg p-4 border border-[#1F1F30]">
            <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">
              {t('system_status')}
            </p>
            <div className="flex items-center gap-2 text-sm text-[#00FF00]">
              <div className="w-2 h-2 rounded-full bg-[#00FF00] animate-pulse" />
              <span>{t('operational')}</span>
            </div>
            <p className="text-xs text-gray-600 mt-2">v2.4.0-quantum</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-[#00F3FF]/5 to-transparent pointer-events-none" />

        <div className="p-8 max-w-7xl mx-auto relative z-10">
          <header className="flex justify-between items-center mb-10">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                {currentView === "dashboard" && t('mission_control')}
                {currentView === "trends" && t('trends')}
                {currentView === "raw_data" && t('data_archives')}
              </h1>
              <p className="text-gray-400">
                {currentView === "dashboard" && t('desc_dashboard')}
                {currentView === "trends" && t('desc_trends')}
                {currentView === "raw_data" && t('desc_raw')}
              </p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center bg-[#1F1F30] rounded-lg border border-[#333] px-2">
                <Search className="w-4 h-4 text-gray-400" />
                <input 
                    type="text" 
                    placeholder={t('search_placeholder')} 
                    className="bg-transparent border-none outline-none text-white px-2 py-2 w-48 text-sm placeholder-gray-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <button 
                onClick={handleSearch}
                className="px-4 py-2 bg-[#1F1F30] hover:bg-[#2A2A35] rounded-lg border border-[#333] flex items-center gap-2 transition-all"
              >
                <span>{t('go')}</span>
              </button>
              <LanguageSwitcher />
            </div>
          </header>

          {currentView === "dashboard" && (
          <>
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-[#0A0A15]/80 backdrop-blur-md p-6 rounded-xl border border-[#1F1F30] relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#00F3FF]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">
                    {t('total_mentions')}
                  </p>
                  <h3 className="text-3xl font-bold text-white mt-1">
                    {loading ? "..." : totalMentions.toLocaleString()}
                  </h3>
                </div>
                <div className="p-2 bg-[#00F3FF]/20 rounded-lg text-[#00F3FF]">
                  <Activity className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-center text-sm text-[#00FF00]">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span>{t('from_last_week')}</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-[#0A0A15]/80 backdrop-blur-md p-6 rounded-xl border border-[#1F1F30] relative overflow-hidden group cursor-pointer hover:border-[#BC13FE]/50 transition-colors"
              onClick={() => handleCategoryAnalysis(dominantTrend)}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#BC13FE]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">
                    {t('dominant_state')}
                  </p>
                  <h3 className="text-2xl font-bold text-white mt-1 truncate max-w-[200px]" title={t(`categories.${dominantTrend}`)}>
                    {loading ? "..." : t(`categories.${dominantTrend}`)}
                  </h3>
                </div>
                <div className="p-2 bg-[#BC13FE]/20 rounded-lg text-[#BC13FE]">
                  <Zap className="w-5 h-5" />
                </div>
              </div>
              <div className="text-sm text-gray-500">
                {t('dominant_desc')}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-[#0A0A15]/80 backdrop-blur-md p-6 rounded-xl border border-[#1F1F30] relative overflow-hidden group cursor-pointer hover:border-[#FF2A6D]/50 transition-colors"
              onClick={() => setCurrentView("sentiment")}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#FF2A6D]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">
                    {t('sentiment_index')}
                  </p>
                  <h3 className="text-3xl font-bold text-white mt-1">
                    68<span className="text-lg text-gray-500">/100</span>
                  </h3>
                </div>
                <div className="p-2 bg-[#FF2A6D]/20 rounded-lg text-[#FF2A6D]">
                  <Atom className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-center text-sm text-[#FF2A6D]">
                <Activity className="w-4 h-4 mr-1" />
                <span>{t('volatility')}</span>
              </div>
            </motion.div>
          </div>

          {/* Main Chart */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-10"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="w-1 h-6 bg-[#00F3FF] rounded-full" />
                {t('superposition')}
              </h2>
              <div className="flex gap-2">
                {["1W", "1M", "3M", "ALL"].map((period) => (
                  <button
                    key={period}
                    onClick={() => setTimeRange(period)}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      timeRange === period
                        ? "bg-[#00F3FF]/20 text-[#00F3FF] border border-[#00F3FF]/30"
                        : "bg-[#1F1F30] text-gray-400 hover:text-white"
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
            
            {loading ? (
              <div className="w-full h-[500px] bg-[#0A0A15]/50 rounded-xl border border-[#1F1F30] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Atom className="w-10 h-10 text-[#00F3FF] animate-spin" />
                    <span className="text-[#00F3FF] animate-pulse">Initializing Quantum States...</span>
                </div>
              </div>
            ) : (
              <TrendChart data={filteredData} />
            )}
          </motion.div>
          </>
          )}

          {currentView === "trends" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-10"
            >
              <div className="bg-[#0A0A15]/80 backdrop-blur-md p-6 rounded-xl border border-[#1F1F30]">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#BC13FE]" />
                    {t('detailed_analysis')}
                  </h2>
                  <div className="flex gap-2">
                    {["1W", "1M", "3M", "ALL"].map((period) => (
                      <button
                        key={period}
                        onClick={() => setTrendTimeRange(period)}
                        className={`px-3 py-1 text-sm rounded-md transition-colors ${
                          trendTimeRange === period
                            ? "bg-[#BC13FE]/20 text-[#BC13FE] border border-[#BC13FE]/30"
                            : "bg-[#1F1F30] text-gray-400 hover:text-white"
                        }`}
                      >
                        {period}
                      </button>
                    ))}
                  </div>
                </div>
                {loadingKeywords ? (
                  <div className="w-full h-[600px] flex items-center justify-center">
                    <Atom className="w-10 h-10 text-[#BC13FE] animate-spin" />
                  </div>
                ) : (
                  <TrendChart data={filteredKeywordData} />
                )}
              </div>
            </motion.div>
          )}

          {currentView === "raw_data" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#0A0A15]/80 backdrop-blur-md rounded-xl border border-[#1F1F30] overflow-hidden"
            >
              <div className="p-6 border-b border-[#1F1F30] flex justify-between items-center">
                <h3 className="text-lg font-bold text-white">{t('quantum_logs')}</h3>
                <span className="text-sm text-gray-400">{data.length} {t('records_found')}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-400">
                  <thead className="bg-[#1F1F30]/50 text-gray-200 uppercase tracking-wider text-xs">
                    <tr>
                      <th className="px-6 py-3 font-medium">{t('date')}</th>
                      <th className="px-6 py-3 font-medium">{t('category')}</th>
                      <th className="px-6 py-3 font-medium">{t('count')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F1F30]">
                    {data.slice(0, 50).map((row, index) => (
                      <tr key={index} className="hover:bg-[#1F1F30]/30 transition-colors">
                        <td className="px-6 py-4 font-mono text-[#00F3FF]">{row.Date}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-xs border ${
                            row.Category.includes('Hardware') ? 'bg-[#FF2A6D]/10 text-[#FF2A6D] border-[#FF2A6D]/20' :
                            row.Category.includes('Learning') ? 'bg-[#00F3FF]/10 text-[#00F3FF] border-[#00F3FF]/20' :
                            'bg-[#BC13FE]/10 text-[#BC13FE] border-[#BC13FE]/20'
                          }`}>
                            {t(`categories.${row.Category}`)}
                          </span>
                        </td>
                        <td 
                          className="px-6 py-4 text-white cursor-pointer hover:text-[#00F3FF] transition-colors font-bold underline decoration-dotted underline-offset-4"
                          onClick={() => handleCellClick(row.Date, row.Category)}
                        >
                          {row.Count}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 text-center border-t border-[#1F1F30] text-gray-500 text-sm">
                {t('showing_records')} {data.length}
              </div>
            </motion.div>
          )}
          
          {currentView === "analysis" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-10"
            >
              <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Zap className="w-5 h-5 text-[#BC13FE]" />
                    {t('analysis_title')}: "{t(`categories.${analyzingCategory}`)}"
                  </h2>
                  <button 
                    onClick={() => setCurrentView("dashboard")}
                    className="text-sm text-gray-400 hover:text-white underline"
                  >
                    {t('back_dashboard')}
                  </button>
              </div>

              {isAnalyzing ? (
                  <div className="w-full h-[400px] flex flex-col items-center justify-center bg-[#0A0A15]/50 rounded-xl border border-[#1F1F30]">
                    <Atom className="w-10 h-10 text-[#BC13FE] animate-spin mb-4" />
                    <span className="text-gray-400 animate-pulse">{t('analyzing')}</span>
                  </div>
              ) : analysisResult ? (
                  <div className="space-y-6">
                      {/* Word Frequency Chart */}
                      <div className="bg-[#0A0A15]/80 p-6 rounded-xl border border-[#1F1F30]">
                          <p className="text-gray-400 text-sm uppercase mb-4">{t('top_keywords')}</p>
                          <div className="h-[300px] w-full">
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analysisResult.words.slice(0, 20)}>
                                  <CartesianGrid strokeDasharray="3 3" stroke="#1F1F30" />
                                  <XAxis dataKey="word" stroke="#888888" tick={{fontSize: 12}} interval={0} angle={-45} textAnchor="end" height={60} />
                                  <YAxis stroke="#888888" tick={{fontSize: 12}} />
                                  <Tooltip 
                                    contentStyle={{backgroundColor: '#0A0A15', borderColor: '#1F1F30', color: '#E0E0E0'}}
                                    itemStyle={{color: '#BC13FE'}}
                                    cursor={{fill: '#1F1F30', opacity: 0.5}}
                                  />
                                  <Bar dataKey="count" fill="#BC13FE" radius={[4, 4, 0, 0]} />
                                </BarChart>
                              </ResponsiveContainer>
                          </div>
                      </div>

                      {/* Word List Breakdown */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {analysisResult.words.slice(0, 12).map((item, idx) => (
                          <div 
                            key={idx} 
                            onClick={() => handleWordClick(item.word)}
                            className={`p-4 rounded-lg flex justify-between items-center cursor-pointer transition-all ${
                                selectedWord === item.word 
                                ? "bg-[#BC13FE]/20 border border-[#BC13FE]" 
                                : "bg-[#1F1F30]/30 border border-[#1F1F30] hover:border-[#BC13FE]/50"
                            }`}
                          >
                            <span className={`font-medium ${selectedWord === item.word ? "text-[#BC13FE]" : "text-gray-300"}`}>{item.word}</span>
                            <span className="text-[#BC13FE] font-bold">{item.count}</span>
                          </div>
                        ))}
                      </div>

                      {/* Comments List */}
                      <div className="bg-[#0A0A15]/80 rounded-xl border border-[#1F1F30] overflow-hidden">
                          <div className="p-4 border-b border-[#1F1F30] bg-[#1F1F30]/20 flex justify-between items-center">
                              <h3 className="font-bold text-white">
                                {selectedWord ? `${t('comments_containing')} "${selectedWord}"` : t('relevant_comments')}
                              </h3>
                              <span className="text-xs text-gray-500">{t('showing_records')} {analysisResult.comments.length}</span>
                          </div>
                          <div className="divide-y divide-[#1F1F30]">
                              {analysisResult.comments.map((comment, idx) => (
                                  <div key={idx} className="p-6 hover:bg-[#1F1F30]/30 transition-colors">
                                      <p className="text-gray-300 text-sm mb-3 leading-relaxed">
                                          "{comment.text}"
                                      </p>
                                      <div className="flex justify-between items-center text-xs">
                                          <div className="flex gap-4 text-gray-500">
                                              <span>{new Date(comment.publishedAt).toLocaleDateString()}</span>
                                              <span>❤️ {comment.likeCount}</span>
                                          </div>
                                          <a 
                                              href={`https://www.youtube.com/watch?v=${comment.videoId}&lc=${comment.commentId}`}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="flex items-center gap-1 text-[#BC13FE] hover:underline"
                                          >
                                              {t('view_source')} <ExternalLink className="w-3 h-3" />
                                          </a>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  </div>
              ) : null}
            </motion.div>
          )}
          
          {currentView === "search" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-10"
            >
              <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Search className="w-5 h-5 text-[#00F3FF]" />
                    {t('search_results')}: "{searchTerm}"
                  </h2>
                  <button 
                    onClick={() => setCurrentView("dashboard")}
                    className="text-sm text-gray-400 hover:text-white underline"
                  >
                    {t('back_dashboard')}
                  </button>
              </div>

              {isSearching ? (
                  <div className="w-full h-[400px] flex flex-col items-center justify-center bg-[#0A0A15]/50 rounded-xl border border-[#1F1F30]">
                    <Atom className="w-10 h-10 text-[#00F3FF] animate-spin mb-4" />
                    <span className="text-gray-400 animate-pulse">{t('scanning')}</span>
                  </div>
              ) : searchResult ? (
                  <div className="space-y-6">
                      {/* Search Stats */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="bg-[#0A0A15]/80 p-6 rounded-xl border border-[#1F1F30]">
                              <p className="text-gray-400 text-sm uppercase">{t('total_matches')}</p>
                              <h3 className="text-3xl font-bold text-white mt-2">{searchResult.count}</h3>
                          </div>
                          <div className="bg-[#0A0A15]/80 p-6 rounded-xl border border-[#1F1F30]">
                              <div className="flex justify-between items-center mb-4">
                                  <p className="text-gray-400 text-sm uppercase">{t('trends')}</p>
                                  <div className="flex gap-2">
                                      {["1W", "1M", "3M", "ALL"].map((period) => (
                                          <button
                                              key={period}
                                              onClick={() => setSearchTimeRange(period)}
                                              className={`px-2 py-1 text-xs rounded-md transition-colors ${
                                                  searchTimeRange === period
                                                  ? "bg-[#00F3FF]/20 text-[#00F3FF] border border-[#00F3FF]/30"
                                                  : "bg-[#1F1F30] text-gray-400 hover:text-white"
                                              }`}
                                          >
                                              {period}
                                          </button>
                                      ))}
                                  </div>
                              </div>
                              <div className="h-[150px] w-full">
                                  <TrendChart data={filteredSearchTrend} />
                              </div>
                          </div>
                      </div>

                      {/* Search Results List */}
                      <div className="bg-[#0A0A15]/80 rounded-xl border border-[#1F1F30] overflow-hidden">
                          <div className="p-4 border-b border-[#1F1F30] bg-[#1F1F30]/20">
                              <h3 className="font-bold text-white">{t('found_comments')}</h3>
                          </div>
                          <div className="divide-y divide-[#1F1F30]">
                              {searchResult.comments.map((comment, idx) => (
                                  <div key={idx} className="p-6 hover:bg-[#1F1F30]/30 transition-colors">
                                      <p className="text-gray-300 text-sm mb-3 leading-relaxed">
                                          "{comment.text}"
                                      </p>
                                      <div className="flex justify-between items-center text-xs">
                                          <div className="flex gap-4 text-gray-500">
                                              <span>{new Date(comment.publishedAt).toLocaleDateString()}</span>
                                              <span>❤️ {comment.likeCount}</span>
                                          </div>
                                          <a 
                                              href={`https://www.youtube.com/watch?v=${comment.videoId}&lc=${comment.commentId}`}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="flex items-center gap-1 text-[#00F3FF] hover:underline"
                                          >
                                              {t('view_source')} <ExternalLink className="w-3 h-3" />
                                          </a>
                                      </div>
                                  </div>
                              ))}
                          </div>
                          {searchResult.comments.length === 0 && (
                              <div className="p-8 text-center text-gray-500">{t('no_comments')}</div>
                          )}
                      </div>
                  </div>
              ) : null}
            </motion.div>
          )}
          
          {currentView === "sentiment" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-10"
            >
              <div className="bg-[#0A0A15]/80 backdrop-blur-md p-6 rounded-xl border border-[#1F1F30]">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Atom className="w-5 h-5 text-[#FF2A6D]" />
                    {t('sentiment_experimental')}
                  </h2>
                  <button 
                    onClick={() => setCurrentView("dashboard")}
                    className="text-sm text-gray-400 hover:text-white underline"
                  >
                    {t('back_dashboard')}
                  </button>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left Column: Gauge & Summary */}
                  <div className="flex flex-col items-center justify-center p-8 bg-[#0A0A15]/50 rounded-lg border border-[#1F1F30]">
                    <div className="relative w-48 h-48 flex items-center justify-center mb-6">
                       {/* Simplified Gauge Visualization */}
                       <svg className="w-full h-full transform -rotate-90">
                         <circle
                           cx="96"
                           cy="96"
                           r="88"
                           stroke="#1F1F30"
                           strokeWidth="12"
                           fill="none"
                         />
                         <circle
                           cx="96"
                           cy="96"
                           r="88"
                           stroke="#FF2A6D"
                           strokeWidth="12"
                           fill="none"
                           strokeDasharray={2 * Math.PI * 88}
                           strokeDashoffset={2 * Math.PI * 88 * (1 - 0.68)}
                           className="transition-all duration-1000 ease-out"
                         />
                       </svg>
                       <div className="absolute inset-0 flex flex-col items-center justify-center">
                         <span className="text-4xl font-bold text-white">68</span>
                         <span className="text-xs text-gray-400 uppercase tracking-widest mt-1">{t('score')}</span>
                       </div>
                    </div>
                    <p className="text-center text-gray-300 max-w-sm">
                      {t('sentiment_desc')}
                    </p>
                  </div>

                  {/* Right Column: Breakdown */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-white mb-4">{t('emotional_spectrum')}</h3>
                    
                    {[
                      { label: t('excitement'), value: 45, color: "#00F3FF" },
                      { label: t('skepticism'), value: 30, color: "#FFD700" },
                      { label: t('anxiety'), value: 15, color: "#FF2A6D" },
                      { label: t('confusion'), value: 10, color: "#BC13FE" },
                    ].map((item) => (
                      <div key={item.label}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-300">{item.label}</span>
                          <span className="text-white font-mono">{item.value}%</span>
                        </div>
                        <div className="h-2 bg-[#1F1F30] rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full" 
                            style={{ width: `${item.value}%`, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
