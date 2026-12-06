import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Globe, Cpu, Bot, Database, Sparkles, Lightbulb, Radio, CheckCircle } from 'lucide-react';
import { ArchitectureStep } from '../../types/portfolio';

interface ArchitectureFlowProps {
  steps?: ArchitectureStep[];
}

export const ArchitectureFlow: React.FC<ArchitectureFlowProps> = ({ steps }) => {
  const [activeStepId, setActiveStepId] = useState<number>(1);

  if (!steps || steps.length === 0) {
    return null;
  }

  const getStepIcon = (iconType: string) => {
    switch (iconType) {
      case 'user':
        return <User className="w-4 h-4 text-indigo-600" />;
      case 'language':
        return <Globe className="w-4 h-4 text-cyan-600" />;
      case 'nlp':
        return <Cpu className="w-4 h-4 text-blue-600" />;
      case 'ai':
        return <Bot className="w-4 h-4 text-purple-600" />;
      case 'database':
        return <Database className="w-4 h-4 text-emerald-600" />;
      case 'sensor':
        return <Radio className="w-4 h-4 text-amber-600" />;
      case 'hardware':
        return <Cpu className="w-4 h-4 text-orange-400" />;
      case 'led':
        return <Lightbulb className="w-4 h-4 text-yellow-400" />;
      case 'response':
      default:
        return <CheckCircle className="w-4 h-4 text-emerald-600" />;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const stepVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const activeStep = steps.find((s) => s.id === activeStepId) || steps[0];

  return (
    <div className="bg-surface border border-border rounded-xl p-6 sm:p-8 overflow-hidden shadow-md shadow-black/10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-border">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Pipeline</span>
          </div>
          <h4 className="text-xl sm:text-2xl font-bold text-primary tracking-tight">
            System Architecture Flow
          </h4>
        </div>
        <p className="text-xs font-mono text-primary-dim max-w-xs">
          Sequential execution flow. Select any node to inspect data transform layers.
        </p>
      </div>

      {/* Sequential Pipeline Flow (Horizontally scrollable on small mobile) */}
      <div className="overflow-x-auto pb-2 -mx-2 px-2">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 min-w-[300px] mb-6"
        >
          {steps.map((step) => {
            const isSelected = activeStepId === step.id;

            return (
              <React.Fragment key={step.id}>
                <motion.button
                  type="button"
                  variants={stepVariants}
                  onClick={() => setActiveStepId(step.id)}
                  className={`relative flex flex-col items-start p-3.5 sm:p-4 rounded-xl border text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isSelected
                      ? 'bg-surface-elevated border-accent shadow-md shadow-accent/10 ring-1 ring-accent'
                      : 'bg-surface-subtle/70 border-border hover:border-border-strong hover:bg-surface-elevated/50'
                  }`}
                >
                  {/* Step badge */}
                  <div className="flex items-center justify-between w-full mb-3">
                    <span className="text-[10px] font-mono font-semibold tracking-widest text-primary-dim uppercase">
                      {step.label}
                    </span>
                    <div className="p-1 rounded-md bg-surface border border-border">
                      {getStepIcon(step.iconType)}
                    </div>
                  </div>

                  <div className="font-semibold text-xs text-primary mb-1 line-clamp-1">
                    {step.title}
                  </div>
                  <div className="text-[10px] font-mono text-primary-muted truncate w-full">
                    {step.tag}
                  </div>

                  {isSelected && (
                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-accent rotate-45 hidden lg:block" />
                  )}
                </motion.button>
              </React.Fragment>
            );
          })}
        </motion.div>
      </div>

      {/* Selected Step Detailed View */}
      <motion.div
        key={activeStep.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="bg-surface-subtle/80 border border-border rounded-xl p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 text-xs font-mono font-semibold bg-accent/20 text-accent-light border border-accent/40 rounded">
              {activeStep.label}
            </span>
            <h5 className="text-base sm:text-lg font-bold text-primary">
              {activeStep.title}
            </h5>
          </div>
          <span className="text-xs font-mono text-primary-dim uppercase">
            Layer: <span className="text-primary">{activeStep.tag}</span>
          </span>
        </div>
        <p className="text-sm text-primary-muted leading-relaxed font-normal">
          {activeStep.description}
        </p>
      </motion.div>
    </div>
  );
};

