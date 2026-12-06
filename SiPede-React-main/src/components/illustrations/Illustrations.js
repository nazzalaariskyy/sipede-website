import React from 'react';

export const LoginIllustration = ({ className = "" }) => (
  <svg
    viewBox="0 0 540 440"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ width: '100%', height: 'auto', display: 'block' }}
  >
    {/* Outer shadow card */}
    <rect x="52" y="172" width="440" height="250" rx="28" fill="#132439" />
    
    {/* Outer container border card */}
    <path
      d="M50 170 C50 160 58 152 68 152 H102 C108 152 113 147 113 141 V48 C113 36 123 26 135 26 H455 C467 26 477 36 477 48 V270 C477 282 467 292 455 292 H390 C384 292 379 297 379 303 V368 C379 380 369 390 357 390 H68 C56 390 50 380 50 368 Z"
      fill="#0077D7"
    />
    
    {/* Main inner canvas */}
    <path
      d="M53 172 C53 162 61 154 71 154 H104 C110 154 115 149 115 143 V50 C115 40 123 32 133 32 H453 C463 32 471 40 471 50 V268 C471 278 463 286 453 286 H388 C382 286 377 291 377 297 V366 C377 376 369 384 359 384 H71 C61 384 53 376 53 366 Z"
      fill="#E5F3FC"
    />

    {/* Background clouds & subtle ripples */}
    <path d="M125 110 C125 98 135 88 148 88 C153 76 166 68 180 68 C196 68 210 79 213 94 C222 96 228 104 228 114 C228 126 218 135 206 135 H145 C134 135 125 124 125 110 Z" fill="#FFFFFF" opacity="0.8" />
    <path d="M360 85 C360 75 368 67 378 67 C382 58 392 52 403 52 C416 52 426 61 428 73 C435 75 440 81 440 89 C440 98 432 106 422 106 H375 C367 106 360 97 360 85 Z" fill="#FFFFFF" opacity="0.8" />

    {/* Starbursts & decorative doodles */}
    <path d="M345 92 L350 97 L355 92 L350 87 Z" fill="#FBBF24" />
    <path d="M320 65 L323 70 L326 65 L323 60 Z" fill="#FBBF24" />
    <circle cx="130" cy="225" r="4" stroke="#94A3B8" strokeWidth="2" fill="none" />
    <circle cx="365" cy="180" r="4" stroke="#94A3B8" strokeWidth="2" fill="none" />
    <path d="M355 125 Q360 120 365 125 Q370 130 375 125 Q380 120 385 125 Q390 130 395 125" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M260 210 Q265 206 270 210 Q275 214 280 210 Q285 206 290 210" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" fill="none" />

    {/* Glowing Lightbulb (Idea / Inspiration) */}
    <circle cx="280" cy="120" r="30" fill="#FEF08A" opacity="0.6" />
    <path d="M265 125 L260 130 M295 125 L300 130 M280 98 L280 92 M260 110 L254 106 M300 110 L306 106" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
    <path d="M270 120 C270 112 274 105 280 105 C286 105 290 112 290 120 C290 125 286 128 286 133 H274 C274 128 270 125 270 120 Z" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
    <rect x="274" y="133" width="12" height="6" rx="2" fill="#6366F1" />
    <path d="M277 139 L283 139" stroke="#475569" strokeWidth="2" />

    {/* Desk surface */}
    <rect x="210" y="295" width="180" height="75" rx="6" fill="#FBBF24" opacity="0.85" />
    <rect x="225" y="325" width="150" height="6" fill="#D97706" />

    {/* Laptop / Monitor Base & Screen */}
    <rect x="290" y="220" width="120" height="90" rx="8" fill="#1E293B" />
    <rect x="296" y="226" width="108" height="78" rx="4" fill="#64748B" />
    <rect x="260" y="308" width="155" height="8" rx="4" fill="#334155" />

    {/* White Paper / Document being filled */}
    <rect x="278" y="200" width="104" height="110" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
    <line x1="292" y1="216" x2="368" y2="216" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
    <line x1="292" y1="228" x2="368" y2="228" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="292" y1="240" x2="368" y2="240" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="292" y1="252" x2="355" y2="252" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="292" y1="264" x2="368" y2="264" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="292" y1="276" x2="340" y2="276" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="292" y1="288" x2="360" y2="288" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />

    {/* Character (Resident in Green Sweater) */}
    {/* Ponytail Hair */}
    <path d="M145 235 C130 230 135 260 148 265 C160 270 162 250 155 240 Z" fill="#1E293B" />
    {/* Body / Sweater */}
    <path
      d="M135 370 C135 305 160 270 215 270 C240 270 258 290 268 315 L235 345 C210 330 185 345 160 370 Z"
      fill="#10B981"
      stroke="#047857"
      strokeWidth="2"
    />
    <path d="M190 300 Q205 340 220 370" stroke="#047857" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M150 330 Q170 350 195 365" stroke="#047857" strokeWidth="2" strokeLinecap="round" fill="none" />

    {/* Head & Neck */}
    <path d="M185 245 L185 270 L195 270 L195 245 Z" fill="#FBCFE8" />
    <ellipse cx="195" cy="225" rx="26" ry="30" fill="#FBCFE8" />
    
    {/* Hair front */}
    <path d="M170 225 C170 205 185 192 205 192 C225 192 228 208 226 218 C215 210 195 210 180 226 Z" fill="#1E293B" />
    
    {/* Face details */}
    <path d="M210 222 C210 222 214 225 212 228" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M208 236 Q215 242 220 236" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" fill="none" />
    <circle cx="218" cy="232" r="4" fill="#F43F5E" opacity="0.4" />

    {/* Arm & Hand typing/holding paper */}
    <path
      d="M215 290 C235 295 265 310 280 325 C286 331 282 342 272 342 C260 342 245 328 230 320 Z"
      fill="#10B981"
      stroke="#047857"
      strokeWidth="2"
    />
    <circle cx="282" cy="332" r="9" fill="#FBCFE8" />
    <rect x="284" y="326" width="16" height="5" rx="2.5" fill="#3B82F6" transform="rotate(-20 284 326)" />
  </svg>
);

export const RegisterIllustration = ({ className = "" }) => (
  <svg
    viewBox="0 0 540 440"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ width: '100%', height: 'auto', display: 'block' }}
  >
    {/* Shadow card */}
    <rect x="52" y="172" width="440" height="250" rx="28" fill="#132439" />

    {/* Outer container border card */}
    <path
      d="M50 170 C50 160 58 152 68 152 H102 C108 152 113 147 113 141 V48 C113 36 123 26 135 26 H455 C467 26 477 36 477 48 V270 C477 282 467 292 455 292 H390 C384 292 379 297 379 303 V368 C379 380 369 390 357 390 H68 C56 390 50 380 50 368 Z"
      fill="#0077D7"
    />
    
    {/* Main inner canvas */}
    <path
      d="M53 172 C53 162 61 154 71 154 H104 C110 154 115 149 115 143 V50 C115 40 123 32 133 32 H453 C463 32 471 40 471 50 V268 C471 278 463 286 453 286 H388 C382 286 377 291 377 297 V366 C377 376 369 384 359 384 H71 C61 384 53 376 53 366 Z"
      fill="#E5F3FC"
    />

    {/* Background Clouds */}
    <path d="M110 100 C110 88 120 78 133 78 C138 66 151 58 165 58 C181 58 195 69 198 84 C207 86 213 94 213 104 C213 116 203 125 191 125 H130 C119 125 110 114 110 100 Z" fill="#FFFFFF" opacity="0.8" />
    <path d="M350 85 C350 75 358 67 368 67 C372 58 382 52 393 52 C406 52 416 61 418 73 C425 75 430 81 430 89 C430 98 422 106 412 106 H365 C357 106 350 97 350 85 Z" fill="#FFFFFF" opacity="0.8" />

    {/* Speech Bubbles */}
    {/* Yellow Chat Bubble */}
    <rect x="255" y="65" width="85" height="52" rx="12" fill="#FBBF24" />
    <path d="M265 117 L255 128 L275 117 Z" fill="#FBBF24" />
    <line x1="270" y1="83" x2="325" y2="83" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    <line x1="270" y1="95" x2="310" y2="95" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />

    {/* Light Blue Chat Bubble */}
    <rect x="300" y="125" width="95" height="48" rx="10" fill="#BAE6FD" />
    <path d="M310 173 L302 182 L318 173 Z" fill="#BAE6FD" />
    <line x1="315" y1="142" x2="380" y2="142" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="315" y1="154" x2="365" y2="154" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />

    {/* Purple/Blue Left Bubble with 'T' symbol */}
    <rect x="135" y="105" width="80" height="42" rx="10" fill="#C7D2FE" opacity="0.9" />
    <path d="M145 118 Q150 115 155 118 Q160 121 165 118 Q170 115 175 118" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M145 130 Q150 127 155 130 Q160 133 165 130 Q170 127 175 130" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" fill="none" />

    {/* Text Box with "T" */}
    <rect x="120" y="210" width="46" height="46" rx="6" stroke="#94A3B8" strokeWidth="2" strokeDasharray="4 3" fill="#FFFFFF" />
    <text x="135" y="242" fill="#0F172A" fontSize="22" fontWeight="700" fontFamily="sans-serif">T</text>

    {/* Small dots & swirls */}
    <circle cx="255" cy="180" r="4" stroke="#94A3B8" strokeWidth="2" fill="none" />
    <circle cx="140" cy="275" r="4" stroke="#94A3B8" strokeWidth="2" fill="none" />
    <path d="M390 195 Q395 190 400 195 Q405 200 410 195 Q415 190 420 195" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" fill="none" />
    
    {/* Floating Paper Sheet */}
    <path d="M315 220 L425 218 L390 285 L285 285 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
    <line x1="318" y1="238" x2="395" y2="238" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
    <line x1="310" y1="252" x2="375" y2="252" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />

    {/* Coffee Mug & Stack of Books */}
    <rect x="100" y="315" width="42" height="42" rx="6" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
    <path d="M136 325 C146 325 146 345 136 345" stroke="#D97706" strokeWidth="2.5" fill="none" />
    <circle cx="121" cy="305" r="9" fill="#FFFFFF" stroke="#FBBF24" strokeWidth="2" />

    {/* Book Stack */}
    <rect x="330" y="300" width="70" height="15" rx="3" fill="#818CF8" />
    <rect x="325" y="315" width="78" height="15" rx="3" fill="#F43F5E" />
    <rect x="320" y="330" width="85" height="15" rx="3" fill="#10B981" />
    <rect x="310" y="345" width="95" height="16" rx="3" fill="#3B82F6" />

    {/* Laptop Device */}
    <polygon points="220,335 360,335 340,285 240,285" fill="#334155" />
    <circle cx="290" cy="308" r="6" fill="#FFFFFF" />

    {/* Character (Resident in Red/Orange Sweater) */}
    {/* Ponytail Bun */}
    <circle cx="230" cy="225" r="14" fill="#1E293B" />
    
    {/* Head & Neck */}
    <path d="M225 255 L225 280 L235 280 L235 255 Z" fill="#FBCFE8" />
    <ellipse cx="230" cy="240" rx="20" ry="24" fill="#FBCFE8" />
    
    {/* Hair front */}
    <path d="M210 240 C210 220 225 210 240 210 C250 210 252 225 250 235 C240 230 225 230 215 245 Z" fill="#1E293B" />

    {/* Smile & Face details */}
    <path d="M242 242 C242 242 244 245 243 247" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M240 252 Q246 256 250 252" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" fill="none" />
    <circle cx="248" cy="248" r="3.5" fill="#F43F5E" opacity="0.4" />

    {/* Red/Coral Sweater Body */}
    <path
      d="M180 370 C180 310 210 280 255 280 C275 280 295 295 305 320 L275 345 C250 330 230 345 205 370 Z"
      fill="#F87171"
      stroke="#DC2626"
      strokeWidth="2"
    />
    <path d="M220 310 Q240 345 255 370" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M190 335 Q210 355 235 368" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" fill="none" />

    {/* Hands on keyboard */}
    <path
      d="M250 300 C270 305 295 320 305 330 C310 335 305 342 295 342 C285 342 270 330 260 322 Z"
      fill="#F87171"
      stroke="#DC2626"
      strokeWidth="2"
    />
    <circle cx="308" cy="336" r="7" fill="#FBCFE8" />
  </svg>
);
