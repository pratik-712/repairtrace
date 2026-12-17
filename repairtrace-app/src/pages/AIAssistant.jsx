
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Sparkles,
  Send,
  Bot,
  User,
  Loader2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';

const AI_API = `${
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
}/api/ai/chat`;

const suggestions = {
  en: [
    'Summarize all current incident records.',
    'Which locations have the highest recurrence?',
    'Explain the repair history of recurring incidents.',
    'Which locations should be inspected first?',
  ],
  mr: [
    'सर्व सध्याच्या तक्रारींचा सारांश द्या.',
    'कोणत्या ठिकाणी सर्वाधिक पुनरावृत्ती झाली आहे?',
    'वारंवार बिघाड झालेल्या ठिकाणांचा दुरुस्ती इतिहास सांगा.',
    'कोणत्या ठिकाणांची प्रथम तपासणी करावी?',
  ],
};

export default function AIAssistant({ language = 'en' }) {
  const mr = language === 'mr';

  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const askQuestion = async (text) => {
    const prompt = text.trim();

    if (!prompt || loading) return;

    setQuestion('');
    setError('');

    setMessages((prev) => [
      ...prev,
      { role: 'user', content: prompt },
    ]);

    setLoading(true);

    try {
      const languageInstruction = mr
        ? 'Respond entirely in clear Marathi (मराठी). Preserve incident IDs and event IDs exactly as stored. Do not translate or alter identifiers. Answer the following question: '
        : 'Respond in clear English. Preserve incident IDs and event IDs exactly as stored. Answer the following question: ';

      const response = await fetch(AI_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: `${languageInstruction}\n\n${prompt}`,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error ||
            (mr
              ? 'AI विनंती पूर्ण होऊ शकली नाही.'
              : 'AI request failed.')
        );
      }

      if (!data.answer || typeof data.answer !== 'string') {
        throw new Error(
          mr
            ? 'AI कडून वैध उत्तर मिळाले नाही.'
            : 'The AI returned an invalid response.'
        );
      }

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.answer },
      ]);
    } catch (err) {
      console.error('RepairTrace AI error:', err);

      setError(
        err.message ||
          (mr
            ? 'RepairTrace AI शी संपर्क होऊ शकला नाही.'
            : 'Unable to connect to RepairTrace AI.')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    askQuestion(question);
  };

  const clearChat = () => {
    if (loading) return;

    setMessages([]);
    setError('');
    setQuestion('');
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-amber-400">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-[0.2em]">
              {mr ? 'बुद्धिमत्ता प्रणाली' : 'Intelligence Layer'}
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            RepairTrace AI
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            {mr
              ? 'पायाभूत सुविधांमधील बिघाड समजून घ्या, दुरुस्तीचा इतिहास तपासा आणि तपासणीसाठी प्राधान्यक्रम ठरवा.'
              : 'Explore infrastructure failures, understand repair histories and identify locations that need attention.'}
          </p>
        </div>

        <button
          onClick={clearChat}
          disabled={messages.length === 0 || loading}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {mr ? 'संभाषण साफ करा' : 'Clear conversation'}
        </button>
      </div>

      {/* AI Status */}
      <div className="flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400/10 text-amber-400">
          <Bot className="h-5 w-5" />
        </div>

        <div>
          <p className="text-xs font-bold text-slate-200">
            {mr ? 'RepairTrace बुद्धिमत्ता प्रणाली' : 'RepairTrace Intelligence'}
          </p>

          <p className="text-[11px] text-slate-500">
            {mr
              ? 'Gemini द्वारे समर्थित · बॅकएंडमधील तक्रार नोंदी वापरते'
              : 'Powered by Gemini · Uses backend incident records'}
          </p>
        </div>

        <span className="ml-auto flex items-center gap-1.5 text-[10px] font-semibold text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {mr ? 'AI सक्रिय' : 'AI Enabled'}
        </span>
      </div>

      {/* Evidence guidance */}
      <div className="rounded-xl border border-slate-800 bg-[#11151b] p-3">
        <p className="text-xs font-bold text-slate-300">
          {mr ? 'पुरावा आणि पारदर्शकता' : 'Evidence & Transparency'}
        </p>
        <p className="mt-1 text-[11px] leading-5 text-slate-500">
          {mr
            ? 'AI ने उपलब्ध मालमत्ता क्रमांक आणि घटना क्रमांकांचा संदर्भ द्यावा. नोंदवलेली तथ्ये, विश्लेषण आणि शिफारसी वेगळ्या दाखवाव्यात. स्वतंत्र पडताळणीची नोंद नसल्यास दुरुस्ती पडताळलेली असल्याचा दावा करू नये.'
            : 'AI should reference available asset IDs and timeline event IDs, distinguish recorded facts from analysis and recommendations, and never claim a repair is verified without a recorded verification event.'}
        </p>
      </div>

      {/* Chat Area */}
      <div className="flex min-h-[430px] flex-col rounded-2xl border border-slate-800 bg-[#13171d]">
        <div className="flex-1 space-y-5 p-5 sm:p-6">
          {messages.length === 0 ? (
            <div className="flex min-h-[330px] flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/10 text-amber-400">
                <Sparkles className="h-7 w-7" />
              </div>

              <h2 className="text-lg font-bold text-white">
                {mr
                  ? 'तुम्हाला कशाची तपासणी करायची आहे?'
                  : 'What would you like to investigate?'}
              </h2>

              <p className="mt-2 max-w-md text-xs leading-5 text-slate-500">
                {mr
                  ? 'पुनरावृत्ती होणाऱ्या समस्या, दुरुस्तीचा इतिहास आणि तपासणीच्या प्राधान्यक्रमाबद्दल विचारा.'
                  : 'Ask questions about recurring infrastructure problems, repair performance and inspection priorities.'}
              </p>

              <div className="mt-7 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
                {suggestions[language === 'mr' ? 'mr' : 'en'].map(
                  (suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => askQuestion(suggestion)}
                      disabled={loading}
                      className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-left text-xs leading-5 text-slate-300 transition hover:border-amber-400/40 hover:bg-amber-400/[0.05] hover:text-white disabled:opacity-40"
                    >
                      {suggestion}
                    </button>
                  )
                )}
              </div>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === 'user'
                    ? 'flex-row-reverse'
                    : 'flex-row'
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    message.role === 'user'
                      ? 'bg-slate-700 text-white'
                      : 'bg-amber-400/10 text-amber-400'
                  }`}
                >
                  {message.role === 'user' ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>

                <div
                  className={`min-w-0 max-w-[88%] rounded-xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-slate-800 text-slate-100'
                      : 'border border-slate-800 bg-[#191e26] text-slate-300'
                  }`}
                >
                  {message.role === 'user' ? (
                    <p className="whitespace-pre-wrap break-words text-sm leading-7">
                      {message.content}
                    </p>
                  ) : (
                    <div className="min-w-0 space-y-3 break-words text-sm leading-7">
                      <ReactMarkdown
                        components={{
                          h1: ({ children }) => (
                            <h2 className="mt-3 text-lg font-bold text-white">
                              {children}
                            </h2>
                          ),
                          h2: ({ children }) => (
                            <h3 className="mt-3 text-base font-bold text-amber-400">
                              {children}
                            </h3>
                          ),
                          h3: ({ children }) => (
                            <h4 className="mt-2 font-bold text-white">
                              {children}
                            </h4>
                          ),
                          p: ({ children }) => (
                            <p className="text-slate-300">{children}</p>
                          ),
                          strong: ({ children }) => (
                            <strong className="font-bold text-white">
                              {children}
                            </strong>
                          ),
                          em: ({ children }) => (
                            <em className="text-amber-200">{children}</em>
                          ),
                          ul: ({ children }) => (
                            <ul className="ml-5 list-disc space-y-1 text-slate-300">
                              {children}
                            </ul>
                          ),
                          ol: ({ children }) => (
                            <ol className="ml-5 list-decimal space-y-1 text-slate-300">
                              {children}
                            </ol>
                          ),
                          li: ({ children }) => (
                            <li className="pl-1">{children}</li>
                          ),
                          hr: () => <hr className="border-slate-700" />,
                          blockquote: ({ children }) => (
                            <blockquote className="border-l-2 border-amber-400 pl-3 text-slate-400">
                              {children}
                            </blockquote>
                          ),
                          code: ({ children }) => (
                            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-amber-300">
                              {children}
                            </code>
                          ),
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-center gap-3 text-xs text-amber-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              {mr
                ? 'तक्रार नोंदींचे विश्लेषण सुरू आहे...'
                : 'Analyzing incident records...'}
            </div>
          )}
        </div>

        {error && (
          <div className="mx-5 mb-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-800 p-4 sm:p-5"
        >
          <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0e1116] p-2 transition focus-within:border-amber-400/50">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={
                mr
                  ? 'RepairTrace AI ला प्रश्न विचारा...'
                  : 'Ask RepairTrace AI about infrastructure incidents...'
              }
              disabled={loading}
              className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-slate-600 disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={!question.trim() || loading}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
              title={mr ? 'प्रश्न पाठवा' : 'Send question'}
            >
              <Send className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-2 text-center text-[10px] text-slate-600">
            {mr
              ? 'AI द्वारे तयार केलेल्या सूचना या शिफारसी आहेत; त्या अधिकृत अभियांत्रिकी पडताळणी नाहीत.'
              : 'AI-generated insights are recommendations, not verified engineering assessments.'}
          </p>
        </form>
      </div>
    </div>
  );
}
