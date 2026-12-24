/**
 * "Fix the network" stories. Each stage offers checks, one of which is the best
 * next step; every choice says why. `marks` is what that step shows about the
 * four parts of the network: 'ok' (working) or 'fault' (the problem is here).
 */

export const STORIES_KEY = 'netlab-stories-v1';

export const STORY_PARTS = [
  { id: 'device', label: 'Device' },
  { id: 'router', label: 'Router' },
  { id: 'provider', label: 'Provider' },
  { id: 'website', label: 'Website' }
];

export const STORIES = [
  {
    id: 'no-site-opens',
    title: 'Wi-Fi connected, no sites',
    problem: 'Ada’s phone shows Wi-Fi connected, but no site opens.',
    device: 'phone',
    stages: [
      {
        prompt: 'What should Ada check first?',
        choices: [
          {
            label: 'Factory-reset the router',
            why: 'This wipes its settings, including the Wi-Fi name and password. It is a last step, never a first one.'
          },
          {
            label: 'Try another device on the same Wi-Fi',
            good: true,
            why: 'Her brother’s laptop cannot open sites either. So the fault is not only in Ada’s phone.'
          },
          {
            label: 'Clear her browser history',
            why: 'No site opens at all. Saved history does not cause that.'
          }
        ],
        marks: { device: 'ok' }
      },
      {
        prompt: 'Neither device can open a site. What next?',
        choices: [
          {
            label: 'Forget the Wi-Fi and join it again',
            why: 'Both devices joined the Wi-Fi without trouble, so that link works.'
          },
          {
            label: 'Try a different website',
            why: 'Nothing is opening, so one more site will tell her nothing new.'
          },
          {
            label: 'Look at the lights on the router',
            good: true,
            why: 'Power and Wi-Fi are on, but the internet light is off. The router is running and is not reaching the provider.'
          }
        ],
        marks: { router: 'ok' }
      },
      {
        prompt: 'The internet light is off. What next?',
        choices: [
          {
            label: 'Check her data balance with the provider',
            good: true,
            why: 'The data bundle has run out. The provider has stopped carrying her traffic.'
          },
          {
            label: 'Move closer to the router',
            why: 'Distance affects the Wi-Fi signal, not the router’s own link to the provider.'
          },
          {
            label: 'Reinstall the apps on her phone',
            why: 'The laptop fails too, so the phone’s apps are not the cause.'
          }
        ],
        marks: { provider: 'fault' }
      }
    ],
    cause: 'Her data bundle had finished.',
    fix: 'Buy a new bundle. The internet light comes on and sites open. With data left, she would restart the router, then call the provider.',
    takeaway: '“Wi-Fi connected” only means the device reached the router, not the internet.'
  },
  {
    id: 'one-site-fails',
    title: 'Only one site fails',
    problem: 'Tunde cannot open his school portal. He needs it today.',
    device: 'phone',
    stages: [
      {
        prompt: 'What should Tunde check first?',
        choices: [
          {
            label: 'Open a few other websites',
            good: true,
            why: 'They all load. His phone, router and provider are carrying data.'
          },
          {
            label: 'Restart the router',
            why: 'It cuts everyone off, and he does not yet know whether anything is wrong at home.'
          },
          {
            label: 'Buy more data',
            why: 'He has not checked whether other sites work. If they do, he still has data.'
          }
        ],
        marks: { device: 'ok', router: 'ok', provider: 'ok' }
      },
      {
        prompt: 'Only the portal fails. What next?',
        choices: [
          {
            label: 'Change the Wi-Fi password',
            why: 'The password controls who may join. He is already joined and other sites work.'
          },
          {
            label: 'Try the portal over mobile data',
            good: true,
            why: 'It fails on a completely different network too. The problem is at the portal.'
          },
          {
            label: 'Reset the phone',
            why: 'Other sites work on this phone. A reset would lose data for nothing.'
          }
        ],
        marks: { website: 'fault' }
      }
    ],
    cause: 'The school’s web server was down.',
    fix: 'Nothing at home needs fixing. Tell the school, and try again later.',
    takeaway: 'If everything else works and another network fails too, look at the website.'
  },
  {
    id: 'names-fail',
    title: 'The server name is not found',
    problem: 'Ngozi’s laptop opens no websites. Her phone, on the same Wi-Fi, is fine.',
    device: 'laptop',
    stages: [
      {
        prompt: 'What should Ngozi check first?',
        choices: [
          {
            label: 'Restart her phone',
            why: 'The phone already works. The trouble is on the laptop.'
          },
          {
            label: 'Buy more data',
            why: 'The phone browses on the same connection, so there is data.'
          },
          {
            label: 'Read the browser’s error message',
            good: true,
            why: 'It says the DNS server is not responding. DNS turns names into IP addresses.'
          }
        ],
        marks: { router: 'ok', provider: 'ok' }
      },
      {
        prompt: 'The error mentions DNS. How can she test that?',
        choices: [
          {
            label: 'Run “ping 8.8.8.8” in a command window',
            good: true,
            why: 'Replies come back. The laptop reaches the internet by number; only names are failing.'
          },
          {
            label: 'Move the router to another room',
            why: 'The phone works where it is, and the laptop is already connected.'
          },
          {
            label: 'Factory-reset the router',
            why: 'Other devices work through this router. Resetting it breaks what is fine.'
          }
        ],
        marks: {}
      },
      {
        prompt: 'Numbers work, names do not. What should she change?',
        choices: [
          {
            label: 'Choose a different Wi-Fi channel',
            why: 'Channels matter for interference. Her pings already get through.'
          },
          {
            label: 'Set the laptop’s DNS to automatic',
            good: true,
            why: 'Someone had typed a wrong DNS address. On automatic, the laptop uses the one the router gives.'
          },
          {
            label: 'Reinstall the browser',
            why: 'A browser cannot fix a wrong DNS address in the system settings.'
          }
        ],
        marks: { device: 'fault' }
      }
    ],
    cause: 'A wrong DNS server address was set on the laptop.',
    fix: 'Set DNS back to automatic. Names resolve and websites open.',
    takeaway: 'If an address works by number but not by name, suspect DNS.'
  },
  {
    id: 'no-address',
    title: 'One laptop says No internet',
    problem: 'Emeka’s laptop says “No internet”. Everyone else in the office is online.',
    device: 'laptop',
    stages: [
      {
        prompt: 'Others are online. What should Emeka look at?',
        choices: [
          {
            label: 'His laptop’s IP address',
            good: true,
            why: 'It is 169.254.23.5. A laptop gives itself a 169.254 address when no router answers its request for one.'
          },
          {
            label: 'The office data balance',
            why: 'Everyone else is online, so the provider is working.'
          },
          {
            label: 'Whether a website is down',
            why: 'His laptop says it has no internet at all, and others browse normally.'
          }
        ],
        marks: { router: 'ok', provider: 'ok' }
      },
      {
        prompt: 'He has no address from the router. What next?',
        choices: [
          {
            label: 'Change his DNS server',
            why: 'DNS only matters after the laptop has a working address.'
          },
          {
            label: 'Clear the browser cache',
            why: 'The fault is below the browser: the laptop cannot talk to the network.'
          },
          {
            label: 'Disconnect, then join the network again',
            good: true,
            why: 'The laptop asks again and gets 192.168.1.34 from the router’s DHCP. It is online.'
          }
        ],
        marks: { device: 'fault' }
      }
    ],
    cause: 'The laptop did not get an address from DHCP when it joined.',
    fix: 'Joining again fixed it. If it had not, he would restart the laptop, then check that the router still has addresses to give.',
    takeaway: 'An address starting 169.254 means the device never got one from the router.'
  }
];

/** What is known about each part after the first `count` stages. */
export function marksAfter(story, count) {
  return Object.assign({}, ...story.stages.slice(0, count).map((stage) => stage.marks));
}

/** Saved progress may be missing, edited or from an older version. */
export function cleanSolved(saved) {
  if (!Array.isArray(saved)) return [];
  return STORIES.map((story) => story.id).filter((id) => saved.includes(id));
}
