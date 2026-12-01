import React from 'react';
import { motion } from 'framer-motion';

const PortfolioSection = () => (
  <section className="px-6 py-20 bg-white md:px-12 dark:bg-gray-950">
    <div className="mx-auto max-w-7xl">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-12 text-center"
      >
        <p className="mb-3 text-sm font-semibold tracking-widest text-blue-600 uppercase dark:text-blue-400">
          Dashboard
        </p>
        <h2 className="text-4xl font-bold text-gray-900 md:text-5xl dark:text-white">
          Your portfolio, <span className="text-gradient">always in view</span>
        </h2>
        <p className="max-w-3xl mx-auto mt-4 text-lg text-gray-500 dark:text-gray-400">
          Track open positions, realized P&L, and trade history across all markets from one unified dashboard.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="relative overflow-hidden border border-gray-200 shadow-xl rounded-2xl dark:border-gray-700"
      >
        <img
          src='/portfolio.png'
          alt="Trading Dashboard"
          className="w-full h-auto rounded-2xl"
        />
      </motion.div>
    </div>
  </section>
);

export default PortfolioSection;
