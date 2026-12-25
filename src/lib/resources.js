/**
 * Free places to learn more. This is the only file allowed to hold web
 * addresses: they are plain links, so nothing is fetched until the learner taps
 * one. Addresses were found by web search on 25 December 2026.
 *
 * To add one, copy an entry. `heavy` marks things that use a lot of data.
 */
export const CHECKED = 'December 2026';

export const GROUPS = [
  {
    id: 'video',
    title: 'Watch',
    note: 'Best on Wi-Fi: video uses a lot of data.',
    items: [
      {
        title: 'PowerCert Animated Videos',
        by: 'Short cartoons, one idea each',
        url: 'https://www.youtube.com/channel/UCJQJ4GjTiq5lmn8czf8oo0Q',
        about: 'A good first stop when a lesson here needs a picture that moves.',
        level: 'Beginner',
        heavy: true
      },
      {
        title: 'Professor Messer: Network+',
        by: 'Video course for CompTIA N10-009',
        url: 'https://www.professormesser.com/network-plus/n10-009/n10-009-video/n10-009-training-course/',
        about: 'The whole Network+ syllabus in short videos, about 13 hours in all. The videos are free; notes and practice exams cost money.',
        level: 'Beginner',
        heavy: true
      },
      {
        title: 'Jeremy’s IT Lab: CCNA',
        by: 'Full course with labs and flashcards',
        url: 'https://youtube.com/playlist?list=PLxbwE86jKRgMpuZuLBivzlM8s2Dk5lXBQ',
        about: 'A deep, well-ordered CCNA course. It teaches version 1.1 of the exam; see “Exam topics” below if you will sit it from 3 February 2027.',
        level: 'Next step',
        heavy: true
      },
      {
        title: 'Ben Eater: how the internet works',
        by: 'From one wire up to TCP',
        url: 'https://eater.net/inet',
        about: 'Shows what really happens on the cable. Great once you are curious about why.',
        level: 'Next step',
        heavy: true
      }
    ]
  },
  {
    id: 'practice',
    title: 'Practise',
    note: 'Networking sticks when you do it.',
    items: [
      {
        title: 'Cisco Networking Academy',
        by: 'Free courses and Packet Tracer',
        url: 'https://www.netacad.com/courses/networking-basics',
        about: 'Take Networking Basics. A free account also gets you Packet Tracer, which builds pretend networks on a computer.',
        level: 'Beginner',
        account: true
      },
      {
        title: 'TryHackMe: What is Networking?',
        by: 'A short interactive room',
        url: 'https://tryhackme.com/room/whatisnetworking',
        about: 'About half an hour of reading and doing. The site also has paid rooms.',
        level: 'Beginner',
        account: true
      },
      {
        title: 'Subnetting practice',
        by: 'Endless questions, from Practical Networking',
        url: 'https://subnetipv4.pages.dev',
        about: 'Drill until subnetting is quick. Links to videos that teach the method.',
        level: 'Next step'
      },
      {
        title: 'Wireshark',
        by: 'See real packets on your computer',
        url: 'https://www.wireshark.org/learn.html',
        about: 'Free software with guides. Only capture on your own network or with permission.',
        level: 'Next step'
      }
    ]
  },
  {
    id: 'reading',
    title: 'Read',
    note: 'Easiest on your data.',
    items: [
      {
        title: 'Cloudflare Learning Center',
        by: 'Plain articles on DNS, the web and security',
        url: 'https://www.cloudflare.com/learning/',
        about: 'Look up one idea and read it in a few minutes.',
        level: 'Beginner'
      },
      {
        title: 'Practical Networking',
        by: 'Clear articles with diagrams',
        url: 'https://www.practicalnetworking.net',
        about: 'Explains how data moves, step by step.',
        level: 'Beginner'
      },
      {
        title: 'Beej’s Guide to Network Concepts',
        by: 'A free book, online or PDF',
        url: 'https://beej.us/guide/bgnet0/',
        about: 'Friendly and practical. Some parts use a little programming.',
        level: 'Next step'
      },
      {
        title: 'Computer Networks: A Systems Approach',
        by: 'A free university textbook',
        url: 'https://book.systemsapproach.org',
        about: 'For when you want the full theory.',
        level: 'Advanced'
      }
    ]
  },
  {
    id: 'exam',
    title: 'Exam topics',
    note: 'The official list of what can be asked.',
    items: [
      {
        title: 'CCNA version 2.0 topics',
        by: 'Cisco’s own list',
        url: 'https://learningnetwork.cisco.com/s/ccna-v2-exam-topics',
        about: 'For exams from 3 February 2027.',
        level: 'Next step'
      },
      {
        title: 'CCNA version 1.1 topics',
        by: 'Cisco’s own list',
        url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
        about: 'For exams up to 2 February 2027.',
        level: 'Next step'
      }
    ]
  }
];
