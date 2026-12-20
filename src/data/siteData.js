// ─────────────────────────────────────────────────────────────
// THIS FILE IS THE PUBLISHED VERSION OF YOUR SITE.
// Everyone who visits your GitHub Pages URL sees what is written here.
// To publish changes: edit this file, commit, and push to GitHub.
// (The in-browser editor only changes YOUR browser. Use its
//  "Download siteData.js" button to get an updated copy of this file.)
// ─────────────────────────────────────────────────────────────

export const siteData = {
  profile: {
    displayName: "Irish Mercado",
    username: "iririrish",
    bio: "A little corner of the internet. All my creations in one place.",
    initials: "IM",
    bannerHeading: "My Digital Space",
    bannerSubtitle: "Everything I've built, one tap away.",
    socials: {
      facebook: "https://www.facebook.com/irish.mercado1224",
      instagram: "",
      tiktok: "",
      youtube: "https://www.youtube.com/@riririshhh",
      linkedin: "https://www.linkedin.com/in/irish-u-mercado/",
      github: "https://github.com/iririrish",
    },
  },

  categories: ["Portfolio", "Projects", "Tools", "Apps Script", "Others"],

  // icon options: globe, briefcase, layers, calculator, wrench, code, rocket,
  //               heart, star, camera, music, gamepad, book, palette, sparkles, folder
  sites: [
    { id: "portfolio", name: "My Portfolio", description: "Public portfolio", url: "https://script.google.com/macros/s/AKfycbxVMfU1i5cyvgtZCHQtnbSvltaw1_SuBJPCqNGmlnY-7QTDaO_8KleyaK4TicYuoD2yTQ/exec", category: "Portfolio", icon: "briefcase", featured: true },
    { id: "portfolio-desktop", name: "Portfolio Desktop", description: "Portfolio as a desktop OS", url: "https://portfolio-webdesktop-window-os.vercel.app/", category: "Portfolio", icon: "layers", featured: true },
    { id: "photobooth", name: "Photobooth", description: "Snap and save photos", url: "https://iririrish.github.io/irie/", category: "Projects", icon: "camera", featured: false },
    { id: "datasaster", name: "Datasaster", description: "Web project", url: "https://datasaster.vercel.app/", category: "Projects", icon: "sparkles", featured: false },
    { id: "toolbox", name: "Toolbox ni Irish", description: "Handy everyday tools", url: "https://iririrish.github.io/Toolbox-ni-Irish/", category: "Tools", icon: "wrench", featured: false },
    { id: "quizmaker", name: "Quiz Maker", description: "Build your own quizzes", url: "https://quiz-maker-red-kappa.vercel.app/", category: "Tools", icon: "book", featured: false },
    { id: "gform-quiz", name: "Google Form Quiz Maker", description: "Apps Script (school account)", url: "https://script.google.com/a/macros/g.batstate-u.edu.ph/s/AKfycbyZgK9YPcgdPp50dvH4ONQIyondZw9huCD5nzLsf7boIG1CH1BncDukWgGHHdBHlIpJqA/exec", category: "Apps Script", icon: "code", featured: false, image: "shots/gform-quiz.jpg" },
    { id: "finance", name: "Finance Tracker", description: "Apps Script", url: "https://script.google.com/macros/s/AKfycbzaeOZcqmi3awqaLtivVjBUeDJeX1Lj3qQzXpX2IerP7SmH_P9ZPLI3jRc6lJgmZKh-/exec", category: "Apps Script", icon: "calculator", featured: false, image: "shots/finance.jpg" },
    { id: "shared-tracker", name: "Shared Tracker", description: "Access code required", url: "https://script.google.com/macros/s/AKfycbzjyxe6J1COkHXUjRHH5RCJQdjLuxuqPf4e_AQGfH2vLzph8mf3UVSDPQSh1LH9CQ/exec", category: "Apps Script", icon: "folder", featured: false },
    { id: "exam-studio", name: "Exam Studio", description: "Quiz maker · Google Form & HTML quiz", url: "https://script.google.com/macros/s/AKfycbzEigD9C8lGgfjX1V4PHy9L4Pk71qS7weSSUiCc6LM6D7pbRZBKxGS3Y0TeyHzQ_ts/exec", category: "Apps Script", icon: "book", featured: false, image: "shots/exam-studio.jpg" },
  ],
};
