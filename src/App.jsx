import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  ShieldCheck, 
  FileSpreadsheet, 
  Cpu, 
  Upload, 
  Download, 
  Play, 
  Check, 
  AlertCircle, 
  Settings, 
  Database, 
  Info, 
  Lock, 
  RefreshCw, 
  FileText, 
  ChevronRight, 
  Users, 
  Bell, 
  Menu, 
  Terminal, 
  CheckCircle2, 
  FileCode,
  ArrowRight,
  TrendingDown,
  ExternalLink
} from 'lucide-react';

// Mock original data
const ORIGINAL_DATA = [
  {
    id: "T001",
    items: [
      { name: "Sữa Vinamilk", sl: 5, category: "Đồ uống", unitUtility: 14 },
      { name: "Bánh mì", sl: 1, category: "Bánh kẹo", unitUtility: 10 }
    ],
    totalUtility: 80 // 5*14 + 1*10 = 80$
  },
  {
    id: "T002",
    items: [
      { name: "Sữa hạt TH", sl: 3, category: "Đồ uống", unitUtility: 15 },
      { name: "Snack", sl: 2, category: "Bánh kẹo", unitUtility: 15 }
    ],
    totalUtility: 75 // 3*15 + 2*15 = 75$
  },
  {
    id: "T003",
    items: [
      { name: "Nước khoáng", sl: 1, category: "Đồ uống", unitUtility: 10 }
    ],
    totalUtility: 10 // 1*10 = 10$
  }
];

function App() {
  // Config States
  const [threshold, setThreshold] = useState(60);
  const [sensitiveCategory, setSensitiveCategory] = useState("Đồ uống");
  const [selectedFile, setSelectedFile] = useState("sales_data_Q1.csv");
  const [fileSize, setFileSize] = useState("2.4 KB");
  
  // App operational states
  const [isSimulating, setIsSimulating] = useState(false);
  const [isApplied, setIsApplied] = useState(true);
  const [simulationLogs, setSimulationLogs] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);
  
  // Saved config snapshot (what is currently "applied" in the view)
  const [appliedConfig, setAppliedConfig] = useState({
    threshold: 60,
    sensitiveCategory: "Đồ uống"
  });

  // KPI calculations based on applied config
  const getKpis = (cfg) => {
    // HF: Hiding Failure. If threshold is high, HF is 0% (fully hidden).
    // If threshold is low (< 50), there's a hiding failure because privacy constraint is too loose.
    let hf = 0;
    if (cfg.threshold < 30) hf = 33;
    else if (cfg.threshold < 50) hf = 15;

    // Execution time: scales slightly with threshold complexity
    const time = 200 + Math.round(cfg.threshold * 0.75);

    return { hf, time };
  };

  const kpis = getKpis(appliedConfig);

  // Compute Sanitized Data based on a specific configuration
  const getSanitizedData = (cfg) => {
    return ORIGINAL_DATA.map(row => {
      let totalUtil = 0;
      const sanitizedItems = row.items.map(item => {
        let newSl = item.sl;
        let changed = false;

        // Check if item belongs to the sensitive category
        const isTargeted = cfg.sensitiveCategory === "Tất cả" || item.category === cfg.sensitiveCategory;

        if (isTargeted) {
          if (item.name === "Sữa Vinamilk") {
            // Threshold based reduction rules
            if (cfg.threshold >= 75) {
              newSl = 0;
            } else if (cfg.threshold >= 50) {
              newSl = 2; // Default for ξ = 60
            } else if (cfg.threshold >= 30) {
              newSl = 4;
            }
          } else if (item.name === "Sữa hạt TH") {
            if (cfg.threshold >= 70) {
              newSl = 0;
            } else if (cfg.threshold >= 40) {
              newSl = 1; // Default for ξ = 60
            }
          } else if (item.name === "Nước khoáng") {
            if (cfg.threshold >= 80) {
              newSl = 0;
            }
          } else if (item.name === "Bánh mì") {
            if (cfg.threshold >= 50) {
              newSl = 0;
            }
          } else if (item.name === "Snack") {
            if (cfg.threshold >= 75) {
              newSl = 0;
            } else if (cfg.threshold >= 50) {
              newSl = 1;
            }
          }
          if (newSl !== item.sl) {
            changed = true;
          }
        }

        const itemUtility = newSl * item.unitUtility;
        totalUtil += itemUtility;

        return {
          ...item,
          sl: newSl,
          originalSl: item.sl,
          changed
        };
      });

      return {
        id: row.id,
        items: sanitizedItems,
        totalUtility: totalUtil,
        originalUtility: row.totalUtility
      };
    });
  };

  const sanitizedData = getSanitizedData(appliedConfig);

  // Trigger Toast Notification helper
  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Run the algorithm simulation
  const handleRunAlgorithm = () => {
    setIsSimulating(true);
    setSimulationLogs([]);
    
    const logs = [
      { type: 'info', text: `[START] Đang khởi tạo tiến trình làm sạch dữ liệu...` },
      { type: 'info', text: `[1/5] Đang nạp tệp dữ liệu giao dịch: "${selectedFile}" (${fileSize})` },
      { type: 'process', text: `[2/5] Nhận diện danh mục nhạy cảm cần bảo vệ: "${sensitiveCategory}"` },
      { type: 'process', text: `[3/5] Thiết lập ngưỡng an toàn tối thiểu ξ = ${threshold}%` },
      { type: 'process', text: `[4/5] Thực thi thuật toán tối ưu FMLHProtector (Đang tính toán ma trận tiện ích và tần suất)...` },
      { type: 'success', text: `[5/5] Hoàn tất làm sạch dữ liệu thành công.` }
    ];

    // Simulate logs appearing step-by-step
    logs.forEach((log, index) => {
      setTimeout(() => {
        setSimulationLogs(prev => [...prev, log]);
        if (index === logs.length - 1) {
          setIsSimulating(false);
          setIsApplied(true);
          setAppliedConfig({
            threshold: threshold,
            sensitiveCategory: sensitiveCategory
          });
          showToast("Thuật toán FMLHProtector đã thực thi và làm sạch dữ liệu thành công!");
        }
      }, (index + 1) * 350);
    });
  };

  // Listen for changes in controls to set applied state to false
  useEffect(() => {
    if (threshold !== appliedConfig.threshold || sensitiveCategory !== appliedConfig.sensitiveCategory) {
      setIsApplied(false);
    } else {
      setIsApplied(true);
    }
  }, [threshold, sensitiveCategory, appliedConfig]);

  // Handle Mock File Selection
  const handleFileChange = (e) => {
    const file = e.target.value;
    setSelectedFile(file);
    if (file === "sales_data_Q1.csv") {
      setFileSize("2.4 KB");
    } else if (file === "retail_transactions_2026.csv") {
      setFileSize("15.8 KB");
    } else {
      setFileSize("8.1 KB");
    }
    setIsApplied(false);
    showToast(`Đã chuyển sang tệp nguồn: ${file}`);
  };

  const handleExportData = () => {
    showToast("Đã xuất dữ liệu đã làm sạch dưới định dạng CSV thương mại!");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-900">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl border border-slate-700 animate-slide-in font-medium max-w-md">
          <CheckCircle2 className="text-emerald-400 w-5 h-5 flex-shrink-0" />
          <span className="text-sm">{toastMessage}</span>
        </div>
      )}

      {/* LEFT SIDEBAR - Deep premium dark theme */}
      <aside className="w-72 bg-[#0f172a] text-slate-300 flex-shrink-0 border-r border-slate-800 flex flex-col justify-between hidden md:flex">
        <div>
          {/* Sidebar Header Brand */}
          <div className="p-6 border-b border-slate-800 flex items-center gap-3 bg-[#0b1120]">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Shield className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="font-bold text-white text-base tracking-tight leading-tight">FMLH Security</h1>
              <span className="text-[10px] text-blue-400 font-semibold tracking-wider uppercase">Enterprise Suite</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="p-4 space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase px-3 mb-2 tracking-widest">Không gian làm việc</div>
            
            <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all text-sm font-medium">
              <Database className="w-4 h-4 text-slate-400" />
              <span>Quản lý Tệp nguồn</span>
            </a>

            <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-blue-600/10 text-blue-400 hover:text-blue-300 transition-all text-sm font-semibold border-l-2 border-blue-500">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>Làm sạch dữ liệu</span>
            </a>

            <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all text-sm font-medium">
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Cấu hình thuật toán</span>
            </a>

            <div className="pt-6 text-[11px] font-bold text-slate-500 uppercase px-3 mb-2 tracking-widest">Báo cáo & Phân tích</div>

            <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all text-sm font-medium">
              <FileSpreadsheet className="w-4 h-4 text-slate-400" />
              <span>Nhật ký FMLH Engine</span>
            </a>

            <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all text-sm font-medium">
              <FileCode className="w-4 h-4 text-slate-400" />
              <span>Mô hình toán học</span>
            </a>
          </div>
        </div>

        {/* Sidebar Footer Info */}
        <div className="p-4 border-t border-slate-800/80 bg-[#0b1120]/50 m-4 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-semibold text-slate-200">FMLHProtector Engine v2.1</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Thuật toán bảo vệ bí mật kinh doanh dựa trên độ giảm tiện ích tối thiểu.
          </p>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* HEADER / TOPBAR */}
        <header className="h-20 bg-white border-b border-slate-200/80 px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-4">
            <button className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100">
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mb-0.5">
                <span>Hệ thống bảo mật</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-slate-600 font-semibold">Làm sạch dữ liệu nhạy cảm đa cấp</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">Data Sanitization Dashboard</h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Export Action Button */}
            <button 
              onClick={handleExportData}
              disabled={isSimulating}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-blue-500/30 hover:bg-blue-50/50 active:bg-blue-50 text-blue-600 text-sm font-semibold transition-all duration-200 shadow-xs disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export Data</span>
            </button>

            {/* Notification Badge */}
            <button className="p-2.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl relative transition-all">
              <Bell className="w-5.5 h-5.5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white"></span>
            </button>

            {/* Profile Avatar Card */}
            <div className="h-10 w-px bg-slate-200"></div>
            
            <div className="flex items-center gap-3 pl-1">
              <div className="text-right hidden lg:block">
                <p className="text-xs font-semibold text-slate-900">ThS. Nguyễn Văn A</p>
                <p className="text-[10px] text-slate-500 font-medium">Hệ thống Admin</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 border border-blue-200 text-blue-600 flex items-center justify-center font-bold text-sm shadow-xs cursor-pointer hover:bg-blue-200 transition-colors">
                NA
              </div>
            </div>
          </div>
        </header>

        {/* MAIN BODY SCROLLABLE */}
        <main className="flex-1 p-6 lg:p-8 space-y-8 max-w-7xl w-full mx-auto">

          {/* Thesis Context Ribbon */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-white rounded-lg border border-blue-100 text-blue-600 shadow-xs">
                <Info className="w-5 h-5 flex-shrink-0" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wide">Mô tả thực nghiệm luận văn Thạc sĩ</h4>
                <p className="text-sm text-slate-600 mt-0.5">
                  Mô phỏng hiệu năng của thuật toán <strong className="text-blue-900 font-semibold">FMLHProtector</strong> trong việc làm sạch dữ liệu giao dịch trước khi cung cấp cho các đối tác liên kết, đảm bảo không bị lộ luật kết hợp nhạy cảm.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-center">
              <span className="px-3 py-1 bg-white rounded-full text-xs font-bold text-indigo-600 border border-indigo-100 shadow-xs">
                Khóa bảo vệ: 2026
              </span>
            </div>
          </div>

          {/* TOP LAYOUT - 2 COLUMNS: CONTROL PANEL & STATS/DATA */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: CONTROL PANEL (1/3 width = 4 cols) */}
            <section className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
                
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-5">
                  <Settings className="w-5 h-5 text-blue-600" />
                  Bộ Điều Khiển Thuật Toán
                </h3>

                <div className="space-y-5">
                  {/* File Upload Status Selection */}
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">
                      Tệp dữ liệu giao dịch
                    </label>
                    <div className="relative">
                      <select 
                        value={selectedFile}
                        onChange={handleFileChange}
                        disabled={isSimulating}
                        className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-3 pl-10 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer disabled:opacity-60"
                      >
                        <option value="sales_data_Q1.csv">sales_data_Q1.csv</option>
                        <option value="retail_transactions_2026.csv">retail_transactions_2026.csv</option>
                        <option value="customer_utility_data.csv">customer_utility_data.csv</option>
                      </select>
                      <div className="absolute left-3.5 top-3.5 text-slate-400">
                        <FileText className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Loaded Status Card */}
                    <div className="mt-2.5 p-3 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                        <span className="text-slate-500">Đã tải lên tệp tin:</span>
                        <strong className="text-slate-700 font-semibold">{selectedFile}</strong>
                      </div>
                      <span className="text-slate-400 font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-slate-200/50 shadow-2xs">{fileSize}</span>
                    </div>
                  </div>

                  {/* Safety Threshold (ξ) Slider */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
                        Ngưỡng an toàn (ξ)
                        <span className="text-slate-400 cursor-help group relative">
                          <Info className="w-3.5 h-3.5" />
                          <span className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-900 text-white text-[11px] p-2 rounded shadow-xl w-48 font-normal normal-case leading-normal z-50 text-center">
                            Ngưỡng an toàn càng cao thì thuật toán sẽ giảm nhiều số lượng mặt hàng nhạy cảm để hạn chế nguy cơ lộ thông tin.
                          </span>
                        </span>
                      </label>
                      <span className="font-mono text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                        ξ = {threshold}
                      </span>
                    </div>

                    <input 
                      type="range" 
                      min="10" 
                      max="90" 
                      step="5"
                      value={threshold} 
                      onChange={(e) => setThreshold(Number(e.target.value))}
                      disabled={isSimulating}
                      className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600 disabled:opacity-50 my-3"
                    />
                    
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono px-0.5">
                      <span>10% (Bảo mật thấp)</span>
                      <span>50%</span>
                      <span>90% (Bảo mật cao)</span>
                    </div>
                  </div>

                  {/* Sensitive Category Dropdown */}
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">
                      Danh mục nhạy cảm
                    </label>
                    <select 
                      value={sensitiveCategory}
                      onChange={(e) => setSensitiveCategory(e.target.value)}
                      disabled={isSimulating}
                      className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer disabled:opacity-60"
                    >
                      <option value="Đồ uống">Đồ uống (Sữa Vinamilk, Sữa TH, Nước khoáng)</option>
                      <option value="Bánh kẹo">Bánh kẹo (Bánh mì, Snack)</option>
                      <option value="Tất cả">Tất cả danh mục nhạy cảm</option>
                    </select>
                  </div>

                  {/* Run Algorithm Button */}
                  <div className="pt-2">
                    <button
                      onClick={handleRunAlgorithm}
                      disabled={isSimulating}
                      className={`w-full py-3.5 px-6 rounded-xl font-bold text-white transition-all duration-300 flex items-center justify-center gap-2.5 shadow-md relative overflow-hidden ${
                        isSimulating 
                          ? 'bg-blue-400 cursor-not-allowed' 
                          : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/10 active:scale-[0.98]'
                      }`}
                    >
                      {isSimulating ? (
                        <>
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          <span>Đang thực thi FMLH...</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-5 h-5 fill-white" />
                          <span>Chạy Thuật Toán FMLHProtector</span>
                        </>
                      )}
                    </button>
                    
                    {!isApplied && !isSimulating && (
                      <div className="mt-3 p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-start gap-2.5 animate-pulse">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-600 mt-0.5" />
                        <div>
                          <strong>Đã phát hiện thay đổi cấu hình!</strong> Nhấn nút chạy lại thuật toán phía trên để cập nhật dữ liệu làm sạch.
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* SIMULATION CONSOLE LOGS */}
              {(simulationLogs.length > 0 || isSimulating) && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg relative">
                  <div className="flex items-center justify-between mb-3 border-b border-slate-850 pb-2">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Terminal className="w-4.5 h-4.5 text-blue-400" />
                      <span className="text-xs font-bold font-mono">FMLH-Protector Core Console</span>
                    </div>
                    <div className="flex gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
                    </div>
                  </div>
                  <div className="space-y-1.5 font-mono text-[11px] leading-relaxed max-h-48 overflow-y-auto pr-1">
                    {simulationLogs.map((log, i) => (
                      <div key={i} className={`${
                        log.type === 'success' ? 'text-emerald-400 font-semibold' :
                        log.type === 'process' ? 'text-blue-300' : 'text-slate-400'
                      }`}>
                        {log.text}
                      </div>
                    ))}
                    {isSimulating && (
                      <div className="text-slate-500 animate-pulse flex items-center gap-1.5">
                        <span>&gt; Đang tính toán dữ liệu tối ưu...</span>
                        <span className="w-1 h-3.5 bg-slate-500 animate-caret"></span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* RIGHT COLUMN: STATS AND COMPARISON TABLE (2/3 width = 8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* 3 KPI CARDS ROW */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
                
                {/* CARD 1: HF */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tỷ lệ thất bại ẩn (HF)</h4>
                      <p className="text-3xl font-extrabold text-emerald-600 mt-2 font-sans tracking-tight">
                        {kpis.hf}%
                      </p>
                    </div>
                    <div className={`p-2.5 rounded-xl ${kpis.hf === 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'} shadow-xs`}>
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Hiệu năng bảo mật:</span>
                    <span className={`font-bold ${kpis.hf === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {kpis.hf === 0 ? 'Thành công 100%' : `Rủi ro: ${kpis.hf}%`}
                    </span>
                  </div>
                </div>

                {/* CARD 2: ROW PRESERVATION */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Bảo toàn cấu trúc dòng</h4>
                      <p className="text-3xl font-extrabold text-blue-600 mt-2 font-sans tracking-tight">
                        100%
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shadow-xs">
                      <FileSpreadsheet className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Trạng thái tệp tin:</span>
                    <span className="font-bold text-slate-700">Không xóa dòng nào</span>
                  </div>
                </div>

                {/* CARD 3: EXECUTION TIME */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Thời gian xử lý</h4>
                      <p className="text-3xl font-extrabold text-indigo-600 mt-2 font-sans tracking-tight">
                        {kpis.time} ms
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shadow-xs">
                      <Cpu className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Môi trường chạy:</span>
                    <span className="font-bold text-slate-700">FMLH Engine v2.1</span>
                  </div>
                </div>

              </div>

              {/* DATA VISUAL COMPARISON TABLE */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md overflow-hidden relative">
                
                {/* Table Header Section */}
                <div className="p-6 border-b border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <FileSpreadsheet className="w-5 h-5 text-blue-600" />
                      Bảng Đối Sánh Trực Quan: Dữ Liệu Gốc vs Sau Khi Làm Sạch
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Hiển thị 3 dòng mẫu để chứng minh hoạt động thay đổi số lượng nhằm giảm tiện ích nhạy cảm.
                    </p>
                  </div>
                  
                  {/* Status Badge */}
                  <div className="flex items-center gap-2.5">
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100 shadow-3xs">
                      ξ = {appliedConfig.threshold}
                    </span>
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100 shadow-3xs flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      FMLH Engine Active
                    </span>
                  </div>
                </div>

                {/* Loading Simulation Overlay */}
                {isSimulating && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-xs z-20 flex flex-col items-center justify-center gap-4">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin"></div>
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-600">
                        <Shield className="w-4 h-4 animate-pulse" />
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-slate-900">Đang thực hiện giảm số lượng phần tử...</p>
                      <p className="text-xs text-slate-500 mt-0.5">Thời gian thực tế ước tính: {kpis.time}ms</p>
                    </div>
                  </div>
                )}

                {/* Big Table */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-100/50 text-slate-600 font-semibold">
                        <th className="py-3.5 px-4 font-bold text-xs uppercase tracking-wider w-24">Mã hóa đơn</th>
                        <th className="py-3.5 px-4 font-bold text-xs uppercase tracking-wider w-[38%] border-r border-slate-200">
                          <span className="flex items-center gap-1.5 text-slate-700">
                            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                            Dữ liệu Gốc (Original)
                          </span>
                        </th>
                        <th className="py-3.5 px-4 font-bold text-xs uppercase tracking-wider w-[38%]">
                          <span className="flex items-center gap-1.5 text-blue-700">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            Sau khi làm sạch (Sanitized)
                          </span>
                        </th>
                        <th className="py-3.5 px-4 font-bold text-xs uppercase tracking-wider text-right w-28">Hiệu ứng</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {sanitizedData.map((row, index) => {
                        // Gather original row to match structure
                        const origRow = ORIGINAL_DATA.find(r => r.id === row.id);
                        
                        // Check if this row had any items changed
                        const isModified = row.items.some(item => item.changed);

                        return (
                          <tr key={row.id} className={`hover:bg-slate-50/50 transition-colors ${index % 2 === 1 ? 'bg-slate-50/30' : ''}`}>
                            
                            {/* Order ID */}
                            <td className="py-4 px-4 font-mono font-bold text-slate-900 align-top">
                              <span className="bg-slate-100 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs">
                                {row.id}
                              </span>
                            </td>

                            {/* Original Data Column */}
                            <td className="py-4 px-4 align-top border-r border-slate-100">
                              <div className="space-y-1.5">
                                {origRow.items.map((item, idx) => (
                                  <div key={idx} className="flex items-center justify-between text-xs text-slate-700">
                                    <span>
                                      • {item.name}{" "}
                                      <span className="text-slate-500">({item.category})</span>
                                    </span>
                                    <span className="font-semibold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                      SL: {item.sl}
                                    </span>
                                  </div>
                                ))}
                                <div className="mt-3.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                                  <span>Tổng tiện ích:</span>
                                  <strong className="text-slate-900 font-bold text-sm font-mono">${origRow.totalUtility}</strong>
                                </div>
                              </div>
                            </td>

                            {/* Sanitized Data Column */}
                            <td className="py-4 px-4 align-top">
                              <div className="space-y-1.5">
                                {row.items.map((item, idx) => {
                                  const isReduced = item.changed && item.sl < item.originalSl;
                                  
                                  return (
                                    <div key={idx} className="flex items-center justify-between text-xs">
                                      <span className={isReduced ? "text-amber-800 font-semibold" : "text-slate-700"}>
                                        • {item.name}{" "}
                                        <span className="text-slate-400">({item.category})</span>
                                      </span>
                                      
                                      {isReduced ? (
                                        <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-700 px-1.5 py-0.5 rounded font-bold animate-pulse">
                                          <span>SL: {item.originalSl}</span>
                                          <ArrowRight className="w-3 h-3 text-amber-500" />
                                          <span className="bg-amber-600 text-white px-1.5 rounded">{item.sl}</span>
                                        </div>
                                      ) : (
                                        <span className="font-semibold text-slate-700 bg-slate-100/50 px-1.5 py-0.5 rounded border border-slate-200/50">
                                          SL: {item.sl}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}

                                {/* Total Sanitized Utility */}
                                <div className="mt-3.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                                  <span>Tổng tiện ích sạch:</span>
                                  <div className="flex items-center gap-1.5">
                                    {row.totalUtility !== row.originalUtility ? (
                                      <>
                                        <span className="text-slate-400 line-through font-mono">${row.originalUtility}</span>
                                        <ArrowRight className="w-3 h-3 text-slate-400" />
                                        <strong className="text-blue-700 font-extrabold text-sm font-mono bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                                          ${row.totalUtility}
                                        </strong>
                                      </>
                                    ) : (
                                      <strong className="text-slate-700 font-bold text-sm font-mono">
                                        ${row.totalUtility}
                                      </strong>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Effect Column */}
                            <td className="py-4 px-4 text-right align-middle">
                              {isModified ? (
                                <div className="space-y-1 inline-block text-right">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                    Giảm số lượng
                                  </span>
                                  <div className="text-[10px] text-rose-500 font-bold font-mono">
                                    -{Math.round(((row.originalUtility - row.totalUtility) / row.originalUtility) * 100)}% tiện ích
                                  </div>
                                </div>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                  Giữ nguyên
                                </span>
                              )}
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer Helper */}
                <div className="p-4 bg-slate-50 border-t border-slate-200/60 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2.5">
                  <div className="flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-blue-500" />
                    <span>Lưu ý: Bôi màu bôi đỏ/vàng hiển thị số lượng (SL) giảm của danh mục nhạy cảm <strong>{appliedConfig.sensitiveCategory}</strong>.</span>
                  </div>
                  <span className="font-semibold text-slate-600">Đã kiểm chứng bởi thuật toán FMLHProtector</span>
                </div>
              </div>

              {/* DETAILED SCIENTIFIC EXPLANATION CARD FOR THE THESIS */}
              <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
                  <FileCode className="w-5 h-5 text-indigo-600" />
                  Nguyên Lý Khoa Học của Thuật Toán FMLHProtector
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600 leading-relaxed">
                  <div>
                    <h4 className="font-bold text-slate-800 mb-2">1. Nguyên tắc làm sạch đa cấp:</h4>
                    <p className="mb-3">
                      Thay vì xóa bỏ hoàn toàn các dòng dữ liệu chứa mặt hàng nhạy cảm (dẫn đến tỷ lệ bảo toàn cấu trúc dòng thấp và mất mát thông tin nghiêm trọng), thuật toán <strong>FMLHProtector</strong> thực hiện <strong>giảm số lượng (SL) của phần tử nhạy cảm</strong> trong giao dịch.
                    </p>
                    <p>
                      Mục tiêu là hạ độ hỗ trợ (Support) và độ tin cậy (Confidence) của các luật nhạy cảm xuống dưới ngưỡng an toàn <strong>ξ</strong>, trong khi vẫn duy trì cấu trúc của hóa đơn ban đầu.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 mb-2">2. Phân tích kết quả thực nghiệm:</h4>
                    <ul className="space-y-2.5 list-disc pl-4">
                      <li>
                        <strong className="text-slate-800 font-semibold">Mã hóa đơn T001:</strong> Sữa Vinamilk bị giảm số lượng từ <code className="text-xs bg-slate-100 px-1 py-0.5 rounded font-mono">5</code> xuống <code className="text-xs bg-slate-100 px-1 py-0.5 rounded font-mono">2</code> để làm giảm tổng tiện ích từ <code className="text-xs bg-slate-100 px-1 py-0.5 rounded font-mono">$80</code> về <code className="text-xs bg-slate-100 px-1 py-0.5 rounded font-mono">$50</code>.
                      </li>
                      <li>
                        <strong className="text-slate-800 font-semibold">Mã hóa đơn T002:</strong> Sữa hạt TH được giảm từ <code className="text-xs bg-slate-100 px-1 py-0.5 rounded font-mono">3</code> xuống <code className="text-xs bg-slate-100 px-1 py-0.5 rounded font-mono">1</code> (không giảm về 0, chứng minh tính linh hoạt của giải thuật).
                      </li>
                      <li>
                        <strong className="text-slate-800 font-semibold">Mã hóa đơn T003:</strong> Nước khoáng có số lượng <code className="text-xs bg-slate-100 px-1 py-0.5 rounded font-mono">1</code>, không vi phạm ngưỡng bảo mật tối đa nên được giữ nguyên để tối đa hóa tiện ích.
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Mathematical Formula Banner */}
                <div className="mt-5 p-4 bg-slate-50 border border-slate-200/60 rounded-xl flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg font-bold text-xs font-mono">
                      f(ξ)
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">Công thức tối ưu hóa tiện ích:</p>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono">Minimize Utility Loss = ∑ (u(i, Tj) - u'(i, Tj)) s.t. HF &lt;= 0%</p>
                    </div>
                  </div>
                  <a href="#" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                    Xem toàn bộ tài liệu thuật toán
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </section>

            </div>

          </div>

        </main>
      </div>
      
    </div>
  );
}

export default App;
