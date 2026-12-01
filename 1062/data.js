(function () {
  const audience = { id: "news", name: "News page audience", count: 1284 };
  const otherAudience = { id: "events", name: "Event follow-ups", count: 86 };

  const people = [
    { email: "subscriber@example.com", first: "Pat", last: "Example", status: "subscribed", tags: ["Newsletter", "Clients"], changed: "Nov 16, 2026" },
    { email: "jane.client@example.com", first: "Jane", last: "Client", status: "subscribed", tags: ["Newsletter"], changed: "Nov 14, 2026" },
    { email: "jane.sample@example.com", first: "Jane", last: "Sample", status: "unsubscribed", tags: ["Newsletter"], changed: "Nov 12, 2026" },
    { email: "john.sample@example.com", first: "John", last: "Sample", status: "subscribed", tags: ["Clients"], changed: "Nov 11, 2026" },
    { email: "alex.client@example.com", first: "Alex", last: "Client", status: "unsubscribed", tags: ["Newsletter"], changed: "Nov 10, 2026" },
    { email: "sam.planner@example.com", first: "Sam", last: "Planner", status: "subscribed", tags: ["Prospects"], changed: "Nov 8, 2026" },
    { email: "jordan.client@example.com", first: "Jordan", last: "Client", status: "subscribed", tags: ["News page"], changed: "Nov 5, 2026" },
    { email: "casey.example@example.com", first: "Casey", last: "Example", status: "pending", tags: ["Newsletter"], changed: "Nov 15, 2026" },
    { email: "riley.client@example.com", first: "Riley", last: "Client", status: "subscribed", tags: ["Clients"], changed: "Oct 28, 2026" },
    { email: "morgan.example@example.com", first: "Morgan", last: "Example", status: "subscribed", tags: ["Clients", "Newsletter"], changed: "Oct 21, 2026" },
    { email: "avery.client@example.com", first: "Avery", last: "Client", status: "cleaned", tags: [], changed: "Oct 18, 2026" },
    { email: "quinn.example@example.com", first: "Quinn", last: "Example", status: "subscribed", tags: ["Prospects"], changed: "Oct 12, 2026" },
    { email: "taylor.client@example.com", first: "Taylor", last: "Client", status: "subscribed", tags: ["Newsletter"], changed: "Oct 9, 2026" },
    { email: "jamie.example@example.com", first: "Jamie", last: "Example", status: "unsubscribed", tags: ["News page"], changed: "Sep 30, 2026" },
    { email: "drew.client@example.com", first: "Drew", last: "Client", status: "subscribed", tags: [], changed: "Sep 22, 2026" },
    { email: "client1@example.com", first: "Robin", last: "Guest", status: "subscribed", tags: ["Clients"], changed: "Sep 18, 2026" },
    { email: "lee.sample@example.com", first: "Lee", last: "Sample", status: "subscribed", tags: ["Newsletter"], changed: "Sep 16, 2026" },
    { email: "cameron.sample@example.com", first: "Cameron", last: "Sample", status: "pending", tags: ["Prospects"], changed: "Sep 12, 2026" }
  ];

  // Extra "Client" last names used only for the capped-results scene in B.
  // 8 already in `people` + 12 here = 20 shown of a mocked 36.
  const moreClients = [
    "Chris", "Dana", "Eden", "Finley", "Harper", "Indigo",
    "Jules", "Kai", "Logan", "Marlowe", "Nico", "Oakley"
  ].map(function (first, i) {
    const slug = first.toLowerCase();
    return {
      email: slug + ".client@example.com",
      first: first,
      last: "Client",
      status: i % 5 === 0 ? "unsubscribed" : "subscribed",
      tags: ["Newsletter"],
      changed: "Sep " + (10 - (i % 8)) + ", 2026",
      extra: true
    };
  });

  window.FC1062 = {
    firm: "Your Firm Name",
    advisor: "Jane Advisor",
    audience: audience,
    audiences: [audience, otherAudience],
    people: people,
    moreClients: moreClients,
    pageSize: 50,
    total: 1284,
    capShown: 20,
    capTotal: 36,
    minChars: 3,
    copy: {
      title: "Mailchimp Subscribers",
      help: "This is your Mailchimp audience, News page audience. It is not the FTT Mail list. Changes here update Mailchimp only.",
      placeholder: "Search by name or email",
      placeholderToday: "Search by email",
      hint: "Type at least 3 characters of a first name, last name or email.",
      hintToday: "Type at least 3 characters of an email address.",
      empty: "No subscribers in this Mailchimp audience yet. Add a subscriber to get started.",
      emptySearchToday: "No Mailchimp subscribers match that email.",
      loading: "Loading Mailchimp subscribers…",
      capTitle: "Showing the first matches only",
      capBody: "Mailchimp’s search returns a limited set and has no next page. Try a first name plus last name, or an email, to narrow it."
    }
  };
})();
