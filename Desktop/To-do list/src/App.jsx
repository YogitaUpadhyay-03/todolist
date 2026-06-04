import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, Mail, Lock, User, Eye, EyeOff, ArrowRight, ArrowLeft,
  Clock, Calendar, ListTodo, Sparkles, CheckSquare, Trash2, Plus,
  Search, LogOut, CheckCircle2, Circle, AlertCircle, ChevronDown, ChevronRight,
  Bell, HelpCircle, FileText, ShieldAlert, Edit2, Volume2, Info
} from 'lucide-react';

// Predefined mock tasks to populate the main To-Do dashboard
const INITIAL_TASKS = [
  { id: 1, title: "Launch AetherFocus app", category: "Work", priority: "High", date: "Today", completed: false },
  { id: 2, title: "Review weekly statistics", category: "Finance", priority: "High", date: "Today", completed: false },
  { id: 3, title: "Cardio training session", category: "Health", priority: "Low", date: "Tomorrow", completed: false },
  { id: 4, title: "Complete design guidelines review", category: "Study", priority: "Medium", date: "May 28", completed: true },
  { id: 5, title: "Commit code to main branch", category: "Work", priority: "Low", date: "Yesterday", completed: true }
];

export default function App() {
  // Global Theme State: 'dark' | 'light'
  const [theme, setTheme] = useState('dark');

  // Navigation State Machine: 
  // 'ONBOARDING', 'SIGN_IN', 'SIGN_UP', 'FORGOT_PASSWORD', 'VERIFY_CODE', 'CREATE_NEW_PASSWORD', 'TODO_MAIN', 'PROFILE_SETTINGS', 'EDIT_PROFILE'
  const [screenState, setScreenState] = useState('ONBOARDING');
  
  // App simulated local clock state
  const [timeString, setTimeString] = useState('9:41');

  // Input states & Errors
  const [signInEmail, setSignInEmail] = useState('hello@email.com');
  const [signInPassword, setSignInPassword] = useState('password123');
  const [signInShowPassword, setSignInShowPassword] = useState(false);
  const [signInError, setSignInError] = useState('');

  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');
  const [signUpShowPassword, setSignUpShowPassword] = useState(false);
  const [signUpAgree, setSignUpAgree] = useState(false);
  const [signUpError, setSignUpError] = useState('');

  const [forgotEmail, setForgotEmail] = useState('hello@email.com');
  const [forgotError, setForgotError] = useState('');

  // 6 digit verification code state
  const [verifyCode, setVerifyCode] = useState(['', '', '', '', '', '']);
  const [verifyCountdown, setVerifyCountdown] = useState(45);
  const [verifyError, setVerifyError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Create password strength
  const [newPassword, setNewPassword] = useState('');
  const [newConfirmPassword, setNewConfirmPassword] = useState('');
  const [newShowPassword, setNewShowPassword] = useState(false);
  const [newPasswordError, setNewPasswordError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);

  // Main Dashboard Todo states
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Task Creation Drawer states
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('Work');
  const [newTaskPriority, setNewTaskPriority] = useState('Medium');
  const [newTaskDate, setNewTaskDate] = useState('Today');
  const [drawerError, setDrawerError] = useState('');

  // Profile Settings & Preference states
  const [userProfile, setUserProfile] = useState({
    name: 'Yogita Upadhyay',
    email: 'hello@email.com',
    bio: '' // Starts empty so completion is 75% initially! Fill bio in Edit Profile for 100%!
  });

  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [summaryEnabled, setSummaryEnabled] = useState(false);
  const [soundEffectsEnabled, setSoundEffectsEnabled] = useState(true);

  // Editable Profile Form states
  const [editName, setEditName] = useState(userProfile.name);
  const [editEmail, setEditEmail] = useState(userProfile.email);
  const [editBio, setEditBio] = useState(userProfile.bio);
  const [editError, setEditError] = useState('');

  // Notification popup
  const [notification, setNotification] = useState('');

  // Update clock effect
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      hours = hours % 12 || 12;
      setTimeString(`${hours}:${minutes}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, []);

  // Verification countdown timer effect
  useEffect(() => {
    if (screenState === 'VERIFY_CODE' && verifyCountdown > 0) {
      const timer = setTimeout(() => {
        setVerifyCountdown(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [screenState, verifyCountdown]);

  // Track password strength
  useEffect(() => {
    if (!newPassword) {
      setPasswordStrength(0);
      return;
    }
    let score = 0;
    if (newPassword.length >= 6) score++;
    if (/[A-Z]/.test(newPassword) && /[0-9]/.test(newPassword)) score++;
    if (/[^A-Za-z0-9]/.test(newPassword)) score++;
    setPasswordStrength(score);
  }, [newPassword]);

  // Calculate profile completion percentage based on fields filled
  const profileCompletion = (() => {
    let score = 0;
    if (userProfile.name.trim()) score += 25;
    if (userProfile.email.trim()) score += 25;
    if (userProfile.bio.trim()) score += 25;
    score += 25; // 25% for avatar initials generated by default
    return score;
  })();

  // Show a brief self-dismissing notification
  const triggerNotification = (text) => {
    setNotification(text);
    setTimeout(() => {
      setNotification('');
    }, 3000);
  };

  // Reset forms helper
  const resetForms = () => {
    setSignInError('');
    setSignUpError('');
    setForgotError('');
    setVerifyError('');
    setNewPasswordError('');
    setDrawerError('');
    setEditError('');
    setVerifyCode(['', '', '', '', '', '']);
    setVerifyCountdown(45);
  };

  // Screen Change Interceptor
  const navigateTo = (state) => {
    resetForms();
    setScreenState(state);
    
    // Sync edit profile fields if moving into editor
    if (state === 'EDIT_PROFILE') {
      setEditName(userProfile.name);
      setEditEmail(userProfile.email);
      setEditBio(userProfile.bio);
    }
  };

  // Form Submit Handlers
  const handleSignIn = (e) => {
    if (e) e.preventDefault();
    if (!signInEmail) {
      setSignInError('Email address is required');
      return;
    }
    if (!signInPassword) {
      setSignInError('Password is required');
      return;
    }
    if (signInPassword.length < 6) {
      setSignInError('Password must be at least 6 characters');
      return;
    }
    triggerNotification('Welcome back, ' + userProfile.name + '!');
    navigateTo('TODO_MAIN');
  };

  const handleSignUp = (e) => {
    if (e) e.preventDefault();
    if (!signUpName) {
      setSignUpError('Full name is required');
      return;
    }
    if (!signUpEmail) {
      setSignUpError('Email address is required');
      return;
    }
    if (!signUpPassword) {
      setSignUpError('Password is required');
      return;
    }
    if (signUpPassword !== signUpConfirmPassword) {
      setSignUpError('Passwords do not match');
      return;
    }
    if (!signUpAgree) {
      setSignUpError('You must agree to the Terms of Use');
      return;
    }
    
    setUserProfile(prev => ({
      ...prev,
      name: signUpName,
      email: signUpEmail
    }));

    triggerNotification('Welcome, ' + signUpName + '!');
    navigateTo('TODO_MAIN');
  };

  const handleForgotSubmit = (e) => {
    if (e) e.preventDefault();
    if (!forgotEmail) {
      setForgotError('Please enter your email address');
      return;
    }
    triggerNotification('Reset code sent to ' + forgotEmail);
    navigateTo('VERIFY_CODE');
  };

  const handleVerifyKeypadPress = (num) => {
    setVerifyError('');
    const nextEmptyIdx = verifyCode.findIndex(val => val === '');
    if (nextEmptyIdx !== -1) {
      const updatedCode = [...verifyCode];
      updatedCode[nextEmptyIdx] = String(num);
      setVerifyCode(updatedCode);

      if (nextEmptyIdx === 5) {
        setIsVerifying(true);
        setTimeout(() => {
          setIsVerifying(false);
          triggerNotification('Code verified successfully!');
          navigateTo('CREATE_NEW_PASSWORD');
        }, 1000);
      }
    }
  };

  const handleVerifyBackspace = () => {
    setVerifyError('');
    let lastFilledIdx = -1;
    for (let i = 5; i >= 0; i--) {
      if (verifyCode[i] !== '') {
        lastFilledIdx = i;
        break;
      }
    }
    if (lastFilledIdx !== -1) {
      const updatedCode = [...verifyCode];
      updatedCode[lastFilledIdx] = '';
      setVerifyCode(updatedCode);
    }
  };

  const handleResetPassword = (e) => {
    if (e) e.preventDefault();
    if (!newPassword) {
      setNewPasswordError('Password is required');
      return;
    }
    if (newPassword.length < 6) {
      setNewPasswordError('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== newConfirmPassword) {
      setNewPasswordError('Passwords do not match');
      return;
    }

    triggerNotification('Password updated successfully!');
    navigateTo('SIGN_IN');
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      setEditError('Full name cannot be blank');
      return;
    }
    if (!editEmail.trim() || !editEmail.includes('@')) {
      setEditError('Please enter a valid email address');
      return;
    }

    setUserProfile({
      name: editName.trim(),
      email: editEmail.trim(),
      bio: editBio.trim()
    });

    triggerNotification('Profile updated successfully!');
    navigateTo('PROFILE_SETTINGS');
  };

  // To-Do list operations
  const handleToggleTask = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleDeleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    triggerNotification('Task deleted');
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) {
      setDrawerError('Task title is required');
      return;
    }
    
    const newTask = {
      id: Date.now(),
      title: newTaskTitle.trim(),
      category: newTaskCategory,
      priority: newTaskPriority,
      date: newTaskDate,
      completed: false
    };

    setTasks(prev => [newTask, ...prev]);
    setNewTaskTitle('');
    setNewTaskCategory('Work');
    setNewTaskPriority('Medium');
    setNewTaskDate('Today');
    setDrawerError('');
    setIsAddDrawerOpen(false);
    triggerNotification('Task added!');
  };

  // Filter tasks based on search & category tab
  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate statistics
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter(t => t.completed).length;
  const completionPercentage = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  // Onboarding Orbit components
  const orbitingBadges = [
    { icon: <Clock className="w-4 h-4" />, angle: 0, delay: '0s', color: 'text-blue-400' },
    { icon: <Calendar className="w-4 h-4" />, angle: 72, delay: '-5s', color: 'text-indigo-400' },
    { icon: <ListTodo className="w-4 h-4" />, angle: 144, delay: '-10s', color: 'text-purple-400' },
    { icon: <Sparkles className="w-4 h-4" />, angle: 216, delay: '-15s', color: 'text-sky-400' },
    { icon: <CheckSquare className="w-4 h-4" />, angle: 288, delay: '-20s', color: 'text-emerald-400' }
  ];

  // Helper toggle component matching clean physical iOS spring buttons
  const ToggleSwitch = ({ checked, onChange }) => {
    return (
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`w-[44px] h-[24px] rounded-full p-[2px] transition-colors duration-300 focus:outline-none relative flex items-center cursor-pointer ${
          checked 
            ? theme === 'dark' ? 'bg-blue-600' : 'bg-blue-500' 
            : theme === 'dark' ? 'bg-zinc-800' : 'bg-zinc-200'
        }`}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 450, damping: 25 }}
          className="w-5 h-5 rounded-full bg-white shadow-md block"
          style={{
            marginLeft: checked ? 'auto' : '0px',
          }}
        />
      </button>
    );
  };

  return (
    <div className={`min-h-screen theme-transition flex items-center justify-center p-4 md:p-8 select-none relative overflow-hidden ${
      theme === 'dark' 
        ? 'bg-[#070709] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/15 via-zinc-950 to-black text-white' 
        : 'bg-[#F2F4F7] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50/20 via-zinc-100 to-zinc-200 text-zinc-950'
    }`}>
      
      {/* Aesthetic glowing grid in background */}
      {theme === 'dark' ? (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(255,255,255,0.01)_1px,_transparent_1px)] bg-[size:40px_40px] pointer-events-none opacity-40" />
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse-glow" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-[150px] pointer-events-none" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.01)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(0,0,0,0.01)_1px,_transparent_1px)] bg-[size:40px_40px] pointer-events-none opacity-40" />
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-300/10 rounded-full blur-[100px] pointer-events-none" />
        </>
      )}

      {/* Left Panel: Desktop Studio Showcase UI (Only visible on larger screens) */}
      <div className="hidden xl:flex flex-col max-w-sm mr-12 text-left space-y-5 z-10 select-text">
        <div className="space-y-2">
          <span className={`px-3 py-1 text-[10px] font-bold tracking-widest rounded-full border uppercase ${
            theme === 'dark' ? 'text-blue-400 bg-blue-500/10 border-blue-500/20' : 'text-blue-600 bg-blue-500/5 border-blue-500/10'
          }`}>
            Aesthetic Prototype
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight mt-3 leading-tight">
            AetherFocus <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-blue-500 to-indigo-500">Todo</span>
          </h1>
          <p className={`${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-650'} text-sm leading-relaxed`}>
            A premium, ultra-minimal dark productivity app with smooth transitions, interactive inputs, tactile layouts, and dynamic checking.
          </p>
        </div>
        
        <div className={`p-5 rounded-2xl space-y-4 shadow-xl ${
          theme === 'dark' ? 'glass-panel shadow-black/40' : 'light-glass-panel shadow-zinc-300/40'
        }`}>
          <div className="flex items-center space-x-2 font-semibold text-sm">
            <Sparkles className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} />
            <span>Developer Sandbox</span>
          </div>
          
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between items-center">
              <span className={theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}>Simulation State:</span>
              <span className={`font-mono font-bold px-2 py-0.5 rounded border ${
                theme === 'dark' ? 'text-blue-300 bg-blue-500/15 border-blue-500/25' : 'text-blue-700 bg-blue-500/5 border-blue-500/15'
              }`}>
                {screenState}
              </span>
            </div>
            <div className="flex justify-between">
              <span className={theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}>Active Mode:</span>
              <span className={`font-mono font-semibold capitalize ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>{theme} Mode</span>
            </div>
            <div className="flex justify-between">
              <span className={theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}>Tailwind Engine:</span>
              <span className="text-emerald-500 font-mono font-semibold">v4.0 Compiled</span>
            </div>
          </div>
          
          {/* Quick navigation shortcuts for the reviewer */}
          <div className="pt-3 border-t border-white/5 space-y-2 select-none">
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest block mb-1">Jump to Screen</span>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'ONBOARDING', label: '1. Onboarding' },
                { id: 'SIGN_IN', label: '2. Sign In' },
                { id: 'SIGN_UP', label: '3. Sign Up' },
                { id: 'FORGOT_PASSWORD', label: '4. Forgot Pwd' },
                { id: 'VERIFY_CODE', label: '5. Verify Code' },
                { id: 'CREATE_NEW_PASSWORD', label: '6. New Pwd' },
                { id: 'TODO_MAIN', label: '7. Tasks App' },
                { id: 'PROFILE_SETTINGS', label: '8. Profile/Settings' },
                { id: 'EDIT_PROFILE', label: '9. Edit Profile' }
              ].map(shortcut => (
                <button
                  key={shortcut.id}
                  onClick={() => navigateTo(shortcut.id)}
                  className={`px-2 py-1.5 text-[10.5px] rounded-lg border text-left cursor-pointer transition-all duration-200 ${
                    screenState === shortcut.id
                      ? theme === 'dark'
                        ? 'bg-blue-600/25 text-blue-300 border-blue-500/40 shadow-inner'
                        : 'bg-blue-50 text-blue-600 border-blue-500/20'
                      : theme === 'dark'
                        ? 'bg-white/5 text-zinc-400 border-transparent hover:bg-white/10 hover:text-white'
                        : 'bg-zinc-200/50 text-zinc-650 border-transparent hover:bg-zinc-200 hover:text-zinc-800'
                  }`}
                >
                  {shortcut.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="text-[11px] text-zinc-500 leading-normal flex items-start space-x-1.5">
          <span>💡</span>
          <span>Switch between light and dark modes within the Profile Settings view to witness dynamic style transitions.</span>
        </div>
      </div>

      {/* iPhone 16 Pro Mockup Device Frame */}
      <div className={`relative w-[390px] h-[844px] rounded-[56px] border-[12px] shadow-[0_0_80px_rgba(59,130,246,0.14)] flex flex-col overflow-hidden z-10 shrink-0 select-none outline outline-1 transition-all duration-300 ${
        theme === 'dark' 
          ? 'border-zinc-800/90 bg-black outline-white/5 shadow-blue-500/15' 
          : 'border-zinc-350 bg-[#E5E7EB] outline-black/5 shadow-zinc-400/25'
      }`}>
        
        {/* Ambient top glowing reflection inside bezel */}
        <div className={`absolute top-0 inset-x-0 h-4 pointer-events-none z-50 ${theme === 'dark' ? 'bg-gradient-to-b from-white/5 to-transparent' : 'bg-gradient-to-b from-black/5 to-transparent'}`} />
        
        {/* Dynamic Island Notch */}
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-[110px] h-[28px] bg-black rounded-full z-50 flex items-center justify-end px-3 shadow-[inset_0_-1px_1px_rgba(255,255,255,0.1)]">
          {/* Glowing Green sensor active dot */}
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
        </div>

        {/* Simulated iOS Status Bar */}
        <div className={`h-12 px-6 pt-3 flex justify-between items-center text-[11.5px] font-semibold tracking-tight z-40 select-none bg-black/5 backdrop-blur-[1px] ${
          theme === 'dark' ? 'text-white' : 'text-zinc-800'
        }`}>
          <div className="font-medium pl-1.5">{timeString}</div>
          <div className="flex items-center space-x-1.5 pr-1.5">
            <svg className="w-[15px] h-[15px] fill-current" viewBox="0 0 24 24">
              <rect x="2" y="16" width="3" height="4" rx="0.5"/>
              <rect x="7" y="12" width="3" height="8" rx="0.5"/>
              <rect x="12" y="8" width="3" height="12" rx="0.5"/>
              <rect x="17" y="4" width="3" height="16" rx="0.5"/>
            </svg>
            <svg className="w-[14px] h-[14px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h.01"/>
              <path d="M8.5 16.5a5 5 0 0 1 7 0"/>
              <path d="M5 13a10 10 0 0 1 14 0"/>
            </svg>
            <div className={`flex items-center space-x-0.5 border rounded-[3px] px-0.5 py-[1px] h-3.5 w-6 relative ${theme === 'dark' ? 'border-white/80 bg-white/10' : 'border-zinc-700 bg-zinc-800/10'}`}>
              <div className={`h-full w-[80%] rounded-[1px] ${theme === 'dark' ? 'bg-white' : 'bg-zinc-800'}`} />
              <div className={`h-1.5 w-[1.5px] rounded-r-[1px] absolute -right-[2.5px] top-1/2 -translate-y-1/2 ${theme === 'dark' ? 'bg-white/80' : 'bg-zinc-800/80'}`} />
            </div>
          </div>
        </div>

        {/* Screen Content Canvas */}
        <div className={`flex-1 flex flex-col relative overflow-hidden text-left px-5 pb-4 theme-transition ${
          theme === 'dark' ? 'bg-black text-white' : 'bg-[#F3F4F6] text-zinc-950'
        }`}>
          
          {/* Notification Toast Simulator */}
          {notification && (
            <div className={`absolute top-14 inset-x-4 backdrop-blur-md border py-3 px-4 rounded-xl z-50 flex items-center space-x-2.5 shadow-lg animate-[float_0.3s_ease-out] ${
              theme === 'dark' 
                ? 'bg-zinc-900/90 border-white/15 shadow-black/50 text-white' 
                : 'bg-white/95 border-zinc-200/80 shadow-zinc-200/40 text-zinc-950'
            }`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                theme === 'dark' ? 'bg-blue-500/20 border-blue-500/40 text-blue-400' : 'bg-blue-500/10 border-blue-500/30 text-blue-650'
              }`}>
                <Check className="w-3.5 h-3.5 stroke-[3.5]" />
              </div>
              <span className="text-[12px] font-bold">{notification}</span>
            </div>
          )}

          {/* AnimatePresence for smooth screen changes */}
          <AnimatePresence mode="wait">
            <motion.div
              key={screenState}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              
              {screenState === 'ONBOARDING' && (
                <div className="flex-1 flex flex-col justify-between pt-4 pb-2 relative h-full">
                  
                  {/* Orbiting Elements Core Area */}
                  <div className="flex-1 flex items-center justify-center relative mt-6 select-none">
                    <div className={`absolute w-56 h-56 rounded-full border border-dashed pointer-events-none ${theme === 'dark' ? 'border-white/5' : 'border-zinc-300'}`} />
                    <div className={`absolute w-36 h-36 rounded-full border border-dashed pointer-events-none ${theme === 'dark' ? 'border-white/5' : 'border-zinc-300'}`} />
                    
                    {/* Central hub (Glowing checkmark button) */}
                    <div className={`relative w-20 h-20 rounded-full flex items-center justify-center border z-10 transition-all ${
                      theme === 'dark'
                        ? 'bg-gradient-to-b from-blue-500 to-blue-700 animate-pulse-glow border-blue-400/50 shadow-[0_0_35px_rgba(59,130,246,0.6)]'
                        : 'bg-gradient-to-b from-blue-500 to-blue-600 border-blue-400 shadow-[0_4px_20px_rgba(59,130,246,0.25)]'
                    }`}>
                      <Check className="w-10 h-10 text-white stroke-[3.5]" />
                      <div className="absolute top-1 left-3 w-14 h-6 bg-white/20 rounded-full blur-[2px] transform -rotate-12" />
                    </div>

                    {/* Orbiting Badges */}
                    <div className="absolute w-56 h-56 flex items-center justify-center">
                      {orbitingBadges.map((badge, idx) => (
                        <div
                          key={idx}
                          className="absolute w-full h-full animate-orbit-cw"
                          style={{
                            transform: `rotate(${badge.angle}deg)`,
                            animationDelay: badge.delay
                          }}
                        >
                          <div
                            className={`absolute -top-4 left-[calc(50%-18px)] w-9 h-9 rounded-xl border flex items-center justify-center shadow-md animate-orbit-ccw ${
                              theme === 'dark'
                                ? 'bg-zinc-900 border-white/10 text-zinc-300 shadow-black/60'
                                : 'bg-white border-zinc-200 text-zinc-650 shadow-zinc-200'
                            } ${badge.color}`}
                            style={{
                              transform: `rotate(-${badge.angle}deg)`,
                              animationDelay: badge.delay
                            }}
                          >
                            {badge.icon}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Text Content */}
                  <div className="space-y-5 mt-4 relative z-10 px-1">
                    <div className="space-y-2">
                      <span className={`text-[10px] font-bold tracking-widest uppercase block mb-1 ${
                        theme === 'dark' ? 'text-blue-500' : 'text-blue-650'
                      }`}>
                        Organize. Focus. Achieve.
                      </span>
                      <h2 className="text-3xl font-extrabold tracking-tight leading-tight">
                        Your day,<br />better organized.
                      </h2>
                      <p className={`text-sm leading-relaxed ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>
                        Plan tasks, track progress and achieve your goals with a stunning, ultra-minimal interface.
                      </p>
                    </div>

                    <button
                      onClick={() => navigateTo('SIGN_IN')}
                      className={`group w-full py-4 px-6 rounded-2xl font-bold flex items-center justify-center tracking-wide transition-all duration-200 cursor-pointer ${
                        theme === 'dark'
                          ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_4px_25px_rgba(59,130,246,0.35)]'
                          : 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_4px_20px_rgba(59,130,246,0.2)]'
                      }`}
                    >
                      <span>Get Started</span>
                      <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              )}

              {screenState === 'SIGN_IN' && (
                <div className="flex-1 flex flex-col justify-between pt-2 pb-2 h-full">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => navigateTo('ONBOARDING')}
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${
                        theme === 'dark' ? 'bg-zinc-900 border-white/5 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-600'
                      }`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <span className="text-[13px] text-zinc-500 font-medium">Step 1 of 2</span>
                  </div>

                  <div className="space-y-1.5 mt-4">
                    <h2 className="text-2xl font-bold tracking-tight">Sign In</h2>
                    <p className={`text-xs ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>Welcome back! Please sign in to continue.</p>
                  </div>

                  <form onSubmit={handleSignIn} className="space-y-4 mt-6">
                    {signInError && (
                      <div className="py-2.5 px-3.5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center space-x-2 text-red-450 text-[11.5px]">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{signInError}</span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-500 block">Email address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                          type="email"
                          value={signInEmail}
                          onChange={(e) => setSignInEmail(e.target.value)}
                          placeholder="name@email.com"
                          className={`w-full pl-11 pr-4 py-3.5 rounded-xl text-[13.5px] select-text ${
                            theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-500 block">Password</label>
                        <button
                          type="button"
                          onClick={() => navigateTo('FORGOT_PASSWORD')}
                          className="text-[10.5px] font-semibold text-blue-500 hover:underline cursor-pointer font-sans"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                          type={signInShowPassword ? "text" : "password"}
                          value={signInPassword}
                          onChange={(e) => setSignInPassword(e.target.value)}
                          placeholder="••••••••"
                          className={`w-full pl-11 pr-11 py-3.5 rounded-xl text-[13.5px] select-text ${
                            theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setSignInShowPassword(!signInShowPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                        >
                          {signInShowPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold text-white text-sm mt-2 shadow-md cursor-pointer transition-all"
                    >
                      Sign In
                    </button>
                  </form>

                  <div className="relative flex items-center justify-center my-4">
                    <div className={`absolute inset-x-0 h-px ${theme === 'dark' ? 'bg-zinc-800' : 'bg-zinc-300'}`} />
                    <span className={`relative px-3 text-[10.5px] font-bold uppercase tracking-wider ${theme === 'dark' ? 'bg-black text-zinc-500' : 'bg-[#F3F4F6] text-zinc-400'}`}>or continue with</span>
                  </div>

                  {/* Social Logins */}
                  <div className="space-y-2">
                    <button
                      onClick={() => { triggerNotification("Simulated Google authentication..."); navigateTo('TODO_MAIN'); }}
                      className={`w-full py-3 px-4 rounded-xl border transition-colors flex items-center justify-center space-x-2.5 text-[12.5px] font-semibold cursor-pointer ${
                        theme === 'dark' ? 'bg-zinc-900 border-white/5 hover:bg-zinc-850 text-white' : 'bg-white border-zinc-200 hover:bg-zinc-50 text-zinc-850'
                      }`}
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.55 14.99 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.85 2.99c.9-2.7 3.42-4.51 6.76-4.51z"/>
                        <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.76 2.91c2.2-2.03 3.67-5.01 3.67-8.64z"/>
                        <path fill="#FBBC05" d="M5.24 10.55c-.23-.69-.37-1.44-.37-2.21 0-.77.14-1.52.37-2.21L1.39 7.14C.5 8.9 0 10.87 0 12.92s.5 4.02 1.39 5.78l3.85-2.99c-.23-.69-.37-1.44-.37-2.21z"/>
                        <path fill="#34A853" d="M12 20.85c3.24 0 5.97-1.07 7.96-2.91l-3.76-2.91c-1.1.74-2.5 1.18-4.2 1.18-3.34 0-5.86-1.81-6.76-4.51L1.39 14.6c1.98 3.89 5.96 6.56 10.61 6.56z"/>
                      </svg>
                      <span>Google</span>
                    </button>
                    <button
                      onClick={() => { triggerNotification("Simulated Apple authentication..."); navigateTo('TODO_MAIN'); }}
                      className={`w-full py-3 px-4 rounded-xl border transition-colors flex items-center justify-center space-x-2.5 text-[12.5px] font-semibold cursor-pointer ${
                        theme === 'dark' ? 'bg-zinc-900 border-white/5 hover:bg-zinc-850 text-white' : 'bg-white border-zinc-200 hover:bg-zinc-50 text-zinc-850'
                      }`}
                    >
                      <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24">
                        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.2.67-2.92 1.49-.62.71-1.16 1.85-1.02 2.96 1.1.09 2.22-.58 2.95-1.39z"/>
                      </svg>
                      <span>Apple</span>
                    </button>
                  </div>

                  <div className="text-center mt-3">
                    <span className="text-[12px] text-zinc-550">Don't have an account? </span>
                    <button
                      onClick={() => navigateTo('SIGN_UP')}
                      className="text-[12px] font-bold text-blue-500 hover:underline cursor-pointer"
                    >
                      Sign up
                    </button>
                  </div>
                </div>
              )}

              {screenState === 'SIGN_UP' && (
                <div className="flex-1 flex flex-col justify-between pt-2 pb-2 h-full">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => navigateTo('SIGN_IN')}
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${
                        theme === 'dark' ? 'bg-zinc-900 border-white/5 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-650'
                      }`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <span className="text-[13px] text-zinc-500 font-medium">Step 2 of 2</span>
                  </div>

                  <div className="space-y-1.5 mt-2">
                    <h2 className="text-2xl font-bold tracking-tight">Sign Up</h2>
                    <p className={`text-xs ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-550'}`}>Create your account to get started.</p>
                  </div>

                  <form onSubmit={handleSignUp} className="space-y-3 mt-4">
                    {signUpError && (
                      <div className="py-2 px-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center space-x-2 text-red-400 text-[11.5px]">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{signUpError}</span>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-500 block">Full name</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                          type="text"
                          value={signUpName}
                          onChange={(e) => setSignUpName(e.target.value)}
                          placeholder="Yogita Upadhyay"
                          className={`w-full pl-10 pr-3 py-2.5 rounded-xl text-[13px] select-text ${
                            theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-500 block">Email address</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                          type="email"
                          value={signUpEmail}
                          onChange={(e) => setSignUpEmail(e.target.value)}
                          placeholder="name@email.com"
                          className={`w-full pl-10 pr-3 py-2.5 rounded-xl text-[13px] select-text ${
                            theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-500 block">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                          type={signUpShowPassword ? "text" : "password"}
                          value={signUpPassword}
                          onChange={(e) => setSignUpPassword(e.target.value)}
                          placeholder="••••••••"
                          className={`w-full pl-10 pr-10 py-2.5 rounded-xl text-[13px] select-text ${
                            theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setSignUpShowPassword(!signUpShowPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                        >
                          {signUpShowPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-500 block">Confirm Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                          type={signUpShowPassword ? "text" : "password"}
                          value={signUpConfirmPassword}
                          onChange={(e) => setSignUpConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className={`w-full pl-10 pr-10 py-2.5 rounded-xl text-[13px] select-text ${
                            theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="flex items-start space-x-2 pt-1">
                      <input
                        type="checkbox"
                        id="signUpAgree"
                        checked={signUpAgree}
                        onChange={(e) => setSignUpAgree(e.target.checked)}
                        className="w-4 h-4 accent-blue-600 rounded bg-[#16161C] border-white/10 mt-0.5 cursor-pointer"
                      />
                      <label htmlFor="signUpAgree" className={`text-[11.5px] leading-snug cursor-pointer ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-650'}`}>
                        I agree to the <span className="text-blue-500 hover:underline">Terms of Use</span> and <span className="text-blue-500 hover:underline">Privacy Policy</span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold text-white text-sm mt-3 shadow-md cursor-pointer transition-all"
                    >
                      Create Account
                    </button>
                  </form>

                  <div className="text-center mt-3 pt-1">
                    <span className="text-[12px] text-zinc-550">Already have an account? </span>
                    <button
                      onClick={() => navigateTo('SIGN_IN')}
                      className="text-[12px] font-bold text-blue-500 hover:underline cursor-pointer"
                    >
                      Sign in
                    </button>
                  </div>
                </div>
              )}

              {screenState === 'FORGOT_PASSWORD' && (
                <div className="flex-1 flex flex-col justify-between pt-2 pb-2 h-full">
                  <div className="flex items-center justify-start">
                    <button
                      onClick={() => navigateTo('SIGN_IN')}
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${
                        theme === 'dark' ? 'bg-zinc-900 border-white/5 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-650'
                      }`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-1.5 mt-4">
                    <h2 className="text-2xl font-bold tracking-tight">Forgot Password</h2>
                    <p className={`text-xs ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-550'}`}>Enter your email and we'll send you a link to reset your password.</p>
                  </div>

                  <div className="flex-1 flex flex-col justify-center space-y-6">
                    <div className="relative w-44 h-24 mx-auto mt-2">
                      <div className={`absolute inset-0 rounded-2xl border flex items-center justify-center backdrop-blur-sm ${
                        theme === 'dark' ? 'bg-blue-600/5 border-white/5' : 'bg-blue-600/5 border-black/5'
                      }`}>
                        <div className={`w-[85%] h-[80%] rounded-lg border p-2 flex flex-col space-y-1.5 ${theme === 'dark' ? 'bg-zinc-900 border-white/10' : 'bg-white border-black/10 shadow-sm'}`}>
                          <div className={`h-1.5 w-1/3 rounded ${theme === 'dark' ? 'bg-blue-500/30' : 'bg-blue-500/20'}`} />
                          <div className={`h-1 w-full rounded ${theme === 'dark' ? 'bg-zinc-800' : 'bg-zinc-200'}`} />
                          <div className={`h-1 w-[80%] rounded ${theme === 'dark' ? 'bg-zinc-800' : 'bg-zinc-200'}`} />
                          <div className={`h-1 w-[90%] rounded ${theme === 'dark' ? 'bg-zinc-800' : 'bg-zinc-200'}`} />
                        </div>
                      </div>
                      <div className="absolute -top-3 -right-3 animate-float">
                        <svg className={`w-8 h-8 ${theme === 'dark' ? 'text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.8)]' : 'text-blue-600'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="22" y1="2" x2="11" y2="13"/>
                          <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                        </svg>
                      </div>
                    </div>

                    <form onSubmit={handleForgotSubmit} className="space-y-4">
                      {forgotError && (
                        <div className="py-2.5 px-3.5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center space-x-2 text-red-400 text-[11.5px]">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{forgotError}</span>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <label className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-500 block">Email address</label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                          <input
                            type="email"
                            value={forgotEmail}
                            onChange={(e) => setForgotEmail(e.target.value)}
                            placeholder="name@email.com"
                            className={`w-full pl-11 pr-4 py-3.5 rounded-xl text-[13.5px] select-text ${
                              theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'
                            }`}
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold text-white text-sm shadow-md cursor-pointer transition-all"
                      >
                        Send Reset Link
                      </button>
                    </form>
                  </div>
                  <div className="h-6" />
                </div>
              )}

              {screenState === 'VERIFY_CODE' && (
                <div className="flex-1 flex flex-col justify-between pt-2 pb-2 h-full">
                  <div className="flex items-center justify-start">
                    <button
                      onClick={() => navigateTo('FORGOT_PASSWORD')}
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${
                        theme === 'dark' ? 'bg-zinc-900 border-white/5 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-650'
                      }`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-1.5 mt-2">
                    <h2 className="text-2xl font-bold tracking-tight">Verify Code</h2>
                    <p className={`text-xs ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-550'} leading-normal`}>
                      We've sent a 6-digit code to <span className="font-bold">{forgotEmail}</span>
                    </p>
                  </div>

                  <div className="my-5 relative">
                    {verifyError && (
                      <div className="py-2.5 px-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] mb-4 text-center">
                        {verifyError}
                      </div>
                    )}

                    {isVerifying ? (
                      <div className="flex flex-col items-center justify-center py-6 space-y-3">
                        <div className="w-8 h-8 rounded-full border-2 border-blue-500/20 border-t-blue-400 animate-spin" />
                        <span className="text-xs text-zinc-450">Verifying security token...</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-6 gap-2">
                        {verifyCode.map((val, idx) => {
                          const isActive = idx === verifyCode.findIndex(v => v === '') || (verifyCode.every(v => v !== '') && idx === 5);
                          return (
                            <div
                              key={idx}
                              className={`h-[50px] rounded-xl flex items-center justify-center text-lg font-bold border transition-all ${
                                isActive
                                  ? 'border-blue-500 bg-blue-500/5 text-blue-500 shadow-sm'
                                  : val
                                    ? theme === 'dark' ? 'border-zinc-700 bg-zinc-900 text-white' : 'border-zinc-300 bg-white text-zinc-800'
                                    : theme === 'dark' ? 'border-zinc-800 bg-zinc-900/30 text-zinc-650' : 'border-zinc-200 bg-zinc-100 text-zinc-400'
                              }`}
                            >
                              {val || (isActive ? <span className="w-0.5 h-5 bg-blue-500 animate-pulse" /> : '')}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="text-center mt-4">
                      {verifyCountdown > 0 ? (
                        <span className="text-xs text-zinc-500 font-medium">
                          Resend code in <span className="text-blue-500 font-mono font-bold">00:{String(verifyCountdown).padStart(2, '0')}</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => { setVerifyCountdown(45); triggerNotification("New code sent!"); }}
                          className="text-xs font-bold text-blue-500 hover:underline cursor-pointer"
                        >
                          Resend Code
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Tactile Keypad */}
                  <div className={`grid grid-cols-3 gap-y-2 gap-x-3 p-2.5 rounded-2xl border mt-auto ${
                    theme === 'dark' ? 'bg-zinc-950/80 border-white/5' : 'bg-white border-zinc-200 shadow-sm'
                  }`}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                      <button
                        key={num}
                        onClick={() => handleVerifyKeypadPress(num)}
                        className={`py-2 rounded-xl flex flex-col items-center justify-center cursor-pointer shadow-sm border transition-all ${
                          theme === 'dark' ? 'bg-zinc-900 hover:bg-zinc-800 border-white/5 text-white' : 'bg-zinc-50 hover:bg-zinc-100 border-zinc-200 text-zinc-800'
                        }`}
                      >
                        <span className="font-bold text-base">{num}</span>
                        <span className="text-[7.5px] font-bold text-zinc-500 tracking-wider">
                          {num === 2 && 'ABC'}
                          {num === 3 && 'DEF'}
                          {num === 4 && 'GHI'}
                          {num === 5 && 'JKL'}
                          {num === 6 && 'MNO'}
                          {num === 7 && 'PQRS'}
                          {num === 8 && 'TUV'}
                          {num === 9 && 'WXYZ'}
                        </span>
                      </button>
                    ))}
                    <button
                      onClick={() => setVerifyCode(['', '', '', '', '', ''])}
                      className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center cursor-pointer transition-all border ${
                        theme === 'dark' ? 'bg-zinc-900/30 hover:bg-zinc-900/50 border-transparent text-zinc-500' : 'bg-zinc-100 hover:bg-zinc-150 border-transparent text-zinc-500'
                      }`}
                    >
                      Clear
                    </button>
                    <button
                      onClick={() => handleVerifyKeypadPress(0)}
                      className={`py-2 rounded-xl font-bold flex items-center justify-center cursor-pointer shadow-sm border transition-all ${
                        theme === 'dark' ? 'bg-zinc-900 hover:bg-zinc-800 border-white/5 text-white' : 'bg-zinc-50 hover:bg-zinc-100 border-zinc-200 text-zinc-800'
                      }`}
                    >
                      0
                    </button>
                    <button
                      onClick={handleVerifyBackspace}
                      className={`py-2 rounded-xl flex items-center justify-center cursor-pointer transition-all border ${
                        theme === 'dark' ? 'bg-zinc-900/30 hover:bg-zinc-900/50 border-transparent text-zinc-400' : 'bg-zinc-100 hover:bg-zinc-150 border-transparent text-zinc-500'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75L14.25 12m0 0l2.25 2.25M14.25 12l2.25-2.25M14.25 12L12 14.25m-2.58 4.92l-6.375-6.375a1.125 1.125 0 010-1.59L9.42 4.83c.211-.211.498-.33.796-.33H19.5a2.25 2.25 0 012.25 2.25v10.5a2.25 2.25 0 01-2.25 2.25h-9.284c-.298 0-.585-.119-.796-.33z"/>
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              {screenState === 'CREATE_NEW_PASSWORD' && (
                <div className="flex-1 flex flex-col justify-between pt-2 pb-2 h-full">
                  <div className="flex items-center justify-start">
                    <button
                      onClick={() => navigateTo('VERIFY_CODE')}
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${
                        theme === 'dark' ? 'bg-zinc-900 border-white/5 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-650'
                      }`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-1.5 mt-2">
                    <h2 className="text-2xl font-bold tracking-tight">Create New Password</h2>
                    <p className={`text-xs ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-550'}`}>Your new password must be different from previous used passwords.</p>
                  </div>

                  <div className="flex-1 flex flex-col justify-center space-y-5">
                    <form onSubmit={handleResetPassword} className="space-y-3.5">
                      {newPasswordError && (
                        <div className="py-2.5 px-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[11.5px] flex items-center space-x-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{newPasswordError}</span>
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-500 block">New password</label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                          <input
                            type={newShowPassword ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="••••••••"
                            className={`w-full pl-10 pr-10 py-2.5 rounded-xl text-[13px] select-text ${
                              theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setNewShowPassword(!newShowPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                          >
                            {newShowPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {newPassword && (
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="text-zinc-500 font-bold uppercase">Password strength:</span>
                            <span className={`font-bold ${
                              passwordStrength === 1 ? 'text-red-500' :
                              passwordStrength === 2 ? 'text-amber-500' : 'text-emerald-500'
                            }`}>
                              {passwordStrength === 1 && 'Weak'}
                              {passwordStrength === 2 && 'Medium'}
                              {passwordStrength === 3 && 'Strong'}
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-1.5 h-1 mt-1">
                            {[1, 2, 3, 4].map(step => {
                              const isActive = passwordStrength >= step || (passwordStrength === 3 && step === 4);
                              return (
                                <div
                                  key={step}
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    !isActive ? 'bg-zinc-800' :
                                    passwordStrength === 1 ? 'bg-red-500' :
                                    passwordStrength === 2 ? 'bg-amber-500' : 'bg-emerald-550'
                                  }`}
                                />
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-500 block">Confirm new password</label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                          <input
                            type={newShowPassword ? "text" : "password"}
                            value={newConfirmPassword}
                            onChange={(e) => setNewConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            className={`w-full pl-10 pr-3 py-2.5 rounded-xl text-[13px] select-text ${
                              theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'
                            }`}
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold text-white text-sm shadow-md cursor-pointer transition-all mt-3"
                      >
                        Reset Password
                      </button>
                    </form>

                    {/* Padlock */}
                    <div className="relative w-28 h-28 mx-auto mt-2">
                      <div className={`absolute inset-0 border rounded-3xl flex items-center justify-center backdrop-blur-md shadow-inner ${
                        theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'
                      }`}>
                        <div className={`w-16 h-16 rounded-2xl border flex items-center justify-center relative ${theme === 'dark' ? 'bg-zinc-900 border-white/10 shadow-[inset_0_-2px_6px_rgba(255,255,255,0.05)]' : 'bg-white border-zinc-200 shadow-sm'}`}>
                          <div className={`w-9 h-9 rounded-full border flex items-center justify-center ${theme === 'dark' ? 'bg-blue-600/10 border-blue-500/30 text-blue-400' : 'bg-blue-50 border-blue-100 text-blue-600'}`}>
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                        </div>
                      </div>
                      <div className={`absolute -top-3 left-[calc(50%-18px)] w-9 h-9 border-[3.5px] border-b-transparent rounded-t-full pointer-events-none ${theme === 'dark' ? 'border-zinc-700' : 'border-zinc-400'}`} />
                    </div>
                  </div>
                  <div className="h-4" />
                </div>
              )}

              {screenState === 'TODO_MAIN' && (
                <div className="flex-1 flex flex-col pt-1 pb-1 h-full overflow-hidden relative">
                  
                  {/* Header: User Profile Info */}
                  <div className={`flex items-center justify-between pb-3.5 border-b select-none ${theme === 'dark' ? 'border-white/5' : 'border-zinc-200'}`}>
                    <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigateTo('PROFILE_SETTINGS')}>
                      <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center border text-white font-bold text-sm shadow-md ${
                        theme === 'dark' ? 'border-blue-400/20' : 'border-blue-300/10'
                      }`}>
                        YU
                      </div>
                      <div>
                        <h4 className="text-[13.5px] font-bold tracking-tight">{userProfile.name}</h4>
                        <span className={`text-[10px] font-bold ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-450'}`}>
                          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => { triggerNotification("Logged out successfully"); navigateTo('ONBOARDING'); }}
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                        theme === 'dark' ? 'bg-zinc-900 border-white/5 text-zinc-400 hover:text-white hover:bg-zinc-800' : 'bg-white border-zinc-200 text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50'
                      }`}
                      title="Sign Out"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Progress Summary Card */}
                  <div className={`my-3.5 p-4 rounded-2xl flex items-center justify-between relative overflow-hidden shadow-lg select-none border ${
                    theme === 'dark' ? 'glass-panel border-white/5' : 'light-glass-panel border-zinc-200/50'
                  }`}>
                    {theme === 'dark' && <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-blue-500/10 rounded-full blur-xl pointer-events-none" />}
                    
                    <div className="space-y-1 z-10">
                      <span className={`text-[10.5px] font-extrabold uppercase tracking-widest ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>Task Completion</span>
                      <h3 className="text-xl font-extrabold">{completionPercentage}% Completed</h3>
                      <p className={`text-[11px] ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        {completedTasksCount} of {totalTasksCount} goals accomplished
                      </p>
                    </div>
                    
                    <div className={`relative w-14 h-14 flex items-center justify-center shrink-0 z-10 rounded-full border ${theme === 'dark' ? 'bg-zinc-950 border-white/5' : 'bg-zinc-50 border-zinc-200'}`}>
                      <svg className="w-12 h-12 transform -rotate-90">
                        <circle cx="24" cy="24" r="18" className={theme === 'dark' ? "stroke-zinc-800" : "stroke-zinc-250"} strokeWidth="3.5" fill="transparent" />
                        <circle
                          cx="24"
                          cy="24"
                          r="18"
                          className="stroke-blue-500 transition-all duration-700 ease-out"
                          strokeWidth="3.5"
                          fill="transparent"
                          strokeDasharray={2 * Math.PI * 18}
                          strokeDashoffset={2 * Math.PI * 18 * (1 - completionPercentage / 100)}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute text-[10.5px] font-bold font-mono">{completionPercentage}%</span>
                    </div>
                  </div>

                  {/* Micro Search Bar */}
                  <div className="relative mb-3.5 select-none">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Find quick tasks..."
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-[12.5px] select-text ${
                        theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'
                      }`}
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs font-bold cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {/* Category Selector */}
                  <div className="flex space-x-1.5 overflow-x-auto pb-2 mb-2 select-none shrink-0 no-scrollbar">
                    {['All', 'Work', 'Personal', 'Health', 'Finance', 'Study'].map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg text-[11.5px] font-semibold transition-all cursor-pointer border shrink-0 ${
                          selectedCategory === cat
                            ? theme === 'dark' 
                              ? 'bg-blue-600/20 text-blue-300 border-blue-500/35 shadow-inner shadow-blue-500/10'
                              : 'bg-blue-50 text-blue-600 border-blue-200'
                            : theme === 'dark'
                              ? 'bg-zinc-900/60 text-zinc-400 border-white/5 hover:text-zinc-200'
                              : 'bg-white text-zinc-500 border-zinc-200 hover:text-zinc-800'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Tasks List */}
                  <div className="flex-1 overflow-y-auto pr-0.5 space-y-2.5 select-none">
                    {filteredTasks.length > 0 ? (
                      filteredTasks.map(task => (
                        <div
                          key={task.id}
                          className={`p-3.5 rounded-2xl flex items-center justify-between border transition-all duration-300 ${
                            task.completed 
                              ? 'opacity-55 bg-zinc-950/20' 
                              : 'shadow-sm'
                          } ${
                            theme === 'dark'
                              ? 'glass-card border-white/5'
                              : 'light-glass-card border-black/5'
                          }`}
                        >
                          <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                            <button
                              onClick={() => handleToggleTask(task.id)}
                              className={`w-[22px] h-[22px] rounded-lg border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                                task.completed
                                  ? 'bg-blue-600 border-blue-500 shadow-sm'
                                  : theme === 'dark' 
                                    ? 'border-zinc-700 bg-zinc-900/50 hover:border-zinc-650'
                                    : 'border-zinc-300 bg-white hover:border-zinc-400'
                              }`}
                            >
                              {task.completed && <Check className="w-3.5 h-3.5 text-white stroke-[3.5]" />}
                            </button>

                            <div className="flex-1 min-w-0">
                              <h5 className={`text-[12.5px] font-bold tracking-tight truncate transition-all ${
                                task.completed 
                                  ? 'line-through text-zinc-500 decoration-zinc-600 decoration-1.5' 
                                  : theme === 'dark' ? 'text-white' : 'text-zinc-800'
                              }`}>
                                {task.title}
                              </h5>
                              <div className="flex items-center space-x-2 mt-1 select-none">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                                  theme === 'dark' ? 'bg-zinc-900 border-white/5 text-zinc-400' : 'bg-zinc-100 border-zinc-200 text-zinc-500'
                                }`}>
                                  {task.category}
                                </span>
                                <span className="flex items-center text-[9px] font-semibold text-zinc-550">
                                  <span className={`w-1.5 h-1.5 rounded-full mr-1 ${
                                    task.priority === 'High' ? 'bg-red-500' :
                                    task.priority === 'Medium' ? 'bg-amber-500' : 'bg-blue-400'
                                  }`} />
                                  {task.priority}
                                </span>
                                <span className="text-[9px] text-zinc-500 font-semibold font-mono">• {task.date}</span>
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="w-8 h-8 rounded-lg hover:bg-red-500/10 text-zinc-500 hover:text-red-500 flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className={`py-12 text-center select-none flex flex-col items-center justify-center space-y-3 border border-dashed rounded-2xl ${
                        theme === 'dark' ? 'bg-zinc-900/10 border-white/5' : 'bg-zinc-50 border-zinc-200'
                      }`}>
                        <ListTodo className="w-8 h-8 text-zinc-500 stroke-[1.5]" />
                        <div className="space-y-1">
                          <p className="text-zinc-500 text-xs font-bold">No tasks found</p>
                          <p className="text-zinc-450 text-[10.5px]">Add goals or clear filters to start</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => setIsAddDrawerOpen(true)}
                    className="absolute right-1 bottom-1 w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-500 active:scale-95 text-white flex items-center justify-center shadow-lg cursor-pointer transition-all border border-blue-400/25 z-39 animate-[float_4s_ease-in-out_infinite]"
                  >
                    <Plus className="w-6 h-6 stroke-[2.5]" />
                  </button>

                  {/* Add Task bottom drawer sheet */}
                  {isAddDrawerOpen && (
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] z-50 transition-opacity select-none">
                      <div className="absolute inset-0" onClick={() => setIsAddDrawerOpen(false)} />
                      
                      <div className={`absolute bottom-0 inset-x-0 border-t rounded-t-[28px] p-5 shadow-2xl z-10 animate-[float_0.25s_ease-out] flex flex-col space-y-4 ${
                        theme === 'dark' ? 'bg-zinc-950 border-white/10' : 'bg-white border-zinc-200'
                      }`}>
                        <div className="w-10 h-1 bg-zinc-800 rounded-full mx-auto -mt-1 mb-1 pointer-events-none" />
                        
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold flex items-center">
                            <Sparkles className="w-4 h-4 text-blue-500 mr-2" />
                            Create New Goal
                          </h4>
                          <button onClick={() => setIsAddDrawerOpen(false)} className="text-xs font-bold text-zinc-555 hover:text-red-500 cursor-pointer">Cancel</button>
                        </div>

                        <form onSubmit={handleCreateTask} className="space-y-3.5 select-text">
                          {drawerError && (
                            <div className="py-2 px-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-[11px]">{drawerError}</div>
                          )}

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Goal Name</label>
                            <input
                              type="text"
                              value={newTaskTitle}
                              onChange={(e) => { setNewTaskTitle(e.target.value); setDrawerError(''); }}
                              placeholder="e.g. Finish chemistry project"
                              className={`w-full px-3.5 py-2.5 rounded-xl text-[12.5px] ${theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'}`}
                              autoFocus
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Category tag</label>
                            <div className="grid grid-cols-3 gap-1.5">
                              {['Work', 'Personal', 'Health', 'Finance', 'Study'].map(cat => (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() => setNewTaskCategory(cat)}
                                  className={`py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                                    newTaskCategory === cat
                                      ? 'bg-blue-600/15 text-blue-500 border-blue-500/40'
                                      : theme === 'dark'
                                        ? 'bg-zinc-900 text-zinc-400 border-transparent hover:text-white'
                                        : 'bg-zinc-100 text-zinc-650 border-zinc-200 hover:text-zinc-900'
                                  }`}
                                >
                                  {cat}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3.5">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Priority</label>
                              <select
                                value={newTaskPriority}
                                onChange={(e) => setNewTaskPriority(e.target.value)}
                                className={`w-full px-3 py-2 rounded-xl border text-[12px] font-bold cursor-pointer outline-none ${
                                  theme === 'dark' ? 'bg-zinc-900 border-white/5 text-white' : 'bg-white border-zinc-200 text-zinc-800'
                                }`}
                              >
                                <option value="High">🔴 High</option>
                                <option value="Medium">🟡 Medium</option>
                                <option value="Low">🔵 Low</option>
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Schedule Date</label>
                              <select
                                value={newTaskDate}
                                onChange={(e) => setNewTaskDate(e.target.value)}
                                className={`w-full px-3 py-2 rounded-xl border text-[12px] font-bold cursor-pointer outline-none ${
                                  theme === 'dark' ? 'bg-zinc-900 border-white/5 text-white' : 'bg-white border-zinc-200 text-zinc-800'
                                }`}
                              >
                                <option value="Today">Today</option>
                                <option value="Tomorrow">Tomorrow</option>
                                <option value="Next Week">Next Week</option>
                                <option value="May 28">May 28</option>
                                <option value="May 30">May 30</option>
                              </select>
                            </div>
                          </div>

                          <button type="submit" className="w-full py-3 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md cursor-pointer">
                            Create Goal
                          </button>
                        </form>
                      </div>
                    </div>
                  )}

                </div>
              )}

              {screenState === 'PROFILE_SETTINGS' && (
                <div className="flex-1 flex flex-col pt-1 pb-1 h-full overflow-hidden relative">
                  
                  {/* Top Header */}
                  <div className={`flex items-center justify-between pb-3.5 border-b select-none ${theme === 'dark' ? 'border-white/5' : 'border-zinc-200'}`}>
                    <button
                      onClick={() => navigateTo('TODO_MAIN')}
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                        theme === 'dark' ? 'bg-zinc-900 border-white/5 text-zinc-450 hover:text-white' : 'bg-white border-zinc-200 text-zinc-500 hover:text-zinc-800'
                      }`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <h3 className="text-[14px] font-extrabold tracking-tight">Settings & Profile</h3>
                    <div className="w-8 h-8" /> {/* Balance spacer */}
                  </div>

                  {/* Settings Content scroll container */}
                  <div className="flex-1 overflow-y-auto pr-0.5 space-y-4.5 pt-3 select-none no-scrollbar">
                    
                    {/* User Profile Card */}
                    <div className={`p-4 rounded-2xl flex items-center justify-between border relative overflow-hidden transition-all ${
                      theme === 'dark' ? 'glass-card border-white/5' : 'light-glass-card border-black/5 shadow-md shadow-zinc-200/40'
                    }`}>
                      <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                        {/* Avatar initials with edit badge trigger */}
                        <div 
                          onClick={() => navigateTo('EDIT_PROFILE')} 
                          className="relative w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center border text-white font-extrabold text-lg shadow-md cursor-pointer group shrink-0 border-blue-400/20"
                        >
                          YU
                          {/* edit pen pill overlay */}
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-blue-500 border-2 border-zinc-900 flex items-center justify-center text-white shadow shadow-black/50 group-hover:scale-110 transition-transform">
                            <Edit2 className="w-2.5 h-2.5" />
                          </div>
                          {/* Live green active badge */}
                          <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-zinc-950 animate-pulse shadow-[0_0_5px_rgba(16,185,129,0.8)]" />
                        </div>

                        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => navigateTo('EDIT_PROFILE')}>
                          <h4 className="text-[15px] font-bold tracking-tight truncate">{userProfile.name}</h4>
                          <p className={`text-[11.5px] truncate font-medium ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>{userProfile.email}</p>
                          <p className={`text-[10px] italic mt-0.5 truncate ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-450'}`}>
                            {userProfile.bio || "Tap to add profile description..."}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Profile Completion Indicator */}
                    <div className={`p-4 rounded-2xl border transition-all ${
                      theme === 'dark' ? 'glass-card border-white/5' : 'light-glass-card border-black/5 shadow-sm'
                    }`}>
                      <div className="flex justify-between items-center text-[11px] mb-2">
                        <span className="font-extrabold uppercase tracking-wider text-zinc-500">Profile Completion</span>
                        <span className={`font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>{profileCompletion}% Complete</span>
                      </div>
                      
                      <div className={`h-2 w-full rounded-full overflow-hidden ${theme === 'dark' ? 'bg-zinc-900' : 'bg-zinc-200'}`}>
                        {/* Animated meter width using framer-motion spring */}
                        <motion.div
                          className="h-full bg-blue-500 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${profileCompletion}%` }}
                          transition={{ type: "spring", stiffness: 90, damping: 18 }}
                        />
                      </div>
                      
                      {profileCompletion < 100 && (
                        <p className={`text-[10px] mt-2 leading-relaxed ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-450'}`}>
                          💡 Complete your profile: <span className="font-semibold text-blue-500 hover:underline cursor-pointer" onClick={() => navigateTo('EDIT_PROFILE')}>Add bio description (+25%)</span>
                        </p>
                      )}
                    </div>

                    {/* Section 1: Account Settings */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 pl-1">Account settings</span>
                      <div className={`rounded-2xl border overflow-hidden ${
                        theme === 'dark' ? 'glass-panel border-white/5' : 'light-glass-panel border-zinc-200'
                      }`}>
                        {[
                          { icon: <User className="w-4 h-4 text-blue-400" />, label: "Account Settings", desc: "Manage personal profile information" },
                          { icon: <Bell className="w-4 h-4 text-indigo-400" />, label: "Notifications", desc: "Alert flags & daily digests schedule" },
                          { icon: <Sparkles className="w-4 h-4 text-violet-400" />, label: "Productivity Settings", desc: "Category tags & statistics intervals" },
                          { icon: <HelpCircle className="w-4 h-4 text-sky-400" />, label: "Support & Help", desc: "Contact support desk or see FAQs" }
                        ].map((item, idx) => (
                          <div 
                            key={idx}
                            onClick={() => triggerNotification(`${item.label} opened...`)}
                            className={`p-3.5 flex items-center justify-between cursor-pointer transition-colors border-b last:border-b-0 ${
                              theme === 'dark' ? 'border-white/5 hover:bg-white/5' : 'border-zinc-200 hover:bg-zinc-50'
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <div className={`p-1.5 rounded-lg border ${theme === 'dark' ? 'bg-zinc-900 border-white/5' : 'bg-zinc-100 border-zinc-200'}`}>
                                {item.icon}
                              </div>
                              <div>
                                <h5 className="text-[12.5px] font-bold tracking-tight">{item.label}</h5>
                                <p className={`text-[9.5px] ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-450'}`}>{item.desc}</p>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-zinc-500" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Section 2: Preferences */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 pl-1">Preferences</span>
                      <div className={`rounded-2xl border overflow-hidden ${
                        theme === 'dark' ? 'glass-panel border-white/5' : 'light-glass-panel border-zinc-200'
                      }`}>
                        
                        {/* Theme Switcher Toggle */}
                        <div className={`p-3.5 flex items-center justify-between border-b ${theme === 'dark' ? 'border-white/5' : 'border-zinc-200'}`}>
                          <div className="flex items-center space-x-3">
                            <div className={`p-1.5 rounded-lg border ${theme === 'dark' ? 'bg-zinc-900 border-white/5' : 'bg-zinc-100 border-zinc-200'}`}>
                              <Sparkles className="w-4 h-4 text-amber-500" />
                            </div>
                            <div>
                              <h5 className="text-[12.5px] font-bold tracking-tight">Theme Mode</h5>
                              <p className={`text-[9.5px] ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-450'}`}>Toggle light & dark visual UI layout</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-bold text-zinc-500 uppercase">{theme}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const newTheme = theme === 'dark' ? 'light' : 'dark';
                                setTheme(newTheme);
                                triggerNotification(`Swapped to ${newTheme} mode`);
                              }}
                              className={`w-[44px] h-[24px] rounded-full p-[2px] transition-colors duration-300 focus:outline-none relative flex items-center cursor-pointer ${
                                theme === 'light' ? 'bg-blue-500' : 'bg-zinc-800'
                              }`}
                            >
                              <motion.span
                                layout
                                transition={{ type: "spring", stiffness: 450, damping: 25 }}
                                className="w-5 h-5 rounded-full bg-white shadow-md block"
                                style={{
                                  marginLeft: theme === 'light' ? 'auto' : '0px',
                                }}
                              />
                            </button>
                          </div>
                        </div>

                        {/* Reminders Toggle */}
                        <div className={`p-3.5 flex items-center justify-between border-b ${theme === 'dark' ? 'border-white/5' : 'border-zinc-200'}`}>
                          <div className="flex items-center space-x-3">
                            <div className={`p-1.5 rounded-lg border ${theme === 'dark' ? 'bg-zinc-900 border-white/5' : 'bg-zinc-100 border-zinc-200'}`}>
                              <Bell className="w-4 h-4 text-blue-400" />
                            </div>
                            <div>
                              <h5 className="text-[12.5px] font-bold tracking-tight">Reminders</h5>
                              <p className={`text-[9.5px] ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-450'}`}>Receive alarms prior to schedules</p>
                            </div>
                          </div>
                          <ToggleSwitch checked={remindersEnabled} onChange={setRemindersEnabled} />
                        </div>

                        {/* Daily Summary Toggle */}
                        <div className={`p-3.5 flex items-center justify-between border-b ${theme === 'dark' ? 'border-white/5' : 'border-zinc-200'}`}>
                          <div className="flex items-center space-x-3">
                            <div className={`p-1.5 rounded-lg border ${theme === 'dark' ? 'bg-zinc-900 border-white/5' : 'bg-zinc-100 border-zinc-200'}`}>
                              <Clock className="w-4 h-4 text-emerald-400" />
                            </div>
                            <div>
                              <h5 className="text-[12.5px] font-bold tracking-tight">Daily Summary</h5>
                              <p className={`text-[9.5px] ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-450'}`}>Digest of weekly and monthly metrics</p>
                            </div>
                          </div>
                          <ToggleSwitch checked={summaryEnabled} onChange={setSummaryEnabled} />
                        </div>

                        {/* Sound Effects Toggle */}
                        <div className="p-3.5 flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`p-1.5 rounded-lg border ${theme === 'dark' ? 'bg-zinc-900 border-white/5' : 'bg-zinc-100 border-zinc-200'}`}>
                              <Volume2 className="w-4 h-4 text-purple-400" />
                            </div>
                            <div>
                              <h5 className="text-[12.5px] font-bold tracking-tight">Sound Effects</h5>
                              <p className={`text-[9.5px] ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-450'}`}>Chime on completed and deleted tags</p>
                            </div>
                          </div>
                          <ToggleSwitch checked={soundEffectsEnabled} onChange={setSoundEffectsEnabled} />
                        </div>

                      </div>
                    </div>

                    {/* Section 3: More Info */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 pl-1">More information</span>
                      <div className={`rounded-2xl border overflow-hidden ${
                        theme === 'dark' ? 'glass-panel border-white/5' : 'light-glass-panel border-zinc-200'
                      }`}>
                        {[
                          { label: "Privacy Policy", icon: <ShieldAlert className="w-4 h-4 text-zinc-400" /> },
                          { label: "Terms of Use", icon: <FileText className="w-4 h-4 text-zinc-400" /> },
                          { label: "About App", icon: <Info className="w-4 h-4 text-zinc-400" /> }
                        ].map((item, idx) => (
                          <div
                            key={idx}
                            onClick={() => triggerNotification(`${item.label} details simulator...`)}
                            className={`p-3.5 flex items-center justify-between cursor-pointer border-b last:border-b-0 transition-colors ${
                              theme === 'dark' ? 'border-white/5 hover:bg-white/5' : 'border-zinc-200 hover:bg-zinc-50'
                            }`}
                          >
                            <div className="flex items-center space-x-3.5">
                              {item.icon}
                              <span className="text-[12.5px] font-bold">{item.label}</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-zinc-500" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Modern Glowing Logout button */}
                    <button
                      onClick={() => { triggerNotification("Logged out successfully"); navigateTo('ONBOARDING'); }}
                      className={`w-full py-3.5 px-6 rounded-2xl font-bold text-xs tracking-wide cursor-pointer transition-all flex items-center justify-center space-x-2 ${
                        theme === 'dark'
                          ? 'bg-red-950/20 hover:bg-red-900/35 border border-red-500/25 text-red-400 shadow-[0_4px_15px_rgba(239,68,68,0.1)]'
                          : 'bg-red-50 hover:bg-red-100 border border-red-200 text-red-650'
                      }`}
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out of Session</span>
                    </button>

                  </div>

                </div>
              )}

              {screenState === 'EDIT_PROFILE' && (
                <div className="flex-1 flex flex-col pt-1 pb-1 h-full overflow-hidden relative">
                  
                  {/* Top Navigation */}
                  <div className={`flex items-center justify-between pb-3.5 border-b select-none ${theme === 'dark' ? 'border-white/5' : 'border-zinc-200'}`}>
                    <button
                      onClick={() => navigateTo('PROFILE_SETTINGS')}
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                        theme === 'dark' ? 'bg-zinc-900 border-white/5 text-zinc-400 hover:text-white' : 'bg-white border-zinc-200 text-zinc-500 hover:text-zinc-800'
                      }`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <h3 className="text-[14px] font-extrabold tracking-tight">Edit Profile Info</h3>
                    <div className="w-8 h-8" />
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSaveProfile} className="flex-1 flex flex-col justify-between pt-4 pb-2 h-full select-text">
                    
                    <div className="space-y-4">
                      
                      {editError && (
                        <div className="py-2.5 px-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[11.5px] flex items-center space-x-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{editError}</span>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <label className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-500 block pl-1">Full name</label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => { setEditName(e.target.value); setEditError(''); }}
                            placeholder="Yogita Upadhyay"
                            className={`w-full pl-10 pr-3 py-2.5 rounded-xl text-[13px] select-text ${
                              theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-500 block pl-1">Email address</label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                          <input
                            type="email"
                            value={editEmail}
                            onChange={(e) => { setEditEmail(e.target.value); setEditError(''); }}
                            placeholder="name@email.com"
                            className={`w-full pl-10 pr-3 py-2.5 rounded-xl text-[13px] select-text ${
                              theme === 'dark' ? 'glass-input text-white' : 'light-glass-input text-zinc-900'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-500 block pl-1">Bio Description</label>
                        <div className="relative">
                          <textarea
                            value={editBio}
                            onChange={(e) => setEditBio(e.target.value)}
                            placeholder="e.g. Design Lead & software engineer..."
                            rows="4"
                            className={`w-full px-3.5 py-2.5 rounded-xl text-[13px] resize-none outline-none select-text border transition-all ${
                              theme === 'dark' 
                                ? 'bg-[#16161C]/65 border-white/7 text-white focus:border-blue-500/60' 
                                : 'bg-white border-zinc-200 text-zinc-900 focus:border-blue-500/70'
                            }`}
                          />
                        </div>
                      </div>

                    </div>

                    <div className="grid grid-cols-2 gap-3.5 select-none pt-4 pb-2">
                      <button
                        type="button"
                        onClick={() => navigateTo('PROFILE_SETTINGS')}
                        className={`py-3.5 px-4 rounded-xl font-bold text-xs cursor-pointer border text-center transition-all ${
                          theme === 'dark'
                            ? 'bg-zinc-900 border-white/5 text-zinc-400 hover:text-white'
                            : 'bg-zinc-150 border-zinc-250 text-zinc-650 hover:bg-zinc-200'
                        }`}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer shadow-md text-center transition-all"
                      >
                        Save Details
                      </button>
                    </div>

                  </form>
                </div>
              )}

            </motion.div>
          </AnimatePresence>

        </div>

        {/* Bottom Navigation Tab Bar (Active on Dashboard and Settings) */}
        {(screenState === 'TODO_MAIN' || screenState === 'PROFILE_SETTINGS') && (
          <div className={`h-16 px-8 flex justify-around items-center shrink-0 z-40 select-none ${
            theme === 'dark'
              ? 'bg-[#0A0A0E]/90 border-t border-white/5 text-zinc-400'
              : 'bg-white/95 border-t border-zinc-200/80 text-zinc-500 shadow-[0_-5px_20px_rgba(0,0,0,0.03)]'
          }`}>
            <button
              onClick={() => navigateTo('TODO_MAIN')}
              className={`flex flex-col items-center justify-center space-y-1 cursor-pointer relative py-1 flex-1 transition-all ${
                screenState === 'TODO_MAIN' 
                  ? theme === 'dark' ? 'text-blue-400' : 'text-blue-600 font-extrabold' 
                  : 'hover:text-zinc-450'
              }`}
            >
              <ListTodo className="w-5 h-5" />
              <span className="text-[10px] font-bold tracking-tight">Tasks</span>
              
              {/* Animated active dot indicator */}
              {screenState === 'TODO_MAIN' && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute -bottom-1 w-1.5 h-1.5 rounded-full bg-blue-500"
                  transition={{ type: "spring", stiffness: 350, damping: 25 }}
                />
              )}
            </button>

            <button
              onClick={() => navigateTo('PROFILE_SETTINGS')}
              className={`flex flex-col items-center justify-center space-y-1 cursor-pointer relative py-1 flex-1 transition-all ${
                screenState === 'PROFILE_SETTINGS'
                  ? theme === 'dark' ? 'text-blue-400' : 'text-blue-600 font-extrabold'
                  : 'hover:text-zinc-450'
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-[10px] font-bold tracking-tight">Profile</span>

              {/* Animated active dot indicator */}
              {screenState === 'PROFILE_SETTINGS' && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute -bottom-1 w-1.5 h-1.5 rounded-full bg-blue-500"
                  transition={{ type: "spring", stiffness: 350, damping: 25 }}
                />
              )}
            </button>
          </div>
        )}

        {/* iPhone bottom pill home grabber */}
        <div className={`h-5 flex items-center justify-center relative select-none shrink-0 pointer-events-none pb-1 transition-colors duration-300 ${
          theme === 'dark' ? 'bg-black' : 'bg-white'
        }`}>
          <div className={`w-[125px] h-[4px] rounded-full transition-colors duration-300 ${theme === 'dark' ? 'bg-white/35' : 'bg-black/25'}`} />
        </div>

      </div>
    </div>
  );
}
