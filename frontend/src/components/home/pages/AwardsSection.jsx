import React from 'react';
import { motion } from 'framer-motion';
import { MilitaryTech, TrendingUp, Language, Security } from '@mui/icons-material';

const awards = [
  {
    icon: <MilitaryTech fontSize="large" />,
    gradient: 'from-orange-500 to-amber-600',
    border: 'border-orange-200/30 dark:border-orange-700/30',
    title: 'Premier Trading Platform 2024',
    desc: 'Recognized for innovative trading technology and user experience.',
  },
  {
    icon: <TrendingUp fontSize="large" />,
    gradient: 'from-teal-500 to-cyan-600',
    border: 'border-teal-200/30 dark:border-teal-700/30',
    title: 'Innovation Excellence Award',
    desc: 'Pioneering technology in automated trading and portfolio management.',
  },
  {
    icon: <Language fontSize="large" />,
    gradient: 'from-slate-500 to-gray-600',
    border: 'border-slate-200/30 dark:border-slate-700/30',
    title: 'Global Trading Excellence',
    desc: 'Exceptional performance across international markets worldwide.',
  },
  {
    icon: <Security fontSize="large" />,
    gradient: 'from-amber-500 to-orange-600',
    border: 'border-amber-200/30 dark:border-amber-700/30',
    title: 'Trust & Security Excellence',
    desc: 'Highest standards in client protection and regulatory compliance.',
  },
];

const AwardsSection = () => (
  <section className="px-6 py-20 md:px-12 bg-gray-50 dark:bg-gray-900">
    <div className="max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-16 text-center"
      >
        <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-3">
          Recognition
        </p>
        <h2 className="text-4xl font-bold md:text-5xl text-gray-900 dark:text-white">
          Award-Winning <span className="text-gradient">Excellence</span>
        </h2>
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400 max-w-3xl mx-auto">
          Celebrated by industry experts and trusted by traders worldwide.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {awards.map((award, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className="group"
          >
            <div className={`relative p-8 text-center bg-white dark:bg-gray-800 border ${award.border} rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1`}>
              <div className={`w-14 h-14 mx-auto mb-5 rounded-2xl bg-gradient-to-br ${award.gradient} flex items-center justify-center text-white shadow-lg`}>
                {award.icon}
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">{award.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{award.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default AwardsSection;
