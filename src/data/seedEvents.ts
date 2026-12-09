import type { Attendee, CampusEvent, HostProfile, StudentProfile } from '../domain/types';

export const DEFAULT_STUDENT: StudentProfile = {
  id: 'stu-maya-chen',
  name: 'Maya Chen',
  email: 'maya.chen@campus.edu',
  major: 'Computer Science',
  classYear: '2027',
};

export const DEFAULT_HOST: HostProfile = {
  id: 'host-student-union',
  name: 'Campus Activities Board',
  department: 'Student Engagement & Leadership',
  roleTitle: 'Lead Event Coordinator',
};

function makeRelativeIso(dayOffset: number, hour: number, minute = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function makeAttendees(
  count: number,
  seedPrefix: string,
  checkedInRatio = 0,
  waitlistCount = 0
): Attendee[] {
  const samplePeople = [
    { name: 'Liam Patel', major: 'Mechanical Engineering', year: '2026' },
    { name: 'Sofia Rodriguez', major: 'Architecture', year: '2027' },
    { name: 'Noah Kim', major: 'Economics', year: '2028' },
    { name: 'Ava Thompson', major: 'Biology', year: '2026' },
    { name: 'Ethan Brooks', major: 'Data Science', year: '2027' },
    { name: 'Zara Ali', major: 'Political Science', year: '2028' },
    { name: 'Lucas Vance', major: 'Interactive Media', year: '2026' },
    { name: 'Chloe Nguyen', major: 'Cognitive Science', year: '2027' },
    { name: 'Marcus Grant', major: 'Finance', year: '2026' },
    { name: 'Priya Nair', major: 'Bioengineering', year: '2028' },
  ];

  const list: Attendee[] = [];
  for (let i = 0; i < count; i++) {
    const person = samplePeople[i % samplePeople.length];
    const suffix = i >= samplePeople.length ? ` ${Math.floor(i / samplePeople.length) + 1}` : '';
    const fullName = `${person.name}${suffix}`;
    const emailSlug = fullName.toLowerCase().replace(/\s+/g, '.');
    list.push({
      id: `${seedPrefix}-att-${i + 1}`,
      name: fullName,
      email: `${emailSlug}@campus.edu`,
      major: person.major,
      classYear: person.year,
      status: 'going',
      checkedIn: i < Math.floor(count * checkedInRatio),
      registeredAt: makeRelativeIso(-3, 9 + (i % 10), (i * 7) % 60),
    });
  }

  for (let w = 0; w < waitlistCount; w++) {
    const person = samplePeople[(count + w) % samplePeople.length];
    const fullName = `${person.name} W${w + 1}`;
    const emailSlug = fullName.toLowerCase().replace(/\s+/g, '.');
    list.push({
      id: `${seedPrefix}-wl-${w + 1}`,
      name: fullName,
      email: `${emailSlug}@campus.edu`,
      major: person.major,
      classYear: person.year,
      status: 'waitlisted',
      checkedIn: false,
      registeredAt: makeRelativeIso(-1, 14 + w, 15),
    });
  }

  return list;
}

export function createSeedEvents(): CampusEvent[] {
  const initialEvents: CampusEvent[] = [
    {
      id: 'evt-design-sprint',
      title: 'Human-Centered Design Jam & Pizza Night',
      subtitle: 'Rapid-prototype campus navigation solutions in multidisciplinary teams',
      description:
        'Join designers, engineers, and product thinkers for an evening of collaborative prototyping. We will kick off with a 20-minute lightning talk from alumni product designers, form teams of four, and pitch live concepts to a panel of campus leaders. Dinner, espresso bar, and prototyping kits are provided.',
      category: 'Career & Tech',
      format: 'In-Person',
      status: 'published',
      startTime: makeRelativeIso(0, 18, 0),
      endTime: makeRelativeIso(0, 20, 30),
      location: 'Innovation Commons, Studio 204',
      buildingCode: 'INNV 204',
      hostId: 'host-student-union',
      hostName: 'Campus Activities Board',
      hostDepartment: 'Student Engagement & Leadership',
      capacity: 40,
      perks: ['Free Food', 'Swag', 'Open to All'],
      coverTheme: 'terracotta',
      featured: true,
      attendees: [
        ...makeAttendees(34, 'design', 0.15),
        {
          id: DEFAULT_STUDENT.id,
          name: DEFAULT_STUDENT.name,
          email: DEFAULT_STUDENT.email,
          major: DEFAULT_STUDENT.major,
          classYear: DEFAULT_STUDENT.classYear,
          status: 'going',
          checkedIn: false,
          registeredAt: makeRelativeIso(-2, 11, 20),
        },
      ],
    },
    {
      id: 'evt-acoustic-quad',
      title: 'Twilight Acoustic Sessions on the North Quad',
      subtitle: 'Live indie sets from student bands, warm cider, and lawn blankets',
      description:
        'Unwind mid-week under the string lights of the North Quad. Three student ensembles will perform acoustic sets ranging from neo-soul to folk indie. Bring a friend or a blanket—complimentary spiced apple cider and bakery treats while supplies last.',
      category: 'Arts & Culture',
      format: 'In-Person',
      status: 'published',
      startTime: makeRelativeIso(0, 19, 30),
      endTime: makeRelativeIso(0, 21, 30),
      location: 'North Quad Amphitheater',
      buildingCode: 'QUAD-N',
      hostId: 'host-student-union',
      hostName: 'Campus Activities Board',
      hostDepartment: 'Student Engagement & Leadership',
      capacity: 120,
      perks: ['Live Music', 'Free Food', 'Open to All'],
      coverTheme: 'amber',
      featured: true,
      attendees: makeAttendees(88, 'acoustic'),
    },
    {
      id: 'evt-ai-ethics-colloquium',
      title: 'AI & Public Policy Colloquium: Open Models in 2027',
      subtitle: 'Faculty panel and Q&A with visiting researchers from the Civic Tech Lab',
      description:
        'How should universities and public institutions govern open-weight foundation models? Hear perspectives from Computer Science, Law, and Public Policy faculty, followed by an open-floor Q&A and networking reception in the atrium.',
      category: 'Academic',
      format: 'Hybrid',
      status: 'published',
      startTime: makeRelativeIso(1, 16, 0),
      endTime: makeRelativeIso(1, 17, 30),
      location: 'Turing Lecture Hall & Zoom Stream',
      buildingCode: 'TURG 101',
      hostId: 'host-civic-lab',
      hostName: 'Civic Tech & Society Initiative',
      hostDepartment: 'School of Computing',
      capacity: 50,
      perks: ['Career Credit', 'Certificate', 'Open to All'],
      coverTheme: 'indigo',
      featured: false,
      attendees: makeAttendees(50, 'colloquium', 0, 4),
    },
    {
      id: 'evt-sunrise-climb',
      title: 'Morning Bouldering & Belay Clinic',
      subtitle: 'Beginner-friendly intro session with free rental shoes and chalk',
      description:
        'Start your morning moving at the Recreation Center climbing wall. Certified student instructors will cover bouldering fundamentals, falling safely, and top-rope belay checks. Zero prior experience required—all gear is covered by your student pass.',
      category: 'Sports & Rec',
      format: 'In-Person',
      status: 'published',
      startTime: makeRelativeIso(2, 8, 30),
      endTime: makeRelativeIso(2, 10, 0),
      location: 'Student Recreation Center, Climbing Wall',
      buildingCode: 'REC-W',
      hostId: 'host-outdoor-rec',
      hostName: 'Outdoor Adventure Club',
      hostDepartment: 'Campus Recreation',
      capacity: 18,
      perks: ['Open to All'],
      coverTheme: 'emerald',
      featured: false,
      attendees: makeAttendees(15, 'climb'),
    },
    {
      id: 'evt-portfolio-review',
      title: '1-on-1 Resume & Portfolio Teardown',
      subtitle: 'Get direct feedback from senior recruiters and engineering alumni',
      description:
        'Bring two printed copies of your resume or your laptop with your design/engineering portfolio. Each attendee gets two 15-minute coaching rotations tailored to internships, research fellowships, and new-grad roles.',
      category: 'Career & Tech',
      format: 'In-Person',
      status: 'published',
      startTime: makeRelativeIso(3, 14, 0),
      endTime: makeRelativeIso(3, 16, 30),
      location: 'Career Studio, Founders Hall 310',
      buildingCode: 'FNDR 310',
      hostId: 'host-student-union',
      hostName: 'Campus Activities Board',
      hostDepartment: 'Student Engagement & Leadership',
      capacity: 30,
      perks: ['Career Credit', 'Free Food'],
      coverTheme: 'teal',
      featured: false,
      attendees: makeAttendees(22, 'portfolio'),
    },
    {
      id: 'evt-mindful-tea',
      title: 'Matcha & Mindfulness Study Reset',
      subtitle: 'Guided breathwork, ceremonial matcha bar, and quiet journaling hour',
      description:
        'Step away from screens before midterms ramp up. Enjoy freshly whisked matcha or herbal tea, followed by a 20-minute guided breathwork session and silent reflection time with complimentary pocket notebooks.',
      category: 'Wellness',
      format: 'In-Person',
      status: 'published',
      startTime: makeRelativeIso(4, 15, 30),
      endTime: makeRelativeIso(4, 17, 0),
      location: 'Botanical Conservatory Lounge',
      buildingCode: 'BOTN 12',
      hostId: 'host-wellness',
      hostName: 'Peer Wellness Collective',
      hostDepartment: 'Health & Counseling Services',
      capacity: 28,
      perks: ['Free Food', 'Swag', 'Open to All'],
      coverTheme: 'rose',
      featured: false,
      attendees: [
        ...makeAttendees(19, 'tea'),
        {
          id: DEFAULT_STUDENT.id,
          name: DEFAULT_STUDENT.name,
          email: DEFAULT_STUDENT.email,
          major: DEFAULT_STUDENT.major,
          classYear: DEFAULT_STUDENT.classYear,
          status: 'going',
          checkedIn: false,
          registeredAt: makeRelativeIso(-1, 16, 45),
        },
      ],
    },
    {
      id: 'evt-cultural-night',
      title: 'Global Street Food & Cultural Showcase',
      subtitle: '14 student cultural orgs serving regional dishes and live performances',
      description:
        'Celebrate the culinary and artistic traditions across our student body. Sample tasting plates from 14 cultural associations, watch traditional and contemporary dance showcases, and vote for the Student Choice Pavilion.',
      category: 'Social',
      format: 'In-Person',
      status: 'published',
      startTime: makeRelativeIso(5, 17, 30),
      endTime: makeRelativeIso(5, 21, 0),
      location: 'Memorial Union Ballroom',
      buildingCode: 'MUB-A',
      hostId: 'host-student-union',
      hostName: 'Campus Activities Board',
      hostDepartment: 'Student Engagement & Leadership',
      capacity: 180,
      perks: ['Free Food', 'Live Music', 'Open to All'],
      coverTheme: 'terracotta',
      featured: true,
      attendees: makeAttendees(142, 'cultural'),
    },
    {
      id: 'evt-robotics-demo',
      title: 'Autonomous Rover Demo Day (Draft)',
      subtitle: 'Spring semester field test & recruitment info session',
      description:
        'Draft listing for the upcoming Campus Robotics Society rover demonstration and open-lab tour for prospective software, electrical, and mechanical subteam members.',
      category: 'Clubs & Orgs',
      format: 'In-Person',
      status: 'draft',
      startTime: makeRelativeIso(9, 13, 0),
      endTime: makeRelativeIso(9, 15, 0),
      location: 'Engineering Courtyard',
      buildingCode: 'ENG-CY',
      hostId: 'host-student-union',
      hostName: 'Campus Activities Board',
      hostDepartment: 'Student Engagement & Leadership',
      capacity: 45,
      perks: ['Swag', 'Open to All'],
      coverTheme: 'indigo',
      featured: false,
      attendees: [],
    },
  ];

  return initialEvents;
}
