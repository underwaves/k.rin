import React from 'react';

export function ForestSilhouetteSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        {/* Distant Mountain Mist Gradient */}
        <linearGradient id="mistRidgeFar" x1="0" y1="70" x2="0" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1F9A6E" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#0F5C45" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#0B2E26" stopOpacity="0.7" />
        </linearGradient>

        {/* Mid Woodland Gradient */}
        <linearGradient id="mistRidgeMid" x1="0" y1="120" x2="0" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D4737" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#071D18" stopOpacity="0.98" />
        </linearGradient>

        {/* Soft Glowing Forest Fog Band */}
        <linearGradient id="forestFog" x1="0" y1="180" x2="0" y2="295" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8EDDBF" stopOpacity="0" />
          <stop offset="50%" stopColor="#8EDDBF" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#071D18" stopOpacity="0" />
        </linearGradient>

        {/* Foreground Deep Forest */}
        <linearGradient id="fgForest" x1="0" y1="210" x2="0" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#09241E" />
          <stop offset="100%" stopColor="#061814" />
        </linearGradient>

        {/* Reusable Natural Japanese Cedar / Pine Tree Silhouette */}
        <g id="cedar-tree">
          <path d="M0 -98 C-4 -84 -10 -74 -17 -66 C-11 -66 -7 -67 -5 -68 C-11 -56 -19 -45 -27 -37 C-19 -37 -12 -39 -8 -41 C-16 -27 -26 -15 -35 -6 C-24 -6 -16 -8 -11 -11 C-20 4 -30 16 -40 26 L40 26 C30 16 20 4 11 -11 C16 -8 24 -6 35 -6 C26 -15 16 -27 8 -41 C12 -39 19 -37 27 -37 C19 -45 11 -56 5 -68 C7 -67 11 -66 17 -66 C10 -74 4 -84 0 -98 Z" />
        </g>

        {/* Reusable Organic Soft Bush / Canopy */}
        <g id="soft-canopy">
          <path d="M-46 20 C-48 4 -34 -8 -20 -6 C-15 -22 8 -26 20 -12 C34 -16 48 -4 46 12 C52 16 50 24 42 26 L-42 26 C-49 24 -50 22 -46 20 Z" />
        </g>

        {/* Reusable Graceful Fern Frond */}
        <g id="fern-frond">
          <path
            d="M0 0 C6 -22 18 -46 36 -68"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="7" cy="-14" rx="9" ry="2.8" transform="rotate(-24 7 -14)" fill="currentColor" />
          <ellipse cx="14" cy="-26" rx="10" ry="2.8" transform="rotate(-22 14 -26)" fill="currentColor" />
          <ellipse cx="21" cy="-38" rx="9" ry="2.5" transform="rotate(-18 21 -38)" fill="currentColor" />
          <ellipse cx="28" cy="-50" rx="7.5" ry="2.2" transform="rotate(-15 28 -50)" fill="currentColor" />
          <ellipse cx="15" cy="-12" rx="8.5" ry="2.6" transform="rotate(24 15 -12)" fill="currentColor" />
          <ellipse cx="22" cy="-24" rx="9" ry="2.6" transform="rotate(22 22 -24)" fill="currentColor" />
          <ellipse cx="28" cy="-36" rx="8" ry="2.3" transform="rotate(18 28 -36)" fill="currentColor" />
          <ellipse cx="33" cy="-48" rx="6.5" ry="2" transform="rotate(14 33 -48)" fill="currentColor" />
        </g>
      </defs>

      {/* LAYER 1: Soft Rolling Far Misty Mountains (Smooth organic curves, zero zigzags) */}
      <path
        d="M0 218 C145 178 270 148 420 172 C580 198 690 144 865 152 C1030 160 1165 128 1315 154 C1375 164 1412 174 1440 182 L1440 320 L0 320 Z"
        fill="url(#mistRidgeFar)"
      />

      {/* LAYER 2: Distant Soft Pine Clusters on Horizon */}
      <g fill="#0E4B3A" fillOpacity="0.68">
        <use href="#cedar-tree" transform="translate(88 238) scale(0.72)" />
        <use href="#cedar-tree" transform="translate(142 246) scale(0.58)" />
        <use href="#cedar-tree" transform="translate(230 242) scale(0.66)" />
        <use href="#cedar-tree" transform="translate(365 250) scale(0.55)" />
        <use href="#cedar-tree" transform="translate(520 258) scale(0.52)" />
        <use href="#cedar-tree" transform="translate(795 248) scale(0.6)" />
        <use href="#cedar-tree" transform="translate(930 240) scale(0.68)" />
        <use href="#cedar-tree" transform="translate(1065 232) scale(0.78)" />
        <use href="#cedar-tree" transform="translate(1150 238) scale(0.62)" />
        <use href="#cedar-tree" transform="translate(1285 230) scale(0.74)" />
        <use href="#cedar-tree" transform="translate(1370 240) scale(0.64)" />
      </g>

      {/* Subtle Floating Valley Mist Ribbon */}
      <path
        d="M0 226 C260 196 480 244 740 222 C1000 200 1220 236 1440 214 L1440 300 L0 300 Z"
        fill="url(#forestFog)"
      />

      {/* LAYER 3: Midground Rolling Woodland Slope & Layered Trees */}
      <path
        d="M0 242 C180 212 340 238 545 254 C760 270 960 222 1170 226 C1295 228 1380 238 1440 248 L1440 320 L0 320 Z"
        fill="url(#mistRidgeMid)"
      />
      <g fill="#0B332A">
        {/* Left Woodland Grove */}
        <use href="#cedar-tree" transform="translate(42 252) scale(1.05)" />
        <use href="#cedar-tree" transform="translate(112 262) scale(0.84)" />
        <use href="#cedar-tree" transform="translate(182 268) scale(0.92)" />
        <use href="#soft-canopy" transform="translate(268 260) scale(1.25)" />
        <use href="#cedar-tree" transform="translate(328 274) scale(0.7)" />
        {/* Right Woodland Grove */}
        <use href="#cedar-tree" transform="translate(1110 264) scale(0.86)" />
        <use href="#soft-canopy" transform="translate(1188 258) scale(1.3)" />
        <use href="#cedar-tree" transform="translate(1258 256) scale(0.98)" />
        <use href="#cedar-tree" transform="translate(1342 250) scale(1.1)" />
        <use href="#cedar-tree" transform="translate(1410 262) scale(0.92)" />
      </g>

      {/* LAYER 4: Foreground Mossy Ground, Soft Foliage & Swaying Ferns */}
      <path
        d="M0 278 C210 254 430 278 720 282 C1010 286 1230 256 1440 274 L1440 320 L0 320 Z"
        fill="url(#fgForest)"
      />

      {/* Foreground Organic Canopies & Delicate Ferns Framing Bottom Edges */}
      <g fill="#061814" className="text-[#061814]">
        <use href="#soft-canopy" transform="translate(70 296) scale(1.65)" />
        <use href="#soft-canopy" transform="translate(210 302) scale(1.3)" />
        <use href="#soft-canopy" transform="translate(1210 302) scale(1.35)" />
        <use href="#soft-canopy" transform="translate(1365 294) scale(1.7)" />

        {/* Graceful Fern Fronds Left */}
        <use href="#fern-frond" transform="translate(26 308) scale(1.15) rotate(-8)" />
        <use href="#fern-frond" transform="translate(96 312) scale(0.95) rotate(12)" />
        <use href="#fern-frond" transform="translate(168 316) scale(0.75) rotate(22)" />

        {/* Graceful Fern Fronds Right (mirrored inward) */}
        <use href="#fern-frond" transform="translate(1414 308) scale(-1.15 1.15) rotate(-8)" />
        <use href="#fern-frond" transform="translate(1338 312) scale(-0.95 0.95) rotate(14)" />
        <use href="#fern-frond" transform="translate(1262 316) scale(-0.78 0.78) rotate(22)" />
      </g>

      {/* Natural Tapered Bird Silhouettes Gliding in Distance */}
      <g fill="#DDF5EA" fillOpacity="0.52">
        <path d="M266 108 C272 101 281 101 286 107 C291 101 300 101 306 107 C300 104 292 105 286 111 C280 105 272 104 266 108 Z" />
        <path d="M318 89 C322 84 329 84 333 88 C337 84 344 84 348 88 C343 86 337 87 333 91 C329 87 323 86 318 89 Z" />
        <path d="M1078 96 C1084 89 1093 89 1098 95 C1103 89 1112 89 1118 95 C1111 92 1104 93 1098 99 C1092 93 1084 92 1078 96 Z" />
      </g>
    </svg>
  );
}
