export type DemoScreen = 'home' | 'statistics' | 'voice' | 'cue' | 'fall';
export function resolveFall(action: 'cancel' | 'call'): { message: string; realCall: false } {
  return { message: action === 'cancel' ? 'Stai bene. Allarme annullato.' : 'Avviso a Maria simulato. Nessuna chiamata reale.', realCall: false };
}
export function resolveCue(events: number) { return { events: events + 1, screen: 'home' as const }; }