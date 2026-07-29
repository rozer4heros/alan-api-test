import { useState } from "react";

const API_BASE = "/api/v1";
const CLIENT_ID = import.meta.env.VITE_CLIENT_ID;

export default function ApiTest() {
  const [question, setQuestion] = useState("");
  const [output, setOutput] = useState("아직 결과가 없습니다.");

  return (
    <>
      <div className="card">
        <h2>응답 요청하기</h2>
        <form>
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
