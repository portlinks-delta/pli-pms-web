export const toolbarOptions = [
  ["bold", "italic", "underline", "strike"], // toggled buttons
  ["blockquote", "code-block"],
  ["link", "image", "video", "formula"],

  [{ header: 1 }, { header: 2 }], // custom button values
  [{ list: "ordered" }, { list: "bullet" }, { list: "check" }],
  // [{ script: "sub" }, { script: "super" }], // superscript/subscript
  [{ indent: "-1" }, { indent: "+1" }], // outdent/indent
  [{ direction: "rtl" }], // text direction

  [{ size: ["small", false, "large", "huge"] }], // custom dropdown
  [{ header: [1, 2, 3, 4, 5, 6, false] }],

  [{ color: [] }, { background: [] }], // dropdown with defaults from theme
  [{ font: [] }],
  [{ align: [] }],

  ["clean"], // remove formatting button
];

export const newsVideos = [
  {
    id: 1,
    title: "How PORTLINKS INDIA Transforms Port Operations",
    description:
      "See how our platform revolutionizes maritime logistics with real-time tracking and AI-powered insights.",
    thumbnail:
      "https://images.unsplash.com/photo-1478720568477-152d9e3287d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=450",
    duration: "4:32",
    date: "January 12, 2025",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  },
  {
    id: 2,
    title: "Interview with PORTLINKS INDIA CEO: The Future of Maritime Tech",
    description:
      "Our CEO discusses the vision for transforming India's maritime industry through technology innovation.",
    thumbnail:
      "https://images.unsplash.com/photo-1516321497487-e288fb19713f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=450",
    duration: "12:45",
    date: "January 8, 2025",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  },
  {
    id: 3,
    title: "Product Demo: Enterprise Dashboard Features",
    description:
      "Comprehensive walkthrough of PORTLINKS INDIA's new enterprise dashboard and analytics capabilities.",
    thumbnail:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=450",
    duration: "8:15",
    date: "December 30, 2024",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  },
  {
    id: 4,
    title: "Customer Success Story: Port Authority Case Study",
    description:
      "Learn how a major Indian port authority improved efficiency by 40% using PORTLINKS INDIA.",
    thumbnail:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=450",
    duration: "6:20",
    date: "December 22, 2024",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  },
];
