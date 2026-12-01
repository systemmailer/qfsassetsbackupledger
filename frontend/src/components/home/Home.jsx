import React from 'react'
import Header from './Header'
import { Outlet } from 'react-router-dom'
import Footer from './Footer'
import EarningsNotification from '../utils/EarningsNotification'
import SmartsuppChat from '../utils/SmartsuppChat'

const Home = () => {

  return (
    <>
      <div className='bg-qfs-bg m-0 font-sans w-full min-h-screen overflow-x-hidden'>
        <EarningsNotification />
        <Header />
        <Outlet />
        <Footer />
        <SmartsuppChat />
      </div>
    </>
  )
}

export default Home
