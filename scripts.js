// scripts.js - UI-only prototype behaviors (no real backend)

document.addEventListener('DOMContentLoaded', () => {
  setupLogin();
  setupSignup();
});

function showError(input, message){
  const el = document.querySelector(`.error[data-for="${input.id}"]`);
  if(el) el.textContent = message || '';
  input.classList.toggle('invalid', !!message);
}

function showToast(text){
  const t = document.getElementById('toast');
  if(!t) return;
  t.textContent = text;
  t.classList.add('show');
  setTimeout(()=> t.classList.remove('show'), 3000);
}

// --- Login ---
function setupLogin(){
  const form = document.getElementById('loginForm');
  if(!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = form.email;
    const password = form.password;
    let ok = true;
    if(!email.value){ showError(email,'Email là bắt buộc'); ok=false } else showError(email,'');
    if(!password.value){ showError(password,'Mật khẩu là bắt buộc'); ok=false } else showError(password,'');
    if(!ok) return;
    // simulated success
    showToast('Đăng nhập thành công (simulated)');
  });
}

// --- Signup + OTP ---
function setupSignup(){
  const form = document.getElementById('signupForm');
  if(!form) return;
  const modal = document.getElementById('otpModal');
  const otpInput = document.getElementById('otp');
  const confirmOtp = document.getElementById('confirmOtp');
  const cancelOtp = document.getElementById('cancelOtp');

  // Simulated existing emails/phones
  const existing = {
    emails: ['existing@example.com','user@test.com'],
    phones: ['0912345678','0987654321']
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const fullname = form.fullname;
    const email = form.email;
    const phone = form.phone;
    const password = form.password;

    let ok = true;
    if(!fullname.value.trim()){ showError(fullname,'Họ tên là bắt buộc'); ok=false } else showError(fullname,'');

    if(!email.value){ showError(email,'Email là bắt buộc'); ok=false }
    else if(!/^\S+@\S+\.\S+$/.test(email.value)){ showError(email,'Email sai định dạng'); ok=false }
    else if(existing.emails.includes(email.value.toLowerCase())){ showError(email,'Email đã tồn tại'); ok=false }
    else showError(email,'');

    if(!phone.value){ showError(phone,'SĐT là bắt buộc'); ok=false }
    else if(!/^\d{9,11}$/.test(phone.value)){ showError(phone,'SĐT sai định dạng (9-11 chữ số)'); ok=false }
    else if(existing.phones.includes(phone.value)){ showError(phone,'SĐT đã tồn tại'); ok=false }
    else showError(phone,'');

    if(!password.value || password.value.length < 6){ showError(password,'Mật khẩu phải có ít nhất 6 ký tự'); ok=false } else showError(password,'');

    if(!ok) return;

    // Simulate sending OTP
    showToast('Mã OTP đã được gửi (simulated)');
    openModal(modal);
  });

  cancelOtp.addEventListener('click', () => {
    closeModal(modal);
    showToast('Đã hủy');
  });

  confirmOtp.addEventListener('click', () => {
    const val = otpInput.value.trim();
    if(!val){ showError(otpInput,'Vui lòng nhập OTP'); return }
    if(!/^\d{4,6}$/.test(val)){ showError(otpInput,'OTP không hợp lệ'); return }
    showError(otpInput,'');
    closeModal(modal);
    // Simulated activation
    showToast('Kích hoạt tài khoản thành công (simulated)');
  });
}

function openModal(modal){
  if(!modal) return;
  modal.setAttribute('aria-hidden','false');
  const input = modal.querySelector('input');
  if(input) setTimeout(()=> input.focus(), 150);
}
function closeModal(modal){
  if(!modal) return;
  modal.setAttribute('aria-hidden','true');
}
