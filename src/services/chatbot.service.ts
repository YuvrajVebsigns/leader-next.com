import { fetchWebsitePageBySlug } from '@/services/pages.service';

export interface ChatbotFAQ {
  question: string;
  answer: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function extractFAQs(value: unknown): ChatbotFAQ[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item): ChatbotFAQ[] => {
    if (!isRecord(item) || typeof item.question !== 'string' || typeof item.answer !== 'string') {
      return [];
    }

    const question = item.question.trim();
    const answer = item.answer.trim();
    return question && answer ? [{ question, answer }] : [];
  });
}

export async function fetchChatbotFAQs(): Promise<ChatbotFAQ[]> {
  const response = await fetchWebsitePageBySlug('chatbot');

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Unable to load chatbot questions.');
  }

  const page = response.data;
  const faqData = [
    ...(page.sections ?? [])
      .filter((section) => /faq/i.test(section.type ?? ''))
      .map((section) => section.data?.faqs),
    ...(page.content?.blocks ?? [])
      .filter((block) => /faq/i.test(block.type ?? ''))
      .map((block) => block.data?.faqs),
  ];
  const seenQuestions = new Set<string>();
  const faqs = faqData.flatMap(extractFAQs).filter((faq) => {
    const normalizedQuestion = faq.question.replace(/\s+/g, ' ').toLocaleLowerCase();
    if (seenQuestions.has(normalizedQuestion)) return false;

    seenQuestions.add(normalizedQuestion);
    return true;
  });

  if (faqs.length === 0) {
    throw new Error('The chatbot page does not contain any questions yet.');
  }

  return faqs;
}
