import { useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

const API_BASE = "/api/v1";
const CLIENT_ID = import.meta.env.VITE_CLIENT_ID;

export default function ApiTest() {
  const [question, setQuestion] = useState("");
  const [summary, setSummary] = useState("");
  const [output, setOutput] = useState("아직 결과가 없습니다.");
  const [isProcessing, setIsProcessing] = useState(false);

  async function apiRequest(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, options);

    if (!res.ok) {
      throw new Error(`요청 실패 ${res.status}: ${res.statusText}`);
    }

    const data = await res.json();
    console.log(data);

    if (typeof data?.answer === "string") {
      return data.answer;
    }
    if (typeof data?.content === "string") {
      return data.content;
    }
    if (typeof data === "object" && data !== null) {
      return formatResponse(data);
    }
    throw new Error("");
  }

  function formatResponse(data) {
    const mainSentences = Array.isArray(data.main_sentences)
      ? data.main_sentences.map((sentence, index) => `${index + 1}. ${sentence}`).join("\n\n")
      : data.main_sentences || "내용이 없습니다.";

    const summary = data.summary || "내용이 없습니다.";

    const questions = Array.isArray(data.questions)
      ? data.questions.map((question, index) => `${index + 1}. ${question}`).join("\n\n")
      : data.questions || "내용이 없습니다.";

    return `
      ## 요약
      ${summary}
      ## 메인 문장
      ${mainSentences}
      ## 질문
      ${questions}
      `.trim();
  }

  async function getAnswer(e) {
    e.preventDefault();
    setIsProcessing(true);

    try {
      const queryString = new URLSearchParams({ content: question, client_id: CLIENT_ID }).toString();
      const data = await apiRequest(`/question?${queryString}`);
      setOutput(data);
    } catch (error) {
      console.error(error);
      setOutput(`${error.name}: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  }
  async function getSummary(e) {
    e.preventDefault();
    setIsProcessing(true);

    try {
      const data = await apiRequest(`/chrome/page/summary`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: summary,
          client_id: CLIENT_ID,
        }),
      });
      setOutput(data);
    } catch (error) {
      console.error(error);
      setOutput(`${error.name}: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <>
      <p>클라이언트 ID: {CLIENT_ID ? "OK" : 없음}</p>
      <div className="card">
        <h2>응답 요청하기</h2>
        <form onSubmit={getAnswer}>
          <textarea
            name=""
            id=""
            style={{ width: "100%" }}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          ></textarea>
          <button type="submit" disabled={isProcessing}>
            전송
          </button>
        </form>
      </div>
      <div className="card">
        <h2>요약 요청하기</h2>
        <form onSubmit={getSummary}>
          <textarea
            name=""
            id=""
            style={{ width: "100%" }}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          ></textarea>
          <button type="submit" disabled={isProcessing}>
            전송
          </button>
        </form>
      </div>
      <div className="card">
        <h2>응답</h2>
        <Markdown remarkPlugins={[remarkGfm]}>{isProcessing ? "처리중..." : output}</Markdown>
      </div>
    </>
  );
}
