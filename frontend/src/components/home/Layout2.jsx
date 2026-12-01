import { motion } from 'framer-motion';
import { Avatar, AvatarGroup, Rating } from '@mui/material';
import { ArrowUpward } from '@mui/icons-material';

const Layout2 = () => {
  return (
    <section className="relative flex justify-center items-center bg-gradient-to-r from-[#2A0A4F] to-[#051C73] text-white px-4 sm:px-6 md:px-20 py-8 sm:py-12 md:pt-20 overflow-hidden h-[600px] md:h-screen animate-pulse">
      <div className="absolute inset-0 opacity-70 bg-[url('/shape-2.png')]" />
      
      {/* Centered Banner Image */}
      <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="absolute inset-0 bottom-0 flex items-center justify-center max-md:hidden"
      >
      <img
      src="/banner-img-1.webp"
      alt="Happy Trader"
      className="rounded-2xl w-[300px] sm:w-[400px] md:w-[500px] lg:w-[700px] object-cover"
      />
      </motion.div>

      {/* Left Content - Absolutely positioned */}
     <div className='absolute z-20 flex flex-col justify-between w-full gap-8 px-5 md:px-10 md:items-center md:flex-row top-20'>
         <motion.div
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8 }}
      className=""
      >
      <h1 className="text-2xl font-bold leading-tight sm:text-3xl md:text-4xl lg:text-6xl">
      Trading & Forex <br /> Experts for{' '}
      <span className="text-yellow-400">Financial <br /> Growth</span>
      </h1>

      <div className="flex flex-col items-start gap-2 mt-10 md:mt-4 md:items-center sm:gap-4 sm:mt-6 md:flex-row">
      <AvatarGroup max={4}>
      <Avatar alt="User 1" src="https://randomuser.me/api/portraits/men/32.jpg" sx={{ width: { xs: 24, sm: 32 }, height: { xs: 24, sm: 32 } }} />
      <Avatar alt="User 2" src="https://randomuser.me/api/portraits/men/45.jpg" sx={{ width: { xs: 24, sm: 32 }, height: { xs: 24, sm: 32 } }} />
      <Avatar alt="User 3" src="https://randomuser.me/api/portraits/women/65.jpg" sx={{ width: { xs: 24, sm: 32 }, height: { xs: 24, sm: 32 } }} />
      <Avatar alt="User 4" src="https://randomuser.me/api/portraits/women/12.jpg" sx={{ width: { xs: 24, sm: 32 }, height: { xs: 24, sm: 32 } }} />
      </AvatarGroup>
      <div>
      <p className="text-sm font-semibold sm:text-lg">160k+</p>
      <p className="text-xs tracking-wide text-gray-300">REALTIME USERS</p>
      </div>
      </div>

      <div className="mt-1 sm:mt-2">
      <Rating value={5} readOnly size="small" />
      </div>
      </motion.div>

      {/* Text overlay on top right */}
      <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8 }}
      className=""
      >
      <p>Gain insights, access powerful tools,</p>
      <p>and trade with confidence on one of the</p>
      <p>most trusted platforms in the industry.</p>
      </motion.div>
     </div>

      {/* Arrow icon */}
      <div className="absolute z-20 p-2 text-black bg-yellow-400 rounded-full sm:p-3 bottom-16 sm:bottom-24 md:bottom-36 left-4 sm:left-5">
      <ArrowUpward className="w-4 h-4 sm:w-6 sm:h-6 animate-bounce" />
      </div>
  </section>
  );
};

export default Layout2;