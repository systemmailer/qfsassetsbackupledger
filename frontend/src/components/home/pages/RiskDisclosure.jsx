import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { WarningAmberOutlined, ArrowBackOutlined } from '@mui/icons-material'

const SECTIONS = [
  {
    num: '01',
    title: 'General Investment Risk',
    content: [
      {
        sub: null,
        items: [
          'Digital asset investments carry a high degree of risk and may not be suitable for all investors',
          'The value of digital assets can increase or decrease rapidly and unpredictably',
          'You may lose some or all of your invested capital — only invest what you can afford to lose',
          'Past performance of any asset, investment plan, or trading signal is not indicative of future results',
          'QFS Assets Backup Ledger does not guarantee any return on investment or protection against loss',
        ],
      },
    ],
  },
  {
    num: '02',
    title: 'Market Volatility',
    content: [
      {
        sub: null,
        items: [
          'Cryptocurrency and digital asset markets operate 24/7 and can experience extreme price swings within short periods',
          'Market liquidity can vary significantly, making it difficult to execute trades at desired prices',
          'External factors including regulatory announcements, macroeconomic events, and market sentiment can cause sudden price movements',
          'Leveraged positions amplify both potential gains and potential losses',
          'Thin markets or low-liquidity assets may be subject to price manipulation',
        ],
      },
    ],
  },
  {
    num: '03',
    title: 'Technology & Platform Risk',
    content: [
      {
        sub: null,
        items: [
          'Blockchain networks may experience congestion, forks, or technical failures that affect transaction processing',
          'Smart contract vulnerabilities may result in loss of funds — we conduct audits but cannot guarantee zero risk',
          'Platform downtime, maintenance windows, or technical issues may temporarily prevent access to your account',
          'Internet connectivity issues, hardware failures, or software bugs may affect your ability to execute transactions',
          'Cybersecurity threats including phishing, malware, and social engineering attacks target digital asset users',
        ],
      },
    ],
  },
  {
    num: '04',
    title: 'Regulatory & Legal Risk',
    content: [
      {
        sub: null,
        items: [
          'The regulatory environment for digital assets is evolving rapidly and varies by jurisdiction',
          'Changes in law or regulation may restrict or prohibit certain activities on the platform',
          'Tax treatment of digital assets differs by jurisdiction — you are responsible for your own tax obligations',
          'Regulatory actions against exchanges, issuers, or the broader industry may affect asset values',
          'We may be required to restrict services in certain jurisdictions due to regulatory requirements',
        ],
      },
    ],
  },
  {
    num: '05',
    title: 'Custody & Backup Risk',
    content: [
      {
        sub: null,
        items: [
          'QFS Assets Backup Ledger is a backup service — we do not hold or custody your digital assets directly',
          'Backup services reduce but do not eliminate the risk of permanent asset loss',
          'You remain responsible for maintaining your own copies of seed phrases and private keys',
          'Recovery operations depend on the accuracy of the credentials you backed up — incorrect or incomplete backups cannot be recovered',
          'In the event of a catastrophic platform failure, recovery may be delayed or limited',
        ],
      },
    ],
  },
  {
    num: '06',
    title: 'Counterparty Risk',
    content: [
      {
        sub: null,
        items: [
          'Third-party service providers, exchanges, and liquidity providers carry their own operational and financial risks',
          'The failure of a counterparty may result in delays or losses that are outside our control',
          'Insurance coverage has limits and exclusions — not all losses are covered',
          'We conduct due diligence on partners but cannot guarantee their continued solvency or performance',
        ],
      },
    ],
  },
  {
    num: '07',
    title: 'Operational Risk',
    content: [
      {
        sub: null,
        items: [
          'Human error in transaction execution, address entry, or account management can result in irreversible losses',
          'Blockchain transactions are generally irreversible — sending assets to the wrong address cannot be undone',
          'Network fees (gas fees) can fluctuate significantly and affect the economics of transactions',
          'Time-sensitive operations may be affected by network congestion or platform maintenance',
        ],
      },
    ],
  },
  {
    num: '08',
    title: 'No Financial Advice',
    content: [
      {
        sub: null,
        items: [
          'Nothing on the QFS Assets Backup Ledger platform constitutes financial, investment, legal, or tax advice',
          'Investment plans, trading signals, and market data are provided for informational purposes only',
          'You should consult a qualified financial advisor before making investment decisions',
          'QFS Assets Backup Ledger is not a registered investment advisor, broker-dealer, or financial institution',
          'Any decisions you make based on platform information are entirely your own responsibility',
        ],
      },
    ],
  },
]

export default function RiskDisclosure() {
  const navigate = useNavigate()
  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <div className="min-h-screen bg-[#0a0a1f] text-white pt-20">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[250px] bg-amber-500/4 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 md:px-8 py-10 relative">

        <button onClick={() => navigate(-1)} type="button"
          className="flex items-center gap-2 px-4 py-2 mb-10 text-sm font-bold text-white/50 border border-white/10 bg-white/3 rounded-xl hover:text-white hover:border-white/20 transition-colors duration-200">
          <ArrowBackOutlined style={{ fontSize: 15 }} />
          Back
        </button>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="text-center mb-14">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-6">
            <WarningAmberOutlined style={{ fontSize: 28, color: '#f59e0b' }} />
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-5 rounded-full border border-amber-500/25 bg-amber-500/5">
            <span className="text-xs font-bold text-amber-400 tracking-widest uppercase">Legal</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4">
            Risk{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">
              Disclosure
            </span>
          </h1>
          <p className="text-white/40 text-sm">Effective Date: January 1, 2025 &nbsp;·&nbsp; Last Updated: January 1, 2025</p>

          <div className="mt-8 p-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 text-left">
            <div className="flex items-start gap-3">
              <WarningAmberOutlined style={{ fontSize: 18, color: '#f59e0b', flexShrink: 0, marginTop: 1 }} />
              <p className="text-sm text-white/65 leading-relaxed">
                <strong className="text-amber-400">Important: </strong>
                Digital asset investments and backup services involve significant risks. Please read this disclosure carefully before using <strong className="text-white">QFS Assets Backup Ledger</strong>. This document does not cover all risks — you should seek independent financial advice if you are unsure whether these services are appropriate for you.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="space-y-4">
          {SECTIONS.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.03 }}
              className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">

              <div className="flex items-center gap-4 px-6 py-5 border-b border-white/6">
                <div className="w-10 h-10 rounded-xl border border-amber-500/20 bg-amber-500/5 flex items-center justify-center font-black font-mono text-xs flex-shrink-0 text-amber-400">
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
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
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
          className="mt-10 p-6 rounded-2xl border border-amber-500/15 bg-amber-500/4 text-center">
          <WarningAmberOutlined style={{ fontSize: 24, color: '#f59e0b', marginBottom: 8 }} />
          <p className="text-sm text-white/60 leading-relaxed">
            Questions about risk? Contact us at{' '}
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
