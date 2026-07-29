import { useState } from "react";

const API_BASE = "/api/v1";
const CLIENT_ID = import.meta.env.VITE_CLIENT_ID;

export default function ApiTest() {
  const [question, setQuestion] = useState("");
  const [output, setOutput] = useState("아직 결과가 없습니다.");

  async function apiRequest(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, options);
    const data = await res.json();
    console.log(data);

    if (typeof data?.answer === "string") {
      return data.answer;
    }
    if (typeof data?.content === "string") {
      return data.content;
    }
    return JSON.stringify(data, null, 2);
  }
  async function getAnswer(e) {
    e.preventDefault();
    setOutput("처리중...");

    try {
      const queryString = new URLSearchParams({ content: question, client_id: CLIENT_ID }).toString();
      const data = await apiRequest(`/question?${queryString}`);
      setOutput(data);
    } catch (error) {
      console.error(error);
      setOutput(`${error.name}: ${error.message}`);
    }
  }

  return (
    <>
      <div className="card">
        <h2>응답 요청하기</h2>
        <p>클라이언트 ID: {CLIENT_ID ? "OK" : 없음}</p>
        <form onSubmit={getAnswer}>
          <textarea
            name=""
            id=""
            style={{ width: "100%" }}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          ></textarea>
          <button type="submit">전송</button>
        </form>
      </div>
      <div>
        <h2>응답</h2>
        <pre className="card">{output}</pre>
      </div>
    </>
  );
}
