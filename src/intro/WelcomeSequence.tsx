import { useEffect } from 'react';
import { useWorldStore } from '../world/systems/useWorldStore';
import { HostCharacter } from './HostCharacter';
import { WelcomeCamera } from './WelcomeCamera';
import { WELCOME_DIALOGUE_BEATS } from './welcomeContent';

/**
 * Orchestrates 3D scene actors (WelcomeCamera + Sarthak HostCharacter) and
 * timed cinematic progression only while `phase === 'welcome'`.
 * Cleans up timers cleanly on skip/completion/unmount.
 */
export function WelcomeSceneSequence() {
  const welcomeStage = useWorldStore((s) => s.welcomeStage);
  const welcomeBeatIndex = useWorldStore((s) => s.welcomeBeatIndex);
  const setWelcomeStage = useWorldStore((s) => s.setWelcomeStage);
  const setWelcomeBeatIndex = useWorldStore((s) => s.setWelcomeBeatIndex);
  const setWelcomeHighlightedLocations = useWorldStore(
    (s) => s.setWelcomeHighlightedLocations
  );

  // Stage progression timer: INTRO_WORLD_REVEAL -> HOST_ENTRANCE -> HOST_GREETING
  useEffect(() => {
    if (welcomeStage === 'WORLD_LOADING' || welcomeStage === 'INTRO_WORLD_REVEAL') {
      const t = window.setTimeout(() => {
        setWelcomeStage('HOST_ENTRANCE');
      }, 1500);
      return () => window.clearTimeout(t);
    }

    if (welcomeStage === 'HOST_ENTRANCE') {
      const t = window.setTimeout(() => {
        setWelcomeBeatIndex(0);
        setWelcomeStage('HOST_GREETING');
      }, 1850);
      return () => window.clearTimeout(t);
    }
  }, [welcomeStage, setWelcomeStage, setWelcomeBeatIndex]);

  // Synchronized beat advancement & destination highlighting
  useEffect(() => {
    if (
      welcomeStage !== 'HOST_GREETING' &&
      welcomeStage !== 'DESTINATION_INTRODUCTION' &&
      welcomeStage !== 'CONTROL_HANDOVER'
    ) {
      setWelcomeHighlightedLocations([]);
      return;
    }

    const beat = WELCOME_DIALOGUE_BEATS[welcomeBeatIndex];
    if (!beat) return;

    // Highlight mentioned destination(s) when speaking beats 3 & 4
    setWelcomeHighlightedLocations(beat.highlightedLocations);

    // Stay on final CONTROL_HANDOVER beat until visitor clicks EXPLORE THE WORLD / SKIP INTRO
    if (welcomeBeatIndex >= WELCOME_DIALOGUE_BEATS.length - 1) {
      return;
    }

    const t = window.setTimeout(() => {
      const nextIdx = welcomeBeatIndex + 1;
      const nextBeat = WELCOME_DIALOGUE_BEATS[nextIdx];
      if (nextBeat) {
        setWelcomeBeatIndex(nextIdx);
        if (nextBeat.stage !== welcomeStage) {
          setWelcomeStage(nextBeat.stage);
        }
      }
    }, beat.durationSec * 1000);

    return () => window.clearTimeout(t);
  }, [
    welcomeStage,
    welcomeBeatIndex,
    setWelcomeBeatIndex,
    setWelcomeStage,
    setWelcomeHighlightedLocations,
  ]);

  return (
    <>
      <WelcomeCamera />
      <HostCharacter />
    </>
  );
}
