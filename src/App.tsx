import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ArrowUpRight, Check, Copy, Heart, Menu, Printer, Send, ShieldCheck, X } from "lucide-react";
type Note = { id: string; full_name: string; message: string; created_at: string };
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const initialNotes: Note[] = [
  { id: "peter-initial", full_name: "Peter N. Kiriro", message: "Isaiah, I am so sorry for your loss. Keeping you and your family in my thoughts and prayers.", created_at: "2026-12-29T09:00:00+03:00" },
  { id: "kelvin-initial", full_name: "Kelvin Waweru", message: "All will be well sir.", created_at: "2026-12-30T09:00:00+03:00" }
];

const coverMessage = `Dear Isaiah,

Please accept our deepest condolences on the passing of your father. We are all thinking of you and your family during this difficult time.

On behalf of the entire DAS Department Team, please find attached our collective condolence card, containing heartfelt messages from your colleagues, together with a small token of support that we have put together for you and your family.

There is no need to reply right now. Please take all the time you need with your loved ones, and know that we are here whenever you are ready.

Warm regards,

Peter N. Kiriro
DAS Department Team`;

function App() {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const live = Boolean(supabase);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const load = async () => {
      const { data, error } = await supabase!.from("condolence_messages")
        .select("id, full_name, message, created_at")
        .eq("approved", true).order("created_at", { ascending: true });
      if (!error && data && active) setNotes(data as Note[]);
      else if (error) console.error("Unable to load messages:", error.message);
    };
    void load();
    const channel = supabase.channel("approved-condolence-messages")
      .on("postgres_changes", { event: "*", schema: "public", table: "condolence_messages" }, () => void load())
      .subscribe();
    return () => { active = false; void supabase!.removeChannel(channel); };
  }, []);

  const sortedNotes = useMemo(() => [...notes].sort((a,b) => a.created_at.localeCompare(b.created_at)), [notes]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus("");
    const cleanName = name.trim();
    const cleanMessage = message.trim();
    if (!cleanName || !cleanMessage) { setStatus("Please enter your name and a message before submitting."); return; }
    if (cleanName.length > 90 || cleanMessage.length > 500) { setStatus("Please keep your name under 90 characters and your message under 500 characters."); return; }
    if (!supabase) {
      setStatus("The message service is not connected yet. Please ask the page administrator to complete the Supabase setup.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("condolence_messages").insert({ full_name: cleanName, message: cleanMessage });
    setBusy(false);
    if (error) {
      setStatus(error.message.includes("duplicate") ? "It looks like this message has already been submitted." : "We couldn't submit your message. Please try again shortly.");
      return;
    }
    setName(""); setMessage("");
    setStatus("Thank you. Your message has been received and will appear once it has been reviewed.");
  }

  async function copyCover() {
    try {
      await navigator.clipboard.writeText(coverMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch { setCopied(false); }
  }

  return (
    <div id="top">
      <a className="skip" href="#our-message">Skip to the message</a>
      <header className="nav">
        <a className="brand" href="#top" aria-label="Letshego Kenya Limited DAS Department home">
<img
  src="/letshego-logo.png"
  alt="Letshego"
  className="letshego-logo"
/>          <span><strong>Letshego</strong><small>Kenya Limited · DAS Department</small></span>
        </a>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X/> : <Menu/>}</button>
        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#our-message" onClick={() => setMenuOpen(false)}>Our message</a>
          <a href="#peter" onClick={() => setMenuOpen(false)}>Opening note</a>
          <a href="#leave-a-message" onClick={() => setMenuOpen(false)}>Your words</a>
          <a href="#message-register" onClick={() => setMenuOpen(false)}>Team</a>
          <a href="#with-you" onClick={() => setMenuOpen(false)}>With you</a>
          <a className="nav-cta" href="#leave-a-message" onClick={() => setMenuOpen(false)}>Leave a message <ArrowUpRight size={15}/></a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="candle candle-one"><i/></div><div className="candle candle-two"><i/></div><div className="candle candle-three"><i/></div>
          <div className="hero-shade"/>
          <div className="hero-content">
            <div className="eyebrow"><span/> A message of comfort <span/></div>
<div className="hero-monogram">
  <img
    src="/letshego-logo.png"
    alt="Letshego"
    className="letshego-hero-logo"
  />
</div>            <p className="hero-kicker">Sending love and comfort</p>
            <h1>Thinking of You</h1>
            <p className="hero-name">Isaiah Onyango</p>
            <div className="gold-rule"/>
            <p className="hero-sub">With heartfelt sympathy from your<br className="desktop"/> DAS Department family.</p>
            <a className="scroll-cue" href="#our-message">Read our message <span>↓</span></a>
          </div>
          <div className="hero-bottom">LETSHEGO KENYA LIMITED <span>·</span> DAS DEPARTMENT</div>
        </section>

        <section className="intro section-wrap" id="our-message">
          <div className="section-label"><span>01</span> FROM YOUR COLLEAGUES</div>
          <div className="intro-grid">
            <div><p className="overline">A message for Isaiah</p><h2>Dear Isaiah,</h2></div>
            <div className="intro-copy">
              <p>We were so sorry to hear about the passing of your father. Please accept our deepest condolences during this very difficult time.</p>
              <p>Wishing you and your family comfort, strength, and peace as you navigate this loss. Please know that your entire team is thinking of you and supporting you from afar.</p>
              <p className="signoff">With heartfelt sympathy,</p>
              <strong className="team-sign">DAS Department Team</strong>
            </div>
          </div>
        </section>

        <section className="opening-note" id="peter">
          <div className="opening-inner">
            <div className="section-label light"><span>02</span> OPENING NOTE</div>
            <div className="quote-mark">“</div>
            <h2>From Peter N. Kiriro</h2>
            <blockquote>Isaiah, I am so sorry for your loss. Keeping you and your family in my thoughts and prayers.</blockquote>
            <div className="note-author">Peter N. Kiriro</div>
            <div className="note-date">29 December 2026</div>
          </div>
        </section>

        <section className="contribute section-wrap" id="leave-a-message">
          <div className="section-label"><span>03</span> YOUR WORDS</div>
          <div className="contribute-heading"><div><p className="overline">A few words can mean so much</p><h2>Leave Isaiah<br/>a Message</h2></div>
            <p className="contribute-desc">Share a few words of comfort, encouragement or support. Your message will become part of the collective message from the DAS Department Team.</p>
          </div>
          <div className="deadline"><Heart size={17}/><span>Please share your message by <strong>Friday, 4 January 2027.</strong></span></div>
          <form className="message-form" onSubmit={submit}>
            <label>Your Full Name<input value={name} onChange={e => setName(e.target.value)} maxLength={90} placeholder="Enter your name" autoComplete="name" required/></label>
            <label>Your Message<textarea value={message} onChange={e => setMessage(e.target.value)} maxLength={500} rows={5} placeholder="Write your personal message to Isaiah and his family..." required/></label>
            <div className="form-meta"><span>{message.length} / 500</span><span>Please don’t include phone numbers or private details.</span></div>
            {status && <div className={status.startsWith("Thank") ? "form-status success" : "form-status"} role="status">{status}</div>}
            <button className="submit-btn" type="submit" disabled={busy}>{busy ? "Submitting..." : "Submit My Message"} <Send size={16}/></button>
            <p className="privacy"><ShieldCheck size={15}/> Anyone with this link can read the card. Messages are reviewed before appearing in the team register.</p>
          </form>
        </section>

        <section className="register" id="message-register">
          <div className="register-inner">
            <div className="section-label light"><span>04</span> HELD WITH CARE</div>
            <div className="register-head"><div><p className="overline">Words of comfort and support</p><h2>Messages from<br/>the Team</h2></div><div className="note-count"><strong>{sortedNotes.length}</strong><span>notes of<br/>support</span></div></div>
            <div className="message-grid">
              {sortedNotes.map((note) => <article className="message-card" key={note.id}><div className="card-quote">“</div><p>{note.message}</p><strong>{note.full_name}</strong></article>)}
            </div>
            {!live && <p className="setup-note">Preview mode: connect Supabase to enable live submissions and shared message storage.</p>}
          </div>
        </section>


<button
  className="outline-btn print-register-btn"
  onClick={() => window.print()}
>
  <Printer size={16} />
  Print Condolence Register
</button>

<button
  className="outline-btn print-register-btn"
  onClick={() => window.print()}
>
  <Printer size={16} /> Print Team Register
</button>


        <section className="with-you section-wrap" id="with-you">
          <div className="section-label"><span>05</span> WITH YOU</div>
          <div className="with-you-content">
            <p className="overline">Held in thought and care</p><h2>We are here<br/>with you.</h2>
            <p className="with-you-lead">Isaiah, our hearts are with you.</p>
            <p>Please accept our deepest condolences on the passing of your father. We are all thinking of you and your family during this difficult time.</p>
            <p>On behalf of the entire DAS Department Team, please find attached our collective condolence card, containing heartfelt messages from your colleagues, together with a small token of support that we have put together for you and your family.</p>
            <p>There is no need to reply right now. Please take all the time you need with your loved ones, and know that we are here whenever you are ready.</p>
            <p className="signoff">Warm regards,</p><strong>Peter N. Kiriro</strong><span className="role">DAS Department Team</span>
            <div className="cover-actions"><button className="outline-btn" onClick={copyCover}>{copied ? <Check size={16}/> : <Copy size={16}/>} {copied ? "Copied" : "Copy cover message"}</button><button className="outline-btn" onClick={() => window.print()}><Printer size={16}/> Print card</button></div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-candles"><div className="candle"><i/></div><div className="candle"><i/></div><div className="candle"><i/></div></div>
        <div className="footer-content"><div className="footer-brand"><img
  src="/letshego-logo.png"
  alt="Letshego"
  className="letshego-logo"
/><span><strong>Letshego</strong><small>Kenya Limited · DAS Department</small></span></div>
          <p>During difficult moments, the strength of a team<br/>is found in the support we give one another.</p>
          <em>With love, sympathy and solidarity,</em><strong>DAS Department Team</strong>
          <small className="copyright">LETSHEGO KENYA LIMITED · WITH CARE AND SOLIDARITY</small>
        </div>
      </footer>
    </div>
  );
}
export default App;
