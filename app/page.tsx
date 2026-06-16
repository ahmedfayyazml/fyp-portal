import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-100 via-slate-50 to-slate-50 dark:from-blue-900/20 dark:via-slate-950 dark:to-slate-950"></div>
      
      <div className="z-10 text-center max-w-3xl mx-auto space-y-8">
        <div className="inline-flex items-center justify-center p-4 bg-blue-100 dark:bg-blue-900/50 rounded-2xl mb-4 shadow-inner">
          <GraduationCap className="w-16 h-16 text-blue-600 dark:text-blue-400" />
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">
          FYP Supervision <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Portal</span>
        </h1>
        
        <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Streamline your final year project journey. Submit work, track milestones, and collaborate seamlessly with your supervisor.
        </p>
        
        <div className="pt-8">
          <Link 
            href="/login" 
            className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 text-lg font-semibold text-white bg-blue-600 rounded-full overflow-hidden shadow-xl shadow-blue-600/20 transition-all hover:scale-105 hover:bg-blue-700 active:scale-95"
          >
            <span>Get Started</span>
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out"></div>
          </Link>
        </div>
      </div>
    </div>
  );
}
