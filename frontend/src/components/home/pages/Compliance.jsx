import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { VerifiedUserOutlined, ArrowBackOutlined } from '@mui/icons-material'

const SECTIONS = [
  {
    num: '01',
    title: 'Regulatory Framework',
    content: [
      {
        sub: null,
        items: [
          'QFS Assets Backup Ledger operates in compliance with applicable international financial services regulations',
          'We adhere to Financial Action Task Force (FATF) recommendations on virtual asset service providers',
          'Our KYC/AML program is designed to meet or exceed regulatory standards in all jurisdictions we serve',
          'We maintain ongoing relationships with legal and compliance advisors to monitor regulatory developments',
          'Our compliance program is reviewed and updated at least annually',
        ],
      },
    ],
  },
  {
    num: '02',
    title: 'Know Your Customer (KYC)',
    content: [
      {
        sub: 'Verification Levels',
        items: [
          'Level 1 — Email verification and basic profile: access to limited platform features',
          'Level 2 — Government ID and selfie verification: access to deposits, withdrawals, and investments',
          'Level 3 — Enhanced due diligence for high-value accounts: additional documentation may be required',
        ],
      },
      {
        sub: 'Accepted Documents',
        items: [
          'Government-issued photo ID (passport, national ID card, or driver\'s license)',
          'Proof of address dated within 90 days (utility bill, bank statement, or official government letter)',
          'For business accounts: certificate of incorporation, beneficial ownership declaration, and director IDs',
        ],
      },
    ],
  },
  {
    num: '03',
    title: 'Anti-Money Laundering (AML)',
    content: [
      {
        sub: null,
        items: [
          'All transactions are monitored in real time for suspicious activity patterns',
          'We maintain a risk-based approach to AML, applying enhanced scrutiny to higher-risk transactions',
          'Suspicious activity is reported to relevant financial intelligence units as required by law',
          'We screen all users against international sanctions lists including OFAC, EU, and UN lists',
          'Politically Exposed Persons (PEPs) are subject to enhanced due diligence procedures',
          'Transaction thresholds that trigger mandatory reporting are applied in accordance with local law',
        ],
      },
    ],
  },
  {
    num: '04',
    title: 'Data Protection Compliance',
    content: [
      {
        sub: null,
        items: [
          'We process personal data in accordance with applicable data protection laws',
          'Data minimization principles are applied — we only collect what is necessary for service delivery',
          'All personal data is stored with encryption at rest and in transit',
          'Data subject rights (access, correction, deletion, portability) are honored within statutory timeframes',
          'We conduct Data Protection Impact Assessments (DPIAs) for high-risk processing activities',
          'Our data retention schedules comply with applicable financial record-keeping requirements',
        ],
      },
    ],
  },
  {
    num: '05',
    title: 'Security Standards',
    content: [
      {
        sub: null,
        items: [
          'Platform infrastructure is designed to meet SOC 2 Type II security principles',
          'We conduct regular third-party penetration testing and vulnerability assessments',
          'All staff with access to sensitive systems undergo background checks and security training',
          'Multi-factor authentication is enforced for all administrative access',
          'Incident response procedures are tested and updated regularly',
          'Security incidents are disclosed to affected users within 72 hours of discovery where required by law',
        ],
      },
    ],
  },
  {
    num: '06',
    title: 'Insurance Coverage',
    content: [
      {
        sub: null,
        items: [
          'QFS Assets Backup Ledger maintains insurance coverage for digital asset backup operations',
          'Coverage details are available to verified users upon request',
          'Insurance coverage does not extend to losses resulting from user error, forgotten credentials, or voluntary transfers',
          'Coverage limits and terms are subject to the insurance policy in force at the time of any claim',
        ],
      },
    ],
  },
  {
    num: '07',
    title: 'Sanctions Compliance',
    content: [
      {
        sub: null,
        items: [
          'We do not provide services to individuals or entities on OFAC, EU, UN, or other applicable sanctions lists',
          'All users are screened against sanctions lists at registration and on an ongoing basis',
          'Accounts found to be associated with sanctioned individuals or entities will be immediately frozen',
          'We cooperate fully with law enforcement and regulatory authorities in sanctions-related investigations',
        ],
      },
    ],
  },
  {
    num: '08',
    title: 'Reporting & Transparency',
    content: [
      {
        sub: null,
        items: [
          'We publish an annual compliance summary available to users upon request',
          'Material regulatory changes that affect users are communicated via email and in-app notifications',
          'We maintain audit logs of all compliance-related decisions and actions',
          'Compliance inquiries can be directed to support@qfsassetsbackupledger.com',
        ],
      },
    ],
  },
]

export default function Compliance() {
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
            <VerifiedUserOutlined style={{ fontSize: 28, color: '#10b981' }} />
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-5 rounded-full border border-emerald-500/25 bg-emerald-500/5">
            <span className="text-xs font-bold text-emerald-400 tracking-widest uppercase">Legal</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4">
            Compliance &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-600">
              Regulation
            </span>
          </h1>
          <p className="text-white/40 text-sm">Effective Date: January 1, 2025 &nbsp;·&nbsp; Last Updated: January 1, 2025</p>

          <div className="mt-8 p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 text-left">
            <p className="text-sm text-white/65 leading-relaxed">
              <strong className="text-white">QFS Assets Backup Ledger</strong> is committed to operating with full regulatory compliance. This document outlines our approach to KYC, AML, data protection, security standards, and sanctions compliance. We believe transparency in our compliance practices builds the trust our users deserve.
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
          <VerifiedUserOutlined style={{ fontSize: 24, color: '#10b981', marginBottom: 8 }} />
          <p className="text-sm text-white/60 leading-relaxed">
            Compliance inquiries? Contact us at{' '}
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
