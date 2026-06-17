"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="center-page">
      <section className="message-card">
        <p className="eyebrow">UPSTREAM INTERRUPTED</p>
        <h1>数据源暂时没有回应。</h1>
        <p className="lede">系统没有用空数据掩盖错误。稍后重试，或在状态页检查快照。</p>
        <button className="button" onClick={reset}>重新请求</button>
      </section>
    </main>
  );
}
