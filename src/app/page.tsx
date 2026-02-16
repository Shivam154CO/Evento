'use client';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import {
  University, ArrowRight, Calendar, Users, Shield, Star, Zap, BarChart3,
  Mail, Sparkles, Heart, Target, Clock, Smartphone,
  AlertCircle, CheckCircle2, TrendingUp, Award, Globe,
  Handshake, Rocket, Building2, Ticket, QrCode
} from 'lucide-react';
import { motion, useTransform, animate, useScroll, useSpring, AnimatePresence, useMotionValue } from 'framer-motion';

// Animated Counter Component
const AnimatedCounter = ({ from, to, suffix = '', duration = 2 }: { from: number; to: number; suffix?: string; duration?: number }) => {
  const [count, setCount] = useState(from);

  useEffect(() => {
    const controls = animate(from, to, {
      duration,
      onUpdate: (value) => setCount(Math.floor(value)),
    });
    return controls.stop;
  }, [from, to, duration]);

  return <span>{count}{suffix}</span>;
};

const EventCommandCenter = () => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-300, 300], [5, -5]), { stiffness: 150, damping: 20 });
  const rotateY = useSpring(useTransform(x, [-300, 300], [-5, 5]), { stiffness: 150, damping: 20 });

  function handleMouse(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct * 600);
    y.set(yPct * 600);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  // Simulations
  const [typedText, setTypedText] = useState("");
  const fullText = "Magnitude 2026";

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setTypedText(fullText.slice(0, i));
      i = (i + 1) % (fullText.length + 10); // Loop with pause
    }, 200);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      onMouseMove={handleMouse}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[600px] flex items-center justify-center perspective-1000"
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative w-[500px] h-[350px]"
      >
        {/* Base Layer - Campus Map/Grid */}
        <div
          className="absolute inset-0 bg-white/40 rounded-xl border border-slate-200 backdrop-blur-md transform translate-z-[-50px] shadow-2xl"
          style={{ transform: "translateZ(-40px) scale(1.1)" }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.05)_1px,transparent_1px)] bg-[size:20px_20px]" />
        </div>

        {/* Middle Layer - Main Event Dashboard */}
        <div className="absolute inset-0 bg-slate-900 rounded-xl border border-blue-500/30 shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="h-12 border-b border-white/10 flex items-center justify-between px-4 bg-slate-800/50">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
            </div>
            <div className="text-xs font-mono text-blue-400">DYPCOE_MAGNITUDE_ADMIN</div>
          </div>

          {/* Dashboard Content */}
          <div className="p-6 flex-1 relative">
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-2xl font-bold text-white min-h-[32px]">
                    {typedText}<span className="animate-blink">|</span>
                  </h3>
                </div>
                <p className="text-slate-400 text-sm">Annual Technical Symposium • Amphitheater</p>
              </div>
              <div className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold border border-blue-500/30">
                EDITING
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Budget Card - Animated Progress */}
              <div className="bg-slate-800/50 p-3 rounded-lg border border-white/5 relative overflow-hidden group">
                <div className="absolute inset-0 bg-white/5 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                <div className="text-xs text-slate-400 mb-1">Allocated Budget</div>
                <div className="text-lg font-mono text-white">₹8,50,000</div>
                <div className="w-full h-1 bg-slate-700 mt-2 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-blue-500"
                    animate={{ width: ["0%", "65%"] }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                  />
                </div>
              </div>

              {/* Team Card - Active Indicators */}
              <div className="bg-slate-800/50 p-3 rounded-lg border border-white/5">
                <div className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Active Team</span>
                  <span className="text-green-400 text-[10px] animate-pulse">● Online</span>
                </div>
                <div className="flex -space-x-2 mt-1">
                  {[1, 2, 3, 4].map(i => (
                    <motion.div
                      key={i}
                      initial={{ y: 0 }}
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 0.5, delay: i * 0.2, repeat: Infinity, repeatDelay: 2 }}
                      className="w-6 h-6 rounded-full bg-gradient-to-br from-slate-600 to-slate-500 border border-slate-800 relative"
                    />
                  ))}
                  <div className="w-6 h-6 rounded-full bg-slate-700 border border-slate-800 flex items-center justify-center text-[10px] text-white">
                    +12
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Creating Event Widget (Cursor Action) */}
        <motion.div
          className="absolute -left-16 -top-12 bg-white rounded-lg shadow-xl p-3 w-48 border border-slate-200"
          style={{ transform: "translateZ(80px)" }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="text-xs font-bold text-slate-600">Create Event</span>
          </div>
          <div className="space-y-2">
            <div className="h-2 bg-slate-100 rounded w-3/4 relative overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-blue-400 w-1"
                animate={{ left: ["0%", "100%"] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            </div>
            <div className="h-2 bg-slate-100 rounded w-1/2" />
          </div>
          {/* Animated Cursor */}
          <motion.div
            className="absolute bottom-2 right-4 w-3 h-3 border-l-2 border-t-2 border-black rotate-[-15deg]"
            animate={{ x: [0, 10, 0], y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </motion.div>

        {/* Top Layer - Floating Widgets */}
        <motion.div
          className="absolute -right-12 top-20 bg-white rounded-lg shadow-xl p-4 w-48 border-l-4 border-green-500"
          style={{ transform: "translateZ(60px)" }}
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="text-xs text-gray-500 font-bold uppercase mb-1">Registrations</div>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-gray-900">2,845</span>
            <motion.span
              className="text-xs text-green-600 mb-1 font-bold"
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              +1 Just now
            </motion.span>
          </div>
          <div className="w-full h-1 bg-green-100 mt-2 rounded-full overflow-hidden">
            <motion.div className="h-full bg-green-500" animate={{ width: ["40%", "45%", "60%", "50%"] }} transition={{ duration: 10, repeat: Infinity }} />
          </div>
        </motion.div>

        {/* Chat Bubble Widget */}
        <motion.div
          className="absolute -left-8 bottom-10 bg-blue-600 rounded-lg rounded-bl-none shadow-xl p-3 w-44 text-white"
          style={{ transform: "translateZ(70px)" }}
          animate={{ x: [0, 5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="w-4 h-4 rounded-full bg-white/20" />
            <span className="text-[10px] font-bold opacity-75">Event Lead</span>
          </div>
          <p className="text-xs font-medium">"Venue approval for Magnitude just came in! 🚀"</p>
        </motion.div>

      </motion.div>
    </motion.div>
  );
};

// Custom hook for fade-in animation on scroll
const useFadeInOnScroll = (threshold = 0.1) => {
  const [isVisible, setIsVisible] = useState(false);
  const [ref, setRef] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!ref) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold }
    );

    observer.observe(ref);
    return () => observer.disconnect();
  }, [ref, threshold]);

  return [setRef, isVisible] as const;
};

// Timeline Item Component
const TimelineItem = ({
  index,
  title,
  description,
  icon: Icon
}: {
  index: number;
  title: string;
  description: string;
  icon: any;
}) => {
  const isLeft = index % 2 === 0;

  return (
    <motion.div
      className={`flex items-center justify-between w-full mb-8 ${isLeft ? 'flex-row' : 'flex-row-reverse'}`}
      initial={{ opacity: 0, x: isLeft ? -50 : 50 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
      viewport={{ once: true }}
    >
      <div className={`w-5/12 ${isLeft ? 'text-right pr-8' : 'text-left pl-8'}`}>
        <motion.div
          className="bg-white p-6 rounded-xl shadow-lg hover:shadow-2xl transition-shadow duration-300"
          whileHover={{ scale: 1.02 }}
        >
          <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
          <p className="text-gray-600">{description}</p>
        </motion.div>
      </div>
      <div className="w-2/12 flex justify-center">
        <motion.div
          className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          transition={{ duration: 0.4, delay: index * 0.15 + 0.3 }}
          viewport={{ once: true }}
        >
          <Icon className="w-6 h-6" />
        </motion.div>
      </div>
      <div className="w-5/12" />
    </motion.div>
  );
};

// Mouse Parallax Component
const MouseParallax = ({ children, className }: { children: React.ReactNode, className?: string }) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      setMousePosition({
        x: event.clientX / window.innerWidth,
        y: event.clientY / window.innerHeight,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div
      className={className}
      style={{
        // @ts-ignore
        '--mouse-x': mousePosition.x,
        '--mouse-y': mousePosition.y,
      }}
    >
      {children}
    </div>
  );
};

// Floating Badge Component
const FloatingBadge = ({ icon: Icon, color, top, left, right, bottom, delay, rotate = 0 }: any) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.5 + delay * 0.2, duration: 1, type: "spring" }}
      className={`absolute hidden lg:flex items-center gap-3 bg-white/80 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-white/50 z-20`}
      style={{
        top, left, right, bottom,
        transform: `rotate(${rotate}deg)`,
      }}
      whileHover={{ scale: 1.1, rotate: rotate + 5, zIndex: 50 }}
    >
      <div className={`p-2 rounded-xl ${color} text-white shadow-lg`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="h-2 w-16 bg-slate-200/50 rounded-full" />
    </motion.div>
  );
};

export default function Home() {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Section refs for scroll-triggered animations
  const [problemRef, problemVisible] = useFadeInOnScroll(0.2);
  const [discoveryRef, discoveryVisible] = useFadeInOnScroll(0.2);
  const [journeyRef, journeyVisible] = useFadeInOnScroll(0.1);
  const [successRef, successVisible] = useFadeInOnScroll(0.2);
  const [featuresRef, featuresVisible] = useFadeInOnScroll(0.2);
  const [impactRef, impactVisible] = useFadeInOnScroll(0.2);
  const [futureRef, futureVisible] = useFadeInOnScroll(0.2);
  const [ctaRef, ctaVisible] = useFadeInOnScroll(0.3);

  // Parallax scroll effect
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  const y1 = useTransform(smoothProgress, [0, 1], [0, -200]);
  const y2 = useTransform(smoothProgress, [0, 1], [0, -100]);
  const y3 = useTransform(smoothProgress, [0, 1], [0, -50]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  // Storytelling navigation sections
  const storySections = [
    { id: 'problem', label: 'The Challenge' },
    { id: 'discovery', label: 'Our Solution' },
    { id: 'journey', label: 'How It Works' },
    { id: 'success', label: 'Success Stories' },
    { id: 'features', label: 'Features' },
    { id: 'impact', label: 'Impact' },
    { id: 'future', label: 'Future Vision' },
    { id: 'cta', label: 'Get Started' },
  ];

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Sticky Header */}
      {/* Polished Floating Navbar */}
      <motion.header
        className={`fixed top-4 left-0 right-0 z-50 transition-all duration-300 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8`}
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <div className={`rounded-full border border-white/20 shadow-xl backdrop-blur-xl transition-all duration-300 ${isScrolled ? 'bg-white/80 py-3' : 'bg-white/50 py-4'}`}>
          <div className="px-6 flex items-center justify-between">
            {/* Logo Section */}
            <motion.div
              className="flex items-center gap-3 cursor-pointer group"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push('/')}
            >
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-all duration-300">
                <University className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-lg font-bold text-slate-900 leading-none tracking-tight">Evento</h1>
                <p className="text-[10px] font-semibold text-blue-600 uppercase tracking-widest mt-0.5">Campus Events</p>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1 bg-slate-100/50 p-1.5 rounded-full border border-slate-200/50">
              {['Features', 'Journey', 'Impact', 'Vision'].map((item) => (
                <button
                  key={item}
                  onClick={() => scrollToSection(item.toLowerCase())}
                  className="px-5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-full hover:bg-white hover:shadow-sm transition-all duration-200"
                >
                  {item}
                </button>
              ))}
            </nav>

            {/* Action Buttons */}
            <div className="hidden lg:flex items-center gap-4">
              <button
                onClick={() => router.push('/club/login')}
                className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
              >
                Sign In
              </button>
              <motion.button
                onClick={() => router.push('/club/register')}
                className="group relative px-6 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-full overflow-hidden shadow-lg shadow-slate-900/20 hover:shadow-slate-900/40 hover:-translate-y-0.5 transition-all duration-300"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <span className="relative flex items-center gap-2">
                  Get Started <ArrowRight className="w-4 h-4" />
                </span>
              </motion.button>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <div className="space-y-1.5">
                <span className={`block w-6 h-0.5 bg-current transition-transform duration-300 ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
                <span className={`block w-6 h-0.5 bg-current transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-0' : ''}`} />
                <span className={`block w-6 h-0.5 bg-current transition-transform duration-300 ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
              </div>
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-white/95 backdrop-blur-3xl lg:hidden flex flex-col justify-center items-center"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="absolute top-6 right-6">
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
              >
                <div className="w-6 h-6 flex flex-col justify-center items-center relative">
                  <span className="absolute w-4 h-0.5 bg-current rotate-45" />
                  <span className="absolute w-4 h-0.5 bg-current -rotate-45" />
                </div>
              </button>
            </div>

            <nav className="flex flex-col items-center gap-6 w-full max-w-xs px-4">
              {storySections.map((section, idx) => (
                <motion.button
                  key={section.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + idx * 0.05 }}
                  onClick={() => {
                    scrollToSection(section.id);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center text-2xl font-semibold text-slate-800 hover:text-blue-600 transition-colors py-2"
                >
                  {section.label}
                </motion.button>
              ))}
              <div className="w-12 h-1 bg-slate-100 rounded-full my-4" />
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                onClick={() => {
                  router.push('/club/login');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-center text-lg font-medium text-slate-500 hover:text-indigo-600 transition-colors"
              >
                Sign In
              </motion.button>
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                onClick={() => {
                  router.push('/club/register');
                  setMobileMenuOpen(false);
                }}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-900/20 active:scale-95 transition-all"
              >
                Get Started
              </motion.button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>



      {/* ═══════════════════════════════════════════════════════════
          HERO SECTION: WOW Feature - Interactive Card
      ═══════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen pt-32 pb-20 overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50 flex items-center">
        {/* Dynamic Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 brightness-100" />
          <motion.div
            className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-100/50 rounded-full blur-[100px]"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 10, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-100/50 rounded-full blur-[100px]"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left: Text Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1 }}
              className="text-left"
            >
              <div className="inline-flex items-center gap-2 bg-white border border-slate-200 shadow-sm px-4 py-2 rounded-full text-blue-600 text-sm font-medium mb-8">
                <Rocket className="w-4 h-4" />
                <span>Orchestrating Excellence at DYPCOE</span>
              </div>

              <h1 className="text-5xl lg:text-7xl font-bold text-slate-900 mb-6 leading-tight">
                Manage Campus <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                  Events Like a Pro
                </span>
              </h1>

              <p className="text-xl text-slate-600 mb-10 max-w-xl leading-relaxed">
                From <strong>Magnitude</strong> to Departmental Seminars, streamline every aspect of event management. Venue booking, budget tracking, and registrations - all in one command center.
              </p>

              <div className="flex flex-wrap gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => scrollToSection('problem')}
                  className="px-8 py-4 bg-slate-900 text-white rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all"
                >
                  Explore Campus
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push('/club/register')}
                  className="px-8 py-4 bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-bold text-lg hover:border-slate-300 hover:bg-slate-50 transition-colors"
                >
                  Join Now
                </motion.button>
              </div>
            </motion.div>

            {/* Right: Interactive 3D Card */}
            <div className="relative z-10 hidden lg:block">
              <EventCommandCenter />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          SECTION 1: PROBLEM STATEMENT - The Challenge
      ═══════════════════════════════════════════════════════════ */}
      <section
        id="problem"
        ref={problemRef}
        className="relative pt-32 pb-24 overflow-hidden"
      >
        <MouseParallax className="absolute inset-0 pointer-events-none">
          {/* Animated Background Elements */}
          <motion.div
            className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-blue-100/40 to-purple-100/40 rounded-full blur-3xl opacity-50"
            // @ts-ignore
            style={{ x: "calc(var(--mouse-x) * -50px)", y: "calc(var(--mouse-y) * -50px)" }}
          />
          <motion.div
            className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-rose-100/40 to-orange-100/40 rounded-full blur-3xl opacity-50"
            // @ts-ignore
            style={{ x: "calc(var(--mouse-x) * 30px)", y: "calc(var(--mouse-y) * 30px)" }}
          />

          {/* Floating Badges */}
          <FloatingBadge icon={Calendar} color="bg-blue-500" top="15%" left="10%" delay={0} rotate={-10} />
          <FloatingBadge icon={Users} color="bg-purple-500" top="25%" right="10%" delay={1} rotate={10} />
          <FloatingBadge icon={Ticket} color="bg-rose-500" bottom="20%" left="15%" delay={2} rotate={5} />
          <FloatingBadge icon={Zap} color="bg-amber-500" bottom="30%" right="15%" delay={3} rotate={-5} />
        </MouseParallax>
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-20 w-96 h-96 bg-red-500 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-80 h-80 bg-orange-500 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={problemVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 bg-red-100 text-red-700 px-4 py-2 rounded-full text-sm font-medium mb-4"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={problemVisible ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: 0.2 }}
            >
              <AlertCircle className="w-4 h-4" />
              The Challenge We Face
            </motion.div>
            <h2 className="text-5xl lg:text-6xl font-extrabold text-gray-900 mb-6">
              Campus Events Are{' '}
              <span className="text-red-600">Broken</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Organizing and managing campus events has never been more challenging.
              Clubs struggle with coordination, students miss out on opportunities,
              and communities remain disconnected.
            </p>

            {/* Social Proof / Trusted By */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={problemVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <div className="flex -space-x-4">
                {[
                  "https://i.pravatar.cc/100?img=1",
                  "https://i.pravatar.cc/100?img=5",
                  "https://i.pravatar.cc/100?img=8",
                  "https://i.pravatar.cc/100?img=12",
                  "https://i.pravatar.cc/100?img=3"
                ].map((img, i) => (
                  <div key={i} className="relative w-10 h-10 rounded-full border-2 border-white overflow-hidden shadow-sm">
                    <img src={img} alt={`User ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 border-2 border-white text-xs font-bold text-blue-600">
                  +2k
                </div>
              </div>
              <div className="text-sm text-gray-600 font-medium">
                Trusted by <span className="text-blue-600 font-bold">2,500+</span> students & clubs
              </div>
            </motion.div>
          </motion.div>

          {/* Problem Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Ticket,
                title: "Chaos",
                stat: "73%"
              },
              {
                icon: Users,
                title: "Missed Info",
                stat: "65%"
              },
              {
                icon: BarChart3,
                title: "No Data",
                stat: "82%"
              },
              {
                icon: Clock,
                title: "Wasted Time",
                stat: "12hrs"
              },
              {
                icon: Shield,
                title: "Security",
                stat: "Risk"
              },
              {
                icon: Heart,
                title: "Disconnected",
                stat: "45%"
              }
            ].map((problem, index) => (
              <motion.div
                key={index}
                className="relative bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl transition-all duration-500 group"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <div className="p-6 flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <problem.icon className="w-8 h-8 text-slate-400 group-hover:text-blue-600 transition-colors" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-1">{problem.title}</h3>
                  <div className="text-3xl font-black text-slate-200 group-hover:text-slate-900 transition-colors">
                    {problem.stat}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Problem Statement Conclusion */}
          <motion.div
            className="mt-16 text-center"
            initial={{ opacity: 0 }}
            animate={problemVisible ? { opacity: 1 } : {}}
            transition={{ delay: 0.8 }}
          >
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              <span className="font-semibold text-red-600">The result?</span> A fragmented campus community
              where opportunities are missed and potential remains untapped.
            </p>
          </motion.div>
        </div>
      </section >

      {/* ═══════════════════════════════════════════════════════════
          SECTION 2: DISCOVERY - Our Solution
      ═══════════════════════════════════════════════════════════ */}
      <section
        id="discovery"
        ref={discoveryRef}
        className="relative py-24 overflow-hidden bg-gradient-to-br from-blue-50 via-white to-green-50"
      >
        <motion.div
          className="absolute inset-0"
          style={{ y: y2 }}
        >
          <div className="absolute top-40 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-40 right-10 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
        </motion.div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={discoveryVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-4"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={discoveryVisible ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: 0.2 }}
            >
              <CheckCircle2 className="w-4 h-4" />
              The Solution We Discovered
            </motion.div>
            <h2 className="text-5xl lg:text-6xl font-extrabold text-gray-900 mb-6">
              Experience <span className="text-blue-600">D.Y. Patil College</span> Like Never Before
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From the Shantai Auditorium to the Amphitheater, Evento brings every corner of our campus to life.
              Connect with clubs, join departments, and celebrate the spirit of DYPCOE.
            </p>
          </motion.div>

          {/* Platform Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Feature Highlights */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={discoveryVisible ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <div className="space-y-6">
                {[
                  {
                    title: "Smart Event Management",
                    description: "Create, manage, and promote events in minutes, not hours.",
                    icon: Calendar
                  },
                  {
                    title: "Seamless Registration",
                    description: "One-click registration with instant confirmations and reminders.",
                    icon: Ticket
                  },
                  {
                    title: "Real-time Analytics",
                    description: "Track attendance, engagement, and growth with powerful insights.",
                    icon: TrendingUp
                  },
                  {
                    title: "Community Building",
                    description: "Connect clubs and students through personalized recommendations.",
                    icon: Handshake
                  }
                ].map((feature, index) => (
                  <motion.div
                    key={index}
                    className="flex items-start gap-4 p-4 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow"
                    initial={{ opacity: 0, x: -20 }}
                    animate={discoveryVisible ? { opacity: 1, x: 0 } : {}}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    whileHover={{ x: 10 }}
                  >
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <feature.icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{feature.title}</h3>
                      <p className="text-gray-600 text-sm">{feature.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right: Visual Showcase - Campus Life Animation */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={discoveryVisible ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="relative"
            >
              <div className="relative w-full aspect-square max-w-lg mx-auto bg-white rounded-full shadow-2xl overflow-hidden border-8 border-white">
                {/* Campus Background */}
                <div className="absolute inset-0 bg-gradient-to-b from-blue-200 to-green-100" />

                {/* Clouds */}
                <motion.div
                  className="absolute top-10 left-10 w-20 h-8 bg-white rounded-full opacity-80"
                  animate={{ x: [0, 100, 0] }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                />
                <motion.div
                  className="absolute top-20 right-20 w-16 h-6 bg-white rounded-full opacity-60"
                  animate={{ x: [0, -50, 0] }}
                  transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                />

                {/* Shantai Auditorium Representation */}
                <div className="absolute bottom-20 left-10 w-40 h-32 bg-gray-100 rounded-t-lg shadow-lg flex flex-col items-center justify-end p-2 border border-gray-200">
                  <div className="w-full h-full flex flex-col justify-center items-center">
                    <div className="w-3/4 h-2 bg-blue-500 mb-2 rounded-full" />
                    <div className="w-1/2 h-1 bg-gray-300 rounded-full" />
                    <span className="text-[10px] font-bold text-gray-500 mt-2 uppercase tracking-tighter">Auditorium</span>
                  </div>
                  <div className="w-full h-8 bg-gray-300" />
                </div>

                {/* Amphitheater Representation */}
                <div className="absolute bottom-10 right-10 w-48 h-24 bg-orange-100 rounded-t-full shadow-md border-t-4 border-orange-300 flex items-end justify-center">
                  <div className="mb-2 text-xs font-bold text-orange-600">Amphitheater</div>
                </div>

                {/* Connecting Path */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <motion.path
                    d="M 120 350 Q 250 200 400 380"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="4"
                    strokeDasharray="10 5"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />
                </svg>

                {/* Student/Event Dots */}
                <motion.div
                  className="absolute top-1/2 left-1/2 w-4 h-4 bg-red-500 rounded-full shadow-lg z-10 border-2 border-white"
                  animate={{
                    offsetDistance: "0%",
                    offsetPath: "path('M 120 350 Q 250 200 400 380')"
                  }}
                  // @ts-ignore
                  style={{ offsetPath: "path('M 120 350 Q 250 200 400 380')" }}
                // Framer motion doesn't support offset-path animation directly in all versions, using standard CSS animation below if needed
                />
                {/* Fallback animation for dots using simple coordinates if offset-path fails or for simplicity */}
                <motion.div
                  className="absolute w-6 h-6 bg-red-500 rounded-full shadow-lg border-2 border-white z-10"
                  animate={{ x: [80, 200, 350], y: [320, 250, 350], scale: [1, 1.2, 1] }}
                  transition={{ duration: 4, repeat: Infinity, times: [0, 0.5, 1] }}
                />

                <motion.div
                  className="absolute w-6 h-6 bg-blue-500 rounded-full shadow-lg border-2 border-white z-10"
                  animate={{ x: [350, 200, 80], y: [350, 250, 320], scale: [1, 1.2, 1] }}
                  transition={{ duration: 5, repeat: Infinity, times: [0, 0.5, 1], delay: 1 }}
                />

                {/* Event Popups */}
                <motion.div
                  className="absolute top-32 left-32 bg-white px-3 py-1 rounded-full shadow-lg text-xs font-bold text-blue-600"
                  animate={{ y: [0, -10, 0], opacity: [0, 1, 0] }}
                  transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                >
                  🎉 Tech Fest
                </motion.div>

                <motion.div
                  className="absolute bottom-40 right-40 bg-white px-3 py-1 rounded-full shadow-lg text-xs font-bold text-orange-600"
                  animate={{ y: [0, -10, 0], opacity: [0, 1, 0] }}
                  transition={{ duration: 3, repeat: Infinity, delay: 2 }}
                >
                  🎭 Cultural Night
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section >

      {/* ═══════════════════════════════════════════════════════════
          SECTION 3: USER JOURNEY - Interactive Timeline
      ═══════════════════════════════════════════════════════════ */}
      <section
        id="journey"
        ref={journeyRef}
        className="relative py-24 bg-gray-50"
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-300 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={journeyVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-4"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={journeyVisible ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: 0.2 }}
            >
              <Rocket className="w-4 h-4" />
              Your Journey With Evento
            </motion.div>
            <h2 className="text-5xl lg:text-6xl font-extrabold text-gray-900 mb-6">
              From Signup to{' '}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Success
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              A seamless journey from the moment you join to creating unforgettable campus experiences.
            </p>
          </motion.div>

          {/* Timeline */}
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-blue-500 via-purple-500 to-pink-500 rounded-full">
              <motion.div
                className="absolute top-0 left-0 w-full h-2 bg-white rounded-full"
                animate={{ y: [0, 600, 600, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>

            {/* Timeline Items */}
            {[
              {
                title: "Create Profile",
                description: "Set up your club in minutes.",
                icon: Building2,
              },
              {
                title: "Post Event",
                description: "Launch events instantly.",
                icon: Calendar,
              },
              {
                title: "Instant Register",
                description: "One-click student signup.",
                icon: Ticket,
              },
              {
                title: "Live Check-in",
                description: "QR code attendance tracking.",
                icon: QrCode,
              },
              {
                title: "Get Insights",
                description: "Real-time event analytics.",
                icon: BarChart3,
              },
              {
                title: "Grow Community",
                description: "Build lasting connections.",
                icon: Heart,
              }
            ].map((item, index) => (
              <TimelineItem
                key={index}
                index={index}
                title={item.title}
                description={item.description}
                icon={item.icon}
              />
            ))}
          </div>
        </div>
      </section >

      {/* ═══════════════════════════════════════════════════════════
          SECTION 4: SUCCESS STORIES - Testimonials & Stats
      ═══════════════════════════════════════════════════════════ */}
      <section
        id="success"
        ref={successRef}
        className="relative py-24 bg-white"
      >
        <motion.div
          className="absolute inset-0"
          style={{ y: y3 }}
        >
          <div className="absolute top-20 right-20 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl" />
        </motion.div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={successVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-medium mb-4"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={successVisible ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: 0.2 }}
            >
              <Award className="w-4 h-4" />
              Success Stories
            </motion.div>
            <h2 className="text-5xl lg:text-6xl font-extrabold text-gray-900 mb-6">
              Real Results,{' '}
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Real Impact
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See how clubs and students across campus have transformed their event experiences.
            </p>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
            {[
              { value: 500, suffix: "+", label: "Events Hosted", icon: Calendar },
              { value: 10000, suffix: "+", label: "Students Engaged", icon: Users },
              { value: 50, suffix: "+", label: "Active Clubs", icon: Building2 },
              { value: 98, suffix: "%", label: "Satisfaction Rate", icon: Heart }
            ].map((stat, index) => (
              <motion.div
                key={index}
                className="text-center p-8 bg-gradient-to-br from-gray-50 to-white rounded-2xl shadow-lg"
                initial={{ opacity: 0, y: 30 }}
                animate={successVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.3 + index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <stat.icon className="w-8 h-8 text-blue-600 mx-auto mb-4" />
                <div className="text-4xl lg:text-5xl font-bold text-gray-900 mb-2">
                  <AnimatedCounter from={0} to={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Testimonials */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                name: "Sarah Johnson",
                role: "Tech Club President",
                image: "https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
                quote: "Evento transformed how we run events. Registration that used to take days now happens in seconds. Our attendance increased by 150%!",
                gradient: "from-blue-600 to-indigo-600"
              },
              {
                name: "Mike Chen",
                role: "Cultural Club Secretary",
                image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
                quote: "The analytics dashboard gives us incredible insights. We finally know what our members want and can plan accordingly. Game changer!",
                gradient: "from-purple-600 to-pink-600"
              },
              {
                name: "Emily Davis",
                role: "Sports Club Coordinator",
                image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
                quote: "Managing multiple events across different venues was always a nightmare. With Evento, it's actually enjoyable. Our team loves it!",
                gradient: "from-green-600 to-teal-600"
              },
              {
                name: "Rahul Sharma",
                role: "Photography Club Lead",
                image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
                quote: "The QR code attendance feature saved us hours of manual checking. Now we focus on capturing moments, not managing lists.",
                gradient: "from-orange-600 to-red-600"
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg transition-shadow"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="flex items-center mb-6">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-14 h-14 rounded-full mr-4 border-2 border-slate-100 object-cover"
                  />
                  <div>
                    <h4 className="font-bold text-slate-900">{testimonial.name}</h4>
                    <p className={`text-sm font-medium bg-gradient-to-r ${testimonial.gradient} bg-clip-text text-transparent`}>
                      {testimonial.role}
                    </p>
                  </div>
                </div>
                <p className="text-slate-600 italic mb-4">"{testimonial.quote}"</p>
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section >

      {/* ═══════════════════════════════════════════════════════════
          SECTION 5: ADVANCED FEATURES - Morphing Cards
      ═══════════════════════════════════════════════════════════ */}
      <section
        id="features"
        ref={featuresRef}
        className="relative py-24 bg-gradient-to-br from-gray-50 via-white to-blue-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={featuresVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-4"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={featuresVisible ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: 0.2 }}
            >
              <Sparkles className="w-4 h-4" />
              Advanced Features
            </motion.div>
            <h2 className="text-5xl lg:text-6xl font-extrabold text-gray-900 mb-6">
              Power Beyond{' '}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Imagination
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Cutting-edge features designed to make event management effortless and enjoyable.
            </p>
          </motion.div>

          {/* Morphing Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Sparkles,
                title: "AI-Powered Insights",
                description: "Smart recommendations and predictive analytics help you plan better events.",
                gradient: "from-yellow-400 to-orange-500"
              },
              {
                icon: Target,
                title: "Precision Targeting",
                description: "Reach the right students with demographic-based event recommendations.",
                gradient: "from-green-400 to-blue-500"
              },
              {
                icon: QrCode,
                title: "Instant Check-ins",
                description: "QR code scanning for lightning-fast attendance tracking.",
                gradient: "from-purple-400 to-pink-500"
              },
              {
                icon: Globe,
                title: "Multi-Platform",
                description: "Seamless experience across web, mobile, and tablet devices.",
                gradient: "from-cyan-400 to-blue-500"
              },
              {
                icon: Zap,
                title: "Real-Time Updates",
                description: "Instant notifications keep everyone informed at all times.",
                gradient: "from-yellow-400 to-red-500"
              },
              {
                icon: Shield,
                title: "Enterprise Security",
                description: "Bank-grade security protects your data and your community.",
                gradient: "from-blue-400 to-indigo-500"
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                className="relative cursor-pointer group"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <motion.div
                  className="relative p-8 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden group-hover:shadow-xl transition-all"
                  whileHover={{ y: -5 }}
                >
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${feature.gradient} opacity-10 rounded-bl-[100px] transition-opacity group-hover:opacity-20`} />

                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 bg-gradient-to-br ${feature.gradient} bg-opacity-10`}>
                    {/* We need to apply text color dynamically or just white icon on colored bg? Let's do colored bg with white icon for pop */}
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br ${feature.gradient}`}>
                      <feature.icon className="w-7 h-7 text-white" />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{feature.description}</p>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section >

      {/* ═══════════════════════════════════════════════════════════
          SECTION 6: COMMUNITY IMPACT - Benefits & Gallery
      ═══════════════════════════════════════════════════════════ */}
      <section
        id="impact"
        ref={impactRef}
        className="relative py-24 bg-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={impactVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-4"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={impactVisible ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: 0.2 }}
            >
              <Heart className="w-4 h-4" />
              Community Impact
            </motion.div>
            <h2 className="text-5xl lg:text-6xl font-extrabold text-gray-900 mb-6">
              Transforming Campus{' '}
              <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                Communities
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See the real impact Evento has on campus life and student engagement.
            </p>
          </motion.div>

          {/* Benefits Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            {[
              { icon: Zap, title: "Lightning Fast", description: "Create events in minutes", color: "text-yellow-500" },
              { icon: BarChart3, title: "Data-Driven", description: "Make informed decisions", color: "text-green-500" },
              { icon: Heart, title: "Community First", description: "Built for students", color: "text-red-500" },
              { icon: Smartphone, title: "Mobile Ready", description: "Access anywhere", color: "text-blue-500" }
            ].map((benefit, index) => (
              <motion.div
                key={index}
                className="text-center p-6 bg-gray-50 rounded-xl"
                initial={{ opacity: 0, y: 20 }}
                animate={impactVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.3 + index * 0.1 }}
                whileHover={{ scale: 1.05 }}
              >
                <benefit.icon className={`w-12 h-12 ${benefit.color} mx-auto mb-4`} />
                <h3 className="text-xl font-bold text-gray-900 mb-2">{benefit.title}</h3>
                <p className="text-gray-600">{benefit.description}</p>
              </motion.div>
            ))}
          </div>

          {/* Gallery Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Calendar, color: "from-blue-100 to-blue-200", title: "Event Dashboard" },
              { icon: Users, color: "from-green-100 to-green-200", title: " registrations" },
              { icon: BarChart3, color: "from-purple-100 to-purple-200", title: "Analytics" }
            ].map((item, index) => (
              <motion.div
                key={index}
                className={`relative h-64 bg-gradient-to-br ${item.color} rounded-xl overflow-hidden`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={impactVisible ? { opacity: 1, scale: 1 } : {}}
                transition={{ delay: 0.5 + index * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <item.icon className="w-16 h-16 mx-auto mb-4 text-gray-700" />
                    <p className="text-gray-800 font-semibold">{item.title}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section >

      {/* ═══════════════════════════════════════════════════════════
          SECTION 7: FUTURE VISION - Advanced Effects
      ═══════════════════════════════════════════════════════════ */}
      <section
        id="future"
        ref={futureRef}
        className="relative py-32 overflow-hidden bg-gradient-to-b from-slate-50 to-white"
      >
        {/* Dynamic Background */}
        <motion.div
          className="absolute inset-0 opacity-30"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-100/50 via-purple-100/50 to-pink-100/50" />
          {/* Using deterministic values based on index to avoid hydration mismatch */}
          {
            [...Array(30)].map((_, i) => {
              // Deterministic pseudo-random values based on index
              const left = ((i * 7 + 13) % 100);
              const top = ((i * 11 + 7) % 100);
              const duration = 2 + ((i * 3) % 4);
              const delay = (i * 2) % 5;
              return (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-white rounded-full"
                  style={{
                    left: `${left}%`,
                    top: `${top}%`,
                  }}
                  animate={{
                    scale: [0, 1, 0],
                    opacity: [0, 0.8, 0],
                  }}
                  transition={{
                    duration: duration,
                    repeat: Infinity,
                    delay: delay,
                  }}
                />
              );
            })
          }
        </motion.div >

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
          >
            <motion.h2
              className="text-5xl lg:text-6xl font-extrabold text-slate-900 mb-6"
            >
              Experience the Future
            </motion.h2>
            <motion.p
              className="text-xl text-slate-500 max-w-3xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              viewport={{ once: true }}
            >
              Join thousands of clubs already transforming their campus events
            </motion.p>
          </motion.div>

          {/* Future Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Sparkles, title: "AI Insights", color: "from-blue-50 to-white" },
              { icon: Target, title: "Precision", color: "from-purple-50 to-white" },
              { icon: Clock, title: "Real-Time", color: "from-pink-50 to-white" }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, rotateY: -90 }}
                whileInView={{ opacity: 1, rotateY: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
                style={{ perspective: 1000 }}
              >
                <div className={`p-8 bg-gradient-to-br ${item.color} rounded-2xl shadow-lg border border-slate-100`}>
                  <item.icon className="w-16 h-16 text-slate-800 mx-auto mb-6" />
                  <h3 className="text-2xl font-bold text-slate-900 text-center">{item.title}</h3>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section >

      {/* ═══════════════════════════════════════════════════════════
          SECTION 8: STRONG CTA
      ═══════════════════════════════════════════════════════════ */}
      <section
        id="cta"
        ref={ctaRef}
        className="py-24 bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={ctaVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Ready to Transform Your Campus Events?
            </h2>
            <p className="text-xl mb-8 text-blue-100">
              Join thousands of clubs and students already using Evento
            </p>
            <motion.button
              onClick={() => router.push('/club')}
              className="inline-flex items-center px-10 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors duration-200 shadow-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Get Started Today
              <ArrowRight className="ml-2 w-5 h-5" />
            </motion.button>
          </motion.div>
        </div>
      </section >

      {/* Newsletter Section */}
      <section className="py-20 bg-gray-50" >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Mail className="w-16 h-16 mx-auto mb-6 text-blue-600" />
            <h2 className="text-3xl font-bold mb-4 text-gray-900">Stay Updated</h2>
            <p className="text-gray-600 mb-8">
              Get the latest updates on new features and campus event trends
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <motion.button
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Subscribe
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section >

      {/* Footer */}
      <footer className="bg-slate-50 text-slate-600 py-12 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <University className="w-8 h-8 text-blue-600" />
                <h3 className="text-xl font-bold text-slate-900">D.Y. Patil College</h3>
              </div>
              <p className="text-slate-500">Empowering the next generation of engineers and innovators.</p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4 text-slate-900">Platform</h4>
              <ul className="space-y-2 text-slate-500">
                <li><a href="#" className="hover:text-blue-600 transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4 text-slate-900">Company</h4>
              <ul className="space-y-2 text-slate-500">
                <li><a href="#" className="hover:text-blue-600 transition-colors">About</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4 text-slate-900">Contact</h4>
              <p className="text-slate-500">Email: info@dypcoe.edu</p>
              <p className="text-slate-500">Phone: +91 123 456 7890</p>
            </div>
          </div>
          <div className="border-t border-slate-200 mt-8 pt-8 text-center text-slate-400">
            <p>&copy; 2023 D.Y. Patil College of Engineering. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div >
  );
}
