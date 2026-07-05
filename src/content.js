// ============================================================
//  EDIT THIS FILE to change every piece of text on the site.
//  Swap the sample projects below for your real ones.
// ============================================================

export const profile = {
  name: 'Sarah M.',
  logo: 'sarah.m',
  tagline: 'AI & Blockchain Developer',
  sub: 'I build intelligent systems and decentralized applications — from LLM-powered tools to audited smart contracts. Real products, shipped fast.',
  email: 'profsarah20@gmail.com',
  github: 'https://github.com/SARA-MAHMOOD20',
  linkedin: 'https://www.linkedin.com/in/sara-m-227510246/',
  x: 'https://x.com/saracastic20',
  university: 'FAST NUCES Islamabad',
  location: 'Pakistan (PKT, UTC+5)',
  stats: [
    { num: '10+', label: 'Projects shipped' },
    { num: '2', label: 'Years building' },
    { num: '5+', label: 'Chains & frameworks' },
  ],
}

export const about = {
  title: 'Pulled toward the edge of two revolutions',
  paragraphs: [
    "I'm a 2nd-year Computer Science student at FAST NUCES Islamabad who spends most of my time outside lectures shipping real software. I work at the intersection of AI and blockchain — two fields moving fast enough that the best way to learn them is to build in them.",
    "I'm largely self-taught and project-driven: I learn a technology by putting it into production, not by waiting for a course to cover it. I'm constantly experimenting with new AI models the week they drop, stress-testing smart contract patterns, and turning research papers into working prototypes.",
    'For clients, that means someone who moves quickly, communicates clearly, and treats your project like a product — not a homework assignment.',
  ],
  aside: "Off the keyboard I'm at the gym or on horseback — both teach the same lesson as engineering: consistency beats intensity.",
  facts: [
    'B.Sc. Computer Science — 2nd year, FAST NUCES Islamabad',
    'Focus: LLM apps, agents & RAG · smart contracts, DeFi & dApps',
    'Timezone: Pakistan (PKT, UTC+5) — flexible with client hours',
    'Open to freelance, part-time & consulting',
  ],
}

export const aiSkills = ['Python', 'PyTorch', 'LangChain', 'RAG', 'Vector DBs', 'Hugging Face', 'Fine-tuning', 'Agents']
export const chainSkills = ['Solidity', 'Foundry', 'Hardhat', 'Ethereum', 'Solana / Rust', 'wagmi / viem', 'IPFS', 'ERC-20 / 721']

// type: 'blockchain' | 'ai'   featured: true renders the big card
export const projects = [
  {
    name: 'VaultFlow — Yield-Optimizing DeFi Vault',
    type: 'blockchain',
    featured: true,
    desc: 'An ERC-4626 vault that auto-rebalances deposits across lending protocols for the best risk-adjusted yield. Fuzz + invariant tested with Foundry, deployed on an EVM testnet with a Next.js dashboard for deposits, withdrawals and live APY tracking.',
    tags: ['Solidity', 'ERC-4626', 'Foundry', 'Next.js', 'wagmi'],
    code: 'https://github.com/SARA-MAHMOOD20/vaultflow',
    live: 'https://YOUR_DEMO_URL',
  },
  {
    name: 'DocMind — RAG Knowledge Assistant',
    type: 'ai',
    desc: 'Chat with your documents: hybrid retrieval (dense + BM25), source-cited answers, streaming responses. Handles 1,000+ page corpora with sub-second retrieval.',
    tags: ['Python', 'LangChain', 'pgvector', 'FastAPI'],
    code: 'https://github.com/SARA-MAHMOOD20/docmind',
    live: 'https://YOUR_DEMO_URL',
  },
  {
    name: 'ChainProof — On-Chain Credential Verifier',
    type: 'blockchain',
    desc: 'Tamper-proof certificates as soulbound NFTs. Universities and bootcamps mint credentials; anyone verifies in one click — no middleman, no fakes.',
    tags: ['Solidity', 'ERC-721', 'IPFS', 'React'],
    code: 'https://github.com/SARA-MAHMOOD20/chainproof',
    live: 'https://YOUR_DEMO_URL',
  },
  {
    name: 'AgentPipe — Multi-Agent Orchestrator',
    type: 'ai',
    desc: 'Specialized LLM agents (researcher, coder, critic) collaborating on complex tasks with tool use, shared memory, and automatic retry on failure.',
    tags: ['Python', 'Claude API', 'Function calling', 'Redis'],
    code: 'https://github.com/SARA-MAHMOOD20/agentpipe',
    live: '',
  },
  {
    name: 'SplitPay — Trustless Payment Splitter',
    type: 'blockchain',
    desc: 'Smart contract that splits incoming payments among team members by configurable shares — instant, transparent, cheaper than any invoicing tool.',
    tags: ['Solidity', 'Hardhat', 'Polygon', 'ethers.js'],
    code: 'https://github.com/SARA-MAHMOOD20/splitpay',
    live: 'https://YOUR_DEMO_URL',
  },
]
