/*
  EASY EDIT SECTION
  Change your name, links, posts, credits, and focus cards here.
  You should not need to edit index.html unless you want to change the layout.
*/

const portfolio = {
  name: "Your Name / Alias",
  title: "Security Researcher & Developer",
  bio: "I research web application behavior, API/state validation, client-side hardening, and practical security issues. This page collects selected write-ups, patched findings, technical projects, credits, and socials.",

  socials: [
    { label: "GitHub", url: "https://github.com/yourusername" },
    { label: "LinkedIn", url: "https://linkedin.com/in/yourusername" },
    { label: "X / Twitter", url: "https://x.com/yourusername" },
    { label: "Email", url: "mailto:you@example.com" }
  ],

  focus: [
    {
      title: "Web Security Research",
      text: "Reviewing client/server behavior, exposed routes, API validation, state handling, and access-control boundaries."
    },
    {
      title: "Responsible Disclosure",
      text: "Writing clear reports, documenting impact safely, and helping teams verify and patch issues."
    },
    {
      title: "Client-Side Hardening",
      text: "Testing hidden UI paths, dev menus, console-exposed functions, and frontend checks that should be backed by server validation."
    },
    {
      title: "Developer Tooling",
      text: "Building scripts, debugging tools, internal utilities, and small systems that make security testing easier to understand."
    }
  ],

  posts: [
    {
      title: "API State Validation Finding — Patched",
      date: "2026",
      category: "Web Security",
      status: "Patched",
      summary: "Responsible disclosure write-up covering a client-side state issue, waiting for a save flow, testing a forged save call with JSON parameters, and reporting the behavior before it was patched.",
      link: "#"
    },
    {
      title: "Client-Side Dev Menu Exposure Review",
      date: "2026",
      category: "Client Hardening",
      status: "Research",
      summary: "Review of hidden administrative UI exposure, keyboard-triggered developer menus, and why sensitive functionality should never depend only on frontend visibility checks.",
      link: "#"
    },
    {
      title: "Crate Reveal Request / Response Logging Notes",
      date: "2026",
      category: "API Testing",
      status: "Research",
      summary: "A small research note about observing request and response behavior, understanding reward reveal flows, and documenting where server-side validation matters most.",
      link: "#"
    }
  ],

  credits: [
    {
      date: "2026",
      title: "Responsible Disclosure Report",
      text: "Reported an API/state validation issue and documented reproduction details in a way that helped confirm and patch the behavior."
    },
    {
      date: "2026",
      title: "Security Research Portfolio Started",
      text: "Created a public landing page for selected write-ups, technical work, credits, and professional security notes."
    }
  ]
};

function setText(id, text) {
  const element = document.getElementById(id);
  if (element) element.textContent = text;
}

function createLink(item) {
  const a = document.createElement("a");
  a.href = item.url;
  a.textContent = item.label;
  a.target = item.url.startsWith("mailto:") ? "_self" : "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

function renderSocials() {
  const socialLinks = document.getElementById("social-links");
  const contactLinks = document.getElementById("contact-links");

  portfolio.socials.forEach((item) => {
    socialLinks.appendChild(createLink(item));
    contactLinks.appendChild(createLink(item));
  });
}

function renderFocus() {
  const focusList = document.getElementById("focus-list");

  portfolio.focus.forEach((item) => {
    const card = document.createElement("article");
    card.className = "focus-card";
    card.innerHTML = `
      <h3>${item.title}</h3>
      <p>${item.text}</p>
    `;
    focusList.appendChild(card);
  });
}

function renderPosts() {
  const postGrid = document.getElementById("post-grid");

  portfolio.posts.forEach((post) => {
    const statusClass = post.status.toLowerCase().includes("patch") ? "patched" : "research";
    const card = document.createElement("article");
    card.className = "post-card";
    card.innerHTML = `
      <div class="post-meta">
        <span class="badge">${post.date}</span>
        <span class="badge">${post.category}</span>
        <span class="badge ${statusClass}">${post.status}</span>
      </div>
      <h3>${post.title}</h3>
      <p>${post.summary}</p>
      <a class="read-more" href="${post.link}">Read more →</a>
    `;
    postGrid.appendChild(card);
  });
}

function renderCredits() {
  const creditsList = document.getElementById("credits-list");

  portfolio.credits.forEach((credit) => {
    const item = document.createElement("article");
    item.className = "timeline-item";
    item.innerHTML = `
      <span class="timeline-date">${credit.date}</span>
      <h3>${credit.title}</h3>
      <p>${credit.text}</p>
    `;
    creditsList.appendChild(item);
  });
}

function updateCounts() {
  const patched = portfolio.posts.filter((post) => post.status.toLowerCase().includes("patch")).length;
  setText("patched-count", patched);
  setText("project-count", portfolio.posts.length);
  setText("credit-count", portfolio.credits.length);
}

function init() {
  document.title = `${portfolio.name} | Security Portfolio`;
  setText("profile-name", portfolio.name);
  setText("profile-title", portfolio.title);
  setText("profile-bio", portfolio.bio);
  setText("footer-name", portfolio.name);
  setText("year", new Date().getFullYear());

  renderSocials();
  renderFocus();
  renderPosts();
  renderCredits();
  updateCounts();
}

init();
