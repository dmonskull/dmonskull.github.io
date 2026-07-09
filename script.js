/*
  EASY EDIT SECTION
  Change your name, links, posts, credits, and focus cards here.
  You should not need to edit index.html unless you want to change the layout.
*/

const portfolio = {
  name: "dmonskull",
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
      slug: "api-state-validation",
      title: "API State Validation Finding — Patched",
      date: "2026",
      category: "Web Security",
      status: "Patched",
      summary: "Responsible disclosure write-up covering a client-side state issue, waiting for a save flow, testing a forged save call with JSON parameters, and reporting the behavior before it was patched.",
      details: [
        {
          heading: "Overview",
          text: "This write-up covers a responsible disclosure around a client-side state and API validation issue. The research focused on how save behavior worked, what parameters were accepted by the backend, and whether forged save requests could affect state in ways the client UI did not clearly allow."
        },
        {
          heading: "Process",
          text: "The testing process involved observing the normal save flow, waiting for the correct save timing, reviewing the request shape, and carefully reproducing the behavior with JSON parameters. The goal was to document the issue clearly without causing unnecessary damage or exposing sensitive implementation details."
        },
        {
          heading: "Result",
          text: "The behavior was reported with reproduction notes and impact context. Shortly after reporting, the issue was patched, showing that the report helped identify a real validation gap."
        }
      ]
    },
    {
      slug: "client-side-dev-menu-exposure",
      title: "Client-Side Dev Menu Exposure Review",
      date: "2026",
      category: "Client Hardening",
      status: "Research",
      summary: "Review of hidden administrative UI exposure, keyboard-triggered developer menus, and why sensitive functionality should never depend only on frontend visibility checks.",
      details: [
        {
          heading: "Overview",
          text: "This note reviews the risks of exposing sensitive or administrative functionality through client-side UI paths, hidden buttons, keyboard shortcuts, or console-accessible functions."
        },
        {
          heading: "Key Takeaway",
          text: "Frontend visibility checks can improve user experience, but they should not be treated as security boundaries. Sensitive actions should be verified server-side with proper authentication and authorization checks."
        },
        {
          heading: "Defensive Focus",
          text: "The main recommendation is to assume that any shipped frontend code can be inspected, modified, or called directly. Server-side validation should decide what a user is allowed to access."
        }
      ]
    },
    {
      slug: "crate-reveal-request-response-logging",
      title: "Crate Reveal Request / Response Logging Notes",
      date: "2026",
      category: "API Testing",
      status: "Research",
      summary: "A small research note about observing request and response behavior, understanding reward reveal flows, and documenting where server-side validation matters most.",
      details: [
        {
          heading: "Overview",
          text: "This note documents observations from request and response behavior around reward reveal flows. The focus was understanding what data was returned, when it was returned, and which parts of the flow should be protected by server-side checks."
        },
        {
          heading: "What Was Reviewed",
          text: "The review looked at normal reveal requests, response structure, status fields, and how the frontend displayed the final result. Notes were kept at a high level so the write-up remains useful and professional without exposing unnecessary implementation details."
        },
        {
          heading: "Security Lesson",
          text: "Reward, crate, or chance-based systems should avoid trusting client-side decisions. The backend should determine outcomes, validate request state, and avoid returning sensitive future or hidden result data before it is needed."
        }
      ]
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

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getPostUrl(post) {
  return `index.html?post=${encodeURIComponent(post.slug)}`;
}

function renderPostPage(post) {
  const statusClass = post.status.toLowerCase().includes("patch") ? "patched" : "research";
  document.title = `${post.title} | ${portfolio.name}`;

  document.body.innerHTML = `
    <main class="site-shell post-page-shell">
      <a class="back-link" href="index.html">← Back to portfolio</a>

      <article class="post-page-card">
        <div class="post-meta">
          <span class="badge">${escapeHTML(post.date)}</span>
          <span class="badge">${escapeHTML(post.category)}</span>
          <span class="badge ${statusClass}">${escapeHTML(post.status)}</span>
        </div>

        <h1>${escapeHTML(post.title)}</h1>
        <p class="post-page-summary">${escapeHTML(post.summary)}</p>

        <div class="post-page-content">
          ${post.details.map((section) => `
            <section>
              <h2>${escapeHTML(section.heading)}</h2>
              <p>${escapeHTML(section.text)}</p>
            </section>
          `).join("")}
        </div>
      </article>
    </main>
  `;
}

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
      <a class="read-more" href="${getPostUrl(post)}">Read more →</a>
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
  const params = new URLSearchParams(window.location.search);
  const requestedPost = params.get("post");

  if (requestedPost) {
    const post = portfolio.posts.find((item) => item.slug === requestedPost);

    if (post) {
      renderPostPage(post);
      return;
    }
  }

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
