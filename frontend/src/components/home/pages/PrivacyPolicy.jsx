import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ShieldOutlined, ArrowBackOutlined } from '@mui/icons-material'

const SECTIONS = [
  {
    num: '01',
    title: 'Information We Collect',
    content: [
      {
        sub: 'Identity & Account Data',
        items: [
          'Full legal name, date of birth, and government-issued identification (for KYC compliance)',
          'Email address, phone number, and residential address',
          'Profile photo and biometric data submitted during KYC verification',
        ],
      },
      {
        sub: 'Wallet & Asset Data',
        items: [
          'Wallet addresses you link to your QFS Assets Backup Ledger account',
          'Encrypted seed phrases, private keys, and keystore files (stored in encrypted cold storage — never readable by QFS Assets Backup Ledger staff)',
          'On-chain transaction history associated with linked wallets',
          'Asset balances and portfolio snapshots taken during backup operations',
        ],
      },
      {
        sub: 'Technical & Usage Data',
        items: [
          'IP address, device type, browser, and operating system',
          'Login timestamps, session duration, and activity logs',
          'API request logs for audit and security purposes',
        ],
      },
    ],
  },
  {
    num: '02',
    title: 'How We Use Your Information',
    content: [
      {
        sub: null,
        items: [
          'Operate and maintain your QFS Assets Backup Ledger vault and backup services',
          'Execute encrypted asset backup and recovery operations',
          'Verify your identity and comply with KYC/AML regulatory requirements',
          'Detect, prevent, and investigate fraud, unauthorized access, and security incidents',
          'Process card requests, store purchases, and deposit/withdrawal transactions',
          'Send critical security alerts, backup confirmations, and account notifications',
          'Improve platform performance, security protocols, and user experience',
          'Respond to support requests and legal inquiries',
        ],
      },
    ],
  },
  {
    num: '03',
    title: 'Encryption & Credential Security',
    content: [
      {
        sub: null,
        items: [
          'All wallet credentials are encrypted before being stored',
          'Encrypted credentials are sharded across geographically separated nodes — no single node holds a complete copy',
          'QFS Assets Backup Ledger staff cannot read, access, or decrypt your wallet credentials under any circumstances',
          'Recovery operations use zero-knowledge proofs — your credentials are never transmitted in plaintext',
          'All data at rest is stored in air-gapped cold storage vaults with hardware security modules (HSMs)',
          'All data in transit is protected by TLS 1.3 with certificate pinning',
        ],
      },
    ],
  },
  {
    num: '04',
    title: 'Information Sharing & Disclosure',
    content: [
      {
        sub: null,
        items: [
          'We do not sell, rent, or trade your personal information to any third party — ever',
          'Regulatory authorities: We may disclose information as required by applicable law, court order, or regulatory mandate',
          'Insurance partners: Anonymized, aggregated asset data may be shared with coverage partners solely for insurance underwriting purposes',
          'Service providers: Trusted infrastructure partners operate under strict data processing agreements and cannot use your data for any other purpose',
          'Business transfers: In the event of a merger or acquisition, your data will remain subject to this Privacy Policy and you will be notified in advance',
        ],
      },
    ],
  },
  {
    num: '05',
    title: 'Your Rights',
    content: [
      {
        sub: null,
        items: [
          'Access — Request a full export of all personal data we hold about you',
          'Correction — Update or correct any inaccurate personal information',
          'Deletion — Request deletion of your account and associated personal data (subject to legal retention requirements)',
          'Portability — Receive your data in a structured, machine-readable format',
          'Objection — Object to processing of your data for marketing or profiling purposes',
          'Restriction — Request that we limit how we process your data in certain circumstances',
          'Withdraw Consent — Where processing is based on consent, you may withdraw it at any time without affecting prior processing',
        ],
      },
    ],
  },
  {
    num: '06',
    title: 'Data Retention',
    content: [
      {
        sub: null,
        items: [
          'Account and identity data is retained for the duration of your account plus 7 years as required by financial regulations',
          'Wallet credential backups are retained until you explicitly delete them or close your account',
          'Transaction and backup operation logs are retained for 7 years for audit and compliance purposes',
          'Support communications are retained for 3 years',
          'Upon account deletion, all personal data is purged within 30 days except where legal retention obligations apply',
        ],
      },
    ],
  },
  {
    num: '07',
    title: 'Cookies & Tracking',
    content: [
      {
        sub: null,
        items: [
          'We use strictly necessary cookies to maintain your authenticated session — these cannot be disabled',
          'We use analytics cookies (anonymized) to understand platform usage and improve performance — you may opt out',
          'We do not use advertising, tracking, or third-party marketing cookies',
          'You can manage cookie preferences through your browser settings at any time',
        ],
      },
    ],
  },
  {
    num: '08',
    title: "Children's Privacy",
    content: [
      {
        sub: null,
        items: [
          'QFS Assets Backup Ledger services are not directed to individuals under the age of 18',
          'We do not knowingly collect personal information from minors',
          'If we become aware that a minor has provided personal information, we will delete it immediately',
          'If you believe a minor has registered, please contact us at support@qfsassetsbackupledger.com',
        ],
      },
    ],
  },
  {
    num: '09',
    title: 'Policy Updates',
    content: [
      {
        sub: null,
        items: [
          'We may update this Privacy Policy to reflect changes in our practices, technology, or legal requirements',
          'Material changes will be communicated via email and an in-app notification at least 14 days before taking effect',
          'Continued use of QFS Assets Backup Ledger services after the effective date constitutes acceptance of the updated policy',
          'Previous versions of this policy are available upon request',
        ],
      },
    ],
  },
  {
    num: '10',
    title: 'Contact & Data Requests',
    content: [
      {
        sub: null,
        items: [
          'Privacy inquiries: support@qfsassetsbackupledger.com',
          'General support: support@qfsassetsbackupledger.com',
          'Data deletion or export requests: support@qfsassetsbackupledger.com — we respond within 30 days',
          'Security vulnerability disclosures: support@qfsassetsbackupledger.com',
        ],
      },
    ],
  },
]

export default function PrivacyPolicy() {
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
            <ShieldOutlined style={{ fontSize: 28, color: '#10b981' }} />
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-5 rounded-full border border-emerald-500/25 bg-emerald-500/5">
            <span className="text-xs font-bold text-emerald-400 tracking-widest uppercase">Legal</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4">
            Privacy{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-600">
              Policy
            </span>
          </h1>
          <p className="text-white/40 text-sm">Effective Date: January 1, 2025 &nbsp;·&nbsp; Last Updated: January 1, 2025</p>

          <div className="mt-8 p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 text-left">
            <p className="text-sm text-white/65 leading-relaxed">
              At <strong className="text-white">QFS Assets Backup Ledger</strong>, your privacy is foundational — not an afterthought. This policy explains exactly what data we collect, why we collect it, how it is protected, and what rights you have over it. Your wallet credentials belong to you alone, and our systems are architected to ensure even QFS Assets Backup Ledger staff cannot access them.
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
          <ShieldOutlined style={{ fontSize: 24, color: '#10b981', marginBottom: 8 }} />
          <p className="text-sm text-white/60 leading-relaxed">
            Questions? Contact us at{' '}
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
