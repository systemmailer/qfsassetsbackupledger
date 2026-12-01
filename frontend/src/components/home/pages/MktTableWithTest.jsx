import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { reviews } from '../../../data/reviews';

const StarRating = ({ rating }) => (
  <div className="flex items-center gap-0.5">
    {[...Array(5)].map((_, i) => (
      <Star key={i} style={{ fontSize: 14 }} className={i < rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'} />
    ))}
  </div>
);

const TestimonialCard = ({ review }) => (
  <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 flex flex-col gap-4 h-full">
    <div className="flex items-center justify-between">
      <StarRating rating={review.rating} />
      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full">
        {review.profit}
      </span>
    </div>
    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed flex-1">
      "{review.review}"
    </p>
    <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
      <img src={review.avatar} alt={review.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
      <div>
        <p className="text-sm font-semibold text-gray-900 dark:text-white">{review.name}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{review.role} · {review.location}</p>
      </div>
    </div>
  </div>
);

const MktTableWithTest = () => {
  const [page, setPage] = useState(0);
  const perPage = 3;
  const pages = Math.ceil(reviews.length / perPage);
  const visible = reviews.slice(page * perPage, page * perPage + perPage);

  useEffect(() => {
    const t = setInterval(() => setPage(p => (p + 1) % pages), 6000);
    return () => clearInterval(t);
  }, [pages]);

  return (
    <section className="py-24 px-6 md:px-12 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-3">Trader reviews</p>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
            Real traders, <span className="text-gradient">real results</span>
          </h2>
          <p className="mt-4 text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Hear from traders who use the platform every day across crypto, forex, and gold markets.
          </p>
        </motion.div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {visible.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <TestimonialCard review={review} />
            </motion.div>
          ))}
        </div>

        {/* Pagination dots */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {[...Array(pages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              className={`rounded-full transition-all duration-300 ${i === page ? 'w-6 h-2 bg-blue-600' : 'w-2 h-2 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400'}`}
            />
          ))}
        </div>

        <div className="text-center">
          <Link to="/register">
            <button className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-blue-600/20">
              Join thousands of traders
            </button>
          </Link>
        </div>

      </div>
    </section>
  );
};

export default MktTableWithTest;
