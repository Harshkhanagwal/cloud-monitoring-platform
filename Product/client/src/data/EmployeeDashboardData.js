import {
  FiSun,
  FiHeart,
  FiCalendar,
  FiClock,
  FiCheckCircle,
} from "react-icons/fi";

// Leave balance cards
export const employeeLeaveBalances = [
  {
    id: 1,
    title: "Casual Leave",
    total: 12,
    used: 4,
    remaining: 8,
    icon: FiSun,
  },
  {
    id: 2,
    title: "Sick Leave",
    total: 10,
    used: 2,
    remaining: 8,
    icon: FiHeart,
  },
  {
    id: 3,
    title: "Earned Leave",
    total: 15,
    used: 5,
    remaining: 10,
    icon: FiCalendar,
  },
];

// Leave summary
export const employeeLeaveStats = [
  {
    id: 1,
    title: "Pending Requests",
    value: 2,
    icon: FiClock,
  },
  {
    id: 2,
    title: "Approved Leaves",
    value: 5,
    icon: FiCheckCircle,
  },
];

// Recent leave activity
export const employeeRecentActivities = [
  {
    id: 1,
    action: "Casual Leave",
    description: "Your leave request was submitted.",
    date: "Today",
    status: "Pending",
  },
  {
    id: 2,
    action: "Sick Leave",
    description: "Your leave request was approved.",
    date: "18 Dec 2026",
    status: "Approved",
  },
  {
    id: 3,
    action: "Earned Leave",
    description: "Your leave request was rejected.",
    date: "12 Dec 2026",
    status: "Rejected",
  },
];
