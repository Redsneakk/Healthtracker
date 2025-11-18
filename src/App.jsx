import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  Pill, Dumbbell, Heart, Zap, Calendar, Sun, Moon, Droplets, Apple, 
  CheckCircle, TrendingUp, Brain, Shield, ChevronDown, ChevronUp, 
  Star, Target, Award, Home, BarChart3, Settings, Bell, Camera, 
  Trophy, Flame, Plus, ChevronRight, X, Search, Filter, Menu, 
  MoreHorizontal, Download, Upload, Share2, RefreshCw, Clock,
  Volume2, VolumeX, ChevronLeft, Info, Edit3, Trash2, Copy,
  AlertCircle, CheckSquare, Square, Sparkles, Activity
} from 'lucide-react';

// Custom Hooks
const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error loading ${key} from localStorage:`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value) => {
    try {
      setStoredValue(value);
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error);
    }
  }, [key]);

  return [storedValue, setValue];
};

// Progress Ring Component
const ProgressRing = ({ progress, size = 100, strokeWidth = 8 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="#2D4A53"
        strokeWidth={strokeWidth}
        fill="none"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="url(#gradient)"
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="transition-all duration-700 ease-out"
      />
      <defs>
        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#14b8a6" />
        </linearGradient>
      </defs>
    </svg>
  );
};

// Stats Card Component
const StatsCard = ({ icon: Icon, value, label, color = "teal", trend }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        bg-[#132E35] rounded-3xl p-4 border border-[#2D4A53] 
        transition-all duration-300 cursor-pointer
        ${isHovered ? 'transform scale-105 border-teal-500/50' : ''}
      `}
    >
      <div className="flex items-start justify-between mb-2">
        {Icon && <Icon className={`text-${color}-400`} size={20} />}
        {trend && (
          <span className={`text-xs font-medium ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-xs text-[#69818D] font-medium">{label}</div>
    </div>
  );
};

// Main HealthGuide Component
const HealthGuide = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [dailyData, setDailyData] = useLocalStorage('healthTrackerData', {});
  const [settings, setSettings] = useLocalStorage('healthTrackerSettings', {
    notifications: true,
    sounds: false,
    theme: 'dark',
    goals: {
      supplements: 8,
      training: 6,
      water: 3,
      protein: 150
    }
  });
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
  const [expandedItems, setExpandedItems] = useState({});
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [undoHistory, setUndoHistory] = useState([]);
  const [redoHistory, setRedoHistory] = useState([]);

  // Memoized calculations
  const streak = useMemo(() => {
    let currentStreak = 0;
    let checkDate = new Date();
    
    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      const dayData = dailyData[dateStr];
      
      if (dayData && Object.keys(dayData).length >= settings.goals.supplements) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    return currentStreak;
  }, [dailyData, settings.goals]);

  const achievements = useMemo(() => {
    const newAchievements = [];
    const dates = Object.keys(dailyData);
    
    const achievementTiers = [
      { days: 3, id: 'starter', title: 'Getting Started', icon: '🌱', points: 10 },
      { days: 7, id: 'week', title: '7 Day Warrior', icon: '🔥', points: 25 },
      { days: 14, id: 'twoweek', title: 'Two Week Champion', icon: '⚡', points: 50 },
      { days: 30, id: 'month', title: 'Monthly Master', icon: '🏆', points: 100 }
    ];

    achievementTiers.forEach(tier => {
      if (dates.length >= tier.days) {
        newAchievements.push(tier);
      }
    });

    if (streak >= 7) newAchievements.push({ 
      id: 'streak7', 
      title: 'Streak Master', 
      icon: '⚡', 
      points: 30 
    });

    return newAchievements;
  }, [dailyData, streak]);

  const totalPoints = useMemo(() => {
    return achievements.reduce((sum, ach) => sum + (ach.points || 0), 0);
  }, [achievements]);

  // Toggle check with undo support
  const toggleCheck = useCallback((id, date = currentDate) => {
    setUndoHistory(prev => [...prev, { ...dailyData }]);
    setRedoHistory([]);

    setDailyData(prev => ({
      ...prev,
      [date]: {
        ...(prev[date] || {}),
        [id]: !(prev[date]?.[id] || false)
      }
    }));

    // Haptic feedback for mobile
    if (window.navigator.vibrate) {
      window.navigator.vibrate(10);
    }
  }, [currentDate, dailyData, setDailyData]);

  const undo = useCallback(() => {
    if (undoHistory.length > 0) {
      const previousState = undoHistory[undoHistory.length - 1];
      setRedoHistory(prev => [...prev, dailyData]);
      setDailyData(previousState);
      setUndoHistory(prev => prev.slice(0, -1));
    }
  }, [undoHistory, dailyData, setDailyData]);

  const redo = useCallback(() => {
    if (redoHistory.length > 0) {
      const nextState = redoHistory[redoHistory.length - 1];
      setUndoHistory(prev => [...prev, dailyData]);
      setDailyData(nextState);
      setRedoHistory(prev => prev.slice(0, -1));
    }
  }, [redoHistory, dailyData, setDailyData]);

  const exportData = useCallback(() => {
    const dataStr = JSON.stringify({ dailyData, settings }, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `health-tracker-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }, [dailyData, settings]);

  const importData = useCallback((event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target.result);
          if (imported.dailyData) setDailyData(imported.dailyData);
          if (imported.settings) setSettings(imported.settings);
          alert('Data imported successfully!');
        } catch (error) {
          alert('Error importing data. Please check the file format.');
        }
      };
      reader.readAsText(file);
    }
  }, [setDailyData, setSettings]);

  const shareProgress = useCallback(() => {
    const progress = getTodayProgress();
    const text = `💪 Health Tracker Progress\n📊 Today: ${progress.completed}/${progress.total} tasks\n🔥 ${streak} day streak\n🏆 ${totalPoints} points earned\n\nStay consistent, stay healthy! 🌟`;
    
    if (navigator.share) {
      navigator.share({
        title: 'My Health Progress',
        text: text,
      }).catch(err => console.log('Share failed:', err));
    } else {
      navigator.clipboard.writeText(text);
      alert('Progress copied to clipboard!');
    }
  }, [streak, totalPoints]);

  const isChecked = useCallback((id, date = currentDate) => {
    return dailyData[date]?.[id] || false;
  }, [dailyData, currentDate]);

  const toggleExpand = useCallback((id) => {
    setExpandedItems(prev => ({...prev, [id]: !prev[id]}));
  }, []);

  const getTodayProgress = useCallback(() => {
    const today = dailyData[currentDate] || {};
    const total = 16;
    const completed = Object.values(today).filter(Boolean).length;
    const yesterday = new Date(currentDate);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    const yesterdayCompleted = Object.values(dailyData[yesterdayStr] || {}).filter(Boolean).length;
    const trend = yesterdayCompleted > 0 ? ((completed - yesterdayCompleted) / yesterdayCompleted) * 100 : 0;
    
    return { 
      completed, 
      total, 
      percentage: Math.round((completed / total) * 100),
      trend: Math.round(trend)
    };
  }, [dailyData, currentDate]);

  const getWeekData = useCallback(() => {
    const weekData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayData = dailyData[dateStr] || {};
      const completed = Object.values(dayData).filter(Boolean).length;
      weekData.push({
        date: dateStr,
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        completed,
        total: 16,
        isToday: dateStr === currentDate
      });
    }
    return weekData;
  }, [dailyData, currentDate]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.metaKey || e.ctrlKey) {
        switch(e.key) {
          case 'z':
            if (e.shiftKey) {
              redo();
            } else {
              undo();
            }
            e.preventDefault();
            break;
          case 's':
            exportData();
            e.preventDefault();
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [undo, redo, exportData]);

  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'supplements', label: 'Supps', icon: Pill },
    { id: 'training', label: 'Train', icon: Dumbbell },
    { id: 'hair', label: 'Hair', icon: Heart },
    { id: 'lifestyle', label: 'Life', icon: Sun },
    { id: 'progress', label: 'Stats', icon: BarChart3 }
  ];

  return (
    <div className="min-h-screen bg-[#0D1F23] pb-24">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-[#0D1F23]/95 backdrop-blur-xl border-b border-[#132E35]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2">
                  Health Protocol
                  {totalPoints > 0 && (
                    <span className="text-xs bg-gradient-to-r from-amber-500 to-orange-500 text-white px-2 py-0.5 rounded-full font-medium">
                      {totalPoints} pts
                    </span>
                  )}
                </h1>
                <p className="text-[#69818D] text-xs sm:text-sm mt-0.5">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Undo/Redo buttons - Hidden on mobile */}
              <div className="hidden sm:flex items-center gap-1 bg-[#132E35] rounded-2xl p-1 border border-[#2D4A53]">
                <button
                  onClick={undo}
                  disabled={undoHistory.length === 0}
                  className={`p-2 rounded-xl transition-all ${
                    undoHistory.length > 0 
                      ? 'text-[#69818D] hover:text-white hover:bg-[#2D4A53]' 
                      : 'text-[#2D4A53] cursor-not-allowed'
                  }`}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={redo}
                  disabled={redoHistory.length === 0}
                  className={`p-2 rounded-xl transition-all ${
                    redoHistory.length > 0 
                      ? 'text-[#69818D] hover:text-white hover:bg-[#2D4A53]' 
                      : 'text-[#2D4A53] cursor-not-allowed'
                  }`}
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              {/* Streak Display */}
              {streak > 0 && (
                <div className="bg-[#132E35] px-3 py-1.5 rounded-2xl border border-[#2D4A53] flex items-center gap-1.5">
                  <Flame className={`${streak >= 7 ? 'text-orange-400' : 'text-yellow-400'}`} size={16} />
                  <span className="text-white font-bold text-base">{streak}</span>
                </div>
              )}

              {/* Action Menu */}
              <div className="relative">
                <button 
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className="w-9 h-9 bg-[#132E35] rounded-xl flex items-center justify-center border border-[#2D4A53] hover:border-teal-500/50 transition-all"
                >
                  <MoreHorizontal className="text-[#69818D]" size={18} />
                </button>
                
                {showExportMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-[#132E35] rounded-2xl border border-[#2D4A53] shadow-xl overflow-hidden">
                    <button
                      onClick={() => {
                        exportData();
                        setShowExportMenu(false);
                      }}
                      className="w-full px-4 py-3 text-left text-[#AFB3B7] hover:bg-[#2D4A53] transition-all flex items-center gap-3"
                    >
                      <Download size={18} />
                      <span>Export Data</span>
                    </button>
                    <label className="w-full px-4 py-3 text-left text-[#AFB3B7] hover:bg-[#2D4A53] transition-all flex items-center gap-3 cursor-pointer">
                      <Upload size={18} />
                      <span>Import Data</span>
                      <input type="file" accept=".json" onChange={importData} className="hidden" />
                    </label>
                    <button
                      onClick={() => {
                        shareProgress();
                        setShowExportMenu(false);
                      }}
                      className="w-full px-4 py-3 text-left text-[#AFB3B7] hover:bg-[#2D4A53] transition-all flex items-center gap-3"
                    >
                      <Share2 size={18} />
                      <span>Share Progress</span>
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('This will clear all data. Are you sure?')) {
                          setDailyData({});
                          setUndoHistory([]);
                          setRedoHistory([]);
                        }
                        setShowExportMenu(false);
                      }}
                      className="w-full px-4 py-3 text-left text-red-400 hover:bg-red-500/10 transition-all flex items-center gap-3"
                    >
                      <Trash2 size={18} />
                      <span>Clear All Data</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="bg-[#132E35] rounded-2xl p-3 sm:p-4 border border-[#2D4A53]">
            <div className="flex justify-between items-center mb-2 sm:mb-3">
              <span className="text-xs sm:text-sm text-[#AFB3B7] font-medium">Today's Progress</span>
              <div className="flex items-center gap-2 sm:gap-3">
                {getTodayProgress().trend !== 0 && (
                  <span className={`text-xs font-medium ${getTodayProgress().trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {getTodayProgress().trend > 0 ? '↑' : '↓'} {Math.abs(getTodayProgress().trend)}%
                  </span>
                )}
                <span className="text-xs sm:text-sm font-bold text-white">{getTodayProgress().completed}/{getTodayProgress().total}</span>
              </div>
            </div>
            <div className="relative">
              <div className="w-full h-2 sm:h-3 bg-[#2D4A53] rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-700 ease-out rounded-full ${
                    getTodayProgress().percentage === 100 
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400' 
                      : 'bg-gradient-to-r from-emerald-600 to-teal-500'
                  }`}
                  style={{width: `${getTodayProgress().percentage}%`}}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
        {activeTab === 'home' && (
          <HomeScreen 
            dailyData={dailyData} 
            currentDate={currentDate} 
            isChecked={isChecked} 
            toggleCheck={toggleCheck} 
            streak={streak} 
            achievements={achievements} 
            getWeekData={getWeekData}
            totalPoints={totalPoints}
          />
        )}
        {activeTab === 'supplements' && (
          <SupplementsSection 
            isChecked={isChecked} 
            toggleCheck={toggleCheck} 
            expandedItems={expandedItems}
            toggleExpand={toggleExpand}
          />
        )}
        {activeTab === 'training' && (
          <TrainingSection 
            expandedItems={expandedItems}
            toggleExpand={toggleExpand}
            isChecked={isChecked} 
            toggleCheck={toggleCheck}
          />
        )}
        {activeTab === 'hair' && (
          <HairSection 
            isChecked={isChecked} 
            toggleCheck={toggleCheck}
          />
        )}
        {activeTab === 'lifestyle' && (
          <LifestyleSection 
            isChecked={isChecked} 
            toggleCheck={toggleCheck}
          />
        )}
        {activeTab === 'progress' && (
          <ProgressSection 
            dailyData={dailyData} 
            getWeekData={getWeekData} 
            achievements={achievements}
            totalPoints={totalPoints}
          />
        )}
      </div>

      {/* Quick Add Button */}
      <button
        onClick={() => setShowQuickAdd(!showQuickAdd)}
        className={`
          fixed bottom-24 sm:bottom-28 right-4 sm:right-6 w-12 sm:w-14 h-12 sm:h-14 
          bg-gradient-to-br from-teal-500 to-emerald-500 
          rounded-2xl shadow-2xl flex items-center justify-center z-40 
          transition-all duration-300 border border-teal-400/20
          ${showQuickAdd ? 'rotate-45 scale-110' : 'hover:scale-105'}
        `}
      >
        <Plus className="text-white" size={22} />
      </button>

      {/* Quick Add Menu */}
      {showQuickAdd && (
        <div className="fixed bottom-40 sm:bottom-48 right-4 sm:right-6 bg-[#132E35] backdrop-blur-xl border border-[#2D4A53] rounded-3xl p-4 shadow-2xl z-40 w-72 sm:w-80">
          <h3 className="text-white font-bold mb-3 flex items-center justify-between">
            Quick Actions
            <button onClick={() => setShowQuickAdd(false)} className="text-[#69818D] hover:text-white transition-colors">
              <X size={18} />
            </button>
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {[
              { id: 'vit-d', label: 'Morning Supplements', icon: '☀️', category: 'supplements' },
              { id: 'omega', label: 'Lunch Supplements', icon: '🐟', category: 'supplements' },
              { id: 'mag', label: 'Evening Supplements', icon: '🌙', category: 'supplements' },
              { id: 'workout', label: 'Completed Workout', icon: '💪', category: 'training' },
              { id: 'water', label: 'Drank Water', icon: '💧', category: 'lifestyle' },
              { id: 'protein', label: 'Hit Protein Goal', icon: '🍗', category: 'lifestyle' },
              { id: 'minox-am', label: 'Morning Minoxidil', icon: '☀️', category: 'hair' },
              { id: 'minox-pm', label: 'Evening Minoxidil', icon: '🌙', category: 'hair' },
              { id: 'sleep', label: 'Good Sleep', icon: '😴', category: 'lifestyle' },
              { id: 'walk', label: 'Daily Walk', icon: '🚶', category: 'lifestyle' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => {
                  toggleCheck(item.id);
                  setShowQuickAdd(false);
                }}
                className={`
                  w-full flex items-center gap-3 p-3 
                  bg-[#0D1F23] rounded-2xl 
                  transition-all text-left border border-[#2D4A53]
                  ${isChecked(item.id) 
                    ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border-emerald-500/50' 
                    : 'hover:bg-[#2D4A53]/30'
                  }
                `}
              >
                <span className="text-xl sm:text-2xl">{item.icon}</span>
                <div className="flex-1">
                  <span className="text-white text-sm font-medium">{item.label}</span>
                  <span className="text-[#69818D] text-xs block capitalize">{item.category}</span>
                </div>
                {isChecked(item.id) && (
                  <CheckCircle className="text-emerald-400" size={18} />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#0D1F23]/95 backdrop-blur-xl border-t border-[#132E35]/50 z-50">
        <div className="max-w-7xl mx-auto px-2 sm:px-4">
          <div className="grid grid-cols-6 gap-1 sm:gap-2 py-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              let tabCompletion = 0;
              if (tab.id === 'supplements') {
                const suppIds = ['vit-d', 'omega', 'zinc', 'mag', 'creatine', 'collagen', 'vit-c', 'b-complex'];
                tabCompletion = suppIds.filter(id => isChecked(id)).length / suppIds.length;
              } else if (tab.id === 'training') {
                const trainIds = ['day1', 'day2', 'day3', 'day4', 'day5', 'day6', 'workout'];
                tabCompletion = trainIds.filter(id => isChecked(id)).length / trainIds.length;
              } else if (tab.id === 'hair') {
                const hairIds = ['minox-am', 'minox-pm'];
                tabCompletion = hairIds.filter(id => isChecked(id)).length / hairIds.length;
              } else if (tab.id === 'lifestyle') {
                const lifeIds = ['sleep', 'water', 'protein', 'walk'];
                tabCompletion = lifeIds.filter(id => isChecked(id)).length / lifeIds.length;
              }
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    relative flex flex-col items-center gap-0.5 sm:gap-1 py-1.5 sm:py-2 rounded-xl transition-all
                    ${isActive ? 'text-teal-400' : 'text-[#69818D] hover:text-[#AFB3B7]'}
                  `}
                >
                  {tabCompletion > 0 && tabCompletion < 1 && (
                    <div className="absolute top-0 right-1/4 w-1.5 h-1.5 bg-yellow-400 rounded-full"></div>
                  )}
                  {tabCompletion === 1 && (
                    <div className="absolute top-0 right-1/4 w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                  )}
                  
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-[10px] sm:text-xs font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// HomeScreen Component
const HomeScreen = ({ dailyData, currentDate, isChecked, toggleCheck, streak, achievements, getWeekData, totalPoints }) => {
  const progress = Object.values(dailyData[currentDate] || {}).filter(Boolean).length;
  const total = 16;
  const [selectedDate, setSelectedDate] = useState(currentDate);

  const todayTasks = [
    { id: 'vit-d', title: 'Morning Supplements', subtitle: 'Vitamin D3, B-Complex, Vitamin C', icon: '☀️', time: 'Morning', points: 5 },
    { id: 'workout', title: 'Workout Session', subtitle: '60-90 min, Focus on form', icon: '💪', time: 'Flexible', points: 10 },
    { id: 'omega', title: 'Lunch Supplements', subtitle: 'Omega-3, Zinc', icon: '🐟', time: 'Lunch', points: 5 },
    { id: 'walk', title: 'Daily Walk', subtitle: '10-20 min outdoors', icon: '🚶', time: 'Anytime', points: 3 },
    { id: 'mag', title: 'Evening Routine', subtitle: 'Magnesium, Ashwagandha, Minoxidil', icon: '🌙', time: 'Before Bed', points: 5 }
  ];

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatsCard value={progress} label="Completed" />
        <StatsCard value={total - progress} label="Remaining" />
        <StatsCard value={`${Math.round((progress/total)*100)}%`} label="Progress" />
      </div>

      {/* Progress Ring Card */}
      <div className="bg-[#132E35] rounded-3xl p-4 sm:p-6 border border-[#2D4A53]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-white font-bold text-base sm:text-lg mb-1 sm:mb-2">Daily Goal</h3>
            <p className="text-[#69818D] text-xs sm:text-sm mb-3 sm:mb-4">Complete all tasks to maintain your streak</p>
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Trophy className="text-amber-400" size={18} />
                <span className="text-white font-bold text-sm sm:text-base">{totalPoints} pts</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Flame className="text-orange-400" size={18} />
                <span className="text-white font-bold text-sm sm:text-base">{streak} days</span>
              </div>
            </div>
          </div>
          <div className="relative">
            <ProgressRing progress={(progress/total)*100} size={80} strokeWidth={6} />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-white">{progress}</div>
                <div className="text-xs text-[#69818D]">of {total}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Achievements */}
      {achievements.length > 0 && (
        <div className="bg-[#132E35] rounded-3xl p-4 sm:p-5 border border-[#2D4A53]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-bold flex items-center gap-2 text-sm sm:text-base">
              <Trophy className="text-amber-400" size={18} />
              Achievements Unlocked
            </h3>
            <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full font-medium">
              {achievements.length}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {achievements.slice(0, 4).map((ach) => (
              <div key={ach.id} className="bg-[#0D1F23] rounded-2xl p-3 text-center border border-[#2D4A53]">
                <div className="text-2xl mb-1">{ach.icon}</div>
                <p className="text-[#AFB3B7] text-xs font-semibold">{ach.title}</p>
                <p className="text-teal-400 text-xs mt-0.5">+{ach.points} pts</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Week Heatmap */}
      <div className="bg-[#132E35] rounded-3xl p-4 sm:p-5 border border-[#2D4A53]">
        <h3 className="text-white font-bold mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
          <Calendar size={18} />
          This Week
        </h3>
        
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-3 sm:mb-4">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
            <div key={idx} className="text-center text-xs text-[#69818D] font-medium">{day}</div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {getWeekData().map((day, idx) => {
            const intensity = (day.completed / day.total);
            
            return (
              <button
                key={idx}
                onClick={() => setSelectedDate(day.date)}
                className={`
                  aspect-square rounded-xl flex flex-col items-center justify-center 
                  text-xs font-bold transition-all
                  ${day.isToday ? 'ring-2 ring-white/30' : ''}
                `}
                style={{
                  background: intensity === 1 
                    ? 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)'
                    : intensity > 0.5
                    ? 'linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%)'
                    : intensity > 0
                    ? '#2D4A53'
                    : '#132E35',
                  color: intensity > 0 ? '#fff' : '#69818D',
                  border: '1px solid',
                  borderColor: intensity > 0 ? 'rgba(20, 184, 166, 0.3)' : '#2D4A53'
                }}
              >
                <span className="text-sm sm:text-base">{day.completed}</span>
                {day.isToday && <span className="text-[6px] sm:text-[8px]">Today</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Today's Checklist */}
      <div>
        <h3 className="text-white font-bold mb-3 text-sm sm:text-lg px-1">Today's Tasks</h3>
        <div className="space-y-2 sm:space-y-3">
          {todayTasks.map((task) => (
            <div key={task.id} className={`bg-[#132E35] rounded-2xl sm:rounded-3xl p-3 sm:p-4 border transition-all ${
              isChecked(task.id) ? 'border-emerald-500/30 bg-gradient-to-r from-emerald-500/5 to-teal-500/5' : 'border-[#2D4A53]'
            }`}>
              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  onClick={() => toggleCheck(task.id)}
                  className={`
                    flex-shrink-0 w-10 sm:w-12 h-10 sm:h-12 rounded-xl sm:rounded-2xl transition-all flex items-center justify-center
                    ${isChecked(task.id) ? 'bg-gradient-to-br from-emerald-500 to-teal-400 scale-95' : 'bg-[#2D4A53] border border-[#5A636A]'}
                  `}
                >
                  {isChecked(task.id) ? (
                    <CheckCircle className="text-white" size={20} strokeWidth={2.5} />
                  ) : (
                    <span className="text-xl sm:text-2xl">{task.icon}</span>
                  )}
                </button>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5 sm:mb-1">
                    <h4 className={`font-bold text-sm sm:text-base ${isChecked(task.id) ? 'text-[#69818D] line-through' : 'text-white'}`}>
                      {task.title}
                    </h4>
                    <div className="flex items-center gap-1 sm:gap-2">
                      {isChecked(task.id) && (
                        <span className="text-xs text-emerald-400 font-medium">+{task.points}</span>
                      )}
                      <span className="text-xs text-[#69818D] bg-[#0D1F23] px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg border border-[#2D4A53]">
                        {task.time}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#69818D]">{task.subtitle}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Motivational Card */}
      <div className="bg-gradient-to-br from-teal-500/10 to-emerald-500/10 rounded-3xl p-5 sm:p-6 text-center border border-teal-500/20 relative overflow-hidden">
        <div className="relative z-10">
          <Sparkles className="mx-auto mb-2 sm:mb-3 text-teal-400" size={20} />
          <p className="text-base sm:text-lg text-white font-semibold mb-1 sm:mb-2">
            {progress >= total 
              ? "Perfect Day! Keep it up! 🚀" 
              : progress >= total * 0.75 
              ? "Almost there! Finish strong! 💪" 
              : progress >= total * 0.5
              ? "Halfway done! Keep going! 🔥"
              : "Start now, thank yourself later! 🌟"
            }
          </p>
          <p className="text-[#69818D] text-xs sm:text-sm">
            {streak > 0 ? `${streak} day streak • ` : ''}
            Stay consistent
          </p>
        </div>
      </div>
    </div>
  );
};

// SupplementsSection Component  
const SupplementsSection = ({ isChecked, toggleCheck, expandedItems, toggleExpand }) => {
  const coreSupplements = [
    { id: 'vit-d', name: 'Vitamin D3', dose: '2000 IU', timing: 'Morning', benefits: 'Bone health, immunity, testosterone', icon: '☀️' },
    { id: 'omega', name: 'Omega-3', dose: '1000-2000mg', timing: 'Lunch', benefits: 'Heart, brain, inflammation', icon: '🐟' },
    { id: 'zinc', name: 'Zinc', dose: '15mg', timing: 'Lunch', benefits: 'Immunity, testosterone, hair', icon: '⚡' },
    { id: 'mag', name: 'Magnesium', dose: '200-400mg', timing: 'Before bed', benefits: 'Sleep, recovery, stress', icon: '😴' },
    { id: 'creatine', name: 'Creatine', dose: '5g', timing: 'Anytime', benefits: 'Strength, power, muscle', icon: '💪' },
    { id: 'collagen', name: 'Collagen', dose: '10g', timing: 'Daily', benefits: 'Skin, joints, hair', icon: '🦴' },
    { id: 'vit-c', name: 'Vitamin C', dose: '500mg', timing: 'Morning', benefits: 'Immunity, collagen', icon: '🍊' },
    { id: 'b-complex', name: 'B-Complex', dose: '1 capsule', timing: 'Morning', benefits: 'Energy, metabolism', icon: '⚡' }
  ];

  const completed = coreSupplements.filter(s => isChecked(s.id)).length;

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatsCard icon={Star} value={completed} label="Taken" />
        <StatsCard icon={Target} value={8 - completed} label="Remaining" />
        <StatsCard icon={Award} value={`${Math.round((completed/8)*100)}%`} label="Complete" />
      </div>

      {/* Supplements List */}
      <div>
        <h3 className="text-white font-bold mb-3 text-sm sm:text-lg px-1">Core Stack</h3>
        <div className="space-y-2 sm:space-y-3">
          {coreSupplements.map((supp) => (
            <div key={supp.id} className={`bg-[#132E35] rounded-2xl sm:rounded-3xl border transition-all ${
              isChecked(supp.id) ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-[#2D4A53]'
            }`}>
              <div className="p-3 sm:p-4">
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="text-2xl sm:text-3xl flex-shrink-0">{supp.icon}</div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 sm:gap-4 mb-2">
                      <div className="flex-1">
                        <h3 className={`font-bold text-base sm:text-lg mb-0.5 sm:mb-1 ${
                          isChecked(supp.id) ? 'text-[#69818D] line-through' : 'text-white'
                        }`}>{supp.name}</h3>
                        <p className="text-xs sm:text-sm text-[#69818D]">{supp.benefits}</p>
                      </div>
                      
                      <button
                        onClick={() => toggleCheck(supp.id)}
                        className={`flex-shrink-0 w-9 sm:w-10 h-9 sm:h-10 rounded-xl sm:rounded-2xl transition-all flex items-center justify-center ${
                          isChecked(supp.id) ? 'bg-gradient-to-br from-emerald-500 to-teal-400' : 'bg-[#2D4A53] border border-[#5A636A]'
                        }`}
                      >
                        <CheckCircle size={18} className="text-white" strokeWidth={2.5} />
                      </button>
                    </div>
                    
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                      <div className="px-2 sm:px-3 py-1 sm:py-1.5 bg-[#0D1F23] rounded-lg sm:rounded-xl border border-[#2D4A53]">
                        <span className="text-white text-xs sm:text-sm font-semibold">{supp.dose}</span>
                      </div>
                      <div className="px-2 sm:px-3 py-1 sm:py-1.5 bg-[#0D1F23] rounded-lg sm:rounded-xl border border-[#2D4A53]">
                        <span className="text-[#69818D] text-xs sm:text-sm">⏰ {supp.timing}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pro Tips */}
      <div className="bg-[#132E35] rounded-3xl p-4 sm:p-5 border border-[#2D4A53]">
        <h3 className="font-bold text-white mb-3 flex items-center gap-2 text-sm sm:text-base">
          <Droplets size={18} className="text-teal-400" />
          Pro Tips
        </h3>
        <div className="space-y-2">
          {[
            'Take D3 with meals containing fats',
            'Separate zinc and magnesium by 4+ hours',
            'Consistency beats perfection'
          ].map((tip, i) => (
            <div key={i} className="flex gap-3 text-xs sm:text-sm text-[#AFB3B7] bg-[#0D1F23] rounded-xl sm:rounded-2xl p-2.5 sm:p-3 border border-[#2D4A53]">
              <span className="text-teal-400">✓</span>
              <p>{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// TrainingSection Component
const TrainingSection = ({ expandedItems, toggleExpand, isChecked, toggleCheck }) => {
  const days = [
    { id: 'day1', num: '1', title: 'Push Day', focus: 'Chest, Shoulders, Triceps', icon: '🔥' },
    { id: 'day2', num: '2', title: 'Pull Day', focus: 'Back, Biceps', icon: '💪' },
    { id: 'day3', num: '3', title: 'Leg Day', focus: 'Quads, Hamstrings, Glutes', icon: '🦵' },
    { id: 'day4', num: '4', title: 'Upper Strength', focus: 'Heavy compounds', icon: '⚡' },
    { id: 'day5', num: '5', title: 'Legs + Core', focus: 'Conditioning', icon: '🔥' },
    { id: 'day6', num: '6', title: 'Arms + Shoulders', focus: 'Isolation', icon: '💪' },
    { id: 'day7', num: '7', title: 'Rest', focus: 'Recovery', icon: '😴' }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <div className="bg-[#132E35] rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-[#2D4A53]">
          <p className="text-xs sm:text-sm text-[#69818D] mb-0.5 sm:mb-1">This Week</p>
          <p className="text-2xl sm:text-3xl font-bold text-white">{days.filter(d => isChecked(d.id)).length}/7</p>
        </div>
        <div className="bg-[#132E35] rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-[#2D4A53]">
          <p className="text-xs sm:text-sm text-[#69818D] mb-0.5 sm:mb-1">Duration</p>
          <p className="text-2xl sm:text-3xl font-bold text-white">60-90m</p>
        </div>
      </div>

      <div>
        <h3 className="text-white font-bold mb-3 text-sm sm:text-lg px-1">Weekly Split</h3>
        <div className="space-y-2 sm:space-y-3">
          {days.map((d) => (
            <div key={d.id} className={`bg-[#132E35] rounded-2xl sm:rounded-3xl p-3 sm:p-4 border transition-all ${
              isChecked(d.id) ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-[#2D4A53]'
            }`}>
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 sm:w-12 h-10 sm:h-12 bg-gradient-to-br from-teal-500 to-emerald-500 rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-sm sm:text-base">{d.num}</span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className={`font-bold text-sm sm:text-base ${isChecked(d.id) ? 'text-[#69818D] line-through' : 'text-white'}`}>
                    {d.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#69818D]">{d.focus}</p>
                </div>
                
                <button
                  onClick={() => toggleCheck(d.id)}
                  className={`w-9 sm:w-10 h-9 sm:h-10 rounded-xl sm:rounded-2xl transition-all flex items-center justify-center flex-shrink-0 ${
                    isChecked(d.id) ? 'bg-gradient-to-br from-emerald-500 to-teal-400' : 'bg-[#2D4A53] border border-[#5A636A]'
                  }`}
                >
                  <CheckCircle size={18} className="text-white" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#132E35] rounded-3xl p-4 sm:p-5 border border-[#2D4A53]">
        <h3 className="font-bold text-white mb-3 text-sm sm:text-base">Principles</h3>
        <div className="space-y-2 sm:space-y-3">
          {[
            { title: 'Progressive Overload', icon: '📈' },
            { title: 'Form Over Ego', icon: '✅' },
            { title: 'Rest 2-3 min (heavy)', icon: '⏱️' },
            { title: 'Deload every 6-8 weeks', icon: '🔄' }
          ].map((p, i) => (
            <div key={i} className="flex items-center gap-2 sm:gap-3 bg-[#0D1F23] rounded-xl sm:rounded-2xl p-2.5 sm:p-3 border border-[#2D4A53]">
              <span className="text-xl sm:text-2xl">{p.icon}</span>
              <span className="text-[#AFB3B7] text-xs sm:text-sm font-medium">{p.title}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// HairSection Component  
const HairSection = ({ isChecked, toggleCheck }) => {
  const hairTasks = [
    { id: 'minox-am', title: 'Morning Minoxidil', time: 'Morning', icon: '☀️' },
    { id: 'minox-pm', title: 'Evening Minoxidil', time: 'Before Bed', icon: '🌙' },
    { id: 'microneedle', title: 'Weekly Microneedling', time: 'Once per week', icon: '📍' }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-[#132E35] rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-[#2D4A53] text-center">
          <p className="text-xl sm:text-2xl font-bold text-white mb-0.5 sm:mb-1">{hairTasks.filter(t => isChecked(t.id)).length}</p>
          <p className="text-xs text-[#69818D]">Done</p>
        </div>
        <div className="bg-[#132E35] rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-[#2D4A53] text-center">
          <p className="text-xl sm:text-2xl font-bold text-white mb-0.5 sm:mb-1">2x</p>
          <p className="text-xs text-[#69818D]">Daily</p>
        </div>
        <div className="bg-[#132E35] rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-[#2D4A53] text-center">
          <p className="text-xl sm:text-2xl font-bold text-white mb-0.5 sm:mb-1">6-12</p>
          <p className="text-xs text-[#69818D]">Months</p>
        </div>
      </div>

      <div>
        <h3 className="text-white font-bold mb-3 text-sm sm:text-lg px-1">Hair Protocol</h3>
        <div className="space-y-2 sm:space-y-3">
          {hairTasks.map((task) => (
            <div key={task.id} className={`bg-[#132E35] rounded-2xl sm:rounded-3xl p-3 sm:p-4 border transition-all ${
              isChecked(task.id) ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-[#2D4A53]'
            }`}>
              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  onClick={() => toggleCheck(task.id)}
                  className={`w-10 sm:w-12 h-10 sm:h-12 rounded-xl sm:rounded-2xl transition-all flex items-center justify-center ${
                    isChecked(task.id) ? 'bg-gradient-to-br from-emerald-500 to-teal-400' : 'bg-[#2D4A53] border border-[#5A636A]'
                  }`}
                >
                  {isChecked(task.id) ? (
                    <CheckCircle className="text-white" size={20} strokeWidth={2.5} />
                  ) : (
                    <span className="text-2xl sm:text-3xl">{task.icon}</span>
                  )}
                </button>
                
                <div className="flex-1">
                  <h3 className={`font-bold text-sm sm:text-base ${isChecked(task.id) ? 'text-[#69818D] line-through' : 'text-white'}`}>
                    {task.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#69818D]">{task.time}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#132E35] rounded-3xl p-4 sm:p-5 border border-[#2D4A53]">
        <h3 className="font-bold text-white mb-3 text-sm sm:text-base">Timeline</h3>
        <div className="space-y-2 sm:space-y-3">
          {[
            { period: 'Months 1-2', status: 'Initial shedding' },
            { period: 'Months 3-4', status: 'Stabilization' },
            { period: 'Months 6-8', status: 'Visible progress' },
            { period: 'Months 12+', status: 'Full results' }
          ].map((phase, i) => (
            <div key={i} className="bg-[#0D1F23] rounded-xl sm:rounded-2xl p-2.5 sm:p-3 border border-[#2D4A53]">
              <div className="flex items-center justify-between">
                <span className="text-teal-400 text-xs sm:text-sm font-bold">{phase.period}</span>
                <span className="text-[#AFB3B7] text-xs sm:text-sm">{phase.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// LifestyleSection Component
const LifestyleSection = ({ isChecked, toggleCheck }) => {
  const habits = [
    { id: 'sleep', title: 'Sleep 7-9 Hours', icon: '😴', desc: 'Recovery happens during sleep', target: '7-9h' },
    { id: 'water', title: 'Hydration', icon: '💧', desc: 'Essential for all functions', target: '2-3L' },
    { id: 'protein', title: 'High Protein', icon: '🍗', desc: 'Muscle growth and recovery', target: '120-180g' },
    { id: 'walk', title: 'Daily Walk', icon: '🚶', desc: 'Light active recovery', target: '10-20min' }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {habits.map((h) => (
          <div key={h.id} className="bg-[#132E35] rounded-2xl sm:rounded-3xl p-2 sm:p-3 border border-[#2D4A53] text-center">
            <div className="text-xl sm:text-2xl mb-0.5 sm:mb-1">{h.icon}</div>
            <p className="text-xs sm:text-sm font-bold text-white">{h.target}</p>
            <p className="text-[10px] sm:text-xs text-[#69818D] mt-0.5">{h.title.split(' ')[0]}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="text-white font-bold mb-3 text-sm sm:text-lg px-1">Daily Habits</h3>
        <div className="space-y-2 sm:space-y-3">
          {habits.map((habit) => (
            <div key={habit.id} className={`bg-[#132E35] rounded-2xl sm:rounded-3xl p-3 sm:p-4 border transition-all ${
              isChecked(habit.id) ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-[#2D4A53]'
            }`}>
              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  onClick={() => toggleCheck(habit.id)}
                  className={`w-10 sm:w-12 h-10 sm:h-12 rounded-xl sm:rounded-2xl transition-all flex items-center justify-center ${
                    isChecked(habit.id) ? 'bg-gradient-to-br from-emerald-500 to-teal-400' : 'bg-[#2D4A53] border border-[#5A636A]'
                  }`}
                >
                  {isChecked(habit.id) ? (
                    <CheckCircle className="text-white" size={20} strokeWidth={2.5} />
                  ) : (
                    <span className="text-2xl sm:text-3xl">{habit.icon}</span>
                  )}
                </button>
                
                <div className="flex-1">
                  <h3 className={`font-bold text-sm sm:text-base ${isChecked(habit.id) ? 'text-[#69818D] line-through' : 'text-white'}`}>
                    {habit.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#69818D]">{habit.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#132E35] rounded-3xl p-4 sm:p-5 border border-[#2D4A53]">
        <h3 className="font-bold text-white mb-3 flex items-center gap-2 text-sm sm:text-base">
          <Target size={18} className="text-teal-400" />
          Success Mindset
        </h3>
        <div className="space-y-2">
          {[
            'Consistency > Perfection',
            'Think long-term (3-6 months)',
            'Recovery is growth',
            'Track everything'
          ].map((tip, i) => (
            <div key={i} className="flex gap-3 text-xs sm:text-sm text-[#AFB3B7] bg-[#0D1F23] rounded-xl sm:rounded-2xl p-2.5 sm:p-3 border border-[#2D4A53]">
              <span className="text-teal-400">✓</span>
              <p>{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ProgressSection Component
const ProgressSection = ({ dailyData, getWeekData, achievements, totalPoints }) => {
  const allDates = Object.keys(dailyData).sort().reverse();
  const totalDays = allDates.length;
  const totalChecks = allDates.reduce((sum, date) => sum + Object.values(dailyData[date]).filter(Boolean).length, 0);
  const avgPerDay = totalDays > 0 ? Math.round(totalChecks / totalDays) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatsCard icon={Calendar} value={totalDays} label="Days" />
        <StatsCard icon={TrendingUp} value={totalChecks} label="Actions" />
        <StatsCard icon={Star} value={avgPerDay} label="Avg/Day" />
      </div>

      {achievements.length > 0 && (
        <div className="bg-[#132E35] rounded-3xl p-4 sm:p-5 border border-[#2D4A53]">
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="text-amber-400" size={18} />
            <h3 className="text-white font-bold text-sm sm:text-base">All Achievements ({achievements.length})</h3>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {achievements.map(ach => (
              <div key={ach.id} className="bg-[#0D1F23] rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center border border-[#2D4A53]">
                <div className="text-3xl sm:text-4xl mb-1 sm:mb-2">{ach.icon}</div>
                <p className="text-[#AFB3B7] text-xs sm:text-sm font-semibold">{ach.title}</p>
                <p className="text-teal-400 text-xs mt-0.5">+{ach.points} pts</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-[#132E35] rounded-3xl p-4 sm:p-5 border border-[#2D4A53]">
        <h3 className="text-white font-bold mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
          <BarChart3 size={18} />
          Weekly Overview
        </h3>
        <div className="space-y-2 sm:space-y-3">
          {getWeekData().map((day, idx) => (
            <div key={idx} className="flex items-center gap-2 sm:gap-3">
              <span className="text-[#69818D] text-xs sm:text-sm w-8 sm:w-12 font-medium">{day.day}</span>
              <div className="flex-1 h-8 sm:h-10 bg-[#0D1F23] rounded-xl sm:rounded-2xl overflow-hidden border border-[#2D4A53]">
                <div 
                  className={`h-full transition-all flex items-center px-3 sm:px-4 ${
                    day.completed === day.total 
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400' 
                      : 'bg-gradient-to-r from-teal-600 to-cyan-600'
                  }`}
                  style={{width: `${(day.completed/day.total)*100}%`}}
                >
                  <span className="text-white text-xs font-bold">{day.completed}/{day.total}</span>
                </div>
              </div>
              {day.completed === day.total && <CheckCircle className="text-emerald-400" size={16} />}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#132E35] rounded-3xl p-4 sm:p-5 border border-[#2D4A53]">
        <h3 className="text-white font-bold mb-3 sm:mb-4 text-sm sm:text-base">Recent History</h3>
        <div className="space-y-2 max-h-72 sm:max-h-96 overflow-y-auto">
          {allDates.slice(0, 30).map(date => {
            const dayData = dailyData[date];
            const completed = Object.values(dayData).filter(Boolean).length;
            const dateObj = new Date(date);
            
            return (
              <div key={date} className="bg-[#0D1F23] rounded-xl sm:rounded-2xl p-2.5 sm:p-3 flex items-center justify-between border border-[#2D4A53]">
                <div>
                  <p className="text-white font-semibold text-xs sm:text-sm">
                    {dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </p>
                  <p className="text-[#69818D] text-xs">{completed} tasks</p>
                </div>
                <div className="w-12 sm:w-16 h-1.5 sm:h-2 bg-[#2D4A53] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                    style={{width: `${(completed/16)*100}%`}}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default HealthGuide;