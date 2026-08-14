import { distanceMeters } from './geo'

describe('geo distance', () => {
  it('returns zero for the same point', () => {
    expect(distanceMeters(31.2304, 121.4737, 31.2304, 121.4737)).toBe(0)
  })

  it('calculates a realistic distance for nearby points', () => {
    const distance = distanceMeters(31.2304, 121.4737, 31.2314, 121.4737)
    expect(distance).toBeGreaterThan(100)
    expect(distance).toBeLessThan(120)
  })
})
