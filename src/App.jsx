import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, XCircle, Send, Bot, User, Activity, DollarSign, Target, Clock, LogOut, MessageSquare, X, Minimize2, Maximize2, Sparkles, BarChart3, PieChart as PieChartIcon, Settings, Bell } from 'lucide-react';

// Starfield Background Component
const Starfield = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const stars = Array.from({ length: 200 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 1.5,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2,
      opacity: Math.random()
    }));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.fill();

        star.x += star.vx;
        star.y += star.vy;

        if (star.x < 0 || star.x > canvas.width) star.vx *= -1;
        if (star.y < 0 || star.y > canvas.height) star.vy *= -1;
      });
      requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" />;
};

// Mock data generator
const generateMockPredictions = () => {
  const stocks = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN', 'NVDA', 'META', 'NFLX'];
  return stocks.map((symbol) => ({
    symbol,
    currentPrice: (Math.random() * 500 + 100).toFixed(2),
    predictedPrice: (Math.random() * 500 + 100).toFixed(2),
    confidence: (Math.random() * 40 + 60).toFixed(1),
    trend: Math.random() > 0.5 ? 'up' : 'down',
    risk: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
    timestamp: new Date().toISOString()
  }));
};

const generateHistoricalData = () => {
  return Array.from({ length: 30 }, (_, i) => ({
    day: `Day ${i + 1}`,
    portfolio: (10000 + Math.random() * 5000).toFixed(2),
    predictions: Math.floor(Math.random() * 20 + 10),
    accuracy: (Math.random() * 30 + 70).toFixed(1)
  }));
};

// LangGraph Adapter
class LangGraphAdapter {
  constructor() {
    this.baseUrl = '/api/langgraph';
    this.logs = [];
  }

  async callNode(nodeName, params) {
    this.log(`Calling LangGraph node: ${nodeName}`, params);
    return new Promise((resolve) => {
      setTimeout(() => {
        if (nodeName === 'predict') {
          resolve({ success: true, data: generateMockPredictions() });
        } else if (nodeName === 'scan_all') {
          resolve({ success: true, scanned: 8, timestamp: new Date().toISOString() });
        } else if (nodeName === 'log_feedback') {
          resolve({ success: true, logged: true });
        }
      }, 1000);
    });
  }

  async predict(params) {
    return this.callNode('predict', params);
  }

  async scanAll() {
    return this.callNode('scan_all', {});
  }

  async logFeedback(feedback) {
    return this.callNode('log_feedback', feedback);
  }

  log(message, data) {
    const entry = { timestamp: new Date().toISOString(), message, data };
    this.logs.push(entry);
    console.log('[LangGraph]', message, data);
  }

  getLogs() {
    return this.logs;
  }
}

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(true);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [user, setUser] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [historicalData, setHistoricalData] = useState([]);
  const [riskParams, setRiskParams] = useState({
    stopLoss: 5,
    capitalAtRisk: 10,
    horizon: 'week'
  });
  const [loading, setLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'m your AI trading assistant. Ask me about predictions, risk analysis, or portfolio optimization.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [adapter] = useState(() => new LangGraphAdapter());
  const [interactionLogs, setInteractionLogs] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMinimized, setChatMinimized] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (isLoggedIn) {
      loadInitialData();
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (chatOpen && !chatMinimized) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, chatOpen, chatMinimized]);

  const handleLogin = (e) => {
    e.preventDefault();
    // Mock login - in production, validate against backend
    if (loginForm.email && loginForm.password) {
      setUser({
        name: loginForm.email.split('@')[0],
        email: loginForm.email
      });
      setIsLoggedIn(true);
      setShowLogin(false);
      logInteraction('User logged in', { email: loginForm.email });
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setShowLogin(true);
    setUser(null);
    logInteraction('User logged out', {});
  };

  const loadInitialData = async () => {
    setLoading(true);
    const result = await adapter.predict(riskParams);
    setPredictions(result.data);
    setHistoricalData(generateHistoricalData());
    setLoading(false);
    logInteraction('Initial data loaded', { count: result.data.length });
  };

  const handleScanAll = async () => {
    setLoading(true);
    const result = await adapter.scanAll();
    await loadInitialData();
    logInteraction('Scan all triggered', result);
    addChatMessage('assistant', `Scan completed! Analyzed ${result.scanned} stocks with latest predictions.`);
  };

  const handleRiskChange = (param, value) => {
    const newParams = { ...riskParams, [param]: value };
    setRiskParams(newParams);
    logInteraction('Risk parameters updated', newParams);
  };

  const handleFeedback = async (prediction, approved) => {
    const feedback = { ...prediction, approved, timestamp: new Date().toISOString() };
    await adapter.logFeedback(feedback);
    logInteraction('User feedback', feedback);
    addChatMessage('assistant', `Feedback recorded for ${prediction.symbol}. ${approved ? 'Thanks for approving!' : 'I\'ll learn from this rejection.'}`);
  };

  const logInteraction = (action, data) => {
    const log = { timestamp: new Date().toISOString(), action, data };
    setInteractionLogs(prev => [...prev, log]);
  };

  const addChatMessage = (role, content) => {
    setChatMessages(prev => [...prev, { role, content, timestamp: new Date().toISOString() }]);
  };

  const handleChatSubmit = async () => {
    if (!chatInput.trim()) return;

    addChatMessage('user', chatInput);
    const userQuery = chatInput.toLowerCase();
    setChatInput('');

    setTimeout(() => {
      let response = '';
      if (userQuery.includes('predict') || userQuery.includes('forecast')) {
        response = `Based on current analysis, I see ${predictions.length} opportunities. Top pick: ${predictions[0]?.symbol} with ${predictions[0]?.confidence}% confidence.`;
      } else if (userQuery.includes('risk')) {
        response = `Your current risk settings: ${riskParams.stopLoss}% stop-loss, ${riskParams.capitalAtRisk}% capital at risk, ${riskParams.horizon} horizon.`;
      } else if (userQuery.includes('scan')) {
        handleScanAll();
        response = 'Initiating full market scan...';
      } else if (userQuery.includes('hello') || userQuery.includes('hi')) {
        response = `Hello ${user?.name}! How can I assist you with your trading today?`;
      } else {
        response = 'I can help with predictions, risk analysis, and market scanning. What would you like to know?';
      }
      addChatMessage('assistant', response);
    }, 800);

    logInteraction('Chat message sent', { message: chatInput });
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  
  const riskDistribution = predictions.reduce((acc, p) => {
    acc[p.risk] = (acc[p.risk] || 0) + 1;
    return acc;
  }, {});

  const riskChartData = Object.entries(riskDistribution).map(([name, value]) => ({ name, value }));

  const topPerformers = [...predictions]
    .sort((a, b) => parseFloat(b.confidence) - parseFloat(a.confidence))
    .slice(0, 5);

  // Login Screen
  if (!isLoggedIn && showLogin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 relative overflow-hidden">
        <Starfield />
        
        {/* Header */}
        <div className="relative z-10 flex items-center justify-between p-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
              <Activity className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-bold text-yellow-400">TradeGuru</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-gray-300">Language: English</span>
            <button className="px-4 py-2 bg-purple-600 bg-opacity-30 rounded-lg border border-purple-400 border-opacity-30 text-white hover:bg-opacity-50 transition-all">
              Helper
            </button>
          </div>
        </div>

        {/* Hero Section */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-100px)] px-4">
          <div className="w-32 h-32 bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-500 rounded-full flex items-center justify-center mb-8 shadow-2xl shadow-yellow-500/50 animate-pulse">
            <Sparkles className="w-16 h-16 text-white" />
          </div>

          <h1 className="text-6xl md:text-7xl font-bold text-yellow-400 mb-4 text-center">
            TradeGuru
          </h1>
          
          <p className="text-xl text-gray-300 mb-3 text-center">
            Create AI-Powered Trading Predictions
          </p>

          <p className="text-gray-400 mb-12 text-center max-w-3xl px-4">
            Welcome to TradeGuru! Start your trading journey with AI-powered predictions. 
            Whether you need stock analysis, risk management, or portfolio optimization, 
            your AI mentor will guide you with personalized, expert-level knowledge. 
            Let's begin your adventure in intelligent trading!
          </p>

          {/* Login Card */}
          <div className="bg-purple-950 bg-opacity-40 backdrop-blur-xl rounded-2xl p-8 border border-purple-500 border-opacity-30 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">Login to Continue</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Email</label>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  placeholder="your.email@example.com"
                  className="w-full px-4 py-3 bg-purple-900 bg-opacity-50 rounded-lg border border-purple-500 border-opacity-30 focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-500"
                />
              </div>
              
              <div>
                <label className="block text-sm text-gray-300 mb-2">Password</label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-purple-900 bg-opacity-50 rounded-lg border border-purple-500 border-opacity-30 focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-500"
                />
              </div>

              <button
                onClick={handleLogin}
                className="w-full py-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg text-white font-semibold hover:from-yellow-500 hover:to-orange-600 transition-all transform hover:scale-105 shadow-lg"
              >
                Login
              </button>
            </div>

            <div className="mt-6 text-center text-sm text-gray-400">
              Demo: Use any email and password to login
            </div>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-5xl w-full px-4">
            {[
              { icon: BarChart3, title: 'Predict', desc: 'AI-powered stock predictions' },
              { icon: Target, title: 'Analyze', desc: 'Risk and portfolio analysis' },
              { icon: Bot, title: 'Learn', desc: 'AI mentor guidance' }
            ].map((feature, idx) => (
              <div
                key={idx}
                className="bg-purple-950 bg-opacity-40 backdrop-blur-xl rounded-xl p-6 border border-purple-500 border-opacity-30 hover:border-opacity-60 transition-all transform hover:scale-105"
              >
                <feature.icon className="w-12 h-12 text-yellow-400 mb-4 mx-auto" />
                <h3 className="text-xl font-semibold text-white text-center mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-center text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Main Dashboard
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 relative overflow-hidden">
      <Starfield />

      {/* Header */}
      <div className="relative z-10 bg-black bg-opacity-40 backdrop-blur-md border-b border-purple-500 border-opacity-30">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-yellow-400">TradeGuru</h1>
                <p className="text-xs text-gray-400">AI-Powered Trading Platform</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setChatOpen(!chatOpen)}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all flex items-center space-x-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>AI Assistant</span>
              </button>
              
              <button
                onClick={handleScanAll}
                disabled={loading}
                className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 flex items-center space-x-2"
              >
                <Activity className="w-4 h-4" />
                <span>{loading ? 'Scanning...' : 'Scan Market'}</span>
              </button>

              <div className="flex items-center space-x-3 px-4 py-2 bg-purple-900 bg-opacity-30 rounded-lg">
                <User className="w-5 h-5 text-purple-400" />
                <span className="text-white">{user?.name}</span>
                <button
                  onClick={handleLogout}
                  className="ml-2 text-gray-400 hover:text-red-400 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6">
        {/* Risk Controls */}
        <div className="bg-purple-950 bg-opacity-40 backdrop-blur-xl rounded-2xl p-6 border border-purple-500 border-opacity-30 mb-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2 text-white">
            <Target className="w-5 h-5 text-yellow-400" />
            <span>Risk Parameters</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm text-gray-300 mb-2">Stop Loss %</label>
              <input
                type="range"
                min="1"
                max="20"
                value={riskParams.stopLoss}
                onChange={(e) => handleRiskChange('stopLoss', e.target.value)}
                className="w-full h-2 bg-purple-900 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #a855f7 0%, #a855f7 ${(riskParams.stopLoss / 20) * 100}%, #581c87 ${(riskParams.stopLoss / 20) * 100}%, #581c87 100%)`
                }}
              />
              <div className="text-center mt-2 text-yellow-400 font-semibold text-lg">{riskParams.stopLoss}%</div>
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-2">Capital at Risk %</label>
              <input
                type="range"
                min="1"
                max="50"
                value={riskParams.capitalAtRisk}
                onChange={(e) => handleRiskChange('capitalAtRisk', e.target.value)}
                className="w-full h-2 bg-purple-900 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #a855f7 0%, #a855f7 ${(riskParams.capitalAtRisk / 50) * 100}%, #581c87 ${(riskParams.capitalAtRisk / 50) * 100}%, #581c87 100%)`
                }}
              />
              <div className="text-center mt-2 text-yellow-400 font-semibold text-lg">{riskParams.capitalAtRisk}%</div>
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-2">Investment Horizon</label>
              <select
                value={riskParams.horizon}
                onChange={(e) => handleRiskChange('horizon', e.target.value)}
                className="w-full px-4 py-3 bg-purple-900 bg-opacity-50 rounded-lg border border-purple-500 border-opacity-30 focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
              >
                <option value="day">Day Trading</option>
                <option value="week">Weekly</option>
                <option value="month">Monthly</option>
                <option value="year">Long Term</option>
              </select>
            </div>
          </div>
        </div>

        {/* Scorecards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Predictions', value: predictions.length, icon: Activity, color: 'blue', gradient: 'from-blue-500 to-cyan-500' },
            { label: 'High Confidence', value: predictions.filter(p => parseFloat(p.confidence) > 80).length, icon: CheckCircle, color: 'green', gradient: 'from-green-500 to-emerald-500' },
            { label: 'Low Risk', value: predictions.filter(p => p.risk === 'Low').length, icon: Target, color: 'purple', gradient: 'from-purple-500 to-pink-500' },
            { label: 'Avg Accuracy', value: '78.5%', icon: TrendingUp, color: 'yellow', gradient: 'from-yellow-500 to-orange-500' }
          ].map((card, idx) => (
            <div key={idx} className="bg-purple-950 bg-opacity-40 backdrop-blur-xl rounded-xl p-5 border border-purple-500 border-opacity-30 hover:border-opacity-60 transition-all transform hover:scale-105">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 bg-gradient-to-br ${card.gradient} rounded-lg flex items-center justify-center`}>
                  <card.icon className="w-5 h-5 text-white" />
                </div>
                <span className={`text-3xl font-bold bg-gradient-to-r ${card.gradient} bg-clip-text text-transparent`}>{card.value}</span>
              </div>
              <p className="text-sm text-gray-300">{card.label}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-purple-950 bg-opacity-40 backdrop-blur-xl rounded-xl p-6 border border-purple-500 border-opacity-30">
            <h3 className="text-lg font-semibold mb-4 text-white flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              <span>Portfolio Performance</span>
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={historicalData.slice(-15)}>
                <defs>
                  <linearGradient id="colorPortfolio" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#4c1d95" />
                <XAxis dataKey="day" stroke="#9ca3af" tick={{ fontSize: 11 }} />
                <YAxis stroke="#9ca3af" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1e1b4b', border: '1px solid #7c3aed', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="portfolio" stroke="#a855f7" fillOpacity={1} fill="url(#colorPortfolio)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-purple-950 bg-opacity-40 backdrop-blur-xl rounded-xl p-6 border border-purple-500 border-opacity-30">
            <h3 className="text-lg font-semibold mb-4 text-white flex items-center space-x-2">
              <PieChartIcon className="w-5 h-5 text-yellow-400" />
              <span>Risk Distribution</span>
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie 
                  data={riskChartData} 
                  cx="50%" 
                  cy="50%" 
                  innerRadius={60}
                  outerRadius={90} 
                  fill="#8884d8" 
                  dataKey="value" 
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {riskChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e1b4b', border: '1px solid #7c3aed', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Predictions Table */}
        <div className="bg-purple-950 bg-opacity-40 backdrop-blur-xl rounded-xl p-6 border border-purple-500 border-opacity-30">
          <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2 text-white">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <span>Top AI Predictions</span>
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-purple-500 border-opacity-30">
                  <th className="text-left py-3 px-3 text-sm text-gray-300 font-semibold">Symbol</th>
                  <th className="text-right py-3 px-3 text-sm text-gray-300 font-semibold">Current</th>
                  <th className="text-right py-3 px-3 text-sm text-gray-300 font-semibold">Predicted</th>
                  <th className="text-right py-3 px-3 text-sm text-gray-300 font-semibold">Confidence</th>
                  <th className="text-center py-3 px-3 text-sm text-gray-300 font-semibold">Risk</th>
                  <th className="text-center py-3 px-3 text-sm text-gray-300 font-semibold">Feedback</th>
                </tr>
              </thead>
              <tbody>
                {topPerformers.map((pred, idx) => (
                  <tr key={idx} className="border-b border-purple-500 border-opacity-20 hover:bg-purple-900 hover:bg-opacity-30 transition-colors">
                    <td className="py-4 px-3 font-bold text-yellow-400 text-lg">{pred.symbol}</td>
                    <td className="py-4 px-3 text-right text-white">${pred.currentPrice}</td>
                    <td className="py-4 px-3 text-right text-white">${pred.predictedPrice}</td>
                    <td className="py-4 px-3 text-right">
                      <span className="text-green-400 font-bold text-lg">{pred.confidence}%</span>
                    </td>
                    <td className="py-4 px-3 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        pred.risk === 'Low' ? 'bg-green-500 bg-opacity-20 text-green-300 border border-green-500' :
                        pred.risk === 'Medium' ? 'bg-yellow-500 bg-opacity-20 text-yellow-300 border border-yellow-500' :
                        'bg-red-500 bg-opacity-20 text-red-300 border border-red-500'
                      }`}>
                        {pred.risk}
                      </span>
                    </td>
                    <td className="py-4 px-3 text-center">
                      <div className="flex justify-center space-x-2">
                        <button
                          onClick={() => handleFeedback(pred, true)}
                          className="p-2 hover:bg-green-500 hover:bg-opacity-20 rounded-lg transition-all transform hover:scale-110 border border-green-500 border-opacity-30"
                          title="Approve"
                        >
                          <CheckCircle className="w-5 h-5 text-green-400" />
                        </button>
                        <button
                          onClick={() => handleFeedback(pred, false)}
                          className="p-2 hover:bg-red-500 hover:bg-opacity-20 rounded-lg transition-all transform hover:scale-110 border border-red-500 border-opacity-30"
                          title="Reject"
                        >
                          <XCircle className="w-5 h-5 text-red-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Floating Chatbot */}
      {chatOpen && (
        <div className={`fixed ${chatMinimized ? 'bottom-6 right-6' : 'bottom-6 right-6'} z-50 transition-all duration-300`}>
          <div className={`bg-purple-950 bg-opacity-95 backdrop-blur-xl rounded-2xl border-2 border-purple-500 border-opacity-50 shadow-2xl ${
            chatMinimized ? 'w-16 h-16' : 'w-96 h-[600px]'
          } flex flex-col overflow-hidden`}>
            {!chatMinimized && (
              <>
                {/* Chat Header */}
                <div className="p-4 bg-gradient-to-r from-purple-600 to-blue-600 border-b border-purple-400 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center animate-pulse">
                      <Bot className="w-6 h-6 text-purple-900" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white">AI Trading Assistant</h3>
                      <p className="text-xs text-purple-200">Always here to help</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setChatMinimized(true)}
                      className="p-1 hover:bg-purple-700 rounded transition-colors"
                    >
                      <Minimize2 className="w-4 h-4 text-white" />
                    </button>
                    <button
                      onClick={() => setChatOpen(false)}
                      className="p-1 hover:bg-purple-700 rounded transition-colors"
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-purple-950 to-indigo-950">
                  {chatMessages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                      <div className={`flex items-start space-x-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          msg.role === 'user' ? 'bg-gradient-to-br from-blue-500 to-cyan-500' : 'bg-gradient-to-br from-yellow-400 to-orange-500'
                        }`}>
                          {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                        </div>
                        <div className={`px-4 py-3 rounded-2xl shadow-lg ${
                          msg.role === 'user' 
                            ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white' 
                            : 'bg-purple-900 bg-opacity-70 text-white border border-purple-500 border-opacity-30'
                        }`}>
                          <p className="text-sm leading-relaxed">{msg.content}</p>
                          <p className="text-xs opacity-60 mt-1">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                {/* Chat Input */}
                <div className="p-4 bg-purple-900 bg-opacity-50 border-t border-purple-500 border-opacity-30">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit()}
                      placeholder="Ask me anything..."
                      className="flex-1 px-4 py-3 bg-purple-950 bg-opacity-70 rounded-xl border border-purple-500 border-opacity-30 focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-400 text-sm"
                    />
                    <button
                      onClick={handleChatSubmit}
                      className="px-4 py-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl hover:from-yellow-500 hover:to-orange-600 transition-all transform hover:scale-105 shadow-lg"
                    >
                      <Send className="w-5 h-5 text-white" />
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {['Show predictions', 'Risk analysis', 'Scan market'].map((suggestion, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setChatInput(suggestion);
                          setTimeout(handleChatSubmit, 100);
                        }}
                        className="px-3 py-1 bg-purple-800 bg-opacity-50 rounded-full text-xs text-purple-200 hover:bg-opacity-70 transition-all"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
            
            {chatMinimized && (
              <button
                onClick={() => setChatMinimized(false)}
                className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transition-all"
              >
                <MessageSquare className="w-8 h-8 text-white" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Floating Chat Button (when closed) */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform animate-bounce"
        >
          <MessageSquare className="w-8 h-8 text-white" />
        </button>
      )}

      {/* Interaction Logs (Hidden) */}
      <div className="hidden">
        {JSON.stringify(interactionLogs)}
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: linear-gradient(to right, #fbbf24, #f97316);
          cursor: pointer;
          box-shadow: 0 0 10px rgba(251, 191, 36, 0.5);
        }
        input[type="range"]::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: linear-gradient(to right, #fbbf24, #f97316);
          cursor: pointer;
          border: none;
          box-shadow: 0 0 10px rgba(251, 191, 36, 0.5);
        }
      `}</style>
    </div>
  );
};

export default App;