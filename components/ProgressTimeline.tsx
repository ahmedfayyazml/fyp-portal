import { CheckCircle2, CircleDot } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGES = [
  { id: "proposal", label: "Proposal" },
  { id: "literature", label: "Literature Review" },
  { id: "methodology", label: "Methodology" },
  { id: "draft", label: "Draft" },
  { id: "revision", label: "Revision" },
  { id: "final", label: "Final" },
];

export function ProgressTimeline({ currentStage }: { currentStage: string }) {
  const currentIndex = STAGES.findIndex((s) => s.id === currentStage);
  
  // If no active task or an unknown stage, default to the first one or logic based on your needs
  const activeIndex = currentIndex >= 0 ? currentIndex : 0;

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-800">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-8">Project Progress</h3>
      
      <div className="relative">
        {/* Connecting Line */}
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-100 dark:bg-slate-800 -translate-y-1/2 z-0 rounded-full"></div>
        
        {/* Active Line */}
        <div 
          className="absolute top-1/2 left-0 h-1 bg-blue-500 -translate-y-1/2 z-0 rounded-full transition-all duration-500"
          style={{ width: `${(activeIndex / (STAGES.length - 1)) * 100}%` }}
        ></div>

        <div className="relative z-10 flex justify-between">
          {STAGES.map((stage, index) => {
            const isCompleted = index < activeIndex;
            const isCurrent = index === activeIndex;
            
            return (
              <div key={stage.id} className="flex flex-col items-center gap-3">
                <div 
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center bg-white dark:bg-slate-900 shadow-sm border-2 transition-colors",
                    isCompleted ? "border-blue-500 text-blue-500" : 
                    isCurrent ? "border-blue-500 text-blue-500 ring-4 ring-blue-500/20" : 
                    "border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600"
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-6 h-6 fill-current text-white" />
                  ) : isCurrent ? (
                    <CircleDot className="w-6 h-6 animate-pulse" />
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>
                <span className={cn(
                  "text-sm font-medium absolute top-14 whitespace-nowrap",
                  (isCurrent || isCompleted) ? "text-slate-900 dark:text-white" : "text-slate-400 dark:text-slate-500"
                )}>
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="h-8"></div> {/* Spacer for absolute text */}
    </div>
  );
}
