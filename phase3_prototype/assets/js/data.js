/*
 * Sample data for the Phase 3 registration prototype.
 * Course numbers follow the Weber State catalog style. Sections, rooms,
 * instructors, and seat counts are made up for testing.
 *
 * days:  M T W R F  (R = Thursday, the registrar's convention)
 * start/end: minutes after midnight, null for online sections
 *
 * Test scenario (Lab 05 task cards):
 *   T1  CS 4110, Tuesday and Thursday, open seats  ->  only section 003 fits
 *   T2  Drop ENGL 1010 from the Spring 2027 schedule (already registered)
 */
window.REG_DATA = {
  student: {
    name: "Sample Student",
    program: "BS Computer Science",
    creditLimit: 20,
    ticketOpened: "November 9, 2026",
    advisor: "Academic Advising, Computer Science",
    advisorEmail: "cs-advising@example.edu"
  },

  terms: [
    { id: "2027SP", name: "Spring 2027", open: true,
      note: "Registration is open. Your registration date was November 9, 2026." },
    { id: "2027SU", name: "Summer 2027", open: false,
      note: "Registration for Summer 2027 opens March 15, 2027." }
  ],

  deadlines: [
    { what: "Classes start", when: "January 11, 2027" },
    { what: "Last day to drop with a 100% refund", when: "January 25, 2027" },
    { what: "Last day to drop without a W on your transcript", when: "January 25, 2027" },
    { what: "Last day to withdraw (W grade)", when: "March 26, 2027" }
  ],

  subjects: [
    { code: "CS", name: "Computer Science" },
    { code: "MATH", name: "Mathematics" },
    { code: "ENGL", name: "English" },
    { code: "COMM", name: "Communication" }
  ],

  courses: [
    { key: "CS4110", subject: "CS", number: "4110", title: "Software Engineering", credits: 3,
      prereq: { course: "CS 2420", met: true } },
    { key: "CS3100", subject: "CS", number: "3100", title: "Operating Systems", credits: 4,
      prereq: { course: "CS 2810", met: true } },
    { key: "CS4230", subject: "CS", number: "4230", title: "Distributed Systems", credits: 3,
      prereq: { course: "CS 3100", met: false } },
    { key: "MATH1210", subject: "MATH", number: "1210", title: "Calculus I", credits: 4,
      prereq: { course: "MATH 1060", met: true } },
    { key: "MATH1220", subject: "MATH", number: "1220", title: "Calculus II", credits: 4,
      prereq: { course: "MATH 1210", met: false } },
    { key: "ENGL1010", subject: "ENGL", number: "1010", title: "Introductory College Writing", credits: 3,
      prereq: null },
    { key: "ENGL2010", subject: "ENGL", number: "2010", title: "Intermediate College Writing", credits: 3,
      prereq: { course: "ENGL 1010", met: false } },
    { key: "COMM1020", subject: "COMM", number: "1020", title: "Principles of Public Speaking", credits: 3,
      prereq: null }
  ],

  sections: [
    /* CS 4110: the T1 target. Only 003 is Tue/Thu with open seats. */
    { id: "CS4110-001", course: "CS4110", section: "001", crn: "31544", days: ["M", "W"], start: 540, end: 620,
      campus: "Ogden campus", room: "Noorda Engineering 301", instructor: "R. Hale", capacity: 35, taken: 21, waitlist: 0 },
    { id: "CS4110-002", course: "CS4110", section: "002", crn: "31545", days: ["T", "R"], start: 630, end: 710,
      campus: "Ogden campus", room: "Noorda Engineering 210", instructor: "M. Ortiz", capacity: 35, taken: 35, waitlist: 4 },
    { id: "CS4110-003", course: "CS4110", section: "003", crn: "31546", days: ["T", "R"], start: 810, end: 890,
      campus: "Ogden campus", room: "Noorda Engineering 304", instructor: "M. Ortiz", capacity: 35, taken: 29, waitlist: 0 },
    { id: "CS4110-501", course: "CS4110", section: "501", crn: "31547", days: ["M", "W"], start: 1050, end: 1130,
      campus: "Davis campus", room: "D2 112", instructor: "J. Park", capacity: 30, taken: 19, waitlist: 0 },
    { id: "CS4110-601", course: "CS4110", section: "601", crn: "31548", days: [], start: null, end: null,
      campus: "Online", room: "Online, no set meeting time", instructor: "R. Hale", capacity: 40, taken: 31, waitlist: 0 },

    { id: "CS3100-001", course: "CS3100", section: "001", crn: "30210", days: ["M", "W"], start: 630, end: 740,
      campus: "Ogden campus", room: "Noorda Engineering 301", instructor: "M. Shaikh", capacity: 35, taken: 27, waitlist: 0 },
    { id: "CS3100-002", course: "CS3100", section: "002", crn: "30211", days: ["T", "R"], start: 810, end: 920,
      campus: "Ogden campus", room: "Noorda Engineering 210", instructor: "M. Shaikh", capacity: 35, taken: 32, waitlist: 0 },

    { id: "CS4230-001", course: "CS4230", section: "001", crn: "31702", days: ["T", "R"], start: 540, end: 620,
      campus: "Ogden campus", room: "Noorda Engineering 304", instructor: "J. Park", capacity: 30, taken: 18, waitlist: 0 },

    { id: "MATH1210-001", course: "MATH1210", section: "001", crn: "20114", days: ["M", "T", "W", "R"], start: 510, end: 560,
      campus: "Ogden campus", room: "Tracy Hall 130", instructor: "L. Nguyen", capacity: 40, taken: 33, waitlist: 0 },
    { id: "MATH1210-002", course: "MATH1210", section: "002", crn: "20115", days: ["M", "W"], start: 810, end: 920,
      campus: "Ogden campus", room: "Tracy Hall 230", instructor: "D. Brooks", capacity: 40, taken: 40, waitlist: 2 },
    { id: "MATH1220-001", course: "MATH1220", section: "001", crn: "20140", days: ["T", "R"], start: 630, end: 740,
      campus: "Ogden campus", room: "Tracy Hall 130", instructor: "L. Nguyen", capacity: 40, taken: 22, waitlist: 0 },

    /* ENGL 1010 004 is already registered: the T2 target */
    { id: "ENGL1010-004", course: "ENGL1010", section: "004", crn: "11873", days: ["M", "W"], start: 690, end: 740,
      campus: "Ogden campus", room: "Elizabeth Hall 220", instructor: "A. Burke", capacity: 25, taken: 24, waitlist: 0 },
    { id: "ENGL1010-601", course: "ENGL1010", section: "601", crn: "11880", days: [], start: null, end: null,
      campus: "Online", room: "Online, no set meeting time", instructor: "K. Lund", capacity: 25, taken: 12, waitlist: 0 },
    { id: "ENGL2010-002", course: "ENGL2010", section: "002", crn: "11920", days: ["T", "R"], start: 900, end: 980,
      campus: "Ogden campus", room: "Elizabeth Hall 120", instructor: "A. Burke", capacity: 25, taken: 15, waitlist: 0 },

    /* COMM 1020 002 is already registered */
    { id: "COMM1020-002", course: "COMM1020", section: "002", crn: "15402", days: ["T", "R"], start: 540, end: 620,
      campus: "Ogden campus", room: "Elizabeth Hall 310", instructor: "S. Ward", capacity: 30, taken: 26, waitlist: 0 },
    { id: "COMM1020-601", course: "COMM1020", section: "601", crn: "15410", days: [], start: null, end: null,
      campus: "Online", room: "Online, no set meeting time", instructor: "S. Ward", capacity: 35, taken: 35, waitlist: 6 }
  ],

  /* Starting schedule for Spring 2027 */
  registered: ["ENGL1010-004", "COMM1020-002"],

  /* My Degree (W6) */
  degree: [
    { group: "Computer Science core", items: [
      { course: "CS 1400", title: "Fundamentals of Programming", status: "done" },
      { course: "CS 1410", title: "Object Oriented Programming", status: "done" },
      { course: "CS 2420", title: "Data Structures and Algorithms", status: "done" },
      { course: "CS 2810", title: "Computer Architecture", status: "done" },
      { course: "CS 3100", title: "Operating Systems", status: "needed", unlocks: "CS 4230" },
      { course: "CS 4110", title: "Software Engineering", status: "needed" }
    ]},
    { group: "Upper division electives", items: [
      { course: "CS 4230", title: "Distributed Systems", status: "blocked", needs: "CS 3100" }
    ]},
    { group: "General education", items: [
      { course: "ENGL 1010", title: "Introductory College Writing", status: "registered" },
      { course: "COMM 1020", title: "Principles of Public Speaking", status: "registered" },
      { course: "MATH 1210", title: "Calculus I", status: "needed" }
    ]}
  ]
};
