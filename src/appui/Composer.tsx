'use client';
/* ---------- سازندهٔ خاطره (شیت پایین‌رونده) — TSX ----------
   برچسب‌های اختصاصی + پیوست رسانه با MediaRecorder (دوربین/میکروفون وب‌ویو) */

import { useLayoutEffect, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { S } from '../strings';
import {
  fa, rm, D, heavy, fmtDate, addEntry, updateEntry, uid,
  loadCustomMoods, saveCustomMoods, setCustomMoodsCache, newCustomMood, MAX_CUSTOM_MOODS, MOOD_GRADS, MOODS,
  mediaPut, mediaDel, type Entry, type Cal, type Mood, type MediaItem, type MediaKind,
} from '../lib/lib';
import { IClose, IPen, ITrash, IPlus, IChevL, IChevR, ICamera, IFilm, IMic, IImage, IVideoFile, IAudioFile } from '../defs';

/* ذره‌های پخش‌شونده هنگام انتخاب حس — از طراحی اصلی (بدون innerHTML) */
function burst(el: HTMLElement, color?: string) {
  if (rm) return;
  const NS = 'http://www.w3.org/2000/svg';
  for (let i = 0; i < 7; i++) {
    const s = document.createElementNS(NS, 'svg');
    const u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#p');
    u.setAttribute('fill', color || '#fff');
    s.setAttribute('class', 'pt');
    s.append(u);
    el.append(s);
    const a = Math.PI * 2 * i / 7 + Math.random() * .5, d = 30 + Math.random() * 20;
    gsap.fromTo(s, { x: 0, y: 0, scale: .3, opacity: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d - 10, scale: 1, opacity: 0, duration: .9, ease: 'power2.out', onComplete: () => s.remove() });
  }
}

/* ---------- ضبطِ رسانه با MediaRecorder (ویدیو/ویس) ---------- */
async function openRecorder(kind: 'video' | 'audio', onErr?: (e: unknown) => void) {
  try {
    const stream = await navigator.mediaDevices.getUserMedia(kind === 'video'
      ? { video: { facingMode: 'environment' }, audio: true }
      : { audio: true });
    const rec = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.start(250);
    const stop = () => new Promise<Blob>(ok => {
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        ok(new Blob(chunks, { type: rec.mimeType || (kind === 'video' ? 'video/webm' : 'audio/webm') }));
      };
      rec.stop();
    });
    return { stop };
  } catch (e) { onErr && onErr(e); return null; }
}

const fmtSec = (s: number) => `${fa(Math.floor(s / 60))}:${fa(String(Math.floor(s % 60)).padStart(2, '0'))}`;

/* ---------- سازندهٔ خاطره ---------- */
export default function Composer({ editing, cal, onClose, onSaved, onToast }: {
  editing: Entry | null; cal: Cal; onClose: () => void; onSaved: () => void; onToast: (m: string) => void;
}) {
  const [text, setText] = useState(editing ? editing.text : '');
  const [mood, setMood] = useState(editing ? editing.mood : 'sun');
  const [custom, setCustom] = useState<Mood[]>([]);
  const [manage, setManage] = useState(false);
  const [mform, setMform] = useState<{ id?: string; emoji: string; label: string; gi: number } | null>(null);
  const [atts, setAtts] = useState<(MediaItem & { url?: string | null })[]>(editing && editing.media ? editing.media.map(m => ({ ...m })) : []);
  const [rec, setRec] = useState<{ kind: 'video' | 'audio'; t0: number } | null>(null);
  const [recSec, setRecSec] = useState(0);
  const comp = useRef<HTMLDivElement>(null), scrim = useRef<HTMLDivElement>(null), ta = useRef<HTMLTextAreaElement>(null);
  const recRef = useRef<{ stop: () => Promise<Blob> } | null>(null);
  const savedRef = useRef(false);
  const newIdsRef = useRef<string[]>([]);
  const inPhoto = useRef<HTMLInputElement>(null), inCap = useRef<HTMLInputElement>(null), inVideo = useRef<HTMLInputElement>(null), inAudio = useRef<HTMLInputElement>(null);

  /* لود برچسب‌های سفارشی (async — در تاوری از fs) */
  useEffect(() => {
    let live = true;
    (async () => {
      const list = await loadCustomMoods();
      if (live) { setCustom(list); setCustomMoodsCache(list); }
    })();
    return () => { live = false; };
  }, []);

  /* شش حس پیش‌فرض + برچسب‌های سفارشی — مثل وب اصلی: allMoods().slice(0,6) همیشه ۶ پیش‌فرض است */
  const moods = [...MOODS, ...custom];

  /* پیش‌نمایش عکس‌های خاطرهٔ قدیمی */
  useEffect(() => {
    let live = true;
    atts.filter(a => a.kind === 'photo' && !a.url).forEach(a => {
      void import('../lib/lib').then(({ mediaURL }) => mediaURL(a.id, 'photo').then(u => { if (live && u) setAtts(cur => cur.map(x => x.id === a.id ? { ...x, url: u } : x)); }));
    });
    return () => { live = false; };
  }, [atts.length]);

  /* تایمر ضبط */
  useEffect(() => {
    if (!rec) return;
    const iv = setInterval(() => setRecSec((Date.now() - rec.t0) / 1000 | 0), 300);
    return () => clearInterval(iv);
  }, [rec]);

  useLayoutEffect(() => {
    const c = comp.current, s = scrim.current;
    if (!c || !s) return;
    gsap.set(c, { yPercent: 110, visibility: 'hidden' });
    gsap.set(s, { visibility: 'hidden', opacity: 0 });
    gsap.to(s, { visibility: 'visible', opacity: 1, duration: .4 * D });
    gsap.to(c, { yPercent: 0, visibility: 'visible', duration: .9 * D, ease: 'expo.out', onComplete: () => ta.current && ta.current.focus({ preventScroll: true }) });
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    addEventListener('keydown', k);
    const v = window.visualViewport;
    const kb = () => { if (v) document.documentElement.style.setProperty('--kb', Math.max(0, innerHeight - v.height - v.offsetTop) + 'px'); };
    if (v) { v.addEventListener('resize', kb); v.addEventListener('scroll', kb); }
    return () => {
      removeEventListener('keydown', k);
      if (v) { v.removeEventListener('resize', kb); v.removeEventListener('scroll', kb); }
      document.documentElement.style.removeProperty('--kb');
    };
  }, []);

  /* بستن: پیوست‌های تازه‌ای که ذخیره نشدند پاک می‌شوند */
  const cleanup = () => {
    if (!savedRef.current) newIdsRef.current.forEach(id => void mediaDel(id));
  };

  const close = () => {
    if (recRef.current) void stopRec();
    cleanup();
    const c = comp.current, s = scrim.current;
    if (!c || !s) return;
    gsap.to(s, { opacity: 0, duration: .35 * D, onComplete: onClose });
    gsap.to(c, { yPercent: 110, duration: .55 * D, ease: 'power3.in' });
  };

  /* ---------- برچسب‌های اختصاصی ---------- */
  const persistMoods = (list: Mood[]) => { setCustom(list); setCustomMoodsCache(list); void saveCustomMoods(list); };

  const saveMoodForm = () => {
    if (!mform || !mform.label.trim()) { onToast(S.comp.moodTooShort); return; }
    if (!mform.id && custom.length >= MAX_CUSTOM_MOODS) { onToast(S.comp.moodLimit); return; }
    if (mform.id) {
      persistMoods(custom.map(m => m.id === mform.id ? { ...m, label: mform.label.trim().slice(0, 18), emoji: (mform.emoji || m.emoji).slice(0, 3), grad: MOOD_GRADS[mform.gi % MOOD_GRADS.length] } : m));
    } else {
      const m = newCustomMood(mform.label, mform.emoji, mform.gi);
      persistMoods([...custom, m]);
      setMood(m.id);
    }
    setMform(null);
  };

  const delMood = (id: string) => {
    persistMoods(custom.filter(m => m.id !== id));
    if (mood === id) setMood('sun');
    onToast(S.comp.moodDel);
  };

  const moveMood = (id: string, dir: number) => {
    const i = custom.findIndex(m => m.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= custom.length) return;
    const list = custom.slice();
    [list[i], list[j]] = [list[j], list[i]];
    persistMoods(list);
  };

  /* ---------- پیوست‌ها ---------- */
  const MAXB = 50 * 1024 * 1024;

  const attachFile = async (file: File | Blob, kind: MediaKind, name?: string) => {
    if (!file) return;
    if (file.size > MAXB) { onToast(S.comp.medTooBig); return; }
    const id = 'm' + uid();
    const fallback = S.comp['med' + (kind === 'photo' ? 'Photo' : kind === 'video' ? 'Video' : 'Voice') as 'medPhoto' | 'medVideo' | 'medVoice'];
    const label = (name || fallback).slice(0, 28);
    try { await mediaPut(id, file); } catch { onToast('ذخیرهٔ فایل ممکن نشد'); return; }
    newIdsRef.current.push(id);
    setAtts(cur => [...cur, {
      id, kind, label, size: file.size,
      url: kind === 'photo' ? URL.createObjectURL(file) : null,
      ms: 0,
    }]);
  };

  const startRec = async (kind: 'video' | 'audio') => {
    if (recRef.current) return;
    const r = await openRecorder(kind, () => onToast(S.comp.medCamErr));
    if (!r) return;
    recRef.current = r;
    setRec({ kind, t0: Date.now() });
  };

  const stopRec = async () => {
    const r = recRef.current;
    if (!r) return;
    const dur = rec ? (Date.now() - rec.t0) / 1000 : 0;
    recRef.current = null;
    setRec(null);
    setRecSec(0);
    const blob = await r.stop();
    if (blob && blob.size) await attachFile(blob, blob.type.startsWith('video') ? 'video' : 'audio');
  };

  const removeAtt = (id: string) => {
    setAtts(cur => cur.filter(a => a.id !== id));
    void mediaDel(id);
    newIdsRef.current = newIdsRef.current.filter(x => x !== id);
    onToast(S.comp.medRemoved);
  };

  /* ---------- ذخیره ---------- */
  const save = async () => {
    const t = text.replace(/\s+/g, ' ').trim();
    if (!t) { onToast(S.comp.empty); return; }
    const media: MediaItem[] = atts.map(({ id, kind, label, size, ms }) => ({ id, kind, label, size, ms }));
    savedRef.current = true;
    if (editing) { await updateEntry(editing.id, { text: t, mood, media }); onToast(S.tl.updated); }
    else { await addEntry(t, mood, media); onToast(S.tl.saved); }
    onSaved();
  };

  const onRec = rec ? () => void stopRec() : () => void startRec('video');
  const onRecVoice = rec ? () => void stopRec() : () => void startRec('audio');
  const recordingKind = rec && rec.kind;

  return (
    <>
      <div className="scrim" ref={scrim} onClick={close} />
      <div className="comp" ref={comp} role="dialog" aria-modal="true" aria-label={S.comp.title}>
        <button className="xbtn" type="button" onClick={close} aria-label={S.comp.close}><IClose /></button>
        <h2>{editing ? S.comp.editTitle : S.comp.title}</h2>
        <div className="moods" role="radiogroup" aria-label="حسِ امروز">
          {moods.map(m => (
            <button key={m.id} type="button" role="radio" aria-checked={mood === m.id}
              className={'mchip' + (mood === m.id ? ' on' : '')} style={{ '--g': m.grad } as React.CSSProperties}
              onClick={e => { setMood(m.id); burst(e.currentTarget); }}>
              <i>{m.emoji}</i><span>{m.label}</span>
            </button>
          ))}
          <button type="button" className={'mchip madd' + (mform && !mform.id ? ' on' : '')}
            aria-label={S.comp.moodAdd} title={S.comp.moodAdd}
            onClick={() => setMform({ emoji: '', label: '', gi: custom.length % MOOD_GRADS.length })}>
            <IPlus /><span>{S.comp.moodAdd}</span>
          </button>
          {custom.length > 0 && (
            <button type="button" className={'mchip mmanage' + (manage ? ' on' : '')}
              aria-pressed={manage} aria-label={S.comp.moodManage} title={S.comp.moodManage}
              onClick={() => setManage(v => !v)}>
              <IPen /><span>{manage ? S.comp.moodManageOff : S.comp.moodManage}</span>
            </button>
          )}
        </div>

        {mform && (
          <div className="moodform" role="form" aria-label={mform.id ? S.comp.moodEdit : S.comp.moodAdd}>
            <input className="mf-emoji" maxLength={3} value={mform.emoji} placeholder="✦"
              aria-label={S.comp.moodEmoji}
              onChange={e => setMform({ ...mform, emoji: e.target.value })} />
            <input className="mf-name" maxLength={18} value={mform.label} placeholder={S.comp.moodNamePh}
              aria-label={S.comp.moodName}
              onChange={e => setMform({ ...mform, label: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && saveMoodForm()} />
            <div className="mf-colors" role="radiogroup" aria-label="رنگ برچسب">
              {MOOD_GRADS.map((g, i) => (
                <button key={i} type="button" role="radio" aria-checked={mform.gi === i}
                  className={'sw' + (mform.gi === i ? ' on' : '')} style={{ background: g }}
                  onClick={() => setMform({ ...mform, gi: i })} aria-label={'رنگ ' + fa(i + 1)} />
              ))}
            </div>
            <div className="mf-acts">
              <button type="button" className="mf-ok" onClick={saveMoodForm}>{S.comp.moodSave}</button>
              <button type="button" className="mf-no" onClick={() => setMform(null)}>{S.comp.moodCancel}</button>
            </div>
          </div>
        )}

        {manage && !mform && (
          <ul className="mlist" aria-label={S.comp.moodManage}>
            {custom.map((m, i) => (
              <li key={m.id}>
                <span className="mdot" style={{ background: m.grad }}><i>{m.emoji}</i></span>
                <b>{m.label}</b>
                <span className="ml-acts">
                  <button type="button" disabled={i === 0} onClick={() => moveMood(m.id, -1)} aria-label="جابه‌جایی به راست"><IChevR /></button>
                  <button type="button" disabled={i === custom.length - 1} onClick={() => moveMood(m.id, 1)} aria-label="جابه‌جایی به چپ"><IChevL /></button>
                  <button type="button" onClick={() => setMform({ id: m.id, emoji: m.emoji, label: m.label, gi: Math.max(0, MOOD_GRADS.indexOf(m.grad)) })} aria-label="ویرایش برچسب"><IPen /></button>
                  <button type="button" className="ml-del" onClick={() => delMood(m.id)} aria-label="حذف برچسب"><ITrash /></button>
                </span>
              </li>
            ))}
          </ul>
        )}

        <textarea className="ta" ref={ta} rows={4} maxLength={280} value={text}
          placeholder={S.comp.ph} aria-label={S.comp.title}
          onChange={e => setText(e.target.value)} />

        {/* ---------- پیوست رسانه: ضبط و آپلود ---------- */}
        <div className="mediarow" role="toolbar" aria-label="افزودن عکس، فیلم و ویس">
          <button type="button" className={'mbtn' + (recordingKind === 'video' ? ' rec' : '')}
            aria-pressed={recordingKind === 'video'} onClick={onRec}
            disabled={!!rec && recordingKind !== 'video'}>
            <IFilm />{recordingKind === 'video' ? <><i className="rdot" /><span className="rt">{fmtSec(recSec)}</span></> : <span>{S.comp.medVideo}</span>}
          </button>
          <button type="button" className={'mbtn' + (recordingKind === 'audio' ? ' rec' : '')}
            aria-pressed={recordingKind === 'audio'} onClick={onRecVoice}
            disabled={!!rec && recordingKind !== 'audio'}>
            <IMic />{recordingKind === 'audio' ? <><i className="rdot" /><span className="rt">{fmtSec(recSec)}</span></> : <span>{S.comp.medVoice}</span>}
          </button>
          <button type="button" className="mbtn" onClick={() => inCap.current?.click()} disabled={!!rec}>
            <ICamera /><span>{S.comp.medPhoto}</span>
          </button>
          <button type="button" className="mbtn" onClick={() => inPhoto.current?.click()} disabled={!!rec}>
            <IImage /><span>{S.comp.medPhotoUp}</span>
          </button>
          <button type="button" className="mbtn" onClick={() => inVideo.current?.click()} disabled={!!rec}>
            <IVideoFile /><span>{S.comp.medVideoUp}</span>
          </button>
          <button type="button" className="mbtn" onClick={() => inAudio.current?.click()} disabled={!!rec}>
            <IAudioFile /><span>{S.comp.medVoiceUp}</span>
          </button>
        </div>

        {atts.length > 0 && (
          <div className="attrow" aria-label="پیوست‌ها">
            {atts.map(a => a.kind === 'photo' && a.url ? (
              <span key={a.id} className="att att-img">
                <img src={a.url} alt={a.label} />
                <button type="button" className="att-x" onClick={() => removeAtt(a.id)} aria-label="حذف پیوست"><IClose /></button>
              </span>
            ) : (
              <span key={a.id} className="att att-chip">
                <i>{a.kind === 'video' ? '🎞' : '🎙'}</i><span>{a.label}</span>
                <button type="button" className="att-x" onClick={() => removeAtt(a.id)} aria-label="حذف پیوست"><IClose /></button>
              </span>
            ))}
          </div>
        )}

        {/* ورودی‌های مخفی انتخاب فایل */}
        <input type="file" accept="image/*" capture="environment" hidden ref={inCap}
          onChange={e => { const f = e.target.files?.[0]; if (f) void attachFile(f, 'photo', f.name); e.target.value = ''; }} aria-hidden="true" tabIndex={-1} />
        <input type="file" accept="image/*" hidden ref={inPhoto} multiple
          onChange={e => { Array.from(e.target.files ?? []).forEach(f => void attachFile(f, 'photo', f.name)); e.target.value = ''; }} aria-hidden="true" tabIndex={-1} />
        <input type="file" accept="video/*" hidden ref={inVideo}
          onChange={e => { const f = e.target.files?.[0]; if (f) void attachFile(f, 'video', f.name); e.target.value = ''; }} aria-hidden="true" tabIndex={-1} />
        <input type="file" accept="audio/*" hidden ref={inAudio}
          onChange={e => { const f = e.target.files?.[0]; if (f) void attachFile(f, 'audio', f.name); e.target.value = ''; }} aria-hidden="true" tabIndex={-1} />

        <div className="cf">
          <span>{editing ? fmtDate(editing.createdAt, cal) : S.comp.hint}</span>
          <span>{fa(text.length)} / ۲۸۰</span>
        </div>
        {heavy(text) && <div className="care">{S.care}</div>}
        <button className="cta send" type="button" disabled={!text.trim()} onClick={() => void save()}>
          <span className="shine" />{editing ? S.comp.save : S.comp.send}
        </button>
      </div>
    </>
  );
}
