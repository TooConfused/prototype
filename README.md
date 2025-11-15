Prototype: Login & Signup (React UI-only)

Overview

- This project was upgraded to a small React SPA (in-browser Babel) for a nicer interactive prototype.
- The SPA implements the UC-USER-01 signup flow UI (Họ tên, Email, SĐT, Mật khẩu, OTP modal) and a login screen.

What's simulated

- Duplicate checks for Email/SĐT are simulated with an in-memory list inside `app.jsx`.
- OTP sending and account activation are simulated — there is no backend.

New pages (implemented in SPA)

- `Hồ sơ cá nhân` (Profile) — UC-USER-03: view and edit name and avatar. Client-side validation prevents empty name and rejects non-image uploads; saving is simulated.
- `Tiến trình học` (Progress) — UC-USER-04: dashboard showing simulated stats (số từ, tỷ lệ đúng, test, streak) and simple filters by date/topic. If a filter results in no data, the UI shows an empty state with a suggestion to start learning.

- `Chủ đề` (Topics) — UC-VOC-01: browse and search topics, filter by favorites, select a topic to view details and start learning. If no topics match the search, the UI shows "Không có kết quả phù hợp.".

- `Chi tiết từ vựng` (Word detail) — UC-VOC-02: from a topic you can open a word detail modal that shows EN, VI, IPA, loại từ (POS), ví dụ, and play audio via the browser's speechSynthesis. If a word is missing or deleted, the modal shows an error message.

- `Flashcards` — UC-LEARN-01: Start flashcards from a topic. Tap/click a card to flip, mark "Đã biết" or "Chưa biết". Progress is saved to localStorage per topic. If a topic has no words the UI shows "Không có dữ liệu để học".

- `Ôn tập` — UC-LEARN-02: Review previously learned words across topics. The system collects words marked as "Đã biết" (from Flashcards progress) and shuffles them for a randomized review session. Mark "Nhớ" or "Quên" to update a simple memory score stored in localStorage. If there are no learned words, the UI displays "Chưa có dữ liệu để ôn".

- `Quiz` — UC-QUIZ-01: Generates a 10-question quiz (or fewer if not enough words). Questions appear sequentially; answers are recorded and final score saved to `localStorage` history. If the user exits mid-quiz the current state is saved to localStorage (`quiz_temp`) and can be resumed. If there are no words, the UI shows "Không có dữ liệu để tạo đề".

- `Học kèm trực tiếp` — UC-LT-01: Browse a small list of sample tutors, choose a tutor and a time slot, and send a tutoring request. The system simulates tutor confirmation: if confirmed the schedule is saved in localStorage (`tutor_schedules`); if not confirmed or if the slot is already taken, the UI suggests choosing another tutor or slot.

- `Tham gia buổi học trực tiếp` — UC-LT-02: From a confirmed schedule you can "Vào phòng học" which opens a simulated video room. The prototype simulates tutor join, reconnection attempts on network drop, and reminder notifications if the tutor doesn't join. Session end is recorded in `session_history` in localStorage.

How to preview

- Open `index.html` in a browser (file://). The page loads React & Babel from CDNs and renders the SPA. No build step required for this prototype.

Notes & next steps

- This setup uses in-browser Babel to keep the workflow zero-config; for any real project, migrate to a proper React build (Vite/Create React App) and add real API endpoints.
- If you want, I can scaffold a Node-based mock backend and a proper build pipeline next.
