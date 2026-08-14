import { AppService } from './app.service'

describe('AppService', () => {
  it('returns a healthy service status when the database is not configured', () => {
    const configService = {
      get: jest.fn((key: string, fallback: string) => {
        if (key === 'NODE_ENV') return 'test'
        return fallback
      }),
    }

    const service = new AppService(configService as never, {} as never)
    const result = service.getHealth()

    expect(result.status).toBe('ok')
    expect(result.service).toBe('teacher-attendance-api')
    expect(result.environment).toBe('test')
    expect(result.database).toBe('not_configured')
    expect(result.timestamp).toEqual(expect.any(String))
  })

  it('reports the database as not ready when no connection is configured', async () => {
    const configService = {
      get: jest.fn((_key: string, fallback: string) => fallback),
    }
    const service = new AppService(configService as never, {} as never)

    await expect(service.getReadiness()).resolves.toEqual({
      status: 'not_ready',
      database: 'not_configured',
    })
  })
})
