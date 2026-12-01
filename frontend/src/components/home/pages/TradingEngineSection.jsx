import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { WaterDropOutlined, WbSunnyOutlined, Shuffle, InsertChartOutlined } from '@mui/icons-material';

const features = [
  {
    icon: <WaterDropOutlined />,
    color: 'blue',
    title: 'Crypto Trading',
    desc: 'BTC, ETH, SOL, XRP and 10+ more pairs with live Binance prices.',
  },
  {
    icon: <WbSunnyOutlined />,
    color: 'amber',
    title: 'Forex Markets',
    desc: 'EUR/USD, GBP/USD, USD/JPY and all major forex pairs.',
  },
  {
    icon: <Shuffle />,
    color: 'yellow',
    title: 'Gold & Metals',
    desc: 'XAU/USD and XAG/USD with real-time spot prices.',
  },
  {
    icon: <InsertChartOutlined />,
    color: 'cyan',
    title: 'Live Charts',
    desc: 'TradingView charts embedded per pair, 15-min intervals.',
  },
];

const iconBg = {
  blue:   'bg-blue-50   dark:bg-blue-900/20   text-blue-600   dark:text-blue-400',
  amber:  'bg-amber-50  dark:bg-amber-900/20  text-amber-600  dark:text-amber-400',
  yellow: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400',
  cyan:   'bg-cyan-50   dark:bg-cyan-900/20   text-cyan-600   dark:text-cyan-400',
};

const TradingEngineSection = () => (
  <section className="px-6 py-20 md:px-12 bg-gray-50 dark:bg-gray-900">
    <div className="grid gap-12 mx-auto max-w-7xl md:grid-cols-2 items-center">

      {/* Left */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7 }}
      >
        <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-3">
          Platform capabilities
        </p>
        <h2 className="text-4xl font-bold md:text-5xl text-gray-900 dark:text-white">
          Built for <span className="text-gradient">serious traders</span>
        </h2>
        <p className="mt-4 text-gray-500 dark:text-gray-400 leading-relaxed">
          Every tool you need in one place — live charts, multi-asset trading,
          real-time P&L tracking, and a clean interface that gets out of your way.
        </p>
        <div className="flex flex-wrap gap-4 mt-6">
          <Link
            to="/register"
            className="px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-all duration-200 shadow-lg shadow-blue-600/20"
          >
            Start Trading
          </Link>
          <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Markets Open</span>
          </div>
        </div>
      </motion.div>

      {/* Right — feature cards */}
      <div className="grid grid-cols-2 gap-4">
        {features.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${iconBg[item.color]}`}>
              {item.icon}
            </div>
            <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-1">{item.title}</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{item.desc}</p>
          </motion.div>
        ))}
      </div>

    </div>
  </section>
);

export default TradingEngineSection;
