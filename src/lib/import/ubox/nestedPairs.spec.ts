// Two binaries orbiting each other (a pair of pairs), as in a Discord user's "Base Simulation6.2"
// (2026-12-17). The user's file is not committed; this builds the same arrangement from scratch:
// a wide pair A1+A2, and 7,300 AU out a close pair B1+B2 whose heavier star was set on a circle about
// A's barycentre in Universe Sandbox without allowing for B2's pull - so the B pair as a whole is
// nearly at rest and really falls inward.
import { describe, expect, it } from 'vitest';
import { inferHierarchy, type BodyInput } from './hierarchy';
import { convertUbox } from './convert';
import type { ParsedUbox, UsEntity } from './types';

const G = 6.6740831e-11;
const AU = 1.495978707e11;
const MSUN = 1.989e30;
type V3 = [number, number, number];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const vc = (m: number, r: number) => Math.sqrt((G * m) / r);

/** Bodies for the scene. `shownCircle`: B1 (not the B pair) was put on the circle - the user's mistake. */
function scene(shownCircle: boolean): BodyInput[] {
  const mA1 = 2.18 * MSUN, mA2 = 2.17 * MSUN, mB1 = 0.686 * MSUN, mB2 = 0.0878 * MSUN;
  const mA = mA1 + mA2, mB = mB1 + mB2;
  // A: 200 AU apart on a circle about the origin.
  const dA = 200 * AU, vA = vc(mA, dA);
  const A1: BodyInput = { id: '3', name: 'A1', category: 'star', mass: mA1, pos: [-dA * mA2 / mA, 0, 0], vel: [0, -vA * mA2 / mA, 0] };
  const A2: BodyInput = { id: '8', name: 'A2', category: 'star', mass: mA2, pos: [dA * mA1 / mA, 0, 0], vel: [0, vA * mA1 / mA, 0] };
  // B's barycentre 7,300 AU out on the y axis; B2 30 AU from B1 on a circle. Set up as a pair, B2 is
  // across the line of sight so B1's swing is sideways to the pair's motion (B1 placed alone - the
  // importer places the heavier star first - must still be bound). Set up the user's way, B1 is put
  // on the circle when B2 is beside it moving along +x (B1 along -x, with the pair), so the swing comes straight off the pair.
  const R = 7300 * AU, dB = 30 * AU, vB = vc(mB, dB);
  const baryPos: V3 = [0, R, 0];
  const u: V3 = shownCircle ? [0, 1, 0] : [1, 0, 0];             // B1 -> B2 direction
  const w: V3 = shownCircle ? [1, 0, 0] : [0, 1, 0];            // B2's direction of motion
  const b1Rel = scale(w, -vB * mB2 / mB);
  const baryVel: V3 = shownCircle
    ? add([-vc(mA + mB1, R), 0, 0], scale(b1Rel, -1))            // B1 on the circle, so the pair isn't
    : [-vc(mA + mB, R), 0, 0];                                   // the pair on the circle
  const B1: BodyInput = { id: '102', name: 'B1', category: 'star', mass: mB1, pos: add(baryPos, scale(u, -dB * mB2 / mB)), vel: add(baryVel, b1Rel) };
  const B2: BodyInput = { id: '117', name: 'B2', category: 'star', mass: mB2, pos: add(baryPos, scale(u, dB * mB1 / mB)), vel: add(baryVel, scale(w, vB * mB1 / mB)) };
  return [A1, A2, B1, B2];
}

const outerOf = (r: ReturnType<typeof inferHierarchy>) => r.pairs.find((p) => p.parentId === null)!;
const innerB = (r: ReturnType<typeof inferHierarchy>) => r.pairs.find((p) => p.memberIds.includes('102'))!;

describe('a pair of pairs', () => {
  it("the outer barycentre holds all four stars' mass", () => {
    const bodies = scene(false);
    const r = inferHierarchy(bodies);
    const total = bodies.reduce((s, b) => s + b.mass, 0);
    expect(outerOf(r).memberIds).toContain(innerB(r).id);
    // Absolute, not a ratio: the old code was short by B2's whole mass (1.75e29 kg).
    expect(Math.abs(outerOf(r).mass - total)).toBeLessThan(1e20);
  });

  it('a pair set up as a pair keeps its near-circle, and nothing is reported, though its star alone looks eccentric', () => {
    const r = inferHierarchy(scene(false));
    expect(innerB(r).elements!.e).toBeLessThan(0.05);
    expect(r.shownOrbitMismatches).toEqual([]);
  });

  it("a pair whose star was set on the circle keeps the real, plunging orbit, and says why", () => {
    const r = inferHierarchy(scene(true));
    expect(innerB(r).elements!.e).toBeGreaterThan(0.5);
    expect(r.shownOrbitMismatches).toHaveLength(1);
    const m = r.shownOrbitMismatches[0];
    expect(m.pairId).toBe(innerB(r).id);
    expect(m.memberId).toBe('102');
    expect(m.shown.e).toBeLessThan(0.1);
    expect(m.real.e).toBeGreaterThan(0.5);
  });

  it('is named from its pairs, never from internal ids, and the report carries the note', () => {
    const entities: UsEntity[] = scene(true).map((b) => ({
      Id: Number(b.id), Name: b.name, Category: 'star', Mass: b.mass,
      Position: b.pos.join(';'), Velocity: b.vel.join(';'),
      Components: [{ $type: 'Celestial', Category: 2 }]
    }) as unknown as UsEntity);
    const parsed = { sim: { Name: 'pair of pairs', Entities: entities }, simText: 'pair of pairs' } as unknown as ParsedUbox;
    const { system, assumptions } = convertUbox(parsed);
    const names = system.nodes.filter((n) => n.kind === 'barycenter').map((n) => n.name).sort();
    expect(names).toEqual(['A1-A2 Barycentre', 'A1-A2 + B1-B2 Barycentre', 'B1-B2 Barycentre'].sort());
    expect(names.join(' ')).not.toMatch(/pair-/);
    const note = assumptions.find((a) => a.startsWith('B1-B2 Barycentre:'));
    expect(note).toMatch(/not the one B1 shows there/);
  });
});
