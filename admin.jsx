// admin.jsx - simulated Admin panel (prototype only, in-browser Babel)

const { useState, useEffect } = React;

// Sample data (in-memory, simulated)
const SAMPLE_TOPICS = [
  { id: 1, title: 'Basics - Greetings', words: ['Hello','Good morning'] },
  { id: 2, title: 'Food & Drink', words: ['Bread'] },
  { id: 3, title: 'Travel', words: ['Ticket'] }
];

const SAMPLE_USERS = [
  { id: 'u1', name: 'Nguyễn Văn A', email: 'a@test.com', role: 'student', locked: false },
  { id: 'u2', name: 'Lê Thị B', email: 'b@test.com', role: 'tutor', locked: false },
  { id: 'u3', name: 'Trần C', email: 'c@test.com', role: 'editor', locked: false }
];

const SAMPLE_TUTOR_APPS = [
  { id: 'ta1', name: 'Phạm D', email: 'pham@example.com', filesOk: true, status: 'pending', note: '' },
  { id: 'ta2', name: 'Hoàng E', email: 'hoang@example.com', filesOk: false, status: 'pending', note: '' }
];

const SAMPLE_RESOURCES = [
  { id: 'r1', title: 'Grammar PDF', type: 'file', link: '', status: 'pending' },
  { id: 'r2', title: 'Pronunciation link', type: 'link', link: 'https://example.com', status: 'pending' }
];

const SAMPLE_PAYMENTS = [
  { id: 'p1', tutor: 'Ms. Lan', tutorId: 't1', amount: 200000, status: 'ready' },
  { id: 'p2', tutor: 'Mr. John', tutorId: 't2', amount: 150000, status: 'paid' }
];

function Nav({active, setActive}){
  return (
    <div className="admin-topnav">
      <div style={{width:'100%',maxWidth:1100,display:'flex',gap:8,alignItems:'center',justifyContent:'space-between'}}>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <div style={{fontWeight:800,fontSize:18}}>Admin — LearnEng</div>
          <div className="muted" style={{fontSize:13}}>Prototype</div>
        </div>
        <div style={{display:'flex',gap:6}}>
          <button className={"btn admin-nav-button" + (active==='topics'? ' primary':'' )} onClick={()=>setActive('topics')}>Chủ đề & Từ vựng</button>
          <button className={"btn admin-nav-button" + (active==='users'? ' primary':'' )} onClick={()=>setActive('users')}>Người dùng</button>
          <button className={"btn admin-nav-button" + (active==='stats'? ' primary':'' )} onClick={()=>setActive('stats')}>Thống kê</button>
          <button className={"btn admin-nav-button" + (active==='tutor-apps'? ' primary':'' )} onClick={()=>setActive('tutor-apps')}>Xét duyệt</button>
          <button className={"btn admin-nav-button" + (active==='resources'? ' primary':'' )} onClick={()=>setActive('resources')}>Duyệt nguồn</button>
          <button className={"btn admin-nav-button" + (active==='reports'? ' primary':'' )} onClick={()=>setActive('reports')}>Báo cáo</button>
        </div>
      </div>
    </div>
  );
}

function TopicsManagement(){
  const [topics, setTopics] = useState([...SAMPLE_TOPICS]);
  const [editing, setEditing] = useState(null);
  const [importText, setImportText] = useState('');
  const [newTitle, setNewTitle] = useState('');

  function addTopic(){
    if(!newTitle.trim()) return alert('Tiêu đề là bắt buộc');
    const t = { id: 't' + Date.now(), title: newTitle.trim(), words: [] };
    setTopics([t, ...topics]); setNewTitle('');
  }

  function saveEdit(){
    if(!editing) return; const next = topics.map(t=> t.id===editing.id? editing : t); setTopics(next); setEditing(null);
  }

  function removeTopic(id){
    // exception: if topic used by system (simulate by checking SAMPLE_TOPICS titles)
    const used = SAMPLE_TOPICS.find(t=>t.id === Number(id.replace(/^t/,'')));
    if(used) return alert('Không thể xoá: chủ đề đang được dùng');
    setTopics(topics.filter(t=>t.id!==id));
  }

  function importTopics(){
    try{
      const arr = JSON.parse(importText);
      if(!Array.isArray(arr)) throw new Error('Expected array');
      const mapped = arr.map((x,i)=> ({ id:'imp_'+Date.now()+'_'+i, title: x.title || ('Imported '+i), words: x.words || [] }));
      setTopics([...mapped, ...topics]); setImportText('');
      alert('Imported ' + mapped.length + ' topics (simulated)');
    }catch(e){ alert('Import lỗi: ' + e.message); }
  }

  return (
    <div>
      <h2>Quản lý Chủ đề & Từ vựng</h2>
      <div style={{display:'flex',gap:8,alignItems:'center'}}>
        <input placeholder="Tiêu đề chủ đề mới" value={newTitle} onChange={e=>setNewTitle(e.target.value)} />
        <button className="btn primary" onClick={addTopic}>Thêm</button>
        <button className="btn" onClick={()=>{ const csv = topics.map(t=> t.title+" ("+t.words.length+" từ)").join('\n'); alert(csv); }}>Xuất danh sách</button>
      </div>

      <div style={{marginTop:12}}>
        <h4>Import (JSON array)</h4>
        <textarea rows={4} style={{width:'100%'}} value={importText} onChange={e=>setImportText(e.target.value)} placeholder='[{"title":"t1","words":["a"]}]'></textarea>
        <div style={{display:'flex',gap:8,marginTop:8}}>
          <button className="btn" onClick={importTopics}>Import</button>
        </div>
      </div>

      <div style={{marginTop:12}}>
        <h4>Danh sách chủ đề</h4>
        {topics.length===0 ? <p className="muted">Không có chủ đề</p> : (
          <ul style={{listStyle:'none',padding:0}}>
            {topics.map(t=> (
              <li key={t.id} className="card" style={{marginTop:8,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <div>
                  <div style={{fontWeight:700}}>{t.title}</div>
                  <div className="muted">{t.words.length} từ</div>
                </div>
                <div style={{display:'flex',gap:8}}>
                  <button className="btn" onClick={()=> setEditing({...t})}>Sửa</button>
                  <button className="btn" onClick={()=> removeTopic(t.id)}>Xóa</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {editing && (
        <div className="modal" aria-hidden={false}>
          <div className="modal-content card">
            <h3>Sửa chủ đề</h3>
            <label>Tiêu đề</label>
            <input value={editing.title} onChange={e=>setEditing({...editing, title:e.target.value})} />
            <label style={{marginTop:8}}>Từ (csv)</label>
            <input value={(editing.words||[]).join(', ')} onChange={e=> setEditing({...editing, words: String(e.target.value).split(',').map(s=>s.trim()).filter(Boolean)})} />
            <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:12}}>
              <button className="btn" onClick={()=>setEditing(null)}>Hủy</button>
              <button className="btn primary" onClick={saveEdit}>Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UsersManagement(){
  const [users, setUsers] = useState([...SAMPLE_USERS]);
  const [logs, setLogs] = useState([]);

  function toggleLock(id){
    const next = users.map(u => u.id===id ? { ...u, locked: !u.locked } : u);
    setUsers(next);
    setLogs([{ id:Date.now(), action: 'toggleLock', userId:id, at:new Date().toISOString() }, ...logs]);
  }

  function changeRole(id, role){
    const user = users.find(u=>u.id===id);
    if(!user) return alert('Tài khoản không tồn tại');
    const next = users.map(u=> u.id===id? {...u, role} : u);
    setUsers(next);
    setLogs([{ id:Date.now(), action: 'changeRole', userId:id, role, at:new Date().toISOString() }, ...logs]);
  }

  return (
    <div>
      <h2>Quản lý Người dùng</h2>
      <p className="muted">Xem, khoá/mở, sửa quyền. Các thay đổi được ghi log (in-memory).</p>
      <div style={{marginTop:12}}>
        {users.map(u => (
          <div key={u.id} className="card" style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:8}}>
            <div>
              <div style={{fontWeight:700}}>{u.name} <span style={{fontWeight:400,color:'#6b7280'}}>• {u.email}</span></div>
              <div className="muted">Role: {u.role} • {u.locked ? 'Locked' : 'Active'}</div>
            </div>
            <div style={{display:'flex',gap:8}}>
              <button className="btn" onClick={()=>toggleLock(u.id)}>{u.locked? 'Mở khoá':'Khoá'}</button>
              <select value={u.role} onChange={e=>changeRole(u.id,e.target.value)}>
                <option value="student">Student</option>
                <option value="tutor">Tutor</option>
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      <div style={{marginTop:12}}>
        <h4>Activity Logs</h4>
        {logs.length===0 ? <p className="muted">No logs</p> : (
          <ul style={{listStyle:'none',padding:0}}>
            {logs.map(l=> (<li key={l.id} className="muted">{l.at} — {l.action} — {l.userId} {l.role? '→ '+l.role:''}</li>))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stats(){
  // compute basic stats from sample arrays
  const usersCount = SAMPLE_USERS.length;
  const topicsCount = SAMPLE_TOPICS.length;
  const testsCount = Math.floor(Math.random()*20)+1;

  function exportCSV(){
    const rows = [ ['metric','value'], ['users', usersCount], ['topics', topicsCount], ['tests', testsCount] ];
    const csv = rows.map(r=> r.map(c=> '"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'stats_export.csv'; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div>
      <h2>Thống kê hệ thống</h2>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginTop:12}}>
        <div className="card"><h3>Users</h3><p style={{fontSize:20,fontWeight:700}}>{usersCount}</p></div>
        <div className="card"><h3>Topics</h3><p style={{fontSize:20,fontWeight:700}}>{topicsCount}</p></div>
        <div className="card"><h3>Tests</h3><p style={{fontSize:20,fontWeight:700}}>{testsCount}</p></div>
      </div>
      <div style={{marginTop:12}}>
        <button className="btn" onClick={exportCSV}>Xuất (CSV)</button>
      </div>
    </div>
  );
}

function TutorApplications(){
  const [apps, setApps] = useState([...SAMPLE_TUTOR_APPS]);

  function process(id, approve){
    setApps(apps.map(a=> a.id===id? { ...a, status: approve? 'approved' : 'rejected' } : a));
  }

  return (
    <div>
      <h2>Xét duyệt hồ sơ gia sư</h2>
      {apps.length===0 ? <p className="muted">Không có hồ sơ</p> : (
        <ul style={{listStyle:'none',padding:0}}>
          {apps.map(a=> (
            <li key={a.id} className="card" style={{marginTop:8}}>
              <div style={{fontWeight:700}}>{a.name} • {a.email} <span className="muted">• {a.status}</span></div>
              <div style={{marginTop:8,display:'flex',gap:8}}>
                <button className="btn" onClick={()=>process(a.id,true)}>Phê duyệt</button>
                <button className="btn" onClick={()=>process(a.id,false)}>Từ chối</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ResourcesReview(){
  const [items, setItems] = useState([...SAMPLE_RESOURCES]);

  function review(id, approve){
    setItems(items.map(it=> it.id===id? { ...it, status: approve? 'approved' : 'rejected' } : it));
  }

  return (
    <div>
      <h2>Duyệt nguồn kiến thức gia sư</h2>
      {items.length===0 ? <p className="muted">Không có tài liệu</p> : (
        <ul style={{listStyle:'none',padding:0}}>
          {items.map(it=> (
            <li key={it.id} className="card" style={{marginTop:8}}>
              <div style={{fontWeight:700}}>{it.title} <span className="muted">• {it.type} • {it.status}</span></div>
              <div className="muted">{it.link || 'Tệp upload'}</div>
              <div style={{marginTop:8,display:'flex',gap:8}}>
                <button className="btn" onClick={()=>review(it.id,true)}>Phê duyệt</button>
                <button className="btn" onClick={()=>{ const reason = prompt('Lý do từ chối'); if(reason!==null) review(it.id,false); }}>Từ chối</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ReportsPayments(){
  const [payments, setPayments] = useState([...SAMPLE_PAYMENTS]);

  function doPay(id){
    // simulate API call
    const ok = Math.random() > 0.15; // 85% success
    setPayments(payments.map(p => p.id===id ? { ...p, status: ok? 'paid' : 'failed' } : p));
    alert(ok ? 'Thanh toán thành công (simulated)' : 'Thanh toán thất bại (simulated)');
  }

  function exportReport(){
    const rows = [['tutor','amount','status'], ...payments.map(p=> [p.tutor, p.amount, p.status])];
    const csv = rows.map(r=> r.map(c=> '"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'payments_report.csv'; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div>
      <h2>Báo cáo học phí & Thanh toán</h2>
      <div style={{marginTop:12}}>
        <button className="btn" onClick={exportReport}>Xuất báo cáo (CSV)</button>
      </div>
      <div style={{marginTop:12}}>
        <h4>Thanh toán gia sư</h4>
        <ul style={{listStyle:'none',padding:0}}>
          {payments.map(p=> (
            <li key={p.id} className="card" style={{marginTop:8,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div>
                <div style={{fontWeight:700}}>{p.tutor} • {p.amount} VND</div>
                <div className="muted">{p.status}</div>
              </div>
              <div style={{display:'flex',gap:8}}>
                {p.status !== 'paid' && <button className="btn" onClick={()=>doPay(p.id)}>Thanh toán</button>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function AdminApp(){
  const [active, setActive] = useState('topics');

  return (
    <div className="admin-frame">
      <Nav active={active} setActive={setActive} />
      <div className="admin-content">
        {active === 'topics' && <TopicsManagement />}
        {active === 'users' && <UsersManagement />}
        {active === 'stats' && <Stats />}
        {active === 'tutor-apps' && <TutorApplications />}
        {active === 'resources' && <ResourcesReview />}
        {active === 'reports' && <ReportsPayments />}
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<AdminApp />);
