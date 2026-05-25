/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from "react";
import { parseKnowledgeCSV } from "./data/mathKnowledge";
import { generateKnowledgeHtml } from "./data/generateKnowledgeHtml";
import { KnowledgePoint, CourseRoute } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, CheckCircle, Circle, ArrowLeft, ArrowRight, Home, 
  Search, Award, Download, ChevronRight, ChevronDown, 
  GraduationCap, Sparkles, Sparkle, Trophy, CheckSquare, Square, 
  Trash2, Play, Calendar, Star, Compass
} from "lucide-react";

export default function App() {
  const points = useMemo(() => parseKnowledgeCSV(), []);

  // State Management
  const [learnedIds, setLearnedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("math_learned_ids");
    return saved ? JSON.parse(saved) : [];
  });
  const [currentRoute, setCurrentRoute] = useState<CourseRoute>("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPoint, setSelectedPoint] = useState<KnowledgePoint | null>(null);
  
  // Grade Filter
  const [selectedGrade, setSelectedGrade] = useState<string>("全部年级");
  
  // Sidebar Accordion states
  // Store expanded states for Category (Level 1) and Subcategory (Level 2)
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    "数与代数": true,
    "图形与几何": false,
    "统计与概率": false,
    "综合与实践": false,
  });
  const [expandedSubcategories, setExpandedSubcategories] = useState<Record<string, boolean>>({});

  // Auto-save progress
  useEffect(() => {
    localStorage.setItem("math_learned_ids", JSON.stringify(learnedIds));
  }, [learnedIds]);

  // Handle category opening
  const toggleCategory = (cat: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [cat]: !prev[cat]
    }));
  };

  // Handle subcategory opening
  const toggleSubcategory = (subcat: string) => {
    setExpandedSubcategories(prev => ({
      ...prev,
      [subcat]: !prev[subcat]
    }));
  };

  // Open particular category when clicked from homepage
  const handleNavigateToCategory = (cat: string) => {
    setExpandedCategories({
      "数与代数": false,
      "图形与几何": false,
      "统计与概率": false,
      "综合与实践": false,
      [cat]: true
    });
    // Set a default page
    const firstPointInCat = points.find(p => p.category === cat);
    if (firstPointInCat) {
      setSelectedPoint(firstPointInCat);
      setExpandedSubcategories(prev => ({
        ...prev,
        [firstPointInCat.subcategory]: true
      }));
    }
    setCurrentRoute("learning");
  };

  // Filtered dataset for side toolbar
  const filteredPoints = useMemo(() => {
    return points.filter(p => {
      const matchSearch = searchTerm 
        ? p.name.includes(searchTerm) || p.subcategory.includes(searchTerm) || p.category.includes(searchTerm)
        : true;
      const matchGrade = selectedGrade === "全部年级" ? true : p.grade === selectedGrade;
      return matchSearch && matchGrade;
    });
  }, [points, searchTerm, selectedGrade]);

  // Grouped tree structure: Category -> Subcategory -> Points
  const groupedData = useMemo(() => {
    const tree: Record<string, Record<string, KnowledgePoint[]>> = {};
    
    // Ensure all 4 core categories always exist in dictionary order for rendering
    const categoriesList = ["数与代数", "图形与几何", "统计与概率", "综合与实践"];
    categoriesList.forEach(c => {
      tree[c] = {};
    });

    filteredPoints.forEach(p => {
      if (!tree[p.category]) {
        tree[p.category] = {};
      }
      if (!tree[p.category][p.subcategory]) {
        tree[p.category][p.subcategory] = [];
      }
      tree[p.category][p.subcategory].push(p);
    });

    return tree;
  }, [filteredPoints]);

  // Auto-expand accordion if search is active so matching children are visible
  useEffect(() => {
    if (searchTerm.trim() !== "") {
      const parentCats: Record<string, boolean> = {};
      const childSubcats: Record<string, boolean> = {};
      
      filteredPoints.forEach(p => {
        parentCats[p.category] = true;
        childSubcats[p.subcategory] = true;
      });
      
      setExpandedCategories(prev => ({ ...prev, ...parentCats }));
      setExpandedSubcategories(prev => ({ ...prev, ...childSubcats }));
    }
  }, [searchTerm, filteredPoints]);

  // Core calculations and summaries
  const stats = useMemo(() => {
    const total = points.length;
    const completed = learnedIds.length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Categorized progress
    const categoryStats: Record<string, { total: number; completed: number }> = {
      "数与代数": { total: 0, completed: 0 },
      "图形与几何": { total: 0, completed: 0 },
      "统计与概率": { total: 0, completed: 0 },
      "综合与实践": { total: 0, completed: 0 },
    };

    points.forEach(p => {
      if (categoryStats[p.category]) {
        categoryStats[p.category].total += 1;
        if (learnedIds.includes(p.id)) {
          categoryStats[p.category].completed += 1;
        }
      }
    });

    return {
      total,
      completed,
      pct,
      categories: categoryStats
    };
  }, [points, learnedIds]);

  // Checkbox toggle
  const toggleLearned = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setLearnedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(x => x !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Clean all progress
  const handleResetProgress = () => {
    if (window.confirm("确定要重新开始吗？这会清除你所有的预习标记及徽章哦！")) {
      setLearnedIds([]);
    }
  };

  // Export Course Roadmap (CSV Format code)
  const handleExportCSV = () => {
    const unlearned = points.filter(p => !learnedIds.includes(p.id));
    if (unlearned.length === 0) {
      alert("太棒啦！所有的知识点你都已经提前学完啦，不需要导出未学课程表了！🎉");
      return;
    }

    // UTF-8 with BOM for proper Excel compatibility in Chinese
    let csvContent = "\uFEFF";
    csvContent += "大分类,二级子分类,数学知识点名称,推荐学习年级,预学进度,我的每日自主预习策略\r\n";

    unlearned.forEach(p => {
      const strategy = `建议在草稿本上写下1-2个例题。寻找生活中对应的例子，比如学“${p.name}”时摸一摸身边的实物，并完成2道趣味练习。`;
      csvContent += `"${p.category}","${p.subcategory}","${p.name}","${p.grade}","🎒 待学习","${strategy}"\r\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `小升初数学提分备忘录_待学知识点清单.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Active point handling HTML for dynamic local iframe srcDoc
  const iframeSrcDoc = useMemo(() => {
    if (!selectedPoint) return "";
    return generateKnowledgeHtml(selectedPoint.name);
  }, [selectedPoint]);

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col text-slate-800 antialiased font-sans select-none">
      
      {/* Dynamic Animated view switches */}
      <AnimatePresence mode="wait">
        
        {/* VIEW 1: HOME PAGE DASHBOARD */}
        {currentRoute === "dashboard" && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 md:py-12 flex flex-col justify-between"
          >
            {/* Outer Header & Brand Logo Greeting panel */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 bg-emerald-100/60 rounded-full px-4 py-1.5 text-emerald-700 text-sm font-bold mb-4 border border-emerald-200">
                <Sparkle size={16} className="text-amber-500 animate-spin" />
                <span>小学数学早打卡 · 轻松超前学 🚀</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-800 flex items-center justify-center gap-2 drop-shadow-sm">
                <span>小学生数学提前学</span>
                <span className="text-emerald-500">宝典</span>
              </h1>
              <p className="text-sm md:text-base text-slate-500 mt-2 max-w-xl mx-auto">
                提前掌握 1 ~ 6 年级全套小学数学知识。攻关式学习，快人一步
              </p>
            </div>

            {/* Middle Section: Circle Progress widget & Enter Button */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-white border border-slate-100 shadow-sm rounded-3xl p-6 md:p-10 mb-10 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 text-amber-100 select-none pointer-events-none transform translate-y-3 translate-x-3">
                <Trophy size={160} className="opacity-10 rotate-12" />
              </div>

              {/* Progress Left Circle Display */}
              <div className="md:col-span-5 flex flex-col items-center justify-center text-center py-4 border-b md:border-b-0 md:border-r border-slate-100">
                <div className="relative">
                  {/* SVG Circle progress */}
                  <svg className="w-36 h-36 transform -rotate-90">
                    <circle
                      cx="72"
                      cy="72"
                      r="60"
                      className="text-slate-100"
                      strokeWidth="11"
                      stroke="currentColor"
                      fill="transparent"
                    />
                    <circle
                      cx="72"
                      cy="72"
                      r="60"
                      strokeDasharray={2 * Math.PI * 60}
                      strokeDashoffset={2 * Math.PI * 60 - (stats.pct / 100) * (2 * Math.PI * 60)}
                      className="text-emerald-500 transition-all duration-700 ease-out"
                      strokeWidth="11"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold text-slate-800">{stats.pct}%</span>
                    <span className="text-xs text-slate-400 font-bold mt-0.5">全书总进度</span>
                  </div>
                </div>

                <div className="mt-5 space-y-1">
                  <div className="text-sm font-semibold text-slate-600">
                    已打卡关卡 <span className="text-emerald-500 font-extrabold text-base">{stats.completed}</span> / {stats.total}
                  </div>
                  <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                    {stats.pct === 100 
                      ? "👑 哇！你完成了所有的知识大闯关！你是小学数学全能王！" 
                      : stats.pct >= 80
                      ? "🏆 终极冲击！你已学会了超 80% 的知识，离数学小博士仅差一步！"
                      : stats.pct >= 50
                      ? "🥇 半壁江山！你已学通了超过一半的要点，简直是全班领跑者！"
                      : stats.pct >= 25
                      ? "🥈 崭露头角！学完 25%啦！你已经是一个非常优秀的数学侦探啦！"
                      : stats.pct > 0
                      ? "✨ 扬帆起航！你已成功解锁了预习秘籍，每天前进一点点！"
                      : "🎒 预备起航！每次自主学两关，弯道超车暑期轻松提分！"
                    }
                  </p>
                </div>
              </div>

              {/* Main Enter Catalog button section Right */}
              <div className="md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left md:pl-6 space-y-4 justify-center">
                <h2 className="text-xl md:text-2xl font-extrabold text-slate-800">1-6年级数学核心提分目录</h2>
                <p className="text-sm text-slate-500 leading-relaxed max-w-md">
                  这里包含了我们为全国小学生精心梳理的 4 大板块，包含 241 个黄金必学知识点，每一关都配有生动可爱的交互学习和模拟闯关试题！
                </p>

                <div className="w-full flex flex-col sm:flex-row gap-3 pt-2">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      // pick first point by default if none selected
                      if (!selectedPoint && points.length > 0) {
                        setSelectedPoint(points[0]);
                      }
                      setCurrentRoute("learning");
                    }}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600 transition-all text-white font-extrabold py-4 px-6 rounded-2xl shadow-md flex items-center justify-center gap-2 text-base cursor-pointer"
                  >
                    <Compass className="animate-spin duration-1000" size={20} />
                    <span>进入提前学目录</span>
                    <ArrowRight size={18} />
                  </motion.button>

                  <button 
                    onClick={handleExportCSV}
                    className="bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 transition-all text-sm font-bold py-3.5 px-5 rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download size={16} />
                    <span>导出未学备忘录</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom 4 core modules categorized panels */}
            <div>
              <div className="flex items-center justify-between mb-4 px-1">
                <h3 className="text-lg font-extrabold text-slate-700 flex items-center gap-2">
                  <Star className="text-amber-500 fill-amber-500 animate-pulse" size={18} />
                  <span>分项大版块进度</span>
                </h3>
                {stats.completed > 0 && (
                  <button 
                    onClick={handleResetProgress}
                    className="text-xs text-rose-500 hover:text-rose-600 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Trash2 size={13} />
                    <span>重置打卡进度</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Module 1: 数与代数 */}
                <motion.div
                  whileHover={{ y: -4, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05)" }}
                  onClick={() => handleNavigateToCategory("数与代数")}
                  className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs cursor-pointer transition-all flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-2 h-full bg-cyan-400"></div>
                  <div>
                    <div className="flex justify-between items-start mb-3 pl-2">
                      <span className="text-2xl">🔢</span>
                      <span className="text-xs text-cyan-600 bg-cyan-50 px-2 py-0.5 rounded-md font-bold">基础重难点</span>
                    </div>
                    <h4 className="text-base font-extrabold text-slate-800 pl-2 group-hover:text-cyan-600 transition-colors">
                      数与代数
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 pl-2 leading-relaxed">
                      数的认识、加减乘除、分数小数、未知数、方程和比率。
                    </p>
                  </div>
                  
                  <div className="mt-5 pl-2">
                    <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                      <span>已学会 {stats.categories["数与代数"].completed}/{stats.categories["数与代数"].total}</span>
                      <span>{Math.round((stats.categories["数与代数"].completed / Math.max(1, stats.categories["数与代数"].total)) * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-cyan-400 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${(stats.categories["数与代数"].completed / Math.max(1, stats.categories["数与代数"].total)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </motion.div>

                {/* Module 2: 图形与几何 */}
                <motion.div
                  whileHover={{ y: -4, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05)" }}
                  onClick={() => handleNavigateToCategory("图形与几何")}
                  className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs cursor-pointer transition-all flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-2 h-full bg-purple-400"></div>
                  <div>
                    <div className="flex justify-between items-start mb-3 pl-2">
                      <span className="text-2xl">📐</span>
                      <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md font-bold">空间想象力</span>
                    </div>
                    <h4 className="text-base font-extrabold text-slate-800 pl-2 group-hover:text-purple-600 transition-colors">
                      图形与几何
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 pl-2 leading-relaxed">
                      长正方形、角画法、三角形及梯形面积、圆柱圆锥表面积体积。
                    </p>
                  </div>

                  <div className="mt-5 pl-2">
                    <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                      <span>已学会 {stats.categories["图形与几何"].completed}/{stats.categories["图形与几何"].total}</span>
                      <span>{Math.round((stats.categories["图形与几何"].completed / Math.max(1, stats.categories["图形与几何"].total)) * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-purple-400 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${(stats.categories["图形与几何"].completed / Math.max(1, stats.categories["图形与几何"].total)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </motion.div>

                {/* Module 3: 统计与概率 */}
                <motion.div
                  whileHover={{ y: -4, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05)" }}
                  onClick={() => handleNavigateToCategory("统计与概率")}
                  className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs cursor-pointer transition-all flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-2 h-full bg-amber-400"></div>
                  <div>
                    <div className="flex justify-between items-start mb-3 pl-2">
                      <span className="text-2xl">📊</span>
                      <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md font-bold">分析推断力</span>
                    </div>
                    <h4 className="text-base font-extrabold text-slate-800 pl-2 group-hover:text-amber-600 transition-colors">
                      统计与概率
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 pl-2 leading-relaxed">
                      折线条形扇形统计图、平均数和发生事件的可能性猜测。
                    </p>
                  </div>

                  <div className="mt-5 pl-2">
                    <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                      <span>已学会 {stats.categories["统计与概率"].completed}/{stats.categories["统计与概率"].total}</span>
                      <span>{Math.round((stats.categories["统计与概率"].completed / Math.max(1, stats.categories["统计与概率"].total)) * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-amber-400 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${(stats.categories["统计与概率"].completed / Math.max(1, stats.categories["统计与概率"].total)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </motion.div>

                {/* Module 4: 综合与实践 */}
                <motion.div
                  whileHover={{ y: -4, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05)" }}
                  onClick={() => handleNavigateToCategory("综合与实践")}
                  className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs cursor-pointer transition-all flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-2 h-full bg-rose-400"></div>
                  <div>
                    <div className="flex justify-between items-start mb-3 pl-2">
                      <span className="text-2xl">🧩</span>
                      <span className="text-xs text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md font-bold">生活大应用</span>
                    </div>
                    <h4 className="text-base font-extrabold text-slate-800 pl-2 group-hover:text-rose-600 transition-colors">
                      综合与实践
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 pl-2 leading-relaxed">
                      数学广角、鸡兔同笼、烙饼统筹问题、极速找次品解法。
                    </p>
                  </div>

                  <div className="mt-5 pl-2">
                    <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                      <span>已学会 {stats.categories["综合与实践"].completed}/{stats.categories["综合与实践"].total}</span>
                      <span>{Math.round((stats.categories["综合与实践"].completed / Math.max(1, stats.categories["综合与实践"].total)) * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-rose-400 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${(stats.categories["综合与实践"].completed / Math.max(1, stats.categories["综合与实践"].total)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </motion.div>

              </div>
            </div>
            
            {/* Soft Footer Credit */}
            <div className="text-center mt-12 text-slate-300 text-xs">
              <p>为了获得最纯净的学习交互效果，建议家长辅导孩子共同阅读知识卡面 👩‍👩‍👦</p>
            </div>
          </motion.div>
        )}


        {/* VIEW 2: LEARNING PAGE WITH SIDEBAR AND MAIN CONTENT PANE */}
        {currentRoute === "learning" && (
          <motion.div
            key="learning"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col h-screen overflow-hidden"
          >
            {/* Active Top Mini Navigation Header for details learning page */}
            <header className="bg-white border-b border-slate-100 h-16 shrink-0 px-4 md:px-6 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCurrentRoute("dashboard")}
                  className="p-2 -ml-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft size={18} />
                </button>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl">🎒</span>
                  <span className="font-extrabold text-slate-800 text-sm md:text-base hidden sm:inline">我的小学数学通关计划</span>
                </div>
              </div>

              {/* Header stats progress bar for swift tracking */}
              <div className="flex items-center gap-4 text-slate-500 text-xs font-bold">
                <div className="hidden md:flex flex-col text-right">
                  <span>总进度: 已学会 {stats.completed} / {stats.total}</span>
                  <div className="w-32 bg-slate-100 rounded-full h-1.5 overflow-hidden mt-0.5">
                    <div className="bg-emerald-500 h-full" style={{ width: `${stats.pct}%` }}></div>
                  </div>
                </div>

                <button
                  onClick={handleExportCSV}
                  className="bg-emerald-500 hover:bg-emerald-600 transition-all text-white px-4 py-2 rounded-xl shadow-xs text-xs md:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download size={14} />
                  <span>导出未学课程表</span>
                </button>
              </div>
            </header>

            {/* Split layout: Sidebar + Interactive Area */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
              
              {/* Left Sidebar block */}
              <aside className="w-full md:w-85 bg-white border-r border-slate-100 flex flex-col overflow-hidden shrink-0 h-[40vh] md:h-full z-10">
                {/* Search Input Box */}
                <div className="p-3.5 border-b border-slate-50 space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      className="w-full pl-9 pr-8 py-2 border border-slate-200 focus:border-emerald-500 bg-slate-50 hover:bg-slate-50/30 rounded-xl text-xs outline-none transition-all placeholder:text-slate-400"
                      placeholder="查找数学知识点 (如求商、三角形)..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                      <button 
                        onClick={() => setSearchTerm("")}
                        className="absolute right-2 px-1 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold text-xs"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Grade Filters Pill selectors */}
                  <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
                    {["全部年级", "一年级", "二年级", "三年级", "四年级", "五年级", "六年级", "高中"].map(g => (
                      <button
                        key={g}
                        onClick={() => setSelectedGrade(g)}
                        className={`text-[10px] whitespace-nowrap font-bold px-2 py-1 rounded-full border transition-all cursor-pointer ${
                          selectedGrade === g 
                            ? "bg-slate-800 text-white border-slate-800" 
                            : "bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sidebar Scrollable Tree Accordion container */}
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                  
                  {Object.keys(groupedData).map((catName) => {
                    const subcatKeys = Object.keys(groupedData[catName]);
                    if (subcatKeys.length === 0) return null;
                    const isCatExpanded = expandedCategories[catName];

                    // Category Border indicators
                    let catBorderColor = "border-l-cyan-300";
                    let catTextBG = "bg-cyan-50/50";
                    let catBulletColor = "bg-cyan-400";
                    if (catName === "图形与几何") {
                      catBorderColor = "border-l-purple-300";
                      catTextBG = "bg-purple-50/50";
                      catBulletColor = "bg-purple-400";
                    } else if (catName === "统计与概率") {
                      catBorderColor = "border-l-amber-300";
                      catTextBG = "bg-amber-50/50";
                      catBulletColor = "bg-amber-400";
                    } else if (catName === "综合与实践") {
                      catBorderColor = "border-l-rose-300";
                      catTextBG = "bg-rose-50/50";
                      catBulletColor = "bg-rose-400";
                    }

                    return (
                      <div key={catName} className="border border-slate-100/80 rounded-2xl overflow-hidden shadow-2xs">
                        
                        {/* Heading LEVEL 1: Major Category header */}
                        <div
                          onClick={() => toggleCategory(catName)}
                          className={`flex items-center justify-between p-3 cursor-pointer hover:bg-slate-50 transition-colors border-l-4 ${catBorderColor} ${catTextBG}`}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${catBulletColor}`}></span>
                            <span className="text-xs font-extrabold text-slate-800">{catName}</span>
                          </div>
                          <div className="text-slate-400">
                            {isCatExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          </div>
                        </div>

                        {/* Heading LEVEL 2 and 3 Items Inside */}
                        {isCatExpanded && (
                          <div className="bg-slate-50/30 p-1.5 space-y-1.5">
                            {subcatKeys.map((subcatName) => {
                              const listPoints = groupedData[catName][subcatName];
                              const isSubcatExpanded = expandedSubcategories[subcatName];

                              // Count how many learned in this subcat
                              const subcatLearnedCount = listPoints.filter(p => learnedIds.includes(p.id)).length;

                              return (
                                <div key={subcatName} className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                                  {/* Subcategory folder click */}
                                  <div
                                    onClick={() => toggleSubcategory(subcatName)}
                                    className="p-2 flex items-center justify-between bg-slate-50/40 hover:bg-slate-50 cursor-pointer transition-colors"
                                  >
                                    <span className="text-[11px] font-bold text-slate-700 leading-tight">
                                      📂 {subcatName}
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[9px] bg-slate-100 text-slate-500 font-extrabold px-1.5 py-0.5 rounded-full">
                                        {subcatLearnedCount}/{listPoints.length}
                                      </span>
                                      <div className="text-slate-400">
                                        {isSubcatExpanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                                      </div>
                                    </div>
                                  </div>

                                  {/* LEVEL 3: Core Knowledge Point list */}
                                  {isSubcatExpanded && (
                                    <div className="p-1 space-y-1 divider-y divider-slate-50">
                                      {listPoints.map((point) => {
                                        const isPointLearned = learnedIds.includes(point.id);
                                        const isActivePoint = selectedPoint?.id === point.id;

                                        return (
                                          <div
                                            key={point.id}
                                            onClick={() => setSelectedPoint(point)}
                                            className={`p-2 rounded-lg cursor-pointer transition-all flex items-center justify-between text-xs font-semibold ${
                                              isActivePoint 
                                                ? "bg-emerald-50 text-emerald-800 font-bold border border-emerald-100/50" 
                                                : "text-slate-600 hover:bg-slate-50/50"
                                            }`}
                                          >
                                            <div className="flex items-center gap-2 flex-1 min-w-0 pr-1">
                                              
                                              {/* Checkbox trigger to toggle learned state */}
                                              <button
                                                type="button"
                                                onClick={(e) => toggleLearned(point.id, e)}
                                                className="text-slate-400 hover:text-emerald-500 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                                              >
                                                {isPointLearned ? (
                                                  <CheckCircle size={15} className="text-emerald-500 fill-emerald-50" />
                                                ) : (
                                                  <Circle size={15} className="text-slate-300" />
                                                )}
                                              </button>

                                              <span className="truncate leading-tight text-[11px]">
                                                {point.name}
                                              </span>
                                            </div>

                                            <span className="text-[9px] shrink-0 font-bold text-slate-400 bg-slate-50 px-1 py-0.5 rounded-sm">
                                              {point.grade}
                                            </span>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </aside>

              {/* Right content viewpane */}
              <main className="flex-1 overflow-y-auto bg-[#f8fbfa] p-4 md:p-6 flex flex-col justify-between">
                
                {selectedPoint ? (
                  <div className="flex-1 flex flex-col space-y-4">
                    
                    {/* Header bar of selected math card */}
                    <div className="bg-white p-4 rounded-3xl shadow-xs border border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                            🏷️ {selectedPoint.category}
                          </span>
                          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                            Grade: {selectedPoint.grade}
                          </span>
                        </div>
                        <h2 className="text-xl font-extrabold text-slate-800">{selectedPoint.name}</h2>
                        <p className="text-xs text-slate-400 mt-0.5">目录节点: {selectedPoint.subcategory}</p>
                      </div>

                      {/* Active toggler in the details page heading */}
                      <button
                        onClick={() => toggleLearned(selectedPoint.id)}
                        className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all border flex items-center gap-1.5 cursor-pointer self-start sm:self-center shadow-xs ${
                          learnedIds.includes(selectedPoint.id)
                            ? "bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        {learnedIds.includes(selectedPoint.id) ? (
                          <>
                            <CheckSquare size={15} />
                            <span>我已学会，点击撤扣</span>
                          </>
                        ) : (
                          <>
                            <Square size={15} />
                            <span>提前学完成，去打卡</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Interactive Frame Box for child practice simulation */}
                    <div className="flex-1 min-h-[380px] bg-slate-200 rounded-3xl overflow-hidden relative shadow-inner border-2 border-slate-100">
                      
                      {/* Active interactive iframe pointing to express dynamic html route */}
                      <iframe
                        key={selectedPoint.id}
                        srcDoc={iframeSrcDoc}
                        className="w-full h-full border-0 rounded-2xl"
                        referrerPolicy="no-referrer"
                        title={selectedPoint.name}
                      />
                    </div>
                  </div>
                ) : (
                  // Initial fallback placeholder state if none clicked yet or search list is empty
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-white/70 backdrop-blur-xs rounded-3xl border border-dashed border-slate-200">
                    <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4 text-emerald-500 select-none">
                      <GraduationCap size={32} />
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-800">
                      {searchTerm ? "没有找到符合搜索条件的关卡哦！" : "快在左边点选一个知识点吧！"}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 max-w-sm leading-relaxed">
                      {searchTerm 
                        ? "试着输入例如“加法”、“减法”或“三角形”，或者更换下方选中的小学年级看看！" 
                        : "点击左栏分类下的任意知识关卡，可爱的数学精灵会在线为你趣味讲解知识点，并陪你做答闯关练习哦！"
                      }
                    </p>
                  </div>
                )}
              </main>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
