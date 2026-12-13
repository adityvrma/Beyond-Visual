/* =====================================================================
   THE BEYOND VISUALS — PORTFOLIO DATA (UPGRADED SCHEMA)
   =====================================================================
   Naya project add karne ke liye window.PROJECTS me 1 object add karo:

   {
     id: "unique-slug",              // no spaces, unique
     category: "reels",              // branding | graphic | social | video | reels | youtube | thumbnail | motion
     title: "Project Title",
     summary: "Short 1-line punchy description.",
     demo: false,                    // real work ke liye false rakho
     image: "assets/thumbnails/...", // ya Cloudinary URL
     beforeImage: "",                // optional: Before/After slider ke liye purani/raw image ka path
     ratio: "auto",                  // "auto" (khud detect karega) | "9/16" | "16/9" | "4/5" | "1/1"
     previewVideo: "",               // 3-5 sec light muted MP4 (hover / mobile scroll preview)
     fullVideo: "",                  // full HD MP4 with sound (Lightbox & Case Study me chalega)
     youtubeUrl: "",                 // optional: YouTube / Shorts / Vimeo link (long-form edits ke liye best!)
     metric: "1.2M+ Views",          // optional verified result badge (blank "" chhodo agar nahi dikhana)
     tools: "Premiere Pro, AE",
     year: "2026",
     services: "Reels & Shorts",
     hasCaseStudy: true,             // false karoge toh sirf Lightbox khulega (thumbnail/poster ke liye best)
     brief: "...",
     approach: "...",
     outcome: "...",
     gallery: []
   }
   ===================================================================== */

window.CATEGORIES = {
  reels: "Reels & Shorts",
  youtube: "YouTube Editing",
  video: "Video Editing",
  thumbnail: "Thumbnail Design",
  motion: "Motion Graphics",
  graphic: "Graphic Design",
  social: "Social Media Creatives",
  branding: "Branding & Identity"
};

window.PROJECTS = [
  {
    id: "vertical-cut",
    category: "reels",
    title: "Vertical Cut Concept",
    summary: "High-retention 9:16 Reel edit with punchy hooks, kinetic captions and sound design.",
    demo: true,
    image: "assets/thumbnails/reels.webp",
    beforeImage: "",
    ratio: "9/16",
    previewVideo: "assets/videos/preview-reels.mp4",
    fullVideo: "assets/videos/preview-reels.mp4",
    youtubeUrl: "",
    metric: "Demo · 9:16",
    tools: "Premiere Pro, After Effects",
    year: "2026",
    services: "Reels & Shorts",
    hasCaseStudy: true,
    brief: "[Replace: client goal, target audience and hook strategy for this Reel.]",
    approach: "[Replace: pacing, sound effects, motion captions and colour workflow.]",
    outcome: "[Replace: final delivery format and verified results.]",
    gallery: []
  },
  {
    id: "long-form",
    category: "youtube",
    title: "Long-form Episode Edit",
    summary: "Retention-driven YouTube edit with clean B-roll, motion callouts and crisp audio mix.",
    demo: true,
    image: "assets/thumbnails/youtube.webp",
    beforeImage: "",
    ratio: "16/9",
    previewVideo: "assets/videos/preview-youtube.mp4",
    fullVideo: "assets/videos/preview-youtube.mp4",
    youtubeUrl: "", // Real YouTube edit ke liye yaha YouTube Unlisted link daal dena!
    metric: "Demo · 16:9",
    tools: "Premiere Pro, DaVinci Resolve",
    year: "2026",
    services: "YouTube Editing",
    hasCaseStudy: true,
    brief: "[Replace: episode length, niche and pacing goal.]",
    approach: "[Replace: narrative structure, B-roll layering and visual rhythm.]",
    outcome: "[Replace: delivered cut and verified retention/views if available.]",
    gallery: []
  },
  {
    id: "thumbnail-set",
    category: "thumbnail",
    title: "Thumbnail Redesign Concept",
    summary: "High-contrast focal composition built to pop on mobile feeds. Drag slider to test Before/After!",
    demo: true,
    image: "assets/thumbnails/thumbnail.webp",
    beforeImage: "assets/thumbnails/video.webp", // Demo Before/After slider — apna real Before image yaha lagana
    ratio: "16/9",
    previewVideo: "",
    fullVideo: "",
    youtubeUrl: "",
    metric: "Before / After",
    tools: "Adobe Photoshop",
    year: "2026",
    services: "Thumbnail Design",
    hasCaseStudy: false,
    brief: "[Replace: what problem the old thumbnail had.]",
    approach: "[Replace: lighting, subject cutout, typography hierarchy.]",
    outcome: "[Replace: CTR lift or final variations delivered.]",
    gallery: []
  },
  {
    id: "short-film-edit",
    category: "video",
    title: "Story Edit Concept",
    summary: "Cinematic edit combining deliberate pacing, colour grading and layered sound design.",
    demo: true,
    image: "assets/thumbnails/video.webp",
    beforeImage: "",
    ratio: "16/9",
    previewVideo: "assets/videos/preview-video.mp4",
    fullVideo: "assets/videos/preview-video.mp4",
    youtubeUrl: "",
    metric: "",
    tools: "Premiere Pro, DaVinci Resolve",
    year: "2026",
    services: "Video Editing",
    hasCaseStudy: true,
    brief: "[Replace: what was the project and what did it need?]",
    approach: "[Replace: your creative direction and process.]",
    outcome: "[Replace: what was delivered.]",
    gallery: []
  },
  {
    id: "kinetic-loop",
    category: "motion",
    title: "Kinetic Motion Loop",
    summary: "Smooth custom motion graphics built for brand intros, reels and product promos.",
    demo: true,
    image: "assets/thumbnails/motion.webp",
    beforeImage: "",
    ratio: "1/1",
    previewVideo: "assets/videos/preview-motion.mp4",
    fullVideo: "assets/videos/preview-motion.mp4",
    youtubeUrl: "",
    metric: "",
    tools: "After Effects, Illustrator",
    year: "2026",
    services: "Motion Graphics",
    hasCaseStudy: true,
    brief: "[Replace: motion goal and brand vibe.]",
    approach: "[Replace: keyframes, easing and typography animation.]",
    outcome: "[Replace: delivered exports.]",
    gallery: []
  },
  {
    id: "poster-series",
    category: "graphic",
    title: "Poster Series Concept",
    summary: "Bold promotional graphic layout engineered for instant readability and visual impact.",
    demo: true,
    image: "assets/thumbnails/graphic.webp",
    beforeImage: "",
    ratio: "auto",
    previewVideo: "",
    fullVideo: "",
    youtubeUrl: "",
    metric: "",
    tools: "Photoshop, Illustrator",
    year: "2026",
    services: "Graphic Design",
    hasCaseStudy: false,
    brief: "[Replace: campaign objective.]",
    approach: "[Replace: typography, grid and colour choices.]",
    outcome: "[Replace: final print/digital deliverables.]",
    gallery: []
  },
  {
    id: "campaign-set",
    category: "social",
    title: "Campaign Creative Set",
    summary: "Cohesive Instagram posts, stories and swipeable carousels designed for engagement.",
    demo: true,
    image: "assets/thumbnails/social.webp",
    beforeImage: "",
    ratio: "auto",
    previewVideo: "",
    fullVideo: "",
    youtubeUrl: "",
    metric: "",
    tools: "Photoshop, Figma",
    year: "2026",
    services: "Social Media Creatives",
    hasCaseStudy: true,
    brief: "[Replace: campaign theme and platform specs.]",
    approach: "[Replace: modular template system.]",
    outcome: "[Replace: deliverables shipped.]",
    gallery: []
  },
  {
    id: "identity-study",
    category: "branding",
    title: "Identity System Study",
    summary: "Complete logo system, colour palette and visual language for a modern brand.",
    demo: true,
    image: "assets/thumbnails/branding.webp",
    beforeImage: "",
    ratio: "4/5",
    previewVideo: "",
    fullVideo: "",
    youtubeUrl: "",
    metric: "",
    tools: "Illustrator, Figma",
    year: "2026",
    services: "Branding & Identity",
    hasCaseStudy: true,
    brief: "[Replace: brand positioning and requirements.]",
    approach: "[Replace: logo exploration and brand guidelines.]",
    outcome: "[Replace: complete brand kit delivered.]",
    gallery: []
  }
];