import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SAMPLE_EMAILS } from "@/lib/uw/email";
import { useUw } from "@/lib/uw/store";
import { Bi } from "@/components/bi";
import { AccountList } from "@/components/account-list";
import { Button } from "@/components/ui";

export const Route = createFileRoute("/")({ component: Inbox });

function Inbox() {
  const navigate = useNavigate();
  const ingestEmail = useUw((s) => s.ingestEmail);
  const accounts = useUw((s) => s.accounts ?? []);
  const cases = useUw((s) => s.cases);
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");

  function openEmail(raw: string, name: string) {
    const id = ingestEmail(raw, name);
    if (!id) {
      setError("unreadable");
      return;
    }
    setError("");
    void navigate({ to: "/accounts/$accountId", params: { accountId: id } });
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8">
      <Bi
        zh={<h1 className="font-serif text-3xl sm:text-4xl">把整封電郵放進來</h1>}
        en={<h1 className="font-serif text-3xl sm:text-4xl">Drop in the whole email</h1>}
      />
      <Bi
        zh={<p className="text-sm text-muted">經紀或客戶的風險資料，可以是問卷、現有保單的續保，或一個新報價。讀完會出這個帳戶的風險摘要，並列出要留意的轉介。助手、評估、轉介、情景同指引庫仍然在左欄。</p>}
        en={<p className="text-sm text-muted">Risk information from a broker or client: a questionnaire, a policy coming up for renewal, or a new quote. The result is one account risk summary, plus the referral checks to look at. Assistant, assessment, referral, scenarios and the library stay in the menu.</p>}
      />
      <label
        className={`grid min-h-36 cursor-pointer place-items-center rounded-lg border border-dashed px-4 py-8 text-center ${over ? "border-copper bg-raised" : "border-line bg-surface"}`}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          const file = event.dataTransfer.files[0];
          if (file) void readFile(file, setText, setFileName, setError);
        }}
      >
        <input
          type="file"
          accept=".txt,.eml,.html,.htm,text/plain"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void readFile(file, setText, setFileName, setError);
            event.target.value = "";
          }}
        />
        <span>
          <span className="block text-sm">放下電郵檔，或按這裏選擇</span>
          <span className="mt-1 block text-sm text-muted">Drop the email file, or click to choose it</span>
          {fileName ? <span className="mt-2 block text-xs text-copper">{fileName}</span> : null}
        </span>
      </label>
      <label className="grid gap-2 text-sm">
        <span>
          <span className="block">或者貼上電郵全文</span>
          <span className="text-muted">Or paste the whole email</span>
        </span>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="min-h-40 rounded-md border border-line bg-bg px-3 py-2"
        />
      </label>
      {error ? (
        <Bi
          zh={<p className="text-sm text-terra">讀不到這份文字。請貼上電郵內容，或改用 .eml / .txt。</p>}
          en={<p className="text-sm text-terra">This file could not be read as text. Paste the email, or use a .eml / .txt file.</p>}
        />
      ) : null}
      <div>
        <Button type="button" variant="primary" disabled={!text.trim()} onClick={() => openEmail(text, fileName || "Pasted email")}>
          讀取並出摘要
        </Button>
        <p className="mt-2 text-xs text-muted">Read and summarise</p>
      </div>
      <section className="grid gap-2">
        <Bi
          zh={<h2 className="font-serif text-2xl">先看示範</h2>}
          en={<h2 className="font-serif text-2xl">Or open a sample</h2>}
        />
        {SAMPLE_EMAILS.map((sample) => (
          <button
            key={sample.id}
            type="button"
            className="min-h-11 rounded-lg border border-line bg-surface px-4 py-3 text-left"
            onClick={() => openEmail(sample.text, sample.fileName)}
          >
            <span className="block text-sm">{sample.zh}</span>
            <span className="block text-sm text-muted">{sample.en}</span>
          </button>
        ))}
      </section>
      {accounts.length > 0 ? (
        <section className="grid gap-3">
          <Bi
            zh={<h2 className="font-serif text-2xl">最近的帳戶</h2>}
            en={<h2 className="font-serif text-2xl">Recent accounts</h2>}
          />
          <AccountList accounts={accounts.slice(0, 5)} cases={cases} />
        </section>
      ) : null}
    </div>
  );
}

function readFile(
  file: File,
  setText: (value: string) => void,
  setFileName: (value: string) => void,
  setError: (value: string) => void,
) {
  const reader = new FileReader();
  reader.onload = () => {
    const value = typeof reader.result === "string" ? reader.result : "";
    setFileName(file.name);
    setText(value);
    setError("");
  };
  reader.onerror = () => setError("unreadable");
  reader.readAsText(file);
}
