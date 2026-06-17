import Link from "next/link";

export default function NotFound() {
  return (
    <main className="center-page">
      <section className="message-card">
        <p className="eyebrow">404 / OFFSIDE</p>
        <h1>这个页面越位了。</h1>
        <Link className="button" href="/">回到赛况中心</Link>
      </section>
    </main>
  );
}
