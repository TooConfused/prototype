// app.jsx - lightweight React SPA (prototype only, in-browser Babel)

const { useState } = React;

// Helper: shuffle array (Fisher-Yates)
function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}

// Global sample topics (used by Topics, Review, Flashcards)
const SAMPLE_TOPICS = [
  {id:1,title:'Basics - Greetings', fav:true, description:'Từ vựng chào hỏi cơ bản.', words:[
    {en:'Hello',vi:'Xin chào',ipa:'həˈləʊ',pos:'interj',example:'Hello! How are you?'},
    {en:'Good morning',vi:'Chào buổi sáng',ipa:'ɡʊd ˈmɔːrnɪŋ',pos:'phrase',example:'Good morning, everyone.'}
  ]},
  {id:2,title:'Food & Drink', fav:false, description:'Từ vựng về thức ăn và đồ uống.', words:[
    {en:'Bread',vi:'Bánh mì',ipa:'brɛd',pos:'noun',example:'I like fresh bread.'},
  ]},
  {id:3,title:'Travel', fav:false, description:'Từ vựng liên quan đến du lịch.', words:[
    {en:'Ticket',vi:'Vé',ipa:'ˈtɪkɪt',pos:'noun',example:'Can I buy a ticket?'}
  ]},
  {id:4,title:'Work & Office', fav:true, description:'Từ vựng công sở.', words:[
    {en:'Meeting',vi:'Cuộc họp',ipa:'ˈmiːtɪŋ',pos:'noun',example:'We have a meeting at 10.'}
  ]}
];

// Sample tutors for tutoring scheduling (UC-LT-01)
const SAMPLE_TUTORS = [
  { id: 1, name: 'Ms. Lan', rating: 4.8, slots: ['2025-11-20 10:00','2025-11-20 14:00','2025-11-21 09:00'] },
  { id: 2, name: 'Mr. John', rating: 4.6, slots: ['2025-11-20 10:00','2025-11-21 11:00'] },
  { id: 3, name: 'Ms. Mai', rating: 4.9, slots: ['2025-11-21 09:00','2025-11-21 15:00'] }
];

function Toast({ text }){
  if(!text) return null;
  return (
    <div className="toast show">{text}</div>
  );
}

function Input({label, id, type='text', ...rest}){
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} type={type} {...rest} />
      <div className="error" data-for={id}></div>
    </div>
  );
}

function TopicModal({open, topic, onClose}){
  if(!open) return null;
  // topic.words can be an array of vocab entries
  return (
    <div className="modal" aria-hidden={!open}>
      <div className="modal-content card">
        <h2>{topic.title}</h2>
        <p className="muted">{topic.description}</p>
        {topic.words && topic.words.length > 0 && (
          <div style={{marginTop:12}}>
            <h4>Từ vựng</h4>
            <ul style={{listStyle:'none',padding:0,margin:0,display:'grid',gap:8}}>
              {topic.words.map(w => (
                <li key={w.en} style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <div>
                    <div style={{fontWeight:700}}>{w.en} <span style={{fontWeight:400,color:'#6b7280'}}>/{w.ipa || '--'}/</span></div>
                    <div className="muted" style={{fontSize:13}}>{w.vi} • {w.pos}</div>
                  </div>
                  <div style={{display:'flex',gap:8}}>
                    <button className="btn" onClick={()=>{
                      // open word modal via custom event on window (simple communication)
                      const ev = new CustomEvent('openWord', { detail: { word: w } });
                      window.dispatchEvent(ev);
                    }}>Chi tiết</button>
                    <button className="btn" onClick={()=>{ const u = new SpeechSynthesisUtterance(w.en); speechSynthesis.speak(u); }}>🔊</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:12}}>
          <button className="btn" onClick={onClose}>Đóng</button>
          <button className="btn" onClick={()=>{ const ev = new CustomEvent('startFlashcards',{ detail:{ topic } }); window.dispatchEvent(ev); onClose(); }}>Flashcards</button>
          <button className="btn primary" onClick={()=>{ alert('Bắt đầu học: '+topic.title); onClose(); }}>Bắt đầu học</button>
        </div>
      </div>
    </div>
  );
}

function Flashcards({topic, onBack}){
  const key = `flash_progress_${topic?.id}`;
  const words = topic?.words || [];
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownMap, setKnownMap] = useState(() => {
    try{
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : {};
    }catch(e){ return {}; }
  });

  React.useEffect(()=>{
    setIndex(0); setFlipped(false);
  }, [topic]);

  function saveProgress(map){
    setKnownMap(map);
    try{ localStorage.setItem(key, JSON.stringify(map)); }catch(e){}
  }

  function markKnown(isKnown){
    if(!words[index]) return;
    const w = words[index];
    const next = { ...knownMap, [w.en]: !!isKnown };
    saveProgress(next);
    setFlipped(false);
    setIndex(i => Math.min(i+1, words.length));
  }

  const knownCount = Object.values(knownMap).filter(Boolean).length;

  if(!topic || !words || words.length === 0){
    return (
      <div className="auth-container">
        <div className="card">
          <h1>Flashcards</h1>
          <p className="muted">Không có dữ liệu để học.</p>
          <div style={{marginTop:12}}>
            <button className="btn" onClick={onBack}>Quay lại</button>
          </div>
        </div>
      </div>
    );
  }

  if(index >= words.length){
    return (
      <div className="auth-container">
        <div className="card">
          <h1>Flashcards - Kết quả</h1>
          <p className="muted">Bạn đã hoàn thành bộ này.</p>
          <p>Đã biết: {knownCount} / {words.length}</p>
          <div style={{display:'flex',gap:8,marginTop:12}}>
            <button className="btn" onClick={()=>{ setIndex(0); setKnownMap({}); try{ localStorage.removeItem(key); }catch(e){} }}>Làm lại</button>
            <button className="btn" onClick={onBack}>Quay lại</button>
          </div>
        </div>
      </div>
    );
  }

  const w = words[index];

  return (
    <div className="auth-container">
      <div className="card">
        <h1>Flashcards: {topic.title}</h1>
        <p className="muted">Thẻ {index+1} / {words.length} • Đã biết: {knownCount}</p>

        <div className="card" style={{padding:20,marginTop:12,cursor:'pointer'}} onClick={()=>setFlipped(f=>!f)}>
          {!flipped ? (
            <div style={{fontSize:22,fontWeight:700}}>{w.en}</div>
          ) : (
            <div>
              <div style={{fontSize:18,fontWeight:700}}>{w.vi} <span style={{fontWeight:400,color:'#6b7280'}}>/ {w.ipa || '--'} /</span></div>
              <div style={{marginTop:8}}><strong>Ví dụ:</strong> {w.example || '—'}</div>
            </div>
          )}
        </div>

        <div style={{display:'flex',gap:8,marginTop:12}}>
          <button className="btn" onClick={()=>markKnown(false)}>Chưa biết</button>
          <button className="btn primary" onClick={()=>markKnown(true)}>Đã biết</button>
          <button className="btn" onClick={()=>{ const u = new SpeechSynthesisUtterance(w.en); speechSynthesis.speak(u); }}>🔊</button>
        </div>
      </div>
    </div>
  );
}

function WordModal({open, word, onClose}){
  const [err, setErr] = useState('');
  if(!open) return null;
  if(!word){
    return (
      <div className="modal" aria-hidden={!open}>
        <div className="modal-content card">
          <h2>Lỗi</h2>
          <p className="muted">Từ không khả dụng hoặc đã bị xoá.</p>
          <div style={{display:'flex',justifyContent:'flex-end',marginTop:12}}>
            <button className="btn" onClick={onClose}>Đóng</button>
          </div>
        </div>
      </div>
    );
  }
  function play(){
    try{
      const u = new SpeechSynthesisUtterance(word.en);
      speechSynthesis.speak(u);
    }catch(e){ setErr('Audio không khả dụng'); }
  }
  return (
    <div className="modal" aria-hidden={!open}>
      <div className="modal-content card">
        <h2>{word.en} <span style={{fontWeight:400,color:'#6b7280'}}>/ {word.ipa || '--'} /</span></h2>
        <div className="muted">{word.pos} • {word.vi}</div>
        <div style={{marginTop:12}}>
          <strong>Ví dụ</strong>
          <p style={{marginTop:6}}>{word.example || '—'}</p>
        </div>
        {err && <div className="error">{err}</div>}
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:12}}>
          <button className="btn" onClick={onClose}>Đóng</button>
          <button className="btn primary" onClick={play}>Play audio</button>
        </div>
      </div>
    </div>
  );
}

function Topics({onBack}){
  const sample = SAMPLE_TOPICS;
  const [query, setQuery] = useState('');
  const [onlyFav, setOnlyFav] = useState(false);
  const [selected, setSelected] = useState(null);

  const filtered = sample.filter(t => {
    if(onlyFav && !t.fav) return false;
    if(query && !t.title.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="auth-container">
      <div className="card">
        <h1>Chủ đề</h1>
        <p className="muted">Duyệt và tìm kiếm chủ đề</p>

        <div style={{display:'flex',gap:8,marginTop:12}}>
          <input placeholder="Tìm kiếm theo tên" value={query} onChange={e=>setQuery(e.target.value)} />
          <label style={{display:'flex',alignItems:'center',gap:6}}><input type="checkbox" checked={onlyFav} onChange={e=>setOnlyFav(e.target.checked)} /> Yêu thích</label>
        </div>

        <div style={{marginTop:12}}>
          {filtered.length === 0 ? (
            <p className="muted">Không có kết quả phù hợp.</p>
          ) : (
            <ul style={{listStyle:'none',padding:0,margin:0,display:'grid',gap:8}}>
              {filtered.map(t => (
                <li key={t.id} className="card" style={{padding:12,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <div>
                    <div style={{fontWeight:700}}>{t.title}</div>
                    <div className="muted" style={{fontSize:13}}>{t.description}</div>
                  </div>
                  <div style={{display:'flex',gap:8}}>
                    <button className="btn" onClick={()=>setSelected(t)}>Xem</button>
                    <button className="btn">{t.fav? '★':'☆'}</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div style={{marginTop:12}}>
          <button className="btn" onClick={onBack}>Quay lại</button>
        </div>
      </div>
      <TopicModal open={!!selected} topic={selected||{}} onClose={()=>setSelected(null)} />
    </div>
  );
}

function Review({onBack}){
  // collect learned words from localStorage (keys start with flash_progress_)
  const learned = [];
  SAMPLE_TOPICS.forEach(t => {
    try{
      const raw = localStorage.getItem(`flash_progress_${t.id}`);
      if(!raw) return;
      const map = JSON.parse(raw);
      Object.keys(map).forEach(en => {
        // find word object
        const w = t.words.find(x=>x.en===en);
        if(w && map[en]) learned.push({...w, topicId:t.id, topicTitle:t.title});
      });
    }catch(e){}
  });

  const [shuffled, setShuffled] = useState(() => shuffle(learned));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  function markMemory(score){
    // score: +1 for remembered, -1 for forgot (we store a memory score per word key)
    const key = `memory_score_${shuffled[index].en}`;
    try{
      const cur = parseInt(localStorage.getItem(key) || '0',10);
      localStorage.setItem(key, String(cur + score));
    }catch(e){}
    setFlipped(false);
    setIndex(i => i+1);
  }

  if(shuffled.length === 0) return (
    <div className="auth-container">
      <div className="card">
        <h1>Ôn tập</h1>
        <p className="muted">Chưa có dữ liệu để ôn.</p>
        <div style={{marginTop:12}}><button className="btn" onClick={onBack}>Quay lại</button></div>
      </div>
    </div>
  );

  if(index >= shuffled.length) return (
    <div className="auth-container">
      <div className="card">
        <h1>Ôn tập - Kết thúc</h1>
        <p className="muted">Bạn đã hoàn thành buổi ôn tập.</p>
        <div style={{marginTop:12}}>
          <button className="btn" onClick={()=>{ setShuffled(shuffle(learned)); setIndex(0); }}>Làm lại</button>
          <button className="btn" onClick={onBack}>Quay lại</button>
        </div>
      </div>
    </div>
  );

  const w = shuffled[index];
  return (
    <div className="auth-container">
      <div className="card">
        <h1>Flashcards</h1>
        <p className="muted">{w.topicTitle} • Thẻ {index+1} / {shuffled.length}</p>
        <div className="card" style={{padding:20,marginTop:12,cursor:'pointer'}} onClick={()=>setFlipped(f=>!f)}>
          {!flipped ? <div style={{fontSize:22,fontWeight:700}}>{w.en}</div> : (
            <div>
              <div style={{fontSize:18,fontWeight:700}}>{w.vi} <span style={{fontWeight:400,color:'#6b7280'}}>/ {w.ipa || '--'} /</span></div>
              <div style={{marginTop:8}}><strong>Ví dụ:</strong> {w.example || '—'}</div>
            </div>
          )}
        </div>
        <div style={{display:'flex',gap:8,marginTop:12}}>
          <button className="btn" onClick={()=>markMemory(-1)}>Quên</button>
          <button className="btn primary" onClick={()=>markMemory(1)}>Nhớ</button>
          <button className="btn" onClick={()=>{ const u = new SpeechSynthesisUtterance(w.en); speechSynthesis.speak(u); }}>🔊</button>
        </div>
      </div>
    </div>
  );
}

function OTPModal({open, onClose, onConfirm}){
  const [otp, setOtp] = useState('');
  const [err, setErr] = useState('');
  if(!open) return null;
  return (
    <div className="modal" aria-hidden={!open}>
      <div className="modal-content card">
        <h2>Xác thực OTP</h2>
        <p>Hệ thống đã gửi mã OTP đến Email/SĐT (simulated).</p>
        <label htmlFor="otp">Nhập mã OTP</label>
        <input id="otp" value={otp} onChange={e=>setOtp(e.target.value)} placeholder="123456" />
        <div className="error">{err}</div>
        <div className="modal-actions">
          <button className="btn" onClick={() => { setErr(''); setOtp(''); onClose(); }}>Hủy</button>
          <button className="btn primary" onClick={() => {
            if(!/^\d{4,6}$/.test(otp)) return setErr('OTP không hợp lệ');
            setErr('');
            onConfirm(otp);
          }}>Xác nhận</button>
        </div>
      </div>
    </div>
  );
}

function Signup({onSwitch}){
  const [toast, setToast] = useState('');
  const [otpOpen, setOtpOpen] = useState(false);
  const existing = { emails:['existing@example.com','user@test.com'], phones:['0912345678','0987654321'] };

  function setFieldError(id, msg){
    const el = document.querySelector(`.error[data-for="${id}"]`);
    if(el) el.textContent = msg || '';
  }

  function handleSubmit(e){
    e.preventDefault();
    const form = e.target;
    const fullname = form.fullname.value.trim();
    const email = form.email.value.trim().toLowerCase();
    const phone = form.phone.value.trim();
    const password = form.password.value;
    let ok = true;
    if(!fullname){ setFieldError('fullname','Họ tên là bắt buộc'); ok=false } else setFieldError('fullname','');
    if(!email){ setFieldError('email','Email là bắt buộc'); ok=false }
    else if(!/^\S+@\S+\.\S+$/.test(email)){ setFieldError('email','Email sai định dạng'); ok=false }
    else if(existing.emails.includes(email)){ setFieldError('email','Email đã tồn tại'); ok=false }
    else setFieldError('email','');

    if(!phone){ setFieldError('phone','SĐT là bắt buộc'); ok=false }
    else if(!/^\d{9,11}$/.test(phone)){ setFieldError('phone','SĐT sai định dạng (9-11 chữ số)'); ok=false }
    else if(existing.phones.includes(phone)){ setFieldError('phone','SĐT đã tồn tại'); ok=false }
    else setFieldError('phone','');

    if(!password || password.length < 6){ setFieldError('password','Mật khẩu phải có ít nhất 6 ký tự'); ok=false } else setFieldError('password','');

    if(!ok) return;
    setToast('Mã OTP đã được gửi (simulated)');
    setTimeout(()=> setToast(''), 2500);
    setOtpOpen(true);
  }

  function handleOtpConfirm(code){
    setOtpOpen(false);
    setToast('Kích hoạt tài khoản thành công (simulated)');
    setTimeout(()=> setToast(''), 3000);
    // Reset form
    const f = document.getElementById('signupForm'); if(f) f.reset();
    if(onSwitch) setTimeout(()=> onSwitch('login'), 800);
  }

  return (
    <div className="auth-container">
      <div className="card">
        <h1>Đăng ký tài khoản</h1>
        <p className="muted">UC-USER-01 – Đăng ký tài khoản</p>
        <form id="signupForm" onSubmit={handleSubmit}>
          <Input id="fullname" label="Họ tên" placeholder="Nguyễn Văn A" />
          <Input id="email" label="Email" type="email" placeholder="you@example.com" />
          <Input id="phone" label="SĐT" placeholder="0912345678" />
          <Input id="password" label="Mật khẩu" type="password" placeholder="Ít nhất 6 ký tự" />
          <div style={{display:'flex',gap:8,marginTop:12}}>
            <button className="btn primary" type="submit">Đăng ký</button>
            <button className="btn" type="button" onClick={()=>onSwitch('login')}>Đã có tài khoản</button>
          </div>
        </form>
      </div>
      <OTPModal open={otpOpen} onClose={()=>setOtpOpen(false)} onConfirm={handleOtpConfirm} />
      <Toast text={toast} />
    </div>
  );
}

function TutorSignup({onSwitch}){
  const [toast, setToast] = useState('');
  const [otpOpen, setOtpOpen] = useState(false);
  const [certFile, setCertFile] = useState(null);

  function setFieldError(id, msg){ const el = document.querySelector(`.error[data-for="${id}"]`); if(el) el.textContent = msg || ''; }

  function handleFile(e){ const f = e.target.files && e.target.files[0]; if(!f) return setCertFile(null); setCertFile(f); }

  function handleSubmit(e){
    e.preventDefault();
    const form = e.target;
    const fullname = form.fullname.value.trim();
    const email = form.email.value.trim().toLowerCase();
    const phone = form.phone.value.trim();
    const password = form.password.value;
    let ok = true;
    if(!fullname){ setFieldError('fullname','Họ tên là bắt buộc'); ok=false } else setFieldError('fullname','');
    if(!email){ setFieldError('email','Email là bắt buộc'); ok=false }
    else if(!/^\S+@\S+\.\S+$/.test(email)){ setFieldError('email','Email sai định dạng'); ok=false } else setFieldError('email','');
    if(!phone){ setFieldError('phone','SĐT là bắt buộc'); ok=false } else setFieldError('phone','');
    if(!password || password.length < 6){ setFieldError('password','Mật khẩu phải có ít nhất 6 ký tự'); ok=false } else setFieldError('password','');
    if(!certFile){ setFieldError('certificate','Vui lòng upload chứng chỉ'); ok=false } else setFieldError('certificate','');
    if(!ok) return;
    setToast('Mã OTP đã được gửi (simulated)'); setOtpOpen(true);
  }

  function handleOtpConfirm(code){
    // simulate submission (no persistent storage)
    const f = document.getElementById('tutorSignupForm');
    const fullname = f.fullname.value.trim();
    const email = f.email.value.trim().toLowerCase();
    const rec = { id: 'tutor_' + Date.now(), fullname, email, status: 'Chờ duyệt', submittedAt: new Date().toISOString() };
    // For prototype we don't persist — just log and show simulated state
    console.log('Tutor application (simulated):', rec);
    setOtpOpen(false);
    setToast('Tài khoản tạo ở trạng thái "Chờ duyệt" (simulated)');
    setTimeout(()=> setToast(''), 3000);
    if(onSwitch) setTimeout(()=> onSwitch('login'), 900);
  }

  return (
    <div className="auth-container">
      <div className="card">
        <h1>Đăng ký Gia sư</h1>
        <form id="tutorSignupForm" onSubmit={handleSubmit}>
          <Input id="fullname" label="Họ tên" placeholder="Nguyễn Văn A" />
          <Input id="email" label="Email" type="email" placeholder="you@example.com" />
          <Input id="phone" label="SĐT" placeholder="0912345678" />
          <Input id="password" label="Mật khẩu" type="password" placeholder="Ít nhất 6 ký tự" />
          <div className="field">
            <label>Upload chứng chỉ</label>
            <input type="file" accept="application/pdf,image/*" onChange={handleFile} />
            <div className="error" data-for="certificate"></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:12}}>
            <button className="btn primary" type="submit">Đăng ký Gia sư</button>
            <button className="btn" type="button" onClick={()=>onSwitch('login')}>Quay lại</button>
          </div>
        </form>
      </div>
      <OTPModal open={otpOpen} onClose={()=>setOtpOpen(false)} onConfirm={handleOtpConfirm} />
      <Toast text={toast} />
    </div>
  );
}

function TutorPortal({onBack}){
  const [section, setSection] = useState('dashboard');

  // listen to navbar tutor navigation events (dispatched from TopNav)
  React.useEffect(()=>{
    function handler(e){ if(e && e.detail && e.detail.section) setSection(e.detail.section); }
    window.addEventListener('tutorNav', handler);
    return ()=> window.removeEventListener('tutorNav', handler);
  }, []);

  return (
    <div className="app-content">
      <div className="card">
        <h1>Gia sư — Bảng điều khiển</h1>
        
        
        <div style={{marginTop:12}}>
          {section === 'dashboard' && (
            <div>
              <p className="muted">Chào mừng — chọn chức năng từ menu bên trên để quản lý.</p>
            </div>
          )}
          {section === 'resources' && <TutorResources onBack={()=>setSection('dashboard')} />}
          {section === 'schedule' && <TutorSchedule onBack={()=>setSection('dashboard')} />}
          {section === 'bookings' && <TutorBookings onBack={()=>setSection('dashboard')} />}
        </div>
        <div style={{marginTop:12}}>
          <button className="btn" onClick={onBack}>Đăng xuất</button>
        </div>
      </div>
    </div>
  );
}

function TutorResources({onBack}){
  const [items, setItems] = useState(() => []);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title:'', type:'file', link:'', file:null });

  function saveDraft(){
    const rec = { id:'r_'+Date.now(), title:form.title || 'Không tên', type:form.type, status:'draft', createdAt:new Date().toISOString(), link:form.link };
    const next = [rec, ...items]; setItems(next); setOpen(false);
  }

  function submitForReview(){
    const rec = { id:'r_'+Date.now(), title:form.title || 'Không tên', type:form.type, status:'pending_review', createdAt:new Date().toISOString(), link:form.link };
    const next = [rec, ...items]; setItems(next); setOpen(false);
  }

  return (
    <div style={{marginTop:12}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <h3>Nguồn kiến thức</h3>
        <div style={{display:'flex',gap:8}}>
          <button className="btn" onClick={()=>setOpen(true)}>Thêm mới</button>
          <button className="btn" onClick={onBack}>Quay lại</button>
        </div>
      </div>
      {items.length === 0 ? <p className="muted">Chưa có tài nguyên</p> : (
        <ul style={{listStyle:'none',padding:0,marginTop:8}}>
          {items.map(it => (
            <li key={it.id} className="card" style={{marginTop:8,padding:12}}>
              <div style={{fontWeight:700}}>{it.title} <span style={{fontWeight:400,color:'#6b7280'}}>• {it.status}</span></div>
              <div className="muted" style={{fontSize:13}}>{it.link || 'Tệp upload'}</div>
            </li>
          ))}
        </ul>
      )}
      {open && (
        <div className="modal" aria-hidden={false}>
          <div className="modal-content card">
            <h3>Thêm nguồn</h3>
            <label>Tiêu đề</label>
            <input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} />
            <label style={{marginTop:8}}>Loại</label>
            <select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>
              <option value="file">File</option>
              <option value="link">Link</option>
            </select>
            {form.type === 'link' && <div><label>Link</label><input value={form.link} onChange={e=>setForm(f=>({...f,link:e.target.value}))} placeholder="https://..." /></div>}
            <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:12}}>
              <button className="btn" onClick={()=>setOpen(false)}>Hủy</button>
              <button className="btn" onClick={saveDraft}>Lưu nháp</button>
              <button className="btn primary" onClick={submitForReview}>Lưu và Gửi duyệt</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TutorSchedule({onBack}){
  const [slots, setSlots] = useState(() => []);
  const [val, setVal] = useState('');

  function add(){ if(!val) return; const next=[...slots,val]; setSlots(next); setVal(''); }
  function remove(i){
    // prototype: no persistent bookings check — just remove
    const next = slots.slice(); next.splice(i,1); setSlots(next);
  }

  return (
    <div style={{marginTop:12}}>
      <h3>Lịch dạy</h3>
      <div style={{display:'flex',gap:8,marginTop:8}}>
        <input placeholder="YYYY-MM-DD HH:MM" value={val} onChange={e=>setVal(e.target.value)} />
        <button className="btn" onClick={add}>Thêm</button>
      </div>
      <ul style={{listStyle:'none',padding:0,marginTop:12}}>
        {slots.map((s,i)=> (
          <li key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div>{s}</div>
            <div style={{display:'flex',gap:8}}>
              <button className="btn" onClick={()=>{ const newVal = prompt('Sửa khung giờ', s); if(newVal){ const next=slots.slice(); next[i]=newVal; setSlots(next); } }}>Sửa</button>
              <button className="btn" onClick={()=>remove(i)}>Xóa</button>
            </div>
          </li>
        ))}
      </ul>
      <div style={{marginTop:12}}><button className="btn" onClick={onBack}>Quay lại</button></div>
    </div>
  );
}

function TutorBookings({onBack}){
  const [bookings, setBookings] = useState(() => []);

  function respond(i, accept){ const b = bookings[i]; const next = bookings.slice(); next[i] = { ...b, status: accept? 'confirmed' : 'rejected' }; setBookings(next); }

  return (
    <div style={{marginTop:12}}>
      <h3>Lịch học đã đặt</h3>
      {bookings.length === 0 ? <p className="muted">Chưa có yêu cầu đặt</p> : (
        <ul style={{listStyle:'none',padding:0}}>
          {bookings.map((b,i)=> (
            <li key={i} className="card" style={{marginTop:8,padding:12}}>
              <div style={{fontWeight:700}}>{b.studentName || 'Học viên'} • {b.slot} <span style={{fontWeight:400,color:'#6b7280'}}>• {b.status || 'pending'}</span></div>
              <div style={{display:'flex',gap:8,marginTop:8}}>
                <button className="btn" onClick={()=>respond(i,true)}>Xác nhận</button>
                <button className="btn" onClick={()=>respond(i,false)}>Từ chối</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div style={{marginTop:12}}><button className="btn" onClick={onBack}>Quay lại</button></div>
    </div>
  );
}

function Login({onSwitch}){
  const [toast, setToast] = useState('');
  function setFieldError(id,msg){ const el = document.querySelector(`.error[data-for="${id}"]`); if(el) el.textContent = msg||''; }
  function submit(e){
    e.preventDefault();
    const form = e.target; const email = form.email.value.trim(); const password = form.password.value; let ok=true;
    if(!email){ setFieldError('loginEmail','Email là bắt buộc'); ok=false } else setFieldError('loginEmail','');
    if(!password){ setFieldError('loginPassword','Mật khẩu là bắt buộc'); ok=false } else setFieldError('loginPassword','');
    if(!ok) return;
    // simulated auth
    setToast('Đăng nhập thành công (simulated)');
    setTimeout(()=> setToast(''),2500);
    // navigate into the app
    if(onSwitch) setTimeout(()=> onSwitch('progress'), 600);
  }
  return (
    <div className="auth-container">
      <div className="card">
        <h1>Đăng nhập</h1>
        <form id="loginForm" onSubmit={submit}>
          <div className="field">
            <label htmlFor="loginEmail">Email</label>
            <input id="loginEmail" name="email" type="email" placeholder="you@example.com" />
            <div className="error" data-for="loginEmail"></div>
          </div>
          <div className="field">
            <label htmlFor="loginPassword">Mật khẩu</label>
            <input id="loginPassword" name="password" type="password" placeholder="••••••••" />
            <div className="error" data-for="loginPassword"></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:12}}>
            <button className="btn primary" type="submit">Đăng nhập</button>
            <button className="btn" type="button" onClick={()=>onSwitch('signup')}>Đăng ký</button>
          </div>
          <div style={{display:'flex',gap:8,marginTop:12}}>
            <button className="btn" type="button" onClick={() => { if(onSwitch) onSwitch('tutor-portal'); }}>Đăng nhập (Gia sư)</button>
            <button className="btn" type="button" onClick={() => { if(onSwitch) onSwitch('tutor-signup'); }}>Đăng ký Gia sư</button>
          </div>
        </form>
      </div>
      <Toast text={toast} />
    </div>
  );
}

function Profile({user, onSave, onBack}){
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [err, setErr] = useState('');
  function handleFile(e){
    const f = e.target.files && e.target.files[0];
    if(!f) return;
    if(!/^image\/(png|jpeg|jpg)$/.test(f.type)){
      setErr('Ảnh sai định dạng (png/jpg)');
      return;
    }
    setErr('');
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(f);
  }
  function save(){
    if(!name.trim()){ setErr('Tên không được để trống'); return; }
    setErr('');
    // simulate DB save
    onSave({ name: name.trim(), avatar });
  }
  return (
    <div className="auth-container">
      <div className="card">
        <h1>Hồ sơ cá nhân</h1>
        <p className="muted">Xem và chỉnh sửa thông tin cá nhân</p>
        <div style={{display:'flex',gap:12,alignItems:'center',marginTop:12}}>
          <div style={{width:72,height:72,borderRadius:10,overflow:'hidden',background:'#f3f4f6',display:'flex',alignItems:'center',justifyContent:'center'}}>
            {avatar ? <img src={avatar} alt="avatar" style={{width:'100%',height:'100%',objectFit:'cover'}}/> : <span className="muted">No
avatar</span>}
          </div>
          <div style={{flex:1}}>
            <label className="muted">Thay ảnh</label>
            <input type="file" accept="image/png,image/jpeg" onChange={handleFile} />
            <div className="error">{err}</div>
          </div>
        </div>

        <div className="field">
          <label htmlFor="profileName">Họ tên</label>
          <input id="profileName" value={name} onChange={e=>setName(e.target.value)} />
          <div className="error">{!name.trim() ? 'Tên không được để trống' : ''}</div>
        </div>

        <div style={{display:'flex',gap:8,marginTop:12}}>
          <button className="btn primary" onClick={save}>Lưu</button>
          <button className="btn" onClick={onBack}>Quay lại</button>
        </div>
      </div>
    </div>
  );
}

function Progress({onBack}){
  // simulated data
  const [filters, setFilters] = useState({ date:'7d', topic:'All' });
  const [data, setData] = useState({ words:120, accuracy:86, tests:3, streak:5 });
  const [empty, setEmpty] = useState(false);

  function applyFilter(key, value){
    setFilters(f=>({...f,[key]:value}));
    // simulate no-data when topic is 'None'
    setEmpty(value === 'None');
  }

  return (
    <div className="auth-container">
      <div className="card">
        <h1>Tiến trình học</h1>
        <p className="muted">Xem thống kê nhanh và theo lọc</p>

        <div style={{display:'flex',gap:8,marginTop:12}}>
          <select value={filters.date} onChange={e=>applyFilter('date',e.target.value)}>
            <option value="7d">7 ngày</option>
            <option value="30d">30 ngày</option>
            <option value="all">Tất cả</option>
          </select>
          <select value={filters.topic} onChange={e=>applyFilter('topic',e.target.value)}>
            <option value="All">Tất cả chủ đề</option>
            <option value="Vocab">Từ vựng</option>
            <option value="Grammar">Ngữ pháp</option>
            <option value="None">Không có dữ liệu</option>
          </select>
        </div>

        {empty ? (
          <div style={{marginTop:20}}>
            <p className="muted">Chưa có dữ liệu. Hãy bắt đầu học bài đầu tiên!</p>
            <button className="btn primary" style={{marginTop:8}}>Bắt đầu học</button>
          </div>
        ) : (
          <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:12,marginTop:16}}>
            <div className="card" style={{padding:12}}>
              <h3>Số từ</h3>
              <p style={{fontSize:22,fontWeight:700}}>{data.words}</p>
            </div>
            <div className="card" style={{padding:12}}>
              <h3>Tỷ lệ đúng</h3>
              <p style={{fontSize:22,fontWeight:700}}>{data.accuracy}%</p>
            </div>
            <div className="card" style={{padding:12}}>
              <h3>Test</h3>
              <p style={{fontSize:22,fontWeight:700}}>{data.tests}</p>
            </div>
            <div className="card" style={{padding:12}}>
              <h3>Streak</h3>
              <p style={{fontSize:22,fontWeight:700}}>{data.streak} ngày</p>
            </div>
          </div>
        )}

        <div style={{marginTop:12}}>
          <button className="btn" onClick={onBack}>Quay lại</button>
        </div>
      </div>
    </div>
  );
}

function App(){
  const [page, setPage] = useState('login');
  const [user, setUser] = useState({ name:'Người dùng', avatar:'' });
  const [currentWord, setCurrentWord] = useState(null);
  const [flashTopic, setFlashTopic] = useState(null);

  // listen for openWord events dispatched from TopicModal
  React.useEffect(()=>{
    function handler(e){ setCurrentWord(e.detail && e.detail.word ? e.detail.word : null); }
    function startHandler(e){ setFlashTopic(e.detail && e.detail.topic ? e.detail.topic : null); setPage('flashcards'); }
    window.addEventListener('openWord', handler);
    window.addEventListener('startFlashcards', startHandler);
    return ()=>{
      window.removeEventListener('openWord', handler);
      window.removeEventListener('startFlashcards', startHandler);
    };
  }, []);

  function handleSaveProfile(update){
    setUser(u=>({ ...u, ...update }));
  }

  // polished top nav when logged in
  function TopNav(){
    const [open, setOpen] = useState(false);
    const ref = React.useRef(null);
    const actions = [
      // default student actions
      { key: 'progress', label: 'Tiến trình', icon: '📈' },
      { key: 'topics', label: 'Chủ đề', icon: '📚' },
      { key: 'review', label: 'Ôn tập', icon: '🔁' },
      { key: 'quiz', label: 'Quiz', icon: '🧠' },
      { key: 'tutors', label: 'Học kèm', icon: '👩‍🏫' },
      { key: 'profile', label: 'Hồ sơ', icon: '👤' },
      { key: 'login', label: 'Đăng xuất', icon: '↩️' }
    ];

    // If the current page is the tutor portal, show tutor-specific actions in the dropdown
    if(page === 'tutor-portal'){
      actions.splice(0, actions.length, 
        { key: 'tutor-resources', label: 'Quản lý nguồn', icon: '📚' },
        { key: 'tutor-schedule', label: 'Lịch dạy', icon: '🗓️' },
        { key: 'tutor-bookings', label: 'Lịch học', icon: '📖' },
        { key: 'profile', label: 'Hồ sơ', icon: '👤' },
        { key: 'login', label: 'Đăng xuất', icon: '↩️' }
      );
    }

    React.useEffect(()=>{
      function onDoc(e){ if(ref.current && !ref.current.contains(e.target)) setOpen(false); }
      window.addEventListener('click', onDoc);
      return ()=> window.removeEventListener('click', onDoc);
    }, []);

    const primary = actions.slice(0,3);
    const more = actions.slice(3);

    return (
      <div className="topnav">
        <div className="topnav-inner" ref={ref}>
          <div className="brand">LearnEng</div>
          <div style={{position:'relative', display:'flex', alignItems:'center', gap:8}}>
            <div style={{display:'flex',alignItems:'center'}}>
              <button className="nav-btn nav-more" onClick={(ev)=>{ ev.stopPropagation(); setOpen(o=>!o); }} aria-expanded={open}>☰</button>
            </div>
            {open && (
              <div className="nav-dropdown">
                {actions.map(a=> (
                  <button key={a.key} className="nav-dropdown-item" onClick={()=>{
                    setOpen(false);
                    // If user clicked a tutor action, open the tutor portal and notify it of the selected section
                    if(a.key.startsWith('tutor-')){
                      setPage('tutor-portal');
                      const section = a.key.replace('tutor-','');
                      // dispatch a small event so TutorPortal can update its internal section
                      setTimeout(()=> window.dispatchEvent(new CustomEvent('tutorNav',{ detail: { section } })), 10);
                      return;
                    }
                    setPage(a.key);
                  }}>{a.icon} {a.label}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // pages (keep login/signup/tutor-signup outside framed app; tutor portal uses framed layout)
  if(page === 'login') return <Login onSwitch={setPage} />;
  if(page === 'signup') return <Signup onSwitch={setPage} />;
  if(page === 'tutor-signup') return <TutorSignup onSwitch={setPage} />;
  return (
    <div className="app-frame">
      <TopNav />
      <div className="app-content">
        {page === 'profile' && <Profile user={user} onSave={handleSaveProfile} onBack={()=>setPage('progress')} />}
        {page === 'progress' && <Progress onBack={()=>setPage('profile')} />}
        {page === 'topics' && <Topics onBack={()=>setPage('progress')} />}
        {page === 'flashcards' && flashTopic && <Flashcards topic={flashTopic} onBack={()=>{ setFlashTopic(null); setPage('topics'); }} />}
        {page === 'review' && <Review onBack={()=>setPage('progress')} />}
        {page === 'quiz' && <Quiz onBack={()=>setPage('progress')} />}
        {page === 'tutors' && <Tutors onBack={()=>setPage('progress')} />}
        {page === 'tutor-portal' && <TutorPortal onBack={()=>setPage('login')} />}
      </div>
      <WordModal open={!!currentWord} word={currentWord} onClose={()=>setCurrentWord(null)} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);

function Quiz({onBack}){
  // Generate a pool of all words
  const pool = SAMPLE_TOPICS.flatMap(t => t.words.map(w => ({...w, topicId:t.id, topicTitle:t.title})));
  const maxQ = 10;
  const historyKey = 'quiz_history';
  const tempKey = 'quiz_temp';

  const [state, setState] = useState(() => {
    // try to resume temp
    try{
      const raw = localStorage.getItem(tempKey);
      if(raw) return JSON.parse(raw);
    }catch(e){}
    // else create new
    const questions = shuffle(pool).slice(0, Math.min(maxQ, pool.length)).map(w=>({word:w, answer:null}));
    return { questions, index:0, finished:false };
  });

  React.useEffect(()=>{
    // persist temp
    try{ localStorage.setItem(tempKey, JSON.stringify(state)); }catch(e){}
  }, [state]);

  function answerCurrent(choice){
    const q = state.questions[state.index];
    const correct = q.word.en === choice; // for now choice is word.en in our simple UI
    const next = {...state};
    next.questions = next.questions.slice();
    next.questions[state.index] = {...next.questions[state.index], answer: choice, correct};
    next.index = state.index + 1;
    if(next.index >= next.questions.length) next.finished = true;
    setState(next);
    if(next.finished) finalize(next);
  }

  function finalize(s){
    // compute score and save history
    const score = s.questions.filter(q=>q.correct).length;
    const rec = { date: new Date().toISOString(), score, total: s.questions.length };
    try{
      const raw = localStorage.getItem(historyKey);
      const arr = raw ? JSON.parse(raw) : [];
      arr.unshift(rec);
      localStorage.setItem(historyKey, JSON.stringify(arr));
      localStorage.removeItem(tempKey);
    }catch(e){}
  }

  function quitAndSaveTemp(){
    try{ localStorage.setItem(tempKey, JSON.stringify(state)); }catch(e){}
    onBack();
  }

  if(state.questions.length === 0) return (
    <div className="auth-container">
      <div className="card">
        <h1>Quiz</h1>
        <p className="muted">Không có dữ liệu để tạo đề.</p>
        <div style={{marginTop:12}}><button className="btn" onClick={onBack}>Quay lại</button></div>
      </div>
    </div>
  );

  if(state.finished){
    const score = state.questions.filter(q=>q.correct).length;
    return (
      <div className="auth-container">
        <div className="card">
          <h1>Quiz - Kết quả</h1>
          <p className="muted">Bạn đạt {score} / {state.questions.length} câu.</p>
          <p>Gợi ý ôn tập: Xem lại các từ bạn trả lời sai.</p>
          <div style={{marginTop:12}}>
            <button className="btn" onClick={()=>{ localStorage.removeItem(tempKey); setState({questions:[],index:0,finished:false}); onBack(); }}>Kết thúc</button>
            <button className="btn" onClick={()=>{ setState({ questions: shuffle(pool).slice(0,Math.min(maxQ,pool.length)).map(w=>({word:w,answer:null})), index:0, finished:false }); }}>Làm lại</button>
          </div>
        </div>
      </div>
    );
  }

  const q = state.questions[state.index];
  // For UI simplicity: show word meaning and options are multiple-choice built from pool
  const correctWord = q.word;
  const options = shuffle([correctWord.en, ...shuffle(pool.map(p=>p.en).filter(e=>e!==correctWord.en)).slice(0,3)]).slice(0,4);

  return (
    <div className="auth-container">
      <div className="card">
        <h1>Quiz</h1>
        <p className="muted">Câu {state.index+1} / {state.questions.length}</p>
        <div style={{marginTop:12}}>
          <div style={{fontSize:20,fontWeight:700}}>{correctWord.vi}</div>
          <div className="muted" style={{marginTop:8}}>Chọn từ tiếng Anh phù hợp</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginTop:12}}>
            {options.map(opt => (
              <button key={opt} className="btn" onClick={()=>answerCurrent(opt)}>{opt}</button>
            ))}
          </div>
        </div>
        <div style={{display:'flex',gap:8,marginTop:12}}>
          <button className="btn" onClick={quitAndSaveTemp}>Thoát (Lưu tạm)</button>
        </div>
      </div>
    </div>
  );
}

function Tutors({onBack}){
  const [selected, setSelected] = useState(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [toast, setToast] = useState('');

  // schedules stored in localStorage key 'tutor_schedules'
  function getSchedules(){
    try{ const raw = localStorage.getItem('tutor_schedules'); return raw?JSON.parse(raw):[] }catch(e){ return [] }
  }

  function getPayments(){
    try{ const raw = localStorage.getItem('payments'); return raw?JSON.parse(raw):[] }catch(e){ return [] }
  }

  const [schedules, setSchedules] = useState(() => getSchedules());
  const [payments, setPayments] = useState(() => getPayments());
  const [liveSession, setLiveSession] = useState(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentTarget, setPaymentTarget] = useState(null);
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundTarget, setRefundTarget] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);

  function saveSchedules(next){ setSchedules(next); try{ localStorage.setItem('tutor_schedules', JSON.stringify(next)); }catch(e){} }
  function savePayments(next){ setPayments(next); try{ localStorage.setItem('payments', JSON.stringify(next)); }catch(e){} }

  function openBooking(tutor){ setSelected(tutor); setBookingOpen(true); }

  function requestBooking(tutor, slot){
    const conflict = schedules.find(s => s.slot === slot && s.tutorId === tutor.id);
    if(conflict){ setToast('Lịch bị trùng, hãy chọn khung giờ khác hoặc gia sư khác'); setTimeout(()=>setToast(''),2500); return; }
    setToast('Đang gửi yêu cầu...');
    setTimeout(()=>{
      const confirmed = Math.random() > 0.4; // 60% chance confirm
      if(confirmed){
        const rec = { tutorId: tutor.id, tutorName: tutor.name, slot, paymentStatus: 'unpaid', paymentId: null };
        const next = [...schedules, rec];
        saveSchedules(next);
        setToast('Gia sư đã xác nhận. Lịch được lưu.');
      } else {
        setToast('Gia sư không xác nhận. Vui lòng chọn gia sư khác.');
      }
      setTimeout(()=>setToast(''),2500);
      setBookingOpen(false);
    }, 800);
  }

  // initiate payment for a schedule
  function startPaymentFor(schedule){
    // check duplicate successful payment
    const exists = payments.find(p => p.tutorId === schedule.tutorId && p.slot === schedule.slot && p.status === 'success');
    if(exists){ setToast('Đã thanh toán trước đó'); setTimeout(()=>setToast(''),2500); return; }
    setPaymentTarget(schedule);
    setPaymentOpen(true);
  }

  function onPaymentConfirmed(schedule, method){
    setPaymentOpen(false);
    setToast('Chuyển tới cổng thanh toán...');
    // simulate gateway redirect and result
    setTimeout(()=>{
      const outcome = Math.random();
      if(outcome < 0.1){ // gateway error
        setToast('Lỗi phương thức thanh toán. Vui lòng thử lại.');
        setTimeout(()=>setToast(''),2500);
        return;
      }
      if(outcome < 0.25){ // user cancelled
        setToast('Người dùng hủy giao dịch.'); setTimeout(()=>setToast(''),2500); return;
      }
      const success = outcome >= 0.25; // most cases success
      const paymentId = 'pay_' + Date.now() + '_' + Math.floor(Math.random()*1000);
      const record = { id: paymentId, tutorId: schedule.tutorId, tutorName: schedule.tutorName, slot: schedule.slot, amount: 100, method, status: success ? 'success' : 'failed', date: new Date().toISOString() };
      const nextPayments = [record, ...payments];
      savePayments(nextPayments);
      if(success){
        const nextSchedules = schedules.map(s => (s.tutorId === schedule.tutorId && s.slot === schedule.slot) ? { ...s, paymentStatus:'paid', paymentId } : s);
        saveSchedules(nextSchedules);
        setToast('Thanh toán thành công.');
      } else {
        setToast('Thanh toán thất bại.');
      }
      setTimeout(()=>setToast(''),2500);
    }, 1000);
  }

  // refund request flow
  function startRefundFor(schedule){
    setRefundTarget(schedule);
    setRefundOpen(true);
  }

  function submitRefundRequest(schedule, reason){
    // simple validation
    if(!reason || !reason.trim()) return false;
    try{
      const raw = localStorage.getItem('refund_tickets');
      const arr = raw?JSON.parse(raw):[];
      const ticket = { id: 'r_' + Date.now(), tutorId: schedule.tutorId, tutorName: schedule.tutorName, slot: schedule.slot, reason: reason.trim(), status: 'pending', date: new Date().toISOString() };
      arr.unshift(ticket);
      localStorage.setItem('refund_tickets', JSON.stringify(arr));
      setToast('Yêu cầu hoàn tiền đã gửi đến Admin');
      setTimeout(()=>setToast(''),2500);
      setRefundOpen(false);
      return true;
    }catch(e){ return false; }
  }

  // admin processing for demo
  function openAdmin(){ setAdminOpen(true); }

  // compute average ratings from stored reviews (if any)
  function getAvgRatings(){
    try{
      const raw = localStorage.getItem('tutor_reviews');
      const arr = raw ? JSON.parse(raw) : [];
      const byId = {};
      arr.forEach(r => {
        if(!byId[r.tutorId]) byId[r.tutorId] = {sum:0,count:0};
        byId[r.tutorId].sum += (r.rating||0);
        byId[r.tutorId].count += 1;
      });
      const avg = {};
      Object.keys(byId).forEach(id => { avg[id] = +(byId[id].sum / byId[id].count).toFixed(1); });
      return avg;
    }catch(e){ return {}; }
  }

  const avgRatings = getAvgRatings();

  return (
    <div className="auth-container">
      <div className="card">
        <h1>Học kèm trực tiếp</h1>
        <p className="muted">Chọn gia sư và khung giờ để gửi yêu cầu.</p>
        <div style={{marginTop:12,display:'grid',gap:8}}>
          {SAMPLE_TUTORS.map(t => (
            <div key={t.id} className="card" style={{padding:12,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div>
                <div style={{fontWeight:700}}>{t.name} • {(avgRatings[t.id] || t.rating)}★</div>
                <div className="muted" style={{fontSize:13}}>Khung giờ: {t.slots.join(', ')}</div>
              </div>
              <div style={{display:'flex',gap:8}}>
                <button className="btn" onClick={()=>openBooking(t)}>Yêu cầu</button>
              </div>
            </div>
          ))}
        </div>

        <div style={{marginTop:12}}>
          <h3>Lịch đã xác nhận</h3>
          {schedules.length === 0 ? <p className="muted">Chưa có lịch</p> : (
            <ul style={{listStyle:'none',padding:0}}>
              {schedules.map((s,i)=> (
                <li key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <div>
                    <div style={{fontWeight:700}}>{s.tutorName} — {s.slot}</div>
                    <div className="muted" style={{fontSize:13}}>{'Trạng thái: ' + (s.paymentStatus || 'unpaid')}</div>
                  </div>
                  <div style={{display:'flex',gap:8}}>
                    {s.paymentStatus !== 'paid' && <button className="btn" onClick={()=>startPaymentFor(s)}>Thanh toán</button>}
                    {s.paymentStatus === 'paid' && <button className="btn" onClick={()=>setLiveSession(s)}>Vào phòng học</button>}
                    {s.paymentStatus === 'paid' && <button className="btn" onClick={()=>startRefundFor(s)}>Yêu cầu hoàn tiền</button>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div style={{marginTop:12}}>
          <button className="btn" onClick={onBack}>Quay lại</button>
          <button className="btn" style={{marginLeft:8}} onClick={openAdmin}>Admin: X yêu cầu hoàn tiền</button>
        </div>
      </div>
      {bookingOpen && <BookingModal tutor={selected} onClose={()=>setBookingOpen(false)} onRequest={requestBooking} />}
      {paymentOpen && <PaymentModal schedule={paymentTarget} onClose={()=>setPaymentOpen(false)} onConfirm={onPaymentConfirmed} />}
      {refundOpen && <RefundModal schedule={refundTarget} onClose={()=>setRefundOpen(false)} onSubmit={submitRefundRequest} />}
      {liveSession && <LiveSession schedule={liveSession} onClose={()=>setLiveSession(null)} />}
      {adminOpen && <AdminRefunds onClose={()=>setAdminOpen(false)} onProcessed={(ticket,action)=>{
        // if processed and refunded, update payments and schedules accordingly inside AdminRefunds
      }} />}
      <Toast text={toast} />
    </div>
  );
}

function BookingModal({tutor, onClose, onRequest}){
  const [slot, setSlot] = useState(tutor?.slots?.[0] || '');
  if(!tutor) return null;
  return (
    <div className="modal" aria-hidden={false}>
      <div className="modal-content card">
        <h2>Yêu cầu học kèm — {tutor.name}</h2>
        <p className="muted">Chọn khung giờ</p>
        <div style={{marginTop:8}}>
          <select value={slot} onChange={e=>setSlot(e.target.value)}>
            {tutor.slots.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:12}}>
          <button className="btn" onClick={onClose}>Hủy</button>
          <button className="btn primary" onClick={()=>onRequest(tutor, slot)}>Gửi yêu cầu</button>
        </div>
      </div>
    </div>
  );
}

function LiveSession({schedule, onClose}){
  const [status, setStatus] = useState('connecting'); // connecting, in_call, reconnecting, ended
  const [messages, setMessages] = useState([]);
  const [timer, setTimer] = useState(0);
  const [reviewOpen, setReviewOpen] = useState(false);

  React.useEffect(()=>{
    let joined = false;
    // simulate tutor joining after 3s (50% chance)
    const tutorJoinTimeout = setTimeout(()=>{
      if(Math.random()>0.4){
        joined = true;
        setStatus('in_call');
        setMessages(m=>[...m, 'Gia sư đã vào phòng.']);
      } else {
        setMessages(m=>[...m, 'Gia sư chưa vào. Hệ thống sẽ nhắc.']);
        // schedule a reminder
        setTimeout(()=> setMessages(m=>[...m,'Đã gửi thông báo nhắc gia sư.']), 2000);
      }
    }, 3000);

    // simulate occasional network drop for user after 8s
    const dropTimeout = setTimeout(()=>{
      setStatus('reconnecting');
      setMessages(m=>[...m,'Mạng yếu, đang thử kết nối lại...']);
      // attempt reconnect
      setTimeout(()=>{
        setStatus('in_call');
        setMessages(m=>[...m,'Đã kết nối lại.']);
      }, 2000);
    }, 8000);

    return ()=>{ clearTimeout(tutorJoinTimeout); clearTimeout(dropTimeout); };
  }, []);

  function endSession(save=true){
    setStatus('ended');
    const rec = { date:new Date().toISOString(), tutor:schedule.tutorName, slot:schedule.slot, duration: timer };
    try{
      const raw = localStorage.getItem('session_history');
      const arr = raw?JSON.parse(raw):[];
      arr.unshift(rec);
      localStorage.setItem('session_history', JSON.stringify(arr));
    }catch(e){}
    // If saved and user actually spent time in session, prompt for review
    if(save && timer > 0){
      setReviewOpen(true);
    } else {
      onClose();
    }
  }

  React.useEffect(()=>{
    let iv;
    if(status === 'in_call'){
      iv = setInterval(()=> setTimer(t=>t+1), 1000);
    }
    return ()=> iv && clearInterval(iv);
  }, [status]);

  function handleAfterReview(){
    setReviewOpen(false);
    onClose();
  }

  return (
    <div className="modal" aria-hidden={false}>
      <div className="modal-content card">
        <h2>Phòng học trực tiếp</h2>
        <p className="muted">Gia sư: {schedule.tutorName} • {schedule.slot}</p>
        <div style={{height:240,background:'#111827',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',borderRadius:8}}>
          {status === 'connecting' && <div>Đang kết nối...</div>}
          {status === 'reconnecting' && <div>Đang kết nối lại...</div>}
          {status === 'in_call' && <div>Trong phòng học — thời gian: {timer}s</div>}
        </div>
        <div style={{marginTop:12}}>
          {messages.map((m,i)=>(<div key={i} className="muted">{m}</div>))}
        </div>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:12}}>
          <button className="btn" onClick={()=>endSession(true)}>Rời phòng (Lưu)</button>
          <button className="btn" onClick={()=>endSession(false)}>Rời (Không lưu)</button>
        </div>
      </div>
      {reviewOpen && <ReviewForm tutorId={schedule.tutorId} tutorName={schedule.tutorName} onClose={handleAfterReview} />}
    </div>
  );
}

function ReviewForm({tutorId, tutorName, onClose}){
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [err, setErr] = useState('');
  const banned = ['badword','stupid','idiot'];

  function save(){
    const c = comment.trim();
    if(!c){ setErr('Nhận xét không được để trống'); return; }
    // simple banned words filter
    const found = banned.find(b => c.toLowerCase().includes(b));
    if(found){ setErr('Nội dung có từ không phù hợp'); return; }
    const rec = { tutorId, tutorName, rating: Number(rating), comment: c, date: new Date().toISOString() };
    try{
      const raw = localStorage.getItem('tutor_reviews');
      const arr = raw?JSON.parse(raw):[];
      arr.unshift(rec);
      localStorage.setItem('tutor_reviews', JSON.stringify(arr));
    }catch(e){}
    onClose();
  }

  return (
    <div className="modal" aria-hidden={false}>
      <div className="modal-content card">
        <h3>Đánh giá gia sư — {tutorName}</h3>
        <p className="muted">Cho điểm và để lại nhận xét về buổi học</p>
        <div style={{marginTop:8}}>
          <label>Điểm (1-5)</label>
          <select value={rating} onChange={e=>setRating(e.target.value)}>
            {[5,4,3,2,1].map(n=> <option key={n} value={n}>{n}★</option>)}
          </select>
        </div>
        <div className="field" style={{marginTop:8}}>
          <label>Nhận xét</label>
          <textarea value={comment} onChange={e=>setComment(e.target.value)} rows={4}></textarea>
          <div className="error">{err}</div>
        </div>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:12}}>
          <button className="btn" onClick={onClose}>Bỏ qua</button>
          <button className="btn primary" onClick={save}>Gửi đánh giá</button>
        </div>
      </div>
    </div>
  );
}

function PaymentModal({schedule, onClose, onConfirm}){
  const [method, setMethod] = useState('card');
  if(!schedule) return null;
  return (
    <div className="modal" aria-hidden={false}>
      <div className="modal-content card">
        <h3>Thanh toán cho buổi học — {schedule.tutorName}</h3>
        <p className="muted">Khung giờ: {schedule.slot}</p>
        <div style={{marginTop:8}}>
          <div><strong>Số tiền:</strong> 100.000 VND</div>
          <div style={{marginTop:8}}>
            <label>Phương thức</label>
            <select value={method} onChange={e=>setMethod(e.target.value)}>
              <option value="card">Thẻ tín dụng/ATM</option>
              <option value="momo">MoMo</option>
              <option value="bank">Chuyển khoản</option>
            </select>
          </div>
        </div>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:12}}>
          <button className="btn" onClick={onClose}>Hủy</button>
          <button className="btn primary" onClick={()=>onConfirm(schedule, method)}>Thanh toán</button>
        </div>
      </div>
    </div>
  );
}

function RefundModal({schedule, onClose, onSubmit}){
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  if(!schedule) return null;
  function submit(){
    if(!reason.trim()){ setErr('Lý do không được để trống'); return; }
    const ok = onSubmit(schedule, reason.trim());
    if(ok) { setReason(''); setErr(''); }
  }
  return (
    <div className="modal" aria-hidden={false}>
      <div className="modal-content card">
        <h3>Yêu cầu hoàn tiền — {schedule.tutorName}</h3>
        <p className="muted">Khung giờ: {schedule.slot}</p>
        <div className="field" style={{marginTop:8}}>
          <label>Lý do</label>
          <textarea value={reason} onChange={e=>setReason(e.target.value)} rows={4}></textarea>
          <div className="error">{err}</div>
        </div>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:12}}>
          <button className="btn" onClick={onClose}>Hủy</button>
          <button className="btn primary" onClick={submit}>Gửi yêu cầu</button>
        </div>
      </div>
    </div>
  );
}

function AdminRefunds({onClose}){
  const [tickets, setTickets] = useState(() => { try{ const raw = localStorage.getItem('refund_tickets'); return raw?JSON.parse(raw):[] }catch(e){return []} });

  function refresh(){ try{ const raw = localStorage.getItem('refund_tickets'); setTickets(raw?JSON.parse(raw):[]); }catch(e){} }

  function process(ticket, action){
    // action: 'approve'|'deny'
    const next = tickets.map(t => t.id === ticket.id ? { ...t, status: action === 'approve' ? 'approved' : 'rejected', processedAt: new Date().toISOString() } : t);
    setTickets(next); localStorage.setItem('refund_tickets', JSON.stringify(next));
    // on approve try refund via gateway simulation
    if(action === 'approve'){
      // find payment
      const paymentsRaw = localStorage.getItem('payments');
      const payments = paymentsRaw ? JSON.parse(paymentsRaw) : [];
      const p = payments.find(p => p.tutorId === ticket.tutorId && p.slot === ticket.slot && p.status === 'success');
      if(!p){
        // mark ticket as failed
        const failed = next.map(t => t.id === ticket.id ? { ...t, status: 'failed', note: 'Không tìm thấy giao dịch thanh toán' } : t);
        setTickets(failed); localStorage.setItem('refund_tickets', JSON.stringify(failed));
        return;
      }
      // simulate gateway refund: 10% unsupported, 20% fail, else success
      const r = Math.random();
      if(r < 0.1){
        const failed = next.map(t => t.id === ticket.id ? { ...t, status: 'rejected', note: 'Cổng thanh toán không hỗ trợ hoàn tiền' } : t);
        setTickets(failed); localStorage.setItem('refund_tickets', JSON.stringify(failed));
        return;
      }
      if(r < 0.3){
        const failed = next.map(t => t.id === ticket.id ? { ...t, status: 'failed', note: 'Giao dịch hoàn tiền thất bại' } : t);
        setTickets(failed); localStorage.setItem('refund_tickets', JSON.stringify(failed));
        return;
      }
      // success: mark payment refunded and cancel schedule
      const paymentsNext = payments.map(pp => pp.id === p.id ? { ...pp, status: 'refunded', refundedAt: new Date().toISOString() } : pp);
      localStorage.setItem('payments', JSON.stringify(paymentsNext));
      // update schedules
      try{
        const schedRaw = localStorage.getItem('tutor_schedules');
        const sched = schedRaw ? JSON.parse(schedRaw) : [];
        const schedNext = sched.map(s => (s.tutorId === ticket.tutorId && s.slot === ticket.slot) ? { ...s, paymentStatus:'refunded', cancelled:true } : s);
        localStorage.setItem('tutor_schedules', JSON.stringify(schedNext));
      }catch(e){}
      const suc = next.map(t => t.id === ticket.id ? { ...t, status: 'refunded', refundedAt: new Date().toISOString() } : t);
      setTickets(suc); localStorage.setItem('refund_tickets', JSON.stringify(suc));
    }
    // refresh local copy
    refresh();
  }

  return (
    <div className="modal" aria-hidden={false}>
      <div className="modal-content card">
        <h3>Admin — Yêu cầu hoàn tiền</h3>
        <div style={{marginTop:12}}>
          {tickets.length === 0 ? <p className="muted">Không có yêu cầu</p> : (
            <ul style={{listStyle:'none',padding:0}}>
              {tickets.map(t => (
                <li key={t.id} style={{borderBottom:'1px solid #e5e7eb',padding:8}}>
                  <div style={{fontWeight:700}}>{t.tutorName} • {t.slot} — {t.status}</div>
                  <div className="muted">{t.reason}</div>
                  <div style={{display:'flex',gap:8,marginTop:8}}>
                    {t.status === 'pending' && <button className="btn" onClick={()=>process(t,'approve')}>Phê duyệt</button>}
                    {t.status === 'pending' && <button className="btn" onClick={()=>process(t,'deny')}>Từ chối</button>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div style={{display:'flex',justifyContent:'flex-end',marginTop:12}}>
          <button className="btn" onClick={onClose}>Đóng</button>
        </div>
      </div>
    </div>
  );
}
