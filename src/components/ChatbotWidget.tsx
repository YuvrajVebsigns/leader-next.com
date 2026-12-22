// 'use client';

// import { useEffect, useState } from 'react';
// import { Bot, X } from 'lucide-react';
// import { fetchChatbotFAQs, type ChatbotFAQ } from '@/services/chatbot.service';

// interface SelectedQuestion extends ChatbotFAQ {
//   id: number;
// }

// export default function ChatbotWidget() {
//   const [isOpen, setIsOpen] = useState(true);
//   const [faqs, setFaqs] = useState<ChatbotFAQ[]>([]);
//   const [selectedQuestions, setSelectedQuestions] = useState<SelectedQuestion[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [errorMessage, setErrorMessage] = useState('');
//   const [retryCount, setRetryCount] = useState(0);

//   useEffect(() => {
//     let isActive = true;

//     setIsLoading(true);
//     setErrorMessage('');

//     fetchChatbotFAQs()
//       .then((questions) => {
//         if (isActive) setFaqs(questions);
//       })
//       .catch((error: unknown) => {
//         if (!isActive) return;
//         setErrorMessage(
//           error instanceof Error ? error.message : 'Unable to load chatbot questions.',
//         );
//       })
//       .finally(() => {
//         if (isActive) setIsLoading(false);
//       });

//     return () => {
//       isActive = false;
//     };
//   }, [retryCount]);

//   function selectQuestion(faq: ChatbotFAQ) {
//     setSelectedQuestions((questions) => [
//       ...questions,
//       { ...faq, id: Date.now() + questions.length },
//     ]);
//   }

//   return (
//     <>
//       {isOpen && (
//         <section
//           aria-label="CIO Crown Assistant"
//           className="fixed bottom-[68px] right-3 z-[10000] flex h-[430px] w-[min(350px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_12px_40px_rgba(0,0,0,0.2)]"
//         >
//           <header className="flex h-[72px] shrink-0 items-center justify-between bg-[#9d0505] px-4 text-white">
//             <div className="flex items-center gap-3">
//               <Bot aria-hidden="true" size={21} strokeWidth={2.2} />
//               <div>
//                 <h2 className="text-sm font-bold leading-5">CIO Crown Assistant</h2>
//                 <p className="text-xs leading-4 text-white/85">How can we help?</p>
//               </div>
//             </div>
//             <button
//               type="button"
//               onClick={() => setIsOpen(false)}
//               aria-label="Close chatbot"
//               className="rounded-full p-1 transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
//             >
//               <X size={19} />
//             </button>
//           </header>

//           <div
//             aria-live="polite"
//             aria-relevant="additions"
//             className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4"
//           >
//             <div className="flex items-center gap-2">
//               <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-red-200 text-[#9d0505]">
//                 <Bot aria-hidden="true" size={15} />
//               </span>
//               <p className="max-w-[270px] rounded-2xl bg-[#f7f7f7] px-4 py-3 text-xs leading-[1.55] text-[#333] shadow-sm">
//                 Hi! Welcome to CIO Crown. How can we help you today?
//               </p>
//             </div>

//             {selectedQuestions.map((item) => (
//               <div key={item.id} className="flex flex-col gap-2">
//                 <p className="ml-auto max-w-[88%] rounded-2xl bg-[#fff3f3] px-4 py-2.5 text-xs leading-[1.55] text-[#5b1111]">
//                   {item.question}
//                 </p>
//                 <div className="flex items-start gap-2">
//                   <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-red-200 text-[#9d0505]">
//                     <Bot aria-hidden="true" size={15} />
//                   </span>
//                   <p className="max-w-[270px] rounded-2xl bg-[#f7f7f7] px-4 py-3 text-xs leading-[1.55] text-[#333] shadow-sm">
//                     {item.answer}
//                   </p>
//                 </div>
//               </div>
//             ))}
//           </div>

//           <footer className="shrink-0 border-t border-[#ededed] px-2.5 pb-3 pt-3">
//             <h3 className="mb-2 px-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#777]">
//               Quick questions
//             </h3>
//             {isLoading ? (
//               <p role="status" className="px-0.5 py-2 text-xs text-[#666]">
//                 Loading questions…
//               </p>
//             ) : errorMessage ? (
//               <div className="flex items-center justify-between gap-2 px-0.5 py-1 text-xs text-[#9d0505]">
//                 <p role="alert">{errorMessage}</p>
//                 <button
//                   type="button"
//                   onClick={() => setRetryCount((count) => count + 1)}
//                   className="shrink-0 font-semibold underline underline-offset-2"
//                 >
//                   Retry
//                 </button>
//               </div>
//             ) : (
//               <div className="grid max-h-[122px] grid-cols-2 gap-2 overflow-y-auto">
//                 {faqs.map((faq, index) => (
//                   <button
//                     key={`${faq.question}-${index}`}
//                     type="button"
//                     onClick={() => selectQuestion(faq)}
//                     className="flex min-h-[50px] items-center justify-center rounded-full border border-[#e48c8c] px-2.5 py-2 text-center text-[11px] font-semibold leading-[1.4] text-[#a00606] transition hover:bg-[#fff3f3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#9d0505]"
//                   >
//                     {faq.question}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </footer>
//         </section>
//       )}

//       <button
//         type="button"
//         onClick={() => setIsOpen((open) => !open)}
//         aria-label={isOpen ? 'Close chatbot' : 'Open chatbot'}
//         aria-expanded={isOpen}
//         className="fixed bottom-4 right-3 z-[10001] flex h-12 w-12 items-center justify-center rounded-full bg-[#9d0505] text-white shadow-lg transition hover:bg-[#7f0000] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9d0505]"
//       >
//         <Bot size={23} />
//       </button>
//     </>
//   );
// }

'use client';

import { useEffect, useRef, useState } from 'react';
import { Bot, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchChatbotFAQs, type ChatbotFAQ } from '@/services/chatbot.service';

interface SelectedQuestion extends ChatbotFAQ {
  id: number;
  isTyping: boolean;
}

const QUESTIONS_PER_PAGE = 4;

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [faqs, setFaqs] = useState<ChatbotFAQ[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<SelectedQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const answerTimersRef = useRef<number[]>([]);
  const messagesRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let isActive = true;

    setIsLoading(true);
    setErrorMessage('');

    fetchChatbotFAQs()
      .then((questions) => {
        if (!isActive) return;

        setFaqs(questions);
        setCurrentPage(0);
      })
      .catch((error: unknown) => {
        if (!isActive) return;

        setErrorMessage(
          error instanceof Error ? error.message : 'Unable to load chatbot questions.',
        );
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [retryCount]);

  useEffect(() => {
    const timers = answerTimersRef.current;

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  useEffect(() => {
    const messages = messagesRef.current;
    if (!messages) return;

    messages.scrollTo({
      top: messages.scrollHeight,
      behavior: 'smooth',
    });
  }, [selectedQuestions]);

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;

      if (
        panelRef.current?.contains(target) ||
        (target instanceof Element && target.closest('.chatbot-floating-btn'))
      ) {
        return;
      }

      setIsOpen(false);
    }

    document.addEventListener('pointerdown', handleOutsideClick);
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  }, [isOpen]);

  const totalPages = Math.ceil(faqs.length / QUESTIONS_PER_PAGE);

  const visibleFAQs = faqs.slice(
    currentPage * QUESTIONS_PER_PAGE,
    currentPage * QUESTIONS_PER_PAGE + QUESTIONS_PER_PAGE,
  );

  function selectQuestion(faq: ChatbotFAQ) {
    const id = Date.now() + selectedQuestions.length;

    setSelectedQuestions((questions) => [
      ...questions,
      {
        ...faq,
        id,
        isTyping: true,
      },
    ]);

    const timer = window.setTimeout(() => {
      setSelectedQuestions((questions) =>
        questions.map((item) => (item.id === id ? { ...item, isTyping: false } : item)),
      );
    }, 1000);

    answerTimersRef.current.push(timer);
  }

  function previousPage() {
    setCurrentPage((page) => Math.max(0, page - 1));
  }

  function nextPage() {
    setCurrentPage((page) => Math.min(totalPages - 1, page + 1));
  }

  return (
    <>
      {isOpen && (
        <section ref={panelRef} aria-label="CIO Crown Assistant" className="chatbot-panel">
          {/* HEADER */}
          <header className="chatbot-header">
            <div className="chatbot-header-content">
              <div className="chatbot-header-icon">
                <Bot size={22} strokeWidth={2.2} />
              </div>

              <div className="chatbot-header-text">
                <h2>LeaderNext Assistant</h2>
                <p>How can we help?</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
              className="chatbot-close-btn"
            >
              <X size={19} />
            </button>
          </header>

          {/* CHAT MESSAGES */}
          <div
            ref={messagesRef}
            className="chatbot-messages"
            aria-live="polite"
            aria-relevant="additions"
          >
            {/* WELCOME MESSAGE */}
            <div className="chatbot-message-row">
              <div className="chatbot-avatar">
                <Bot size={16} />
              </div>

              <div className="chatbot-message chatbot-bot-message">
                Hi! Welcome to LeaderNext. How can we help you today?
              </div>
            </div>

            {/* SELECTED QUESTIONS AND ANSWERS */}
            {selectedQuestions.map((item) => (
              <div key={item.id} className="chatbot-conversation">
                <div className="chatbot-user-message">{item.question}</div>

                <div className="chatbot-message-row">
                  <div className="chatbot-avatar">
                    <Bot size={16} />
                  </div>

                  {item.isTyping ? (
                    <div
                      className="chatbot-message chatbot-bot-message chatbot-typing"
                      role="status"
                      aria-label="Assistant is typing"
                    >
                      <span />
                      <span />
                      <span />
                    </div>
                  ) : (
                    <div className="chatbot-message chatbot-bot-message">{item.answer}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* QUICK QUESTIONS */}
          <footer className="chatbot-footer">
            <div className="chatbot-questions-heading">
              <h3>Quick Questions</h3>

              <div className="chatbot-navigation">
                <button
                  type="button"
                  onClick={previousPage}
                  disabled={currentPage === 0 || totalPages <= 1}
                  aria-label="Previous questions"
                  className="chatbot-nav-btn"
                >
                  <ChevronLeft size={17} />
                </button>

                <button
                  type="button"
                  onClick={nextPage}
                  disabled={currentPage >= totalPages - 1 || totalPages <= 1}
                  aria-label="Next questions"
                  className="chatbot-nav-btn"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>

            {isLoading ? (
              <div className="chatbot-status">Loading questions...</div>
            ) : errorMessage ? (
              <div className="chatbot-error">
                <p role="alert">{errorMessage}</p>

                <button type="button" onClick={() => setRetryCount((count) => count + 1)}>
                  Retry
                </button>
              </div>
            ) : faqs.length === 0 ? (
              <p className="chatbot-status">No questions available.</p>
            ) : (
              <div className="chatbot-questions-grid">
                {visibleFAQs.map((faq, index) => (
                  <button
                    key={`${currentPage}-${faq.question}-${index}`}
                    type="button"
                    onClick={() => selectQuestion(faq)}
                    disabled={selectedQuestions.some((item) => item.isTyping)}
                    className="chatbot-question-btn"
                  >
                    {faq.question}
                  </button>
                ))}
              </div>
            )}
          </footer>
        </section>
      )}

      {/* FLOATING CHATBOT BUTTON */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Close chatbot' : 'Open chatbot'}
        aria-expanded={isOpen}
        className="chatbot-floating-btn"
      >
        {isOpen ? <Bot size={25} /> : <Bot size={25} />}
      </button>
    </>
  );
}
