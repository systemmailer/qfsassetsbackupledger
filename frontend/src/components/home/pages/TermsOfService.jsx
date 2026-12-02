import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { GavelOutlined, ArrowBackOutlined } from '@mui/icons-material'

const SECTIONS = [
  {
    num: '01',
    title: 'Acceptance of Terms',
    content: [
      {
        sub: null,
        items: [
          'By accessing or using QFS Assets Backup Ledger, you agree to be bound by these Terms of Service and all applicable laws and regulations',
          'If you do not agree with any part of these terms, you may not use our services',
          'These terms apply to all users, including visitors, registered users, and contributors',
          'We reserve the right to update these terms at any time with 14 days notice for material changes',
        ],
      },
    ],
  },
  {
    num: '02',
    title: 'Eligibility',
    content: [
      {
        sub: null,
        items: [
          'You must be at least 18 years of age to use QFS Assets Backup Ledger services',
          'You must have the legal capacity to enter into a binding contract in your jurisdiction',
          'You must not be located in a jurisdiction where use of our services is prohibited by law',
          'You must not be on any government sanctions list or prohibited persons list',
          'By registering, you represent and warrant that you meet all eligibility requirements',
        ],
      },
    ],
  },
  {
    num: '03',
    title: 'Account Registration & Security',
    content: [
      {
        sub: null,
        items: [
          'You are responsible for maintaining the confidentiality of your account credentials',
          'You must provide accurate, current, and complete information during registration',
          'You must notify us immediately of any unauthorized access to your account',
          'You are responsible for all activity that occurs under your account',
          'We reserve the right to suspend or terminate accounts that violate these terms',
          'One account per person — creating multiple accounts is prohibited',
        ],
      },
    ],
  },
  {
    num: '04',
    title: 'Services & Platform Use',
    content: [
      {
        sub: 'Permitted Use',
        items: [
          'Backing up and recovering your own digital wallet credentials',
          'Accessing investment plans, trading features, and financial tools available on the platform',
          'Using the platform for lawful personal or business financial management purposes',
        ],
      },
      {
        sub: 'Prohibited Use',
        items: [
          'Using the platform for money laundering, fraud, or any illegal financial activity',
          'Attempting to reverse-engineer, hack, or disrupt platform infrastructure',
          'Sharing account access with third parties or selling account credentials',
          'Uploading malicious code, scripts, or files to the platform',
          'Circumventing KYC/AML verification requirements',
        ],
      },
    ],
  },
  {
    num: '05',
    title: 'KYC & AML Compliance',
    content: [
      {
        sub: null,
        items: [
          'QFS Assets Backup Ledger is required to comply with Know Your Customer (KYC) and Anti-Money Laundering (AML) regulations',
          'You must complete identity verification to access full platform features',
          'We may request additional documentation at any time to maintain compliance',
          'We reserve the right to freeze or close accounts that fail to complete verification',
          'Transaction monitoring is conducted continuously to detect suspicious activity',
          'We will report suspicious activity to relevant authorities as required by law',
        ],
      },
    ],
  },
  {
    num: '06',
    title: 'Fees & Payments',
    content: [
      {
        sub: null,
        items: [
          'All applicable fees are disclosed before you confirm any transaction or subscription',
          'Fees are non-refundable unless otherwise stated or required by law',
          'We reserve the right to modify our fee structure with 30 days advance notice',
          'You are responsible for any taxes applicable to your use of the platform in your jurisdiction',
          'Chargebacks or payment disputes must be raised with us directly before initiating a dispute with your payment provider',
        ],
      },
    ],
  },
  {
    num: '07',
    title: 'Intellectual Property',
    content: [
      {
        sub: null,
        items: [
          'All platform content, design, code, and branding are the exclusive property of QFS Assets Backup Ledger',
          'You may not copy, reproduce, distribute, or create derivative works without written permission',
          'User-submitted content (profile data, documents) remains your property — you grant us a limited license to process it for service delivery',
          'The QFS Assets Backup Ledger name, logo, and trademarks may not be used without prior written consent',
        ],
      },
    ],
  },
  {
    num: '08',
    title: 'Limitation of Liability',
    content: [
      {
        sub: null,
        items: [
          'QFS Assets Backup Ledger provides backup and financial services on an "as is" basis without warranties of any kind',
          'We are not liable for losses resulting from market volatility, blockchain network failures, or force majeure events',
          'Our total liability to you for any claim shall not exceed the fees you paid to us in the 12 months preceding the claim',
          'We are not liable for indirect, incidental, special, or consequential damages',
          'You acknowledge that digital asset markets are inherently volatile and past performance does not guarantee future results',
        ],
      },
    ],
  },
  {
    num: '09',
    title: 'Termination',
    content: [
      {
        sub: null,
        items: [
          'You may close your account at any time by contacting support@qfsassetsbackupledger.com',
          'We may suspend or terminate your account immediately for violations of these terms',
          'Upon termination, your right to use the platform ceases immediately',
          'Data retention following termination is governed by our Privacy Policy and applicable law',
          'Provisions that by their nature should survive termination will remain in effect',
        ],
      },
    ],
  },
  {
    num: '10',
    title: 'Governing Law & Disputes',
    content: [
      {
        sub: null,
        items: [
          'These terms are governed by applicable international financial services law',
          'Any disputes will first be addressed through good-faith negotiation',
          'Unresolved disputes will be submitted to binding arbitration',
          'You waive any right to participate in class action lawsuits against QFS Assets Backup Ledger',
          'For questions about these terms, contact us at support@qfsassetsbackupledger.com',
        ],
      },
    ],
  },
]

export default function TermsOfService() {
  const navigate = useNavigate()
  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <div className="min-h-screen bg-[#0a0a1f] text-white pt-20">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[250px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 md:px-8 py-10 relative">

        <button onClick={() => navigate(-1)} type="button"
          className="flex items-center gap-2 px-4 py-2 mb-10 text-sm font-bold text-white/50 border border-white/10 bg-white/3 rounded-xl hover:text-white hover:border-white/20 transition-colors duration-200">
          <ArrowBackOutlined style={{ fontSize: 15 }} />
          Back
        </button>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="text-center mb-14">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-6">
            <GavelOutlined style={{ fontSize: 28, color: '#10b981' }} />
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-5 rounded-full border border-emerald-500/25 bg-emerald-500/5">
            <span className="text-xs font-bold text-emerald-400 tracking-widest uppercase">Legal</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4">
            Terms of{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-600">
              Service
            </span>
          </h1>
          <p className="text-white/40 text-sm">Effective Date: January 1, 2025 &nbsp;·&nbsp; Last Updated: January 1, 2025</p>

          <div className="mt-8 p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 text-left">
            <p className="text-sm text-white/65 leading-relaxed">
              These Terms of Service govern your use of <strong className="text-white">QFS Assets Backup Ledger</strong> and all associated services. Please read them carefully. By using our platform, you agree to these terms in full.
            </p>
          </div>
        </motion.div>

        <div className="space-y-4">
          {SECTIONS.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.03 }}
              className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">

              <div className="flex items-center gap-4 px-6 py-5 border-b border-white/6">
                <div className="w-10 h-10 rounded-xl border border-emerald-500/20 bg-emerald-500/5 flex items-center justify-center font-black font-mono text-xs flex-shrink-0 text-emerald-400">
                  {s.num}
                </div>
                <h2 className="text-base font-black text-white">{s.title}</h2>
              </div>

              <div className="px-6 py-5 space-y-5">
                {s.content.map((block, j) => (
                  <div key={j}>
                    {block.sub && (
                      <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-3">{block.sub}</p>
                    )}
                    <ul className="space-y-2.5">
                      {block.items.map((item, k) => (
                        <li key={k} className="flex items-start gap-3 text-sm text-white/55 leading-relaxed">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="mt-10 p-6 rounded-2xl border border-emerald-500/15 bg-emerald-500/4 text-center">
          <GavelOutlined style={{ fontSize: 24, color: '#10b981', marginBottom: 8 }} />
          <p className="text-sm text-white/60 leading-relaxed">
            Questions about these terms? Contact us at{' '}
            <a href="mailto:support@qfsassetsbackupledger.com" className="text-emerald-400 hover:text-emerald-300 transition-colors duration-200">
              support@qfsassetsbackupledger.com
            </a>
          </p>
        </motion.div>

        <p className="text-center text-xs text-white/20 mt-8 pb-10">
          © {new Date().getFullYear()} QFS Assets Backup Ledger. All rights reserved.
        </p>
      </div>
    </div>
  )
}
