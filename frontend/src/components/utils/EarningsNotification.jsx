import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import notificationsData from "./notifications";
import { TrendingUpOutlined } from "@mui/icons-material";

const shuffleArray = (array) => [...array].sort(() => Math.random() - 0.5);

const EarningsNotification = () => {
  const [notifications, setNotifications] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setNotifications(shuffleArray(notificationsData));

    const cycle = () => {
      setVisible(true);
      setTimeout(() => setVisible(false), 5500);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % notificationsData.length);
        cycle();
      }, 7000);
    };

    cycle();
  }, []);

  if (!notifications.length) return null;

  const { title, name, location, amount, message } = notifications[currentIndex];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 16 }}
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className="fixed bottom-20 left-3 z-30 w-72"
    >
      <div className="bg-[#0d0d18] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border-b border-emerald-500/15">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold text-emerald-400">Live Activity</span>
        </div>

        {/* Content */}
        <div className="flex items-start gap-3 p-4">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
            <TrendingUpOutlined style={{ fontSize: 17, color: '#10b981' }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white mb-0.5">{title}</p>
            <p className="text-xs text-white/45 leading-relaxed">
              <span className="text-white/70 font-medium">{name}</span>
              {' '}from <span className="text-emerald-400">{location}</span>
              {' '}{message}{' '}
              <span className="font-bold text-emerald-400">{amount}</span>
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-0.5 bg-white/5">
          <motion.div
            className="h-full bg-emerald-500"
            initial={{ width: "0%" }}
            animate={{ width: visible ? "100%" : "0%" }}
            transition={{ duration: 5.5, ease: "linear" }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default EarningsNotification;
