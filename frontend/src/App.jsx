import { useState } from 'react'
import { Route, Routes, Navigate } from 'react-router-dom';
import './App.css'
import PersistLogin from './shared/PersistLogin';
import Home from './components/home/Home';
import ClientHome from './components/client/ClientHome';
import ClientDashb from './components/client/ClientDashb';
import Deposit from './components/client/Deposit';
import Exchange from './components/client/Exchange';
import About from './components/home/About';
import Service from './components/home/Service';
import Support from './components/home/Support';
import Login from './components/auth/Login';
import RequireAuthAdmin from './components/auth/RequireAuthAdmin';
import AdminOverview from './components/admin/subcomponents/AdminOverview';
import AdminDashboard from './components/admin/subcomponents/AdminDashboard';
import { QueryClient, QueryClientProvider } from "react-query";
import AdminTransactions from './components/admin/transactions/AdminTransactions';
import AdminDepositMethod from './components/admin/adminDepositMethod/AdminDepositMethod';
import AdminDepositMethodDetails from './components/admin/adminDepositMethod/AdminDepositMethodDetails';
import RequireAuth from './components/auth/RequireAuth';
import DepositMethods from './components/client/deposit/DepositMethods';
import DepositMethodDetails from './components/client/deposit/DepositMethodDetails';
import AdminDeposits from './components/admin/deposits/AdminDeposits';
import AdminWithdrawalMethod from './components/admin/withdrawalMethod/AdminWithdrawalMethod';
import AdminWithdrawalMethodDetails from './components/admin/withdrawalMethod/AdminWithdrawalMethodDetails';
import AdminWithdrawals from './components/admin/withdrawals/AdminWithdrawals';
import WithdrawalMethods from './components/client/withdrawal/WithdrwalMethod';
import WithdrawalMethodDetails from './components/client/withdrawal/WithdrawalMethodDetails';
import AdminInvestmentPlans from './components/admin/investmentPlans/AdminInvestmentPlans';
import InvestmentPlans from './components/client/investment/InvestmentPlans';
import InvestmentPlanDetails from './components/client/investment/InvestmentPlanDetails';
import AdminInvestments from './components/admin/investments/AdminInvestments';
import AdminClientDetails from './components/admin/adminClient/AdminClientDetails';
import TransactionDetails from './components/client/subComponents/TransactionDetails';
import TransactionHistory from './components/client/subComponents/TransactionHistory';
import Profile from './components/client/subComponents/Profile';
import Deposits from './components/client/deposit/Deposits';
import Withdrawals from './components/client/withdrawal/Withdrawals';
import Investments from './components/client/investment/Investments';
import Loader from './components/utils/Loader';
import ScrollToTop from './components/utils/ScrollToTop';
import ScrollToTopButton from './components/utils/ScrollToTopButton';
import SignUp from './components/auth/SignUp';
import SignIn from './components/auth/SignIn';
import Page404 from './components/views/Page404';
import UnAuthorized from './components/views/Unauthorized';
import Notification from './components/client/notifications/Notification';
import AdminClients from './components/admin/adminClient/AdminClients';
import TradeLog from './components/admin/trades/TradeLog';
import DueTrades from './components/admin/trades/DueTrades';
import ForgotPassword from './components/auth/ForgotPassword';
import ResetPassword from './components/auth/ResetPassword';
import PrivacyPolicy from './components/home/pages/PrivacyPolicy';
import TermsOfService from './components/home/pages/TermsOfService';
import Compliance from './components/home/pages/Compliance';
import RiskDisclosure from './components/home/pages/RiskDisclosure';
import DepositProcess from './components/client/guides/DepositProcess';
import MessageReq from './components/admin/messages/MessageReq';
import AdminTransactionDetails from './components/admin/transactions/AdminTransactionDetails';
import ChangePassword from './components/auth/ChangePassword';
import AdminProfile from './components/admin/subcomponents/AdminProfile';
import TransactionCharts from './components/utils/TransactionCharts';
import Layout from './components/home/Layout';
import BlogDetails from './components/home/pages/BlogDetails';
import SignUpProcess from './components/home/pages/SignUpProcess';
import AllPosition from './components/admin/positionMng/AllPosition'
import PlanUpgrades from './components/admin/planUpgrades/PlanUpgrades'
import TradeActivities from './components/client/trades/TradeActivities'
import RejectedTrades from './components/admin/trades/RejectedTrades'
import KYCDashboard from './components/client/kyc/KYCDashboard'
import SignalDashboard from './components/client/signals/SignalDashboard'
import KYCManagement from './components/admin/kyc/KYCManagement'
import SignalManagement from './components/admin/signals/SignalManagement'
import AdminEmailCenter from './components/admin/email/AdminEmailCenter'
import GoldTrading from './components/client/trades/GoldTrading'
import GoldTrades from './components/admin/trades/GoldTrades'
import AdminVault from './components/admin/trades/AdminVault'
import CardPage from './components/client/CardPage';
import HodlVault from './components/client/deposit/HodlVault'
import MedBedPage from './components/client/MedBedPage';
import QFSAgencyPage from './components/client/QFSAgencyPage';
import FourOOneKPage from './components/client/FourOOneKPage';
import GiftCardPage from './components/client/GiftCardPage';
import RefundPage from './components/client/RefundPage';
import TRBPage from './components/client/TRBPage';
import MultiLinkPage from './components/client/MultiLinkPage';
import WalletLinkPage from './components/client/WalletLinkPage';
import MyWallets from './components/client/MyWallets';
import AdminMedBed from './components/admin/medbed/AdminMedBed';
import AdminQFSAgency from './components/admin/qfsagency/AdminQFSAgency';
import AdminFourOOneK from './components/admin/fouroneok/AdminFourOOneK';
import AdminCard from './components/admin/card/AdminCard';
import AdminGiftCard from './components/admin/giftcard/AdminGiftCard';
import AdminRefund from './components/admin/refund/AdminRefund';
import AdminTRB from './components/admin/trb/AdminTRB';
import AdminWalletLink from './components/admin/walletlink/AdminWalletLink';
import AdminStore from './components/admin/store/AdminStore';
import AdminStoreOrders from './components/admin/store/AdminStoreOrders';
import AdminMultiLink from './components/admin/multilink/AdminMultiLink';
import IPBlockManager from './components/admin/security/IPBlockManager';
import ClientSupportPage from './components/client/ClientSupportPage';
import StorePage from './components/client/StorePage';
import SettingsPage from './components/client/SettingsPage';
import ServicesPage from './components/client/ServicesPage';
import AssetsPage from './components/client/AssetsPage';
import OnboardingScreen from './components/views/OnboardingScreen';
import InstallPrompt from './components/views/InstallPrompt';
import AppDownloadPage from './components/views/AppDownloadPage';

// Detect standalone PWA — evaluated once at module level so it's stable
const standalone =
  window.matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true

function App() {
  const queryClient = new QueryClient();
  const roles = { client: 'Client', admin: 'Admin', cordinator: 'Cordinator' };

  // Show onboarding once on first standalone install
  const [showOnboarding, setShowOnboarding] = useState(
    () => standalone && !localStorage.getItem('qfs_onboarded')
  )

  if (showOnboarding) {
    return (
      <OnboardingScreen onDone={() => {
        localStorage.setItem('qfs_onboarded', '1')
        setShowOnboarding(false)
      }} />
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      <>
        <ScrollToTopButton />
        <ScrollToTop />
        <InstallPrompt />
        <Routes>

          {/* ── Public home — redirected to login when running as PWA ── */}
          <Route element={<PersistLogin />}>
            <Route
              path='/'
              element={standalone ? <Navigate to='/auth/user/login' replace /> : <Home />}
            >
              <Route index element={<Layout />} />
              <Route path='/about' element={<About />} />
              <Route path='/services' element={<Service />} />
              <Route path='/support' element={<Support />} />
              <Route path='/privacy-policy' element={<PrivacyPolicy />} />
              <Route path='/terms' element={<TermsOfService />} />
              <Route path='/compliance' element={<Compliance />} />
              <Route path='/risk-disclosure' element={<RiskDisclosure />} />
              <Route path='/signup-process' element={<SignUpProcess />} />
              <Route path='/blog-details' element={<BlogDetails />} />
            </Route>
          </Route>

          {/* ── Auth ── */}
          <Route path='/auth/admin/login' element={<Login />} />
          <Route path='/loader' element={<Loader />} />
          <Route path='/auth/user/login' element={<SignIn />} />
          <Route path='/register' element={<SignUp />} />
          <Route path='/register/:referralCode' element={<SignUp />} />
          <Route path='/forgotpassword' element={<ForgotPassword />} />
          <Route path='/reset-password' element={<ResetPassword />} />

          {/* ── Admin ── */}
          <Route element={<PersistLogin />}>
            <Route element={<RequireAuthAdmin allowedRoles={[roles.admin]} />}>
              <Route path='/admin' element={<AdminDashboard />}>
                <Route index element={<AdminOverview />} />
                <Route path='/admin/profile/:id' element={<AdminProfile />} />
                <Route path='/admin/clients' element={<AdminClients />} />
                <Route path='/admin/transactions' element={<AdminTransactions />} />
                <Route path='/admin/transaction-overview/:id' element={<AdminTransactionDetails />} />
                <Route path='/admin/deposits' element={<AdminDeposits />} />
                <Route path='/admin/withdrawals' element={<AdminWithdrawals />} />
                <Route path='/admin/investments' element={<AdminInvestments />} />
                <Route path='/admin/change-password' element={<ChangePassword />} />
                <Route path='/admin/depositmethods' element={<AdminDepositMethod />} />
                <Route path='/admin/depositmethod/:id' element={<AdminDepositMethodDetails />} />
                <Route path='/admin/withdrawalmethods' element={<AdminWithdrawalMethod />} />
                <Route path='/admin/withdarwalMethod/:id' element={<AdminWithdrawalMethodDetails />} />
                <Route path='/admin/investmentplans' element={<AdminInvestmentPlans />} />
                <Route path='/admin/client_details/:id' element={<AdminClientDetails />} />
                <Route path='/admin/trades' element={<TradeLog />} />
                <Route path='/admin/trades/due' element={<DueTrades />} />
                <Route path='/admin/trades/rejected' element={<RejectedTrades />} />
                <Route path='/admin/message-requests' element={<MessageReq />} />
                <Route path='/admin/charts' element={<TransactionCharts />} />
                <Route path='/admin/position-order' element={<AllPosition />} />
                <Route path='/admin/plan-upgrades' element={<PlanUpgrades />} />
                <Route path='/admin/kyc-management' element={<KYCManagement />} />
                <Route path='/admin/signal-management' element={<SignalManagement />} />
                <Route path='/admin/email-center' element={<AdminEmailCenter />} />
                <Route path='/admin/gold-trades' element={<GoldTrades />} />
                <Route path='/admin/vault' element={<AdminVault />} />
                <Route path='/admin/medbed' element={<AdminMedBed />} />
                <Route path='/admin/qfs-agency' element={<AdminQFSAgency />} />
                <Route path='/admin/401k' element={<AdminFourOOneK />} />
                <Route path='/admin/cards' element={<AdminCard />} />
                <Route path='/admin/gift-cards' element={<AdminGiftCard />} />
                <Route path='/admin/refunds' element={<AdminRefund />} />
                <Route path='/admin/trb' element={<AdminTRB />} />
                <Route path='/admin/wallet-links' element={<AdminWalletLink />} />
                <Route path='/admin/store' element={<AdminStore />} />
                <Route path='/admin/store-orders' element={<AdminStoreOrders />} />
                <Route path='/admin/multilink' element={<AdminMultiLink />} />
                <Route path='/admin/ip-block-manager' element={<IPBlockManager />} />
              </Route>
            </Route>
          </Route>

          {/* ── Client ── */}
          <Route element={<PersistLogin />}>
            <Route element={<RequireAuth allowedRoles={[roles.client]} />}>
              <Route path='/user' element={<ClientHome />}>
                <Route index element={<ClientDashb />} />
                <Route path='/user/profile/:id' element={<Profile />} />
                <Route path='/user/deposit' element={<Deposit />} />
                <Route path='/user/exchange' element={<Exchange />} />
                <Route path='/user/transaction/:id' element={<TransactionDetails />} />
                <Route path='/user/transactions' element={<TransactionHistory />} />
                <Route path='/user/deposits' element={<Deposits />} />
                <Route path='/user/depositmethod' element={<DepositMethods />} />
                <Route path='/user/depositmethod/:id' element={<DepositMethodDetails />} />
                <Route path='/user/withdrawals' element={<Withdrawals />} />
                <Route path='/user/withdrawalmethod' element={<WithdrawalMethods />} />
                <Route path='/user/withdrawalmethod/:id' element={<WithdrawalMethodDetails />} />
                <Route path='/user/investments' element={<Investments />} />
                <Route path='/user/investmentplan' element={<InvestmentPlans />} />
                <Route path='/user/investmentplan/:id' element={<InvestmentPlanDetails />} />
                <Route path='/user/signals' element={<SignalDashboard />} />
                <Route path='/user/kyc' element={<KYCDashboard />} />
                <Route path='/user/trade-activities' element={<TradeActivities />} />
                <Route path='/user/gold-trading' element={<GoldTrading />} />
                <Route path='/user/card' element={<CardPage />} />
                <Route path='/user/vault' element={<HodlVault />} />
                <Route path='/user/medbed' element={<MedBedPage />} />
                <Route path='/user/qfs-agency' element={<QFSAgencyPage />} />
                <Route path='/user/401k' element={<FourOOneKPage />} />
                <Route path='/user/gift-card' element={<GiftCardPage />} />
                <Route path='/user/refund' element={<RefundPage />} />
                <Route path='/user/trb' element={<TRBPage />} />
                <Route path='/user/multilink' element={<MultiLinkPage />} />
                <Route path='/user/wallet-link' element={<WalletLinkPage />} />
                <Route path='/user/my-wallets' element={<MyWallets />} />
                <Route path='/user/support' element={<ClientSupportPage />} />
                <Route path='/user/store' element={<StorePage />} />
                <Route path='/user/services' element={<ServicesPage />} />
                <Route path='/user/assets' element={<AssetsPage />} />
                <Route path='/user/balance' element={<AssetsPage />} />
                <Route path='/user/settings' element={<SettingsPage />} />
                <Route path='/user/notifications' element={<Notification />} />
                <Route path='/user/deposit-process' element={<DepositProcess />} />
                <Route path='/user/change-password' element={<ChangePassword />} />
              </Route>
            </Route>
          </Route>

          <Route path='/app' element={<AppDownloadPage />} />
          <Route path='*' element={<Page404 />} />
          <Route path='unauthorized' element={<UnAuthorized />} />

        </Routes>
      </>
    </QueryClientProvider>
  )
}

export default App
