import React, { useState, useEffect } from 'react';
import { LayoutDashboard, FileText, Settings, Sun, Moon, Printer, Menu, X, LogOut, MessageSquare, BarChart } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { UserRole, BibleVerse } from '../types';
import { BIBLE_VERSES } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  activeView: string;
  setView: (view: string) => void;
  isDark: boolean;
  toggleTheme: () => void;
  role: UserRole;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeView, setView, isDark, toggleTheme, role }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [printMode, setPrintMode] = useState(false);
  const [reportMode, setReportMode] = useState(false); // NEW: Report View State
  const [welcomeVerse, setWelcomeVerse] = useState<BibleVerse | null>(null);

  useEffect(() => {
    if (auth.currentUser?.email === 'corichia@reelyfesolutions.com') {
      const lastShown = localStorage.getItem('last_welcome_shown');
      const now = Date.now();
      const fourteenHours = 14 * 60 * 60 * 1000;

      if (!lastShown || (now - parseInt(lastShown) > fourteenHours)) {
        const randomVerse = BIBLE_VERSES[Math.floor(Math.random() * BIBLE_VERSES.length)];
        setWelcomeVerse(randomVerse);
        localStorage.setItem('last_welcome_shown', now.toString());
      }
    }
  }, []);

  const togglePrintMode = () => {
    if (!printMode) {
      if (isDark) toggleTheme();
      setPrintMode(true);
      setTimeout(() => window.print(), 500);
    } else {
      setPrintMode(false);
    }
  };

  const handleLogout = () => {
    signOut(auth);
  };

  const NavItem = ({ id, label, icon: Icon }: any) => (
    <button
      onClick={() => {
        setView(id);
        setMobileMenuOpen(false);
      }}
      className={`w-full flex items-center p-3 rounded-lg mb-2 transition-all duration-200 ${
        activeView === id 
        ? 'bg-ramp-gold text-black shadow-lg shadow-yellow-900/20' 
        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
      }`}
    >
      <Icon className="w-5 h-5 mr-3" />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className={`min-h-screen flex bg-gray-50 dark:bg-black transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
      
      {/* --- WELCOME MODAL --- */}
      {welcomeVerse && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-fade-in p-4">
          <div className="bg-white dark:bg-ramp-surface border border-ramp-gold p-8 rounded-lg shadow-2xl max-w-lg w-full text-center relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-transparent via-ramp-gold to-transparent"></div>
            <button onClick={() => setWelcomeVerse(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
              <X className="w-6 h-6" />
            </button>
            <div className="w-16 h-16 bg-ramp-gold/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-ramp-gold/30">
              <MessageSquare className="w-8 h-8 text-ramp-gold" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 font-serif italic">"Welcome back, Corichia"</h2>
            <div className="my-8 relative">
              <p className="text-2xl text-gray-800 dark:text-gray-200 font-serif leading-relaxed px-4">{welcomeVerse.text}</p>
              <span className="absolute -top-4 -left-2 text-6xl text-ramp-gold/10 font-serif">“</span>
              <span className="absolute -bottom-8 -right-2 text-6xl text-ramp-gold/10 font-serif">”</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-ramp-gold font-bold uppercase tracking-widest text-sm mb-6 block border-b border-ramp-gold/30 pb-1">{welcomeVerse.reference}</span>
              <button onClick={() => setWelcomeVerse(null)} className="bg-ramp-gold text-black font-bold py-3 px-10 rounded-full hover:bg-yellow-500 transition-all hover:scale-105 shadow-lg shadow-yellow-900/20">Let's Build the Future</button>
            </div>
          </div>
        </div>
      )}

      {/* --- SIDEBAR (Hidden in Print Mode & Report Mode) --- */}
      {!printMode && !reportMode && (
        <>
          <div className={`fixed inset-0 bg-black/50 z-40 md:hidden ${mobileMenuOpen ? 'block' : 'hidden'}`} onClick={() => setMobileMenuOpen(false)} />
          
          <aside className={`fixed md:relative z-50 w-64 h-screen bg-ramp-black border-r border-ramp-border flex flex-col transform transition-transform duration-300 md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="p-6 border-b border-ramp-border text-center">
              <h1 className="text-2xl font-bold text-ramp-gold tracking-tight italic">R.A.M.P.</h1>
              <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-widest">Accelerator Portal</p>
            </div>
            
            <nav className="flex-1 p-4">
              {role === 'ADMIN' && <NavItem id="dashboard" label="Dashboard" icon={LayoutDashboard} />}
              <NavItem id="forms" label="Time & Travel" icon={FileText} />
              {role === 'ADMIN' && <NavItem id="admin" label="Admin Portal" icon={Settings} />}
            </nav>

            <div className="p-4 border-t border-ramp-border">
              <button onClick={handleLogout} className="w-full flex items-center p-2 text-red-400 hover:bg-red-900/20 rounded mb-4 transition-colors">
                <LogOut className="w-4 h-4 mr-2" /> Sign Out
              </button>
              <div className="flex items-center bg-black/30 p-3 rounded-lg border border-ramp-border/50">
                <div className="w-8 h-8 rounded-full bg-ramp-gold flex items-center justify-center text-black font-bold text-xs">
                  {auth.currentUser?.email?.substring(0,2).toUpperCase()}
                </div>
                <div className="ml-3 overflow-hidden">
                  <p className="text-xs font-bold text-white truncate">{auth.currentUser?.email}</p>
                  <p className="text-[10px] text-ramp-gold font-medium uppercase">{role}</p>
                </div>
              </div>
            </div>
          </aside>
        </>
      )}

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {!printMode && (
          <header className="h-16 bg-white dark:bg-ramp-surface border-b border-gray-200 dark:border-ramp-border flex items-center justify-between px-6 shadow-sm z-30">
            <div className="flex items-center">
              <button className="md:hidden text-gray-500 mr-4" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X /> : <Menu />}
              </button>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-ramp-text">
                {activeView === 'dashboard' && 'Executive Overview'}
                {activeView === 'forms' && 'Data Entry & History'}
                {activeView === 'admin' && 'System Configuration'}
              </h2>
            </div>

            <div className="flex items-center space-x-4">
               {/* REPORT VIEW TOGGLE */}
               <button 
                onClick={() => setReportMode(!reportMode)} 
                className={`p-2 transition-colors ${reportMode ? 'text-ramp-gold bg-black/10 dark:bg-white/10 rounded-lg' : 'text-gray-500 hover:text-ramp-gold'}`} 
                title={reportMode ? "Exit Report View" : "Report View"}
               >
                <BarChart className="w-5 h-5" />
              </button>

               {/* PRINT VIEW */}
               <button onClick={togglePrintMode} className="p-2 text-gray-500 hover:text-ramp-gold transition-colors" title="Print View">
                <Printer className="w-5 h-5" />
              </button>
              
              {/* THEME TOGGLE */}
              <button onClick={toggleTheme} className="p-2 text-gray-500 hover:text-ramp-gold transition-colors" title="Toggle Theme">
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
          </header>
        )}

        <div className="flex-1 overflow-auto p-4 md:p-8 relative">
           {children}
        </div>
      </main>
    </div>
  );
};