import type { LocationId } from '../world/data/locations';

export type WelcomeGestureCue =
  | 'wave'
  | 'introduce'
  | 'open-arms'
  | 'point-west-landmarks'
  | 'point-remaining-landmarks'
  | 'handover';

export interface WelcomeDialogueBeat {
  id: string;
  stage: 'HOST_GREETING' | 'DESTINATION_INTRODUCTION' | 'CONTROL_HANDOVER';
  speaker: string;
  text: string;
  durationSec: number;
  gesture: WelcomeGestureCue;
  highlightedLocations: LocationId[];
  pointYawRad?: number;
}

export const WELCOME_UI_COPY = {
  speakerName: 'SARTHAK',
  speakerTag: 'Engineering World Host',
  exploreCta: 'EXPLORE THE WORLD',
  skipCta: 'SKIP INTRO',
  replayCta: 'Replay Welcome',
};

/**
 * Spatial staging coordinates on the South plaza of Sector 00 Central Hub.
 * Kept strictly clear of monuments, lecterns, and corner braziers.
 */
export const WELCOME_STAGING = {
  cameraRevealStart: [0, 4.6, 17.5] as [number, number, number],
  cameraRevealLook: [0, 2.6, 0] as [number, number, number],
  cameraHostPos: [0, 1.82, 13.4] as [number, number, number],
  cameraHostLook: [-0.35, 1.48, 5.2] as [number, number, number],
  hostEntryStart: [-4.4, 0, 8.8] as [number, number, number],
  hostStandPos: [-0.72, 0, 8.8] as [number, number, number],
  hostFaceCamYaw: 0.22,
};

/**
 * Centralized editable welcome dialogue beats synchronized with character
 * animations and landmark highlight pulses.
 */
export const WELCOME_DIALOGUE_BEATS: WelcomeDialogueBeat[] = [
  {
    id: 'beat-01-hey',
    stage: 'HOST_GREETING',
    speaker: 'SARTHAK',
    text: 'Hey! Welcome to my world.',
    durationSec: 2.7,
    gesture: 'wave',
    highlightedLocations: [],
  },
  {
    id: 'beat-02-identity',
    stage: 'HOST_GREETING',
    speaker: 'SARTHAK',
    text: "I'm Sarthak. I'm a Java backend developer and computer engineering student.",
    durationSec: 3.8,
    gesture: 'introduce',
    highlightedLocations: ['central-hub'],
  },
  {
    id: 'beat-03-purpose',
    stage: 'HOST_GREETING',
    speaker: 'SARTHAK',
    text: "I've built this place to show you what I work on, what I learn, and how I think about engineering.",
    durationSec: 4.3,
    gesture: 'open-arms',
    highlightedLocations: [],
  },
  {
    id: 'beat-04-tech-destinations',
    stage: 'DESTINATION_INTRODUCTION',
    speaker: 'SARTHAK',
    text: 'You can explore my projects in the Project Hangar, try a coding challenge at my workstation, or experiment with system architecture in the Design Lab.',
    durationSec: 5.4,
    gesture: 'point-west-landmarks',
    highlightedLocations: ['project-hangar', 'dsa-workstation', 'system-design-lab'],
    pointYawRad: 1.9,
  },
  {
    id: 'beat-05-personal-destinations',
    stage: 'DESTINATION_INTRODUCTION',
    speaker: 'SARTHAK',
    text: "There's also an arcade, a little about my journey, and a place where we can connect.",
    durationSec: 4.3,
    gesture: 'point-remaining-landmarks',
    highlightedLocations: ['arcade-sector', 'personal-archive', 'communication-tower'],
    pointYawRad: -1.45,
  },
  {
    id: 'beat-06-handover',
    stage: 'CONTROL_HANDOVER',
    speaker: 'SARTHAK',
    text: "Ready? Take a look around. I'll let you explore.",
    durationSec: 4.0,
    gesture: 'handover',
    highlightedLocations: [],
  },
];
