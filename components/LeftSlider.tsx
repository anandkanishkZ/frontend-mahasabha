'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, Home, Info, FileText, Calendar, UserPlus, Newspaper, Megaphone, BookOpen, Mail, Target } from 'lucide-react';
import { useLeftSliderContext } from '@/contexts/LeftSliderContext';
import { cn } from '@/lib/utils';

interface LeftSliderProps {
  title?: string;
  children?: React.ReactNode;
}

const navigation = [
  { name: 'गृह', name_en: 'Home', href: '/', icon: Home },
  { name: 'परिचय', name_en: 'About', href: '/about', icon: Info },
  { name: 'प्रस्तावना', name_en: 'Manifesto', href: '/manifesto', icon: FileText },
  { name: 'कार्यसूची', name_en: 'Agenda', href: '/agenda', icon: Calendar },
  { name: 'सदस्यता', name_en: 'Join', href: '/join', icon: UserPlus },
  { name: 'समाचार', name_en: 'News', href: '/news', icon: Newspaper },
  { name: 'प्रेस विज्ञप्ति', name_en: 'Press Releases', href: '/press-releases', icon: Megaphone },
  { name: 'संसाधन', name_en: 'Resources', href: '/resources', icon: BookOpen },
  { name: 'सम्पर्क', name_en: 'Contact', href: '/contact', icon: Mail },
  { name: 'मिसन प्रतिनिधि', name_en: 'Mission Representatives', href: '/mission-representative', icon: Target, special: true },
];

export function LeftSlider({ title, children }: LeftSliderProps) {
  const pathname = usePathname();
  const { isOpen, closeSlider } = useLeftSliderContext();
  const drawerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number>(0);
  const touchStartY = useRef<number>(0);
  const touchCurrentX = useRef<number>(0);
  const isHorizontalSwipe = useRef<boolean>(false);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const activeLinkRef = useRef<HTMLAnchorElement>(null);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      const scrollY = window.scrollY;
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      
      // Focus management - focus active link or first link
      setTimeout(() => {
        if (activeLinkRef.current) {
          activeLinkRef.current.focus();
        } else if (firstLinkRef.current) {
          firstLinkRef.current.focus();
        }
      }, 50);
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }

    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [isOpen]);

  // Handle Escape key and outside click
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        closeSlider();
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && drawerRef.current && !drawerRef.current.contains(event.target as Node)) {
        closeSlider();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, closeSlider]);

  // Handle scroll indicator and accessibility
  useEffect(() => {
    const navElement = drawerRef.current?.querySelector('.drawer-nav');
    const scrollIndicator = drawerRef.current?.querySelector('.scroll-indicator') as HTMLElement;
    const scrollFeedback = drawerRef.current?.querySelector('.scroll-feedback') as HTMLElement;
    
    if (!navElement || !scrollIndicator) return;
    
    let scrollTimeout: NodeJS.Timeout;
    
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = navElement;
      const scrollable = scrollHeight - clientHeight;
      
      if (scrollable > 0) {
        const progress = (scrollTop / scrollable) * 100;
        const progressPercent = Math.min(100, Math.max(0, progress));
        
        scrollIndicator.style.width = `${progressPercent}%`;
        scrollIndicator.setAttribute('aria-valuenow', progressPercent.toFixed(0));
        
        // Provide scroll feedback for screen readers
        if (scrollFeedback) {
          clearTimeout(scrollTimeout);
          scrollTimeout = setTimeout(() => {
            if (progressPercent === 0) {
              scrollFeedback.textContent = 'सूची सुरुमा';
            } else if (progressPercent === 100) {
              scrollFeedback.textContent = 'सूची अन्त्यमा';
            } else {
              scrollFeedback.textContent = `${Math.round(progressPercent)}% स्क्रोल गरिएको`;
            }
          }, 500);
        }
      }
    };
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      // Handle keyboard navigation
      switch (e.key) {
        case 'Home':
          e.preventDefault();
          navElement.scrollTop = 0;
          break;
        case 'End':
          e.preventDefault();
          navElement.scrollTop = navElement.scrollHeight;
          break;
        case 'PageUp':
          e.preventDefault();
          navElement.scrollTop -= navElement.clientHeight * 0.75;
          break;
        case 'PageDown':
          e.preventDefault();
          navElement.scrollTop += navElement.clientHeight * 0.75;
          break;
      }
    };
    
    if (isOpen) {
      navElement.addEventListener('scroll', handleScroll);
      document.addEventListener('keydown', handleKeyDown);
      // Initialize indicator
      handleScroll();
    }
    
    return () => {
      navElement.removeEventListener('scroll', handleScroll);
      document.removeEventListener('keydown', handleKeyDown);
      clearTimeout(scrollTimeout);
    };
  }, [isOpen]);

  // Touch gesture handlers for swipe to close (only horizontal swipes)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    touchCurrentX.current = e.touches[0].clientX;
    isHorizontalSwipe.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchCurrentX.current = e.touches[0].clientX;
    const diffX = touchCurrentX.current - touchStartX.current;
    const diffY = e.touches[0].clientY - touchStartY.current;
    
    // Determine if this is a horizontal or vertical swipe
    if (!isHorizontalSwipe.current && Math.abs(diffX) > 10) {
      isHorizontalSwipe.current = Math.abs(diffX) > Math.abs(diffY);
    }
    
    // Only apply transform for horizontal swipes to the left
    if (isHorizontalSwipe.current && diffX < 0 && drawerRef.current) {
      e.preventDefault(); // Prevent scrolling only for horizontal swipes
      drawerRef.current.style.transform = `translateX(${Math.max(diffX, -350)}px)`;
    }
  };

  const handleTouchEnd = () => {
    if (!isHorizontalSwipe.current) return;
    
    const diff = touchCurrentX.current - touchStartX.current;
    
    if (drawerRef.current) {
      drawerRef.current.style.transform = '';
      
      if (diff < -100) {
        closeSlider();
      }
    }
  };

  // Normalize pathname for comparison
  const normalizedPathname = pathname.endsWith('/') && pathname !== '/' 
    ? pathname.slice(0, -1) 
    : pathname;

  return (
    <>
      {/* Premium Backdrop Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 transition-all duration-500 ease-out",
          isOpen 
            ? "bg-black/80 backdrop-blur-xl opacity-100 pointer-events-auto" 
            : "bg-transparent backdrop-blur-0 opacity-0 pointer-events-none"
        )}
        onClick={closeSlider}
        aria-hidden={!isOpen}
      />

      {/* Premium Slide-in Drawer */}
      <aside
        ref={drawerRef}
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-[90%] sm:w-[80%] max-w-[380px]",
          "bg-white",
          "backdrop-blur-2xl border-r border-mm-primary/20 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]",
          "transform transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "overflow-hidden flex flex-col",
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full shadow-none"
        )}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        {/* Premium Header Section */}
        <div className="relative h-[85px] px-6 py-4 flex items-center justify-between bg-mm-primary flex-shrink-0 overflow-hidden">
          
          <Link 
            href="/" 
            onClick={(e) => {
              if (typeof window !== 'undefined' && window.location.pathname === '/') {
                e.preventDefault();
                window.location.reload();
              }
              closeSlider();
            }}
            className="flex-1 relative z-10 group"
          >
            <div className="flex flex-col">
              <h2 className="text-xl font-nepali-heading font-bold text-white leading-tight tracking-wide drop-shadow-lg group-hover:scale-105 transition-transform duration-300">
                {title || "मधेश महासभा"}
              </h2>
              <span className="text-xs text-white/80 font-medium tracking-wider uppercase mt-0.5">
                Navigation Menu
              </span>
            </div>
          </Link>
          
          <button
            onClick={closeSlider}
            className="relative z-10 p-3 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/30 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/40 group backdrop-blur-sm"
            aria-label="Close menu"
          >
            <X className="w-5 h-5 text-white group-hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>

        {/* Professional Scroll Progress */}
        <div className="px-6 py-3 flex-shrink-0 bg-gray-50 border-b border-gray-100">
          <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden shadow-inner">
            <div 
              className="h-full bg-mm-primary transition-all duration-500 ease-out scroll-indicator rounded-full shadow-sm"
              style={{ width: '0%' }}
              role="progressbar"
              aria-label="स्क्रोल प्रगति"
            />
          </div>
          {/* Screen reader scroll feedback */}
          <div className="sr-only scroll-feedback" aria-live="polite" aria-atomic="true"></div>
        </div>

        {/* Premium Navigation Section */}
        <nav 
          className="flex-1 overflow-y-auto overscroll-contain drawer-nav bg-white" 
          aria-label="Mobile navigation"
          style={{
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'thin',
            scrollbarColor: '#135D3B40 #f8fafc',
            height: 'calc(100vh - 200px)',
            paddingTop: '1rem',
            paddingBottom: '1rem'
          }}
        >
          <ul className="space-y-2 px-3 pb-4">
            {navigation.map((item, index) => {
              const normalizedHref = item.href.endsWith('/') && item.href !== '/' 
                ? item.href.slice(0, -1) 
                : item.href;
              const isActive = normalizedPathname === normalizedHref;
              const Icon = item.icon;

              return (
                <li 
                  key={item.href} 
                  className={cn(
                    "drawer-link transform",
                    isOpen ? "opacity-0" : "opacity-0"
                  )}
                  style={isOpen ? {
                    animationName: 'slideInLeftProfessional',
                    animationDuration: '0.6s',
                    animationTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                    animationFillMode: 'forwards',
                    animationDelay: `${index * 80}ms`
                  } : {
                    animationName: 'none'
                  }}
                >
                  <Link
                    href={item.href}
                    onClick={closeSlider}
                    ref={(() => {
                      if (index === 0) return firstLinkRef;
                      if (isActive) return activeLinkRef;
                      return null;
                    })()}
                    className={cn(
                      "group relative flex items-center gap-4 p-4 mx-2 rounded-2xl",
                      "font-medium transition-all duration-300 ease-out transform",
                      "hover:scale-[1.02] active:scale-[0.98]",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-mm-primary/50 focus-visible:ring-offset-2",
                      "before:absolute before:inset-0 before:rounded-2xl before:transition-all before:duration-300",
                      item.special
                        ? (isActive
                            ? "bg-amber-100 shadow-lg shadow-amber-500/30 border-2 border-amber-400"
                            : "bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 hover:border-amber-400 shadow-md hover:shadow-lg hover:shadow-amber-500/20")
                        : (isActive
                            ? "bg-mm-primary/15 shadow-lg shadow-mm-primary/25 border border-mm-primary/40"
                            : "bg-gray-50 hover:bg-white border border-gray-200 hover:border-mm-primary/40 shadow-sm hover:shadow-md hover:shadow-mm-primary/10")
                    )}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {/* Icon Container */}
                    <div className={cn(
                      "relative flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-300",
                      item.special
                        ? (isActive
                            ? "bg-amber-500/30 text-amber-800 shadow-md border border-amber-600/20"
                            : "bg-amber-200 text-amber-700 group-hover:bg-amber-300 group-hover:scale-110 border border-amber-300")
                        : (isActive
                            ? "bg-mm-primary/20 text-mm-primary shadow-sm"
                            : "bg-gray-100 text-gray-600 group-hover:bg-mm-primary/10 group-hover:text-mm-primary group-hover:scale-110")
                    )}>
                      <Icon className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                      {isActive && (
                        <div className="absolute inset-0 rounded-xl bg-white/20" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className={cn(
                        "font-semibold text-base truncate leading-tight mb-0.5 transition-colors duration-300",
                        item.special
                          ? (isActive ? "text-amber-900" : "text-amber-800 group-hover:text-amber-900")
                          : (isActive ? "text-mm-primary" : "text-gray-700 group-hover:text-mm-primary")
                      )}>
                        {item.name}
                      </div>
                      <div className={cn(
                        "text-xs font-medium truncate uppercase tracking-wider transition-colors duration-300",
                        item.special
                          ? (isActive ? "text-amber-700" : "text-amber-600 group-hover:text-amber-700")
                          : (isActive ? "text-mm-primary/70" : "text-gray-500 group-hover:text-mm-primary/80")
                      )}>
                        {item.name_en}
                      </div>
                    </div>

                    {/* Status Indicator */}
                    <div className={cn(
                      "flex items-center justify-center w-2 h-2 rounded-full transition-all duration-300",
                      isActive
                        ? (item.special ? "bg-amber-500 shadow-sm shadow-amber-500/50" : "bg-mm-primary shadow-sm shadow-mm-primary/50")
                        : "bg-transparent group-hover:bg-gray-300"
                    )} />

                    {/* Active Border */}
                    {isActive && (
                      <div className={cn(
                        "absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 rounded-r-full transition-all duration-300",
                        item.special ? "bg-amber-500 shadow-lg shadow-amber-500/50" : "bg-mm-primary shadow-lg shadow-mm-primary/50"
                      )} />
                    )}

                    {/* Special Mission Representative Premium Effect */}
                    {item.special && (
                      <>
                        <div className="absolute inset-0 rounded-2xl bg-amber-500/8 pointer-events-none" />
                        <div className="absolute top-2 right-2 w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                      </>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Premium Footer Section */}
        <div className="px-6 py-5 border-t border-gray-200 bg-gray-50 flex-shrink-0">
          <div className="space-y-3">
            {/* Primary CTA */}
            <Link 
              href="/join" 
              onClick={closeSlider}
              className="group relative w-full px-5 py-3.5 bg-mm-primary rounded-2xl text-white font-semibold text-sm text-center flex items-center justify-center gap-3 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-mm-primary/30 hover:shadow-xl hover:shadow-mm-primary/40 hover:bg-mm-primary/90"
            >
              <UserPlus className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
              <span className="relative z-10">सदस्यता लिनुहोस्</span>
            </Link>
            
            {/* Secondary CTA */}
            <Link 
              href="/contact" 
              onClick={closeSlider}
              className="group relative w-full px-5 py-3 bg-white border-2 border-gray-200 hover:border-mm-primary/40 rounded-2xl text-gray-700 hover:text-mm-primary font-medium text-sm text-center flex items-center justify-center gap-3 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-sm hover:shadow-lg hover:shadow-mm-primary/15 backdrop-blur-sm"
            >
              <Mail className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
              <span>सम्पर्क गर्नुहोस्</span>
            </Link>
            
            {/* Version Info */}
            <div className="text-center pt-2">
              <p className="text-xs text-gray-400 font-medium">
                Version 2.0 • Made with ❤️
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Professional Animations & Styles */}
      <style jsx global>{`
        @keyframes slideInLeftProfessional {
          from {
            opacity: 0;
            transform: translateX(-30px) translateY(10px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateX(0) translateY(0) scale(1);
          }
        }

        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        /* Professional scrollbar styling */
        .drawer-nav {
          scroll-behavior: smooth;
          scrollbar-width: thin;
          scrollbar-color: #135D3B #f8fafc;
        }
        
        .scroll-indicator {
          transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .drawer-nav::-webkit-scrollbar {
          width: 6px;
        }

        .drawer-nav::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }

        .drawer-nav::-webkit-scrollbar-thumb {
          background: #135D3B;
          border-radius: 3px;
          border: 1px solid #f1f5f9;
          min-height: 20px;
        }

        .drawer-nav::-webkit-scrollbar-thumb:hover {
          background: #0f4c32;
        }
        
        .drawer-nav::-webkit-scrollbar-thumb:active {
          background: #0a3d28;
        }
        
        /* Ensure proper scrolling on mobile */
        @media (max-width: 768px) {
          .drawer-nav {
            -webkit-overflow-scrolling: touch;
          }
        }
        
        /* Premium glass morphism effect */
        .glass-morphism {
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }
        
        /* Smooth hover transitions */
        .drawer-link {
          will-change: transform, opacity;
        }
        
        /* Focus visible styles */
        .drawer-nav a:focus-visible {
          outline: 2px solid #135D3B;
          outline-offset: 2px;
          border-radius: 16px;
        }
      `}</style>
    </>
  );
}
