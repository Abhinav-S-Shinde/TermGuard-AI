import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  History, 
  Search, 
  CheckCircle2, 
  XCircle,
  Loader2,
  Bot,
  Scale,
  CreditCard,
  Mail,
  Copy,
  Check,
  Sparkles,
  X,
  Quote,
  Zap,
  ShieldAlert,
  Share2,
  Calendar,
  Trash2
} from 'lucide-react';

const PRESET_POLICIES = [
  {
    name: 'Spotify',
    tag: 'Audio & Music',
    sample: `Spotify Terms and Conditions of Use:
1. Subscription and Auto-Renewal: Your subscription will automatically renew at the end of the applicable subscription period, unless you cancel your Paid Subscription before the end of the current subscription period. The cancellation will take effect the day after the last day of the current subscription period.
2. Data Sharing and Advertising: We may share your personal data, including listening history, search queries, IP address, and cookie identifiers, with our advertising partners to serve personalized advertisements and measure campaign effectiveness.
3. User Generated Content: You grant Spotify a non-exclusive, transferable, sub-licensable, royalty-free, fully paid, irrevocable, worldwide license to reproduce, make available, perform and display, translate, modify, and distribute any User Content that you post on or in connection with the Service.
4. Dispute Resolution and Mandatory Arbitration: You and Spotify agree that any dispute, claim, or controversy between you and Spotify arising in connection with or relating in any way to these Agreements will be determined by mandatory binding individual (not class) arbitration. You expressly waive the right to trial by jury or to participate in a class action lawsuit.`
  },
  {
    name: 'TikTok',
    tag: 'Social Video',
    sample: `TikTok Terms of Service & Privacy Policy:
1. Information We Collect: We collect information about your keystroke patterns or rhythms, battery state, audio settings, connected audio devices, precise location data, and clipboard content. We may also collect biometric identifiers and biometric information such as faceprints and voiceprints from your user content.
2. Content License: By submitting User Content, you grant us an unconditional, irrevocable, non-exclusive, royalty-free, fully transferable, perpetual worldwide license to use, modify, adapt, reproduce, make derivative works of, publish, and transmit your content in any format and across any platform.
3. Third-Party Data Sharing: We share your information with business partners, measurement and analytics partners, vendors who assist with targeted behavioral advertising, and government agencies upon formal or informal request.
4. Arbitration Agreement: ALL DISPUTES SHALL BE RESOLVED BY BINDING ARBITRATION ON AN INDIVIDUAL BASIS. YOU WAIVE ANY RIGHT TO COMMENCE OR PARTICIPATE IN ANY CLASS ACTION, COLLECTIVE ACTION, OR REPRESENTATIVE PROCEEDING AGAINST TIKTOK.`
  },
  {
    name: 'OpenAI ChatGPT',
    tag: 'AI Platform',
    sample: `OpenAI Terms of Use:
1. Content and AI Model Training: When you use our Services, you understand and agree that OpenAI may use Content (including prompts, questions, and generated completions) from Services other than our business offerings to train, fine-tune, and improve our machine learning models. You may opt out of model training by submitting a privacy opt-out request form or through account settings.
2. Intellectual Property Rights: As between you and OpenAI, and to the extent permitted by applicable law, you own your Input and Output. OpenAI assigns to you all its right, title, and interest in and to Output.
3. Third-Party Service Providers: We share personal information and conversation data with trusted third-party vendors and cloud infrastructure hosting providers who perform services on our behalf subject to strict confidentiality agreements.
4. Dispute Resolution: Except where prohibited by law, you agree to resolve disputes through binding individual arbitration and waive any right to participate in a class action lawsuit.`
  },
  {
    name: 'Discord',
    tag: 'Community & Chat',
    sample: `Discord Terms of Service:
1. User Content License: When you upload or share content on Discord, you grant us a worldwide, royalty-free, perpetual, and non-exclusive license to use, host, store, copy, reproduce, and adapt your content as necessary to operate, develop, and improve our services.
2. Telemetry and Usage Data: We collect data regarding your device specifications, operating system, IP address, game activity, voice channel duration, and integrations with third-party platforms.
3. Subscription Auto-Renewal: Nitro subscriptions renew automatically on a recurring monthly or annual basis until cancelled. You must cancel at least 24 hours prior to the renewal date to avoid charges.
4. Informal Dispute Resolution and Class Action Waiver: YOU AND DISCORD AGREE THAT EACH MAY BRING CLAIMS AGAINST THE OTHER ONLY IN YOUR OR ITS INDIVIDUAL CAPACITY AND NOT AS A PLAINTIFF OR CLASS MEMBER IN ANY PURPORTED CLASS OR REPRESENTATIVE PROCEEDING.`
  },
  {
    name: 'Netflix',
    tag: 'Streaming',
    sample: `Netflix Terms of Use:
1. Billing and Automatic Renewal: The membership fee for the Netflix service and any other charges you may incur in connection with your use of the service will be charged on a recurring basis to your Payment Method on the calendar day corresponding to the commencement of the paying portion of your membership.
2. Account Sharing: Your Netflix account is for personal, non-commercial use only and may not be shared with individuals beyond your household. We detect location via IP addresses, device IDs, and account activity to enforce household limitations.
3. Communication Preferences: We use your viewing history, ratings, and interaction patterns to serve recommendations and promotional communications, and share pseudonymized analytics with marketing partners.
4. Arbitration and Class Action: Any dispute or claim relating in any way to your use of the Netflix service will be resolved by binding arbitration, rather than in court, with no right to class action participation.`
  }
];

export default function TermsGuardDashboard() {
  const [appName, setAppName] = useState('');
  const [textContent, setTextContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentAudit, setCurrentAudit] = useState(null);
  const [savedAudits, setSavedAudits] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activePreset, setActivePreset] = useState(null);
  const [showGdprModal, setShowGdprModal] = useState(false);
  const [copiedType, setCopiedType] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/audits');
      if (response.ok) {
        const data = await response.json();
        setSavedAudits(data);
        if (data.length > 0 && !currentAudit) {
          setCurrentAudit(data[0]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
    }
  };

  const handleDeleteAudit = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this audit record?')) return;

    setDeletingId(id);
    try {
      const response = await fetch(`http://localhost:5000/api/audits/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete audit');
      }

      setSavedAudits((prev) => {
        const updated = prev.filter((audit) => (audit._id || audit.id) !== id);
        if (currentAudit && (currentAudit._id === id || currentAudit.id === id)) {
          setCurrentAudit(updated.length > 0 ? updated[0] : null);
        }
        return updated;
      });
    } catch (err) {
      alert(`Error deleting audit: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Recent';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Recent';
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const handleAuditSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!appName || !textContent) return;

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appName, textContent }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Analysis failed');
      }

      const data = await response.json();
      setCurrentAudit(data);
      fetchHistory();
    } catch (err) {
      alert(`Error analyzing policy: ${err.message}. Make sure your backend server is running on port 5000!`);
    } finally {
      setLoading(false);
    }
  };

  const loadPreset = (preset) => {
    setAppName(preset.name);
    setTextContent(preset.sample);
    setActivePreset(preset.name);
  };

  const copyToClipboard = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2500);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const getScoreBadge = (score) => {
    if (score >= 80) {
      return {
        bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
        ring: 'stroke-emerald-500',
        label: 'Safe & Fair',
        icon: CheckCircle2,
      };
    }
    if (score >= 50) {
      return {
        bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
        ring: 'stroke-amber-500',
        label: 'Moderate Risk',
        icon: AlertTriangle,
      };
    }
    return {
      bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
      ring: 'stroke-rose-500',
      label: 'High Risk',
      icon: XCircle,
    };
  };

  const getSeverityStyle = (severity) => {
    switch (severity?.toUpperCase()) {
      case 'HIGH':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'MEDIUM':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      default:
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    }
  };

  const filteredHistory = savedAudits.filter((audit) =>
    audit.appName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const generateGdprEmailText = () => {
    const targetApp = currentAudit?.appName || 'the Service';
    return `Subject: Formal GDPR (Art. 17) & CCPA Request for Erasure and Data Opt-Out

To the Data Protection Officer / Legal Privacy Team of ${targetApp}:

I am writing to formally exercise my statutory rights under Article 17 of the General Data Protection Regulation (GDPR) and the California Consumer Privacy Act (CCPA).

As a user of ${targetApp}, I hereby request:
1. Immediate and permanent erasure of all personal data, telemetry logs, device identifiers, and behavioral profiles associated with my account.
2. Absolute opt-out from the sale, monetization, or sharing of my data with any third-party brokers or advertisers.
3. Verification that my user content, prompts, or inputs are not utilized for training machine learning models or artificial intelligence systems.

Please confirm compliance with this request within the statutory 30-day deadline required by applicable law.

Sincerely,
[Your Full Name]
[Your Account Email / Username]`;
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-6 mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-600/20 border border-indigo-500/30 rounded-xl text-indigo-400 shadow-lg shadow-indigo-600/10">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white tracking-tight">TermsGuard</h1>
              <span className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full font-medium">
                AI Legal-Tech
              </span>
            </div>
            <p className="text-sm text-slate-400">Explainable Terms of Service & Privacy Policy Auditor</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/80 border border-slate-700/60 rounded-lg text-xs text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Browser Extension in Development</span>
          </div>
        </div>
      </header>

      {/* Preset Quick-Load Banner */}
      <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-4 sm:p-5 mb-8 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-400" /> Instant Demo Presets (1-Click Test)
          </span>
          <span className="text-xs text-slate-500 hidden sm:inline">Click to pre-fill verified legal policies</span>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {PRESET_POLICIES.map((preset) => {
            const isSelected = activePreset === preset.name;
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => loadPreset(preset)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2 cursor-pointer border ${
                  isSelected
                    ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-900/80 border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white'
                }`}
              >
                <span>{preset.name}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${isSelected ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-800 text-slate-400'}`}>
                  {preset.tag}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form & Active Results */}
        <div className="lg:col-span-8 space-y-8">
          {/* Policy Input Form */}
          <section className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-400" /> Audit Policy Agreement
            </h2>
            <form onSubmit={handleAuditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Service / App Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Spotify, OpenAI, Discord, TikTok"
                  value={appName}
                  onChange={(e) => {
                    setAppName(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-slate-300">
                    Privacy Policy or Terms of Service Text
                  </label>
                  {textContent && (
                    <button
                      type="button"
                      onClick={() => {
                        setTextContent('');
                        setActivePreset(null);
                      }}
                      className="text-xs text-slate-400 hover:text-rose-400 transition"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <textarea
                  rows={6}
                  placeholder="Paste legal agreement text here or choose one of the instant presets above..."
                  value={textContent}
                  onChange={(e) => {
                    setTextContent(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-sm font-mono"
                  required
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading || !appName || !textContent}
                  className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/20 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" /> Analyzing Clauses with Gemini...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-5 h-5" /> Run Deep AI Audit
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* Active AI Result Card */}
          {currentAudit && (
            <section className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-6">
              {/* Score Header Card */}
              {(() => {
                const badge = getScoreBadge(currentAudit.safetyScore);
                const IconComponent = badge.icon;
                return (
                  <div className={`p-6 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-6 ${badge.bg}`}>
                    <div className="flex items-center gap-4">
                      <IconComponent className="w-10 h-10 shrink-0" />
                      <div>
                        <span className="text-xs font-semibold tracking-wider uppercase opacity-75">
                          Safety Rating
                        </span>
                        <h3 className="text-2xl font-bold">{badge.label}</h3>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-0.5">
                          <p className="text-sm font-semibold opacity-90">{currentAudit.appName}</p>
                          {currentAudit.createdAt && (
                            <>
                              <span className="opacity-50">•</span>
                              <span className="text-xs opacity-75 flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {formatDateTime(currentAudit.createdAt)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="relative flex items-center justify-center w-24 h-24">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <path
                          className="text-slate-700/50"
                          strokeWidth="3.5"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className={`transition-all duration-1000 ease-out ${badge.ring}`}
                          strokeDasharray={`${currentAudit.safetyScore}, 100`}
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <span className="absolute text-xl font-extrabold text-white">
                        {currentAudit.safetyScore}
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Privacy Nutrition Facts Card */}
              {currentAudit.nutritionLabel && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-400" /> Privacy Nutrition Facts
                    </h4>
                    <span className="text-[11px] text-slate-500">Automated Risk Breakdown</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* AI Training */}
                    <div className="bg-slate-900/70 border border-slate-700/50 rounded-xl p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                          <Bot className="w-4 h-4 text-cyan-400" /> AI Model Training
                        </span>
                        {currentAudit.nutritionLabel.aiTraining?.detected ? (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            Active
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Not Detected
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">
                        {currentAudit.nutritionLabel.aiTraining?.summary || 'No explicit AI training disclosed.'}
                      </p>
                    </div>

                    {/* Data Broker Selling */}
                    <div className="bg-slate-900/70 border border-slate-700/50 rounded-xl p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                          <Share2 className="w-4 h-4 text-purple-400" /> Data Selling & Sharing
                        </span>
                        {currentAudit.nutritionLabel.dataSelling?.detected ? (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            Yes (Shared)
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            No Selling
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">
                        {currentAudit.nutritionLabel.dataSelling?.summary || 'Standard data retention.'}
                      </p>
                    </div>

                    {/* Forced Arbitration */}
                    <div className="bg-slate-900/70 border border-slate-700/50 rounded-xl p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                          <Scale className="w-4 h-4 text-amber-400" /> Forced Arbitration
                        </span>
                        {currentAudit.nutritionLabel.forcedArbitration?.detected ? (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Class Action Waived
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Court Rights Retained
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">
                        {currentAudit.nutritionLabel.forcedArbitration?.summary || 'No arbitration waiver detected.'}
                      </p>
                    </div>

                    {/* Auto Renewal */}
                    <div className="bg-slate-900/70 border border-slate-700/50 rounded-xl p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                          <CreditCard className="w-4 h-4 text-emerald-400" /> Auto-Renewal & Billing
                        </span>
                        {currentAudit.nutritionLabel.autoRenewal?.detected ? (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Recurring Billing
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Standard
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">
                        {currentAudit.nutritionLabel.autoRenewal?.summary || 'No recurring traps identified.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Executive Summary */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                    Executive Summary
                  </h4>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(`TermsGuard Audit for ${currentAudit.appName}\nSafety Score: ${currentAudit.safetyScore}/100\n\nSummary:\n${currentAudit.summary}`, 'summary')}
                    className="text-xs text-slate-400 hover:text-indigo-300 transition flex items-center gap-1 cursor-pointer"
                  >
                    {copiedType === 'summary' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Summary
                      </>
                    )}
                  </button>
                </div>
                <p className="text-slate-300 leading-relaxed bg-slate-900/60 p-4 rounded-xl border border-slate-700/40 text-sm">
                  {currentAudit.summary}
                </p>
              </div>

              {/* Action Banner: GDPR / CCPA Opt-Out Generator */}
              <div className="bg-gradient-to-r from-indigo-950/60 via-slate-900 to-indigo-950/60 border border-indigo-500/30 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300 flex items-center justify-center sm:justify-start gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> Consumer Privacy Rights
                  </div>
                  <p className="text-xs text-slate-300">
                    Want your data deleted or tracking halted from {currentAudit.appName}?
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGdprModal(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg flex items-center gap-1.5 transition cursor-pointer shadow-md shadow-indigo-600/20 shrink-0"
                >
                  <Mail className="w-3.5 h-3.5" /> Generate Data Deletion Email
                </button>
              </div>

              {/* Detected Flags with Exact Clause Receipts */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" /> Detected Flags ({currentAudit.redFlags?.length || 0})
                  </h4>
                  <span className="text-xs text-slate-500">With Verbatim Clause Proof</span>
                </div>

                <div className="space-y-3">
                  {currentAudit.redFlags?.map((flag, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-900/70 border border-slate-700/50 rounded-xl p-4 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                          {flag.category}
                        </span>
                        <span
                          className={`text-xs px-2.5 py-0.5 font-semibold rounded-full border shrink-0 self-start sm:self-center ${getSeverityStyle(
                            flag.severity
                          )}`}
                        >
                          {flag.severity} RISK
                        </span>
                      </div>

                      <p className="text-slate-200 text-sm font-medium leading-relaxed">
                        {flag.description}
                      </p>

                      {/* Verbatim Clause Citation */}
                      {flag.quote && (
                        <div className="bg-slate-950/80 border-l-2 border-indigo-500 rounded-r-lg p-3 text-xs text-slate-300 flex items-start gap-2.5">
                          <Quote className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
                              Verbatim Excerpt from Agreement:
                            </span>
                            <blockquote className="italic text-slate-300">
                              "{flag.quote}"
                            </blockquote>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right Column: History Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <section className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 shadow-xl sticky top-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-400" /> Saved Audits
              </h2>
              <span className="text-xs bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full font-medium">
                {savedAudits.length}
              </span>
            </div>

            <div className="relative mb-4">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
              <input
                type="text"
                placeholder="Search history..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
            </div>

            <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
              {filteredHistory.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-6">No audits found.</p>
              ) : (
                filteredHistory.map((audit) => {
                  const badge = getScoreBadge(audit.safetyScore);
                  const auditId = audit._id || audit.id;
                  const isCurrent = currentAudit && (currentAudit._id === auditId || currentAudit.id === auditId);
                  const isDeleting = deletingId === auditId;

                  return (
                    <div
                      key={auditId}
                      onClick={() => setCurrentAudit(audit)}
                      className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 group ${
                        isCurrent
                          ? 'bg-indigo-950/40 border-indigo-500/70 shadow-sm shadow-indigo-500/20'
                          : 'bg-slate-900/60 border-slate-700/40 hover:border-indigo-500/50'
                      }`}
                    >
                      <div className="truncate flex-1 min-w-0">
                        <h3 className="font-medium text-white truncate text-sm group-hover:text-indigo-300 transition">
                          {audit.appName}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                          <span>{audit.redFlags?.length || 0} Flags</span>
                          <span className="text-slate-600">•</span>
                          <span className="flex items-center gap-1 text-slate-400 shrink-0">
                            <Calendar className="w-3 h-3 text-slate-500" />
                            {formatDate(audit.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className={`px-2.5 py-1 rounded-lg border text-xs font-bold ${badge.bg}`}>
                          {audit.safetyScore}/100
                        </div>
                        <button
                          type="button"
                          title="Delete audit record"
                          disabled={isDeleting}
                          onClick={(e) => handleDeleteAudit(auditId, e)}
                          className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition disabled:opacity-40 cursor-pointer"
                        >
                          {isDeleting ? (
                            <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>

      {/* GDPR / CCPA Legal Request Modal */}
      {showGdprModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowGdprModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white transition p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-500/20 border border-indigo-500/30 rounded-xl text-indigo-400">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Formal Data Deletion Request</h3>
                <p className="text-xs text-slate-400">
                  Statutory GDPR Art. 17 & CCPA opt-out email for {currentAudit?.appName}
                </p>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-300 whitespace-pre-wrap max-h-72 overflow-y-auto leading-relaxed">
              {generateGdprEmailText()}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <span className="text-[11px] text-slate-500">
                Companies are legally obligated to respond within 30 days.
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => copyToClipboard(generateGdprEmailText(), 'gdpr')}
                  className="flex-1 sm:flex-initial px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer shadow-md shadow-indigo-600/20"
                >
                  {copiedType === 'gdpr' ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" /> Copied to Clipboard!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy Email Template
                    </>
                  )}
                </button>
                <a
                  href={`mailto:privacy@${currentAudit?.appName?.toLowerCase().replace(/\s+/g, '')}.com?subject=GDPR%20Data%20Deletion%20Request&body=${encodeURIComponent(generateGdprEmailText())}`}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition"
                >
                  Open Mail App
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}