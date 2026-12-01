// TODO currently hardcoded in some places
export const sponsorshipCalendarLink = "https://thisweekinreact.com/calendar";

export const testimonialsLink = "https://thisweekinreact.com/testimonials";

// TODO automate this!
export const lastIssueLink = "/newsletter/307";

///////////////////////////////////////////////

export type NewsletterSegment = {
  name: string;
  subscribersCount: number;
  openRate: number;
  clickRate: number;
};

export type Newsletter = {
  // fr: NewsletterSegment;
  // en: NewsletterSegment;
  all: NewsletterSegment & NewsletterFuture;
  // growthPerMonth: number;
};

export type NextSlot = {
  date: string;
  // projectedAudienceSize: number;
};

// TODO refactor
export type NewsletterFuture = {
  nextMainSlot: NextSlot;
  nextSecondSlot: NextSlot;
};

const all: NewsletterSegment & NewsletterFuture = {
  name: "All",
  subscribersCount: 39697,
  openRate: 51,
  clickRate: 9,

  // TODO improve this!
  nextMainSlot: {
    date: "February 2027",
    // projectedAudienceSize: 45000,
  },
  nextSecondSlot: {
    date: "February 2027",
    // projectedAudienceSize: 45000,
  },
};

export const newsletterStats: Newsletter = {
  all,
};
