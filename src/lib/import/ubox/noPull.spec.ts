// A companion whose gravity on others is switched off in Universe Sandbox (bit 0 of `Flags` clear),
// as in a Discord user's "Base Simulation" saves (2026-12-17; the files are not committed). The user
// put B1 on a circle about the A pair and B2 in orbit about B1 with its pull off, so B1 really does
// stay on its circle. The importer used to pair B1 with B2 regardless, and the pair came out on a
// long thin ellipse.
import { describe, expect, it } from 'vitest';
import { inferHierarchy, type BodyInput } from './hierarchy';
import { convertUbox } from './convert';
import type { ParsedUbox, UsEntity } from './types';

const G = 6.6740831e-11;
const AU = 1.495978707e11;
const MSUN = 1.989e30;
type V3 = [number, number, number];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vc = (m: number, r: number) => Math.sqrt((G * m) / r);

/** A1+A2 at the origin; B1 on a circle 6,150 AU out; B2 15 AU from B1 on a circle about B1's mass
 *  alone, moving outward as B1 moves along, so that WITH its pull on the B pair is thrown well off it. */
function scene(b2Pulls: boolean): BodyInput[] {
  const mA1 = 2.18 * MSUN, mA2 = 2.17 * MSUN, mB1 = 0.686 * MSUN, mB2 = 0.0878 * MSUN;
  const mA = mA1 + mA2, dA = 200 * AU, vA = vc(mA, dA);
  const R = 6150 * AU, d = 15 * AU;
  const b1Vel: V3 = [-vc(mA + mB1, R), 0, 0];
  return [
    { id: '3', name: 'A1', category: 'star', mass: mA1, pos: [-dA * mA2 / mA, 0, 0], vel: [0, -vA * mA2 / mA, 0] },
    { id: '8', name: 'A2', category: 'star', mass: mA2, pos: [dA * mA1 / mA, 0, 0], vel: [0, vA * mA1 / mA, 0] },
    { id: '102', name: 'B1', category: 'star', mass: mB1, pos: [0, R, 0], vel: b1Vel },
    { id: '117', name: 'B2', category: 'star', mass: mB2, pos: [d, R, 0], vel: add(b1Vel, [0, vc(mB1, d), 0]), attracts: b2Pulls }
  ];
}

const entitiesOf = (bodies: BodyInput[], flagsFor: (b: BodyInput) => number | undefined): UsEntity[] =>
  bodies.map((b) => ({
    Id: Number(b.id), Name: b.name, Category: 'star', Mass: b.mass, Flags: flagsFor(b),
    Position: b.pos.join(';'), Velocity: b.vel.join(';'), Components: [{ $type: 'Celestial', Category: 2 }]
  }) as unknown as UsEntity);
const parsedOf = (entities: UsEntity[]) =>
  ({ sim: { Name: 'no pull', Entities: entities }, simText: 'no pull' } as unknown as ParsedUbox);

describe('a companion that pulls on nothing', () => {
  it('is never paired: its star keeps the circle it has, and it orbits that star', () => {
    const r = inferHierarchy(scene(false));
    // A1-A2, and B1 with that pair (B1 is 16% of its mass): never B1 with B2.
    expect(r.pairs.map((p) => p.memberIds)).toEqual([['3', '8'], ['pair-3-8', '102']]);
    const b1 = r.placements.find((p) => p.id === '102')!, b2 = r.placements.find((p) => p.id === '117')!;
    expect(b1.elements!.e).toBeLessThan(0.01);
    expect(b2.parentId).toBe('102');
    // On B1's mass alone: the circle it was put on, not a = 15 AU * (1 + mB2/mB1).
    expect(b2.elements!.e).toBeLessThan(0.01);
    expect(Math.abs(b2.elements!.a_AU - 15)).toBeLessThan(0.01);
    expect(r.shownOrbitMismatches).toEqual([]);
  });

  it('with its pull on, the same scene is a pair thrown off the circle (the control)', () => {
    const r = inferHierarchy(scene(true));
    const b = r.pairs.find((p) => p.memberIds.includes('117'))!;
    expect(b).toBeDefined();
    expect(b.elements!.e).toBeGreaterThan(0.3);
  });

  it("is read from bit 0 of Flags, and the report says what was done", () => {
    const { system, assumptions } = convertUbox(parsedOf(entitiesOf(scene(true), (b) => (b.id === '117' ? 370 : 371))));
    expect(system.nodes.filter((n) => n.kind === 'barycenter').map((n) => n.name).sort()).toEqual(['A1-A2 + B1 Barycentre', 'A1-A2 Barycentre']);
    expect(assumptions.some((a) => a.startsWith('B2: its gravity on other bodies is switched off'))).toBe(true);
  });

  it('a file whose Flags never set bit 0 is not read that way', () => {
    const { system } = convertUbox(parsedOf(entitiesOf(scene(true), () => 18)));
    expect(system.nodes.filter((n) => n.kind === 'barycenter')).toHaveLength(3);
  });
});
