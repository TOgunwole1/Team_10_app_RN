export const aiHelperKnowledge = {
  roles: {
    customer:
      "Browse/search listings, view product pages, demos when available, checkout via mock payment, manage profile, recover password.",
    creator:
      "Create and manage listings (basics, media, pricing), publish/update pages, view analytics signals.",
    admin:
      "Moderate users and listings, enforce policies, remove inappropriate content/users.",
  },
  businessObjectives: [
    "Registration captures name, phone, email, address, age, gender (optional), username, password, role.",
    "Login relies on user DB + password manager; supports forgot-password/reset flow.",
    "Transactions collect card number, holder name, CVV, expiry, billing address; confirm purchase.",
    "Authorization enforces role credentials for allowed actions (customer/creator/admin).",
    "Marketplace shows thumbnails, price, publisher, add-to-cart, confirmation/thank-you.",
  ],
  systemObjectives: [
    "Android mobile app target.",
    "Uses Gmail service for email notifications/alerts.",
  ],
  flows: {
    registration:
      "Show form, validate required fields and unique username, highlight errors, send email confirmation on success.",
    login:
      "Username/password form; forgot password sends reset link to registered email.",
    purchase:
      "Mock payment collects card details and billing address, validates, confirms purchase, shows receipt/thank-you.",
    marketplace:
      "Browse categories, search/filter, view item detail, try demo if available, add to cart, checkout.",
    creatorListing:
      "Submit product info, media, pricing; publish/manage listing; iterations allowed.",
    adminModeration:
      "Admins can remove inappropriate products/users to maintain policy compliance.",
  },
  supportNotes: [
    "AI helper pairs the in-app knowledge base with Gemini responses for broader questions.",
    "AI helper can answer FAQs, policies, flows, troubleshooting from this knowledge base.",
    "For human support escalation, log a ticket or use in-app help form (when available).",
  ],
  quickAnswers: [
    {
      q: "How do I list a new game?",
      a: "Go to creator hub > New listing and complete basics, media, pricing, review steps, then publish.",
    },
    {
      q: "How do I reset my password?",
      a: "From login, tap Forgot Password, enter your registered email, and use the reset link sent to you.",
    },
    {
      q: "What info is needed to buy a game?",
      a: "Card number, name, CVV, expiry, and billing address; then confirm purchase in the mock payment flow.",
    },
    {
      q: "What can admins do?",
      a: "Admins moderate: remove inappropriate listings/users and enforce marketplace policies.",
    },
    {
      q: "Where do AI helper answers come from?",
      a: "Responses combine Gemini with the in-app training docs on roles, flows, and policies.",
    },
  ],
};
