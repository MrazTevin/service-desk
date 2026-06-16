export type TicketStatus =
  | "open"
  | "pending"
  | "resolved"
  | "overdue"
  | "escalated";
export type TicketPriority = "low" | "medium" | "high" | "critical";
export type UserRole = "admin" | "agent" | "reviewer" | "viewer";
export type UserAvailability = "online" | "busy" | "offline";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  availability: UserAvailability;
  activeTickets: number;
  department: string;
}

export interface Comment {
  id: string;
  userId: string;
  content: string;
  timestamp: string;
  isInternal: boolean;
  attachments?: string[];
  readBy: string[];
}

export interface ActivityEvent {
  id: string;
  type:
    | "created"
    | "assigned"
    | "status_changed"
    | "priority_changed"
    | "comment"
    | "escalated"
    | "sla_breach"
    | "resolved"
    | "reassigned";
  userId: string;
  timestamp: string;
  description: string;
  meta?: Record<string, string>;
}

export interface SLA {
  responseDeadline: string;
  resolutionDeadline: string;
  responseMet: boolean | null;
  resolutionMet: boolean | null;
  breached: boolean;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: string;
  assignees: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  comments: Comment[];
  activity: ActivityEvent[];
  sla: SLA;
  escalated: boolean;
  escalationReason?: string;
  resolution?: string;
  queuePosition?: number;
}

export interface Notification {
  id: string;
  type:
    | "sla_breach"
    | "escalation"
    | "assignment"
    | "mention"
    | "status_change";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  ticketId: string;
}

export interface Permission {
  id: string;
  name: string;
  description: string;
}

export interface Role {
  id: string;
  name: UserRole;
  permissions: string[];
  color: string;
}

// ─── Users ───────────────────────────────────────────────────────────────────
export const USERS: User[] = [
  {
    id: "u1",
    name: "Alex Morgan",
    email: "alex@workflex.io",
    avatar: "AM",
    role: "admin",
    availability: "online",
    activeTickets: 3,
    department: "Engineering",
  },
  {
    id: "u2",
    name: "Sara Chen",
    email: "sara@workflex.io",
    avatar: "SC",
    role: "agent",
    availability: "online",
    activeTickets: 7,
    department: "Support",
  },
  {
    id: "u3",
    name: "James Okafor",
    email: "james@workflex.io",
    avatar: "JO",
    role: "agent",
    availability: "busy",
    activeTickets: 5,
    department: "Support",
  },
  {
    id: "u4",
    name: "Priya Nair",
    email: "priya@workflex.io",
    avatar: "PN",
    role: "reviewer",
    availability: "online",
    activeTickets: 2,
    department: "QA",
  },
  {
    id: "u5",
    name: "Tom Reeves",
    email: "tom@workflex.io",
    avatar: "TR",
    role: "agent",
    availability: "offline",
    activeTickets: 0,
    department: "Support",
  },
  {
    id: "u6",
    name: "Lena Müller",
    email: "lena@workflex.io",
    avatar: "LM",
    role: "agent",
    availability: "online",
    activeTickets: 4,
    department: "Support",
  },
];

// ─── Permissions & Roles ─────────────────────────────────────────────────────
export const PERMISSIONS: Permission[] = [
  { id: "p1", name: "view_tickets", description: "View all tickets" },
  { id: "p2", name: "create_tickets", description: "Create new tickets" },
  { id: "p3", name: "edit_tickets", description: "Edit ticket details" },
  { id: "p4", name: "delete_tickets", description: "Delete tickets" },
  { id: "p5", name: "assign_tickets", description: "Assign tickets to agents" },
  {
    id: "p6",
    name: "resolve_tickets",
    description: "Mark tickets as resolved",
  },
  { id: "p7", name: "escalate_tickets", description: "Escalate tickets" },
  { id: "p8", name: "manage_users", description: "Manage user accounts" },
  { id: "p9", name: "manage_roles", description: "Manage roles & permissions" },
  { id: "p10", name: "view_reports", description: "View analytics & reports" },
  { id: "p11", name: "manage_sla", description: "Configure SLA policies" },
  { id: "p12", name: "view_admin_panel", description: "Access admin panel" },
];

export const ROLES: Role[] = [
  {
    id: "r1",
    name: "admin",
    permissions: [
      "p1",
      "p2",
      "p3",
      "p4",
      "p5",
      "p6",
      "p7",
      "p8",
      "p9",
      "p10",
      "p11",
      "p12",
    ],
    color: "#6366f1",
  },
  {
    id: "r2",
    name: "agent",
    permissions: ["p1", "p2", "p3", "p5", "p6", "p7", "p10"],
    color: "#0ea5e9",
  },
  { id: "r3", name: "reviewer", permissions: ["p1", "p10"], color: "#f59e0b" },
  { id: "r4", name: "viewer", permissions: ["p1"], color: "#94a3b8" },
];

// ─── Tickets ─────────────────────────────────────────────────────────────────
const now = new Date();
const hoursAgo = (h: number) =>
  new Date(now.getTime() - h * 3600000).toISOString();
const hoursFromNow = (h: number) =>
  new Date(now.getTime() + h * 3600000).toISOString();

export const TICKETS: Ticket[] = [
  {
    id: "TKT-001",
    title: "Payment gateway timeout on checkout",
    description:
      "Users are experiencing timeout errors when completing purchases. The payment gateway returns a 504 error after 30 seconds. Affects approximately 15% of transactions during peak hours.",
    status: "escalated",
    priority: "critical",
    category: "Payments",
    assignees: ["u2", "u1"],
    createdBy: "u3",
    createdAt: hoursAgo(6),
    updatedAt: hoursAgo(1),
    tags: ["payments", "gateway", "production"],
    escalated: true,
    escalationReason:
      "Revenue impact exceeds $10k/hr. Escalated to senior engineering.",
    sla: {
      responseDeadline: hoursAgo(4),
      resolutionDeadline: hoursFromNow(2),
      responseMet: true,
      resolutionMet: null,
      breached: false,
    },
    comments: [
      {
        id: "c1",
        userId: "u3",
        content: "Seeing this on prod right now. Multiple customers reporting.",
        timestamp: hoursAgo(6),
        isInternal: false,
        readBy: ["u1", "u2"],
      },
      {
        id: "c2",
        userId: "u2",
        content:
          "Confirmed. Stripe webhook logs show repeated 504s. Investigating load balancer config.",
        timestamp: hoursAgo(5),
        isInternal: true,
        readBy: ["u1"],
      },
      {
        id: "c3",
        userId: "u1",
        content: "Escalating to infra team. @James please loop in DevOps.",
        timestamp: hoursAgo(3),
        isInternal: true,
        readBy: ["u2", "u3"],
      },
      {
        id: "c4",
        userId: "u2",
        content:
          "Load balancer timeout was set to 25s, below Stripe's 30s requirement. Pushing fix now.",
        timestamp: hoursAgo(1),
        isInternal: false,
        readBy: ["u1", "u3"],
      },
    ],
    activity: [
      {
        id: "a1",
        type: "created",
        userId: "u3",
        timestamp: hoursAgo(6),
        description: "Ticket created",
      },
      {
        id: "a2",
        type: "assigned",
        userId: "u1",
        timestamp: hoursAgo(5.5),
        description: "Assigned to Sara Chen, Alex Morgan",
      },
      {
        id: "a3",
        type: "priority_changed",
        userId: "u1",
        timestamp: hoursAgo(5),
        description: "Priority changed to Critical",
        meta: { from: "high", to: "critical" },
      },
      {
        id: "a4",
        type: "escalated",
        userId: "u1",
        timestamp: hoursAgo(3),
        description: "Ticket escalated — revenue impact",
      },
      {
        id: "a5",
        type: "comment",
        userId: "u2",
        timestamp: hoursAgo(1),
        description: "Sara Chen added a comment",
      },
    ],
    queuePosition: 1,
  },
  {
    id: "TKT-002",
    title: "Dashboard charts not loading for EU region",
    description:
      "Analytics charts on the main dashboard fail to render for users in the EU region. Console shows CORS errors from the data API endpoint.",
    status: "open",
    priority: "high",
    category: "Frontend",
    assignees: ["u3"],
    createdBy: "u4",
    createdAt: hoursAgo(12),
    updatedAt: hoursAgo(3),
    tags: ["dashboard", "cors", "eu-region"],
    escalated: false,
    sla: {
      responseDeadline: hoursAgo(8),
      resolutionDeadline: hoursFromNow(12),
      responseMet: true,
      resolutionMet: null,
      breached: false,
    },
    comments: [
      {
        id: "c5",
        userId: "u4",
        content: "Reproduced in Firefox and Chrome. Only affects EU users.",
        timestamp: hoursAgo(12),
        isInternal: false,
        readBy: ["u3"],
      },
      {
        id: "c6",
        userId: "u3",
        content:
          "CORS headers missing on /api/analytics for eu-west-1. Checking API gateway config.",
        timestamp: hoursAgo(3),
        isInternal: true,
        readBy: ["u4"],
      },
    ],
    activity: [
      {
        id: "a6",
        type: "created",
        userId: "u4",
        timestamp: hoursAgo(12),
        description: "Ticket created",
      },
      {
        id: "a7",
        type: "assigned",
        userId: "u1",
        timestamp: hoursAgo(11),
        description: "Assigned to James Okafor",
      },
      {
        id: "a8",
        type: "comment",
        userId: "u3",
        timestamp: hoursAgo(3),
        description: "James Okafor added a comment",
      },
    ],
    queuePosition: 2,
  },
  {
    id: "TKT-003",
    title: "Email notifications not sending after password reset",
    description:
      "Users who reset their password do not receive the confirmation email. SMTP logs show the message is queued but never dispatched.",
    status: "pending",
    priority: "medium",
    category: "Email",
    assignees: ["u6"],
    createdBy: "u2",
    createdAt: hoursAgo(24),
    updatedAt: hoursAgo(8),
    tags: ["email", "smtp", "auth"],
    escalated: false,
    sla: {
      responseDeadline: hoursAgo(20),
      resolutionDeadline: hoursFromNow(24),
      responseMet: true,
      resolutionMet: null,
      breached: false,
    },
    comments: [
      {
        id: "c7",
        userId: "u2",
        content:
          "Confirmed with 3 users. SMTP queue shows messages stuck at 'processing'.",
        timestamp: hoursAgo(24),
        isInternal: false,
        readBy: ["u6"],
      },
      {
        id: "c8",
        userId: "u6",
        content: "Found the issue — SendGrid API key expired. Rotating now.",
        timestamp: hoursAgo(8),
        isInternal: true,
        readBy: ["u2"],
      },
    ],
    activity: [
      {
        id: "a9",
        type: "created",
        userId: "u2",
        timestamp: hoursAgo(24),
        description: "Ticket created",
      },
      {
        id: "a10",
        type: "assigned",
        userId: "u1",
        timestamp: hoursAgo(23),
        description: "Assigned to Lena Müller",
      },
      {
        id: "a11",
        type: "status_changed",
        userId: "u6",
        timestamp: hoursAgo(8),
        description: "Status changed to Pending",
        meta: { from: "open", to: "pending" },
      },
    ],
    queuePosition: 3,
  },
  {
    id: "TKT-004",
    title: "Mobile app crashes on iOS 17.4 when uploading files",
    description:
      "The file upload feature causes the app to crash on devices running iOS 17.4. Crash logs point to a memory allocation issue in the image picker library.",
    status: "overdue",
    priority: "high",
    category: "Mobile",
    assignees: ["u5", "u4"],
    createdBy: "u6",
    createdAt: hoursAgo(48),
    updatedAt: hoursAgo(20),
    tags: ["ios", "crash", "upload"],
    escalated: false,
    sla: {
      responseDeadline: hoursAgo(44),
      resolutionDeadline: hoursAgo(24),
      responseMet: true,
      resolutionMet: false,
      breached: true,
    },
    comments: [
      {
        id: "c9",
        userId: "u6",
        content:
          "Crash rate spiked after iOS 17.4 release. ~200 affected users.",
        timestamp: hoursAgo(48),
        isInternal: false,
        readBy: ["u5", "u4"],
      },
    ],
    activity: [
      {
        id: "a12",
        type: "created",
        userId: "u6",
        timestamp: hoursAgo(48),
        description: "Ticket created",
      },
      {
        id: "a13",
        type: "assigned",
        userId: "u1",
        timestamp: hoursAgo(47),
        description: "Assigned to Tom Reeves, Priya Nair",
      },
      {
        id: "a14",
        type: "sla_breach",
        userId: "u1",
        timestamp: hoursAgo(24),
        description: "SLA resolution deadline breached",
      },
    ],
    queuePosition: 4,
  },
  {
    id: "TKT-005",
    title: "Bulk export CSV missing custom field columns",
    description:
      "When exporting tickets to CSV, custom fields added in the last 30 days are not included in the output. Standard fields export correctly.",
    status: "resolved",
    priority: "low",
    category: "Data Export",
    assignees: ["u2"],
    createdBy: "u4",
    createdAt: hoursAgo(72),
    updatedAt: hoursAgo(2),
    tags: ["export", "csv", "custom-fields"],
    escalated: false,
    resolution:
      "Updated the CSV serializer to include dynamically registered custom fields. Deployed in v2.14.1. Verified with QA team.",
    sla: {
      responseDeadline: hoursAgo(68),
      resolutionDeadline: hoursAgo(48),
      responseMet: true,
      resolutionMet: true,
      breached: false,
    },
    comments: [
      {
        id: "c10",
        userId: "u4",
        content: "Affects all exports since the custom fields feature shipped.",
        timestamp: hoursAgo(72),
        isInternal: false,
        readBy: ["u2"],
      },
      {
        id: "c11",
        userId: "u2",
        content: "Fix deployed. Please verify on your end.",
        timestamp: hoursAgo(2),
        isInternal: false,
        readBy: ["u4"],
      },
    ],
    activity: [
      {
        id: "a15",
        type: "created",
        userId: "u4",
        timestamp: hoursAgo(72),
        description: "Ticket created",
      },
      {
        id: "a16",
        type: "assigned",
        userId: "u1",
        timestamp: hoursAgo(71),
        description: "Assigned to Sara Chen",
      },
      {
        id: "a17",
        type: "resolved",
        userId: "u2",
        timestamp: hoursAgo(2),
        description: "Ticket resolved by Sara Chen",
      },
    ],
  },
  {
    id: "TKT-006",
    title: "SSO login fails for SAML providers",
    description:
      "Enterprise customers using SAML-based SSO cannot log in. The assertion consumer service returns a 400 error due to a certificate mismatch.",
    status: "open",
    priority: "critical",
    category: "Authentication",
    assignees: ["u1", "u3"],
    createdBy: "u2",
    createdAt: hoursAgo(2),
    updatedAt: hoursAgo(0.5),
    tags: ["sso", "saml", "enterprise"],
    escalated: false,
    sla: {
      responseDeadline: hoursFromNow(2),
      resolutionDeadline: hoursFromNow(8),
      responseMet: null,
      resolutionMet: null,
      breached: false,
    },
    comments: [
      {
        id: "c12",
        userId: "u2",
        content:
          "3 enterprise accounts affected. Okta and Azure AD both failing.",
        timestamp: hoursAgo(2),
        isInternal: false,
        readBy: ["u1"],
      },
    ],
    activity: [
      {
        id: "a18",
        type: "created",
        userId: "u2",
        timestamp: hoursAgo(2),
        description: "Ticket created",
      },
      {
        id: "a19",
        type: "assigned",
        userId: "u1",
        timestamp: hoursAgo(1.5),
        description: "Assigned to Alex Morgan, James Okafor",
      },
    ],
    queuePosition: 5,
  },
];

// ─── Notifications ────────────────────────────────────────────────────────────
export const NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    type: "escalation",
    title: "Ticket Escalated",
    message: "TKT-001 has been escalated due to revenue impact",
    timestamp: hoursAgo(3),
    read: false,
    ticketId: "TKT-001",
  },
  {
    id: "n2",
    type: "sla_breach",
    title: "SLA Breached",
    message: "TKT-004 resolution SLA was breached 24 hours ago",
    timestamp: hoursAgo(24),
    read: false,
    ticketId: "TKT-004",
  },
  {
    id: "n3",
    type: "assignment",
    title: "New Assignment",
    message: "TKT-006 has been assigned to you",
    timestamp: hoursAgo(1.5),
    read: false,
    ticketId: "TKT-006",
  },
  {
    id: "n4",
    type: "mention",
    title: "You were mentioned",
    message: "Alex Morgan mentioned you in TKT-001",
    timestamp: hoursAgo(3),
    read: true,
    ticketId: "TKT-001",
  },
  {
    id: "n5",
    type: "status_change",
    title: "Ticket Resolved",
    message: "TKT-005 has been marked as resolved",
    timestamp: hoursAgo(2),
    read: true,
    ticketId: "TKT-005",
  },
];

// ─── Chart data ───────────────────────────────────────────────────────────────
export const TICKET_TREND_DATA = [
  { day: "Mon", open: 12, resolved: 8, escalated: 2 },
  { day: "Tue", open: 18, resolved: 14, escalated: 1 },
  { day: "Wed", open: 15, resolved: 11, escalated: 3 },
  { day: "Thu", open: 22, resolved: 17, escalated: 2 },
  { day: "Fri", open: 19, resolved: 15, escalated: 4 },
  { day: "Sat", open: 8, resolved: 10, escalated: 1 },
  { day: "Sun", open: 6, resolved: 9, escalated: 0 },
];

export const CATEGORY_DATA = [
  { name: "Payments", value: 24, color: "#6366f1" },
  { name: "Frontend", value: 18, color: "#0ea5e9" },
  { name: "Mobile", value: 15, color: "#f59e0b" },
  { name: "Auth", value: 12, color: "#ef4444" },
  { name: "Email", value: 9, color: "#10b981" },
  { name: "Other", value: 22, color: "#94a3b8" },
];
